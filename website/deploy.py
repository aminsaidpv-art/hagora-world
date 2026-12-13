#!/usr/bin/env python3
"""Deploy site/ to Cloudflare Pages project hagora-world (direct upload).
CLI arg limit ~128KB: upload assets in 60KB-b64 batches; files too large
for one call are split into chunk assets on a preview deployment, then
assembled server-side via execute JS and uploaded as single assets."""
import os, json, base64, hashlib, mimetypes, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
SITE = '/home/hatch/workspace/hagora-website/site'
all_files = []
for root, dirs, fs in os.walk(SITE):
    for f in sorted(fs):
        p = os.path.join(root, f)
        rel = '/' + os.path.relpath(p, SITE)
        data = open(p, 'rb').read()
        ct = mimetypes.guess_type(p)[0] or 'application/octet-stream'
        if rel.endswith('.webp'):
            ct = 'image/webp'
        all_files.append({'path': rel, 'hash': hashlib.sha256(data).hexdigest()[:32],
                          'ct': ct, 'data': data})
print(len(all_files), 'files', sum(len(f['data']) for f in all_files), 'bytes')

def execute(code):
    assert len(code) < 110000, len(code)
    r = subprocess.run(['/opt/hatch/bin/cloudflare', 'execute', '--arguments-json',
                        json.dumps({'code': code})],
                       capture_output=True, text=True, timeout=600)
    out = r.stdout.strip()
    if r.returncode != 0:
        print('EXEC FAIL', out[:500], r.stderr[:500]); sys.exit(1)
    d = json.loads(out)
    if d.get('content'):
        return json.loads(d['content'][0]['text'])
    return d

TOKEN_JS = 'const t = await cloudflare.request({method:"GET", path:`/accounts/${accountId}/pages/projects/hagora-world/upload-token`}); const jwt = t.result.jwt;'

def check_missing(hashes):
    missing = set()
    for i in range(0, len(hashes), 200):
        code = """async () => { %s
          const res = await fetch("https://api.cloudflare.com/client/v4/pages/assets/check-missing", {
            method:"POST", headers:{"Authorization":"Bearer "+jwt,"Content-Type":"application/json"},
            body: JSON.stringify({hashes:%s})});
          const j = await res.json();
          return {status:res.status, missing:j.result||[]};
        }""" % (TOKEN_JS, json.dumps(hashes[i:i+200]))
        missing.update(execute(code)['missing'])
    return missing

def upload(entries):
    """entries: list of dicts hash/ct/data; batched to fit arg limit."""
    batches, cur, size = [], [], 0
    for f in entries:
        b64len = len(base64.b64encode(f['data']))
        if size + b64len > 100000 and cur:
            batches.append(cur); cur, size = [], 0
        cur.append(f); size += b64len
    if cur:
        batches.append(cur)
    print('uploading', len(entries), 'assets in', len(batches), 'batches')
    def do_batch(args):
            i, batch = args
            payload = json.dumps([{'key': f['hash'],
                                   'value': base64.b64encode(f['data']).decode(),
                                   'metadata': {'contentType': f['ct']}, 'base64': True}
                                  for f in batch])
            code = """async () => { %s
              const res = await fetch("https://api.cloudflare.com/client/v4/pages/assets/upload", {
                method:"POST", headers:{"Authorization":"Bearer "+jwt,"Content-Type":"application/json"},
                body: JSON.stringify(%s)});
              return {batch:%d, status:res.status, body:(await res.text()).slice(0,200)};
            }""" % (TOKEN_JS, payload, i)
            r = execute(code)
            assert r['status'] == 200, r
    with ThreadPoolExecutor(25) as ex:
        list(ex.map(do_batch, enumerate(batches)))
    print('upload done')

def deploy(manifest, branch):
    code = """async () => {
      const form = new FormData();
      form.append("manifest", JSON.stringify(%s));
      form.append("branch", %s);
      const d = await cloudflare.request({method:"POST",
        path:`/accounts/${accountId}/pages/projects/hagora-world/deployments`, body:form});
      return {id:d.result.id, url:d.result.url, stage:d.result.latest_stage};
    }""" % (json.dumps(manifest), json.dumps(branch))
    r = execute(code)
    print('deployment', branch, r)
    return r

ASSEMBLE_ONLY = sys.argv[1] if len(sys.argv) > 1 else None
missing = set() if ASSEMBLE_ONLY else check_missing([f['hash'] for f in all_files])
print(len(missing), 'missing of', len(all_files))
todo = [f for f in all_files if f['hash'] in missing] or ([f for f in all_files if len(f['data']) > 80000] if ASSEMBLE_ONLY else [])
small = [f for f in todo if len(f['data']) <= 80000]
large = [f for f in todo if len(f['data']) > 80000]
upload(small)

if large:
    print('large files via chunk assembly:', [(f['path'], len(f['data'])) for f in large])
    chunks = []
    for f in large:
        for i in range(0, len(f['data']), 45000):
            part = f['data'][i:i+45000]
            chunks.append({'path': f"/_up/{f['hash']}_{i//45000}.bin",
                           'hash': hashlib.sha256(part).hexdigest()[:32],
                           'ct': 'application/octet-stream', 'data': part})
    if ASSEMBLE_ONLY:
        base = ASSEMBLE_ONLY.rstrip('/')
    else:
        cmiss = check_missing([c['hash'] for c in chunks])
        upload([c for c in chunks if c['hash'] in cmiss])
        manifest = {f['path']: f['hash'] for f in all_files if f not in large}
        manifest.update({c['path']: c['hash'] for c in chunks})
        prev = deploy(manifest, 'upload')
        base = prev['url'].rstrip('/')
    import urllib.request
    for _ in range(30):
        try:
            urllib.request.urlopen(base + '/', timeout=10); break
        except Exception:
            time.sleep(5)
    for f in large:
        n = (len(f['data']) + 44999) // 45000
        code = """async () => { %s
          const parts = [];
          for (let i = 0; i < %d; i++) {
            const r = await fetch(%s + "/_up/%s_" + i + ".bin", {headers:{"User-Agent":"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36"}});
            if (!r.ok) return {error: "chunk " + i + " " + r.status};
            parts.push(new Uint8Array(await r.arrayBuffer()));
          }
          const total = parts.reduce((a, p) => a + p.length, 0);
          const buf = new Uint8Array(total); let off = 0;
          for (const p of parts) { buf.set(p, off); off += p.length; }
          let bin = "";
          for (let i = 0; i < buf.length; i += 32768)
            bin += String.fromCharCode.apply(null, buf.subarray(i, i + 32768));
          const payload = [{key: %s, value: btoa(bin),
            metadata: {contentType: %s}, base64: true}];
          const res = await fetch("https://api.cloudflare.com/client/v4/pages/assets/upload", {
            method:"POST", headers:{"Authorization":"Bearer "+jwt,"Content-Type":"application/json"},
            body: JSON.stringify(payload)});
          return {path:%s, bytes:total, status:res.status, body:(await res.text()).slice(0,200)};
        }""" % (TOKEN_JS, n, json.dumps(base), f['hash'],
                json.dumps(f['hash']), json.dumps(f['ct']), json.dumps(f['path']))
        r = execute(code)
        print('assembled', r)
        assert r.get('status') == 200 and r.get('bytes') == len(f['data']), r

final = deploy({f['path']: f['hash'] for f in all_files}, 'main')
print('DEPLOY DONE', final['url'])
