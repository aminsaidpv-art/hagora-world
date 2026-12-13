#!/usr/bin/env python3
"""Deploy site/ uploading ONLY the files named on the command line
(relative to site/), reusing already-uploaded assets for the rest.
Batches several files per Cloudflare execute call (payload kept under
the connector arg limit) to minimize approval cards:
~1 call per 70KB of changed files + 1 for the deployment manifest."""
import os, json, base64, hashlib, mimetypes, subprocess, sys
SITE = '/home/hatch/workspace/hagora-website/site'
changed = sys.argv[1:]
assert changed, 'name changed files, e.g. play/assets/game-0.js'
manifest = {}
for root, dirs, fs in os.walk(SITE):
    for f in fs:
        p = os.path.join(root, f)
        rel = '/' + os.path.relpath(p, SITE)
        manifest[rel] = hashlib.sha256(open(p, 'rb').read()).hexdigest()[:32]

def execute(code):
    assert len(code) < 110000, len(code)
    r = subprocess.run(['/opt/hatch/bin/cloudflare', 'execute', '--arguments-json',
                        json.dumps({'code': code})],
                       capture_output=True, text=True, timeout=600)
    if r.returncode != 0:
        print('EXEC FAIL', r.stdout[:500], r.stderr[:500]); sys.exit(1)
    d = json.loads(r.stdout.strip())
    return json.loads(d['content'][0]['text']) if d.get('content') else d

TOKEN_JS = 'const t = await cloudflare.request({method:"GET", path:`/accounts/${accountId}/pages/projects/hagora-world/upload-token`}); const jwt = t.result.jwt;'

# group changed files into batches whose base64 payload fits one call
batches, cur, cur_len = [], [], 0
for rel in changed:
    data = open(os.path.join(SITE, rel), 'rb').read()
    ct = mimetypes.guess_type(rel)[0] or 'application/octet-stream'
    if rel.endswith('.webp'): ct = 'image/webp'
    if rel.endswith('.webmanifest'): ct = 'application/manifest+json'
    item = {'key': manifest['/' + rel],
            'value': base64.b64encode(data).decode(),
            'metadata': {'contentType': ct}, 'base64': True}
    n = len(item['value']) + 200
    if cur and cur_len + n > 95000:
        batches.append(cur); cur, cur_len = [], 0
    cur.append((rel, item)); cur_len += n
if cur: batches.append(cur)

for batch in batches:
    payload = json.dumps([item for _, item in batch])
    code = """async () => { %s
      const res = await fetch("https://api.cloudflare.com/client/v4/pages/assets/upload", {
        method:"POST", headers:{"Authorization":"Bearer "+jwt,"Content-Type":"application/json"},
        body: JSON.stringify(%s)});
      return {status:res.status, body:(await res.text()).slice(0,200)};
    }""" % (TOKEN_JS, payload)
    r = execute(code)
    print('uploaded', [rel for rel, _ in batch], r)
    assert r['status'] == 200, r

code = """async () => {
  const form = new FormData();
  form.append("manifest", JSON.stringify(%s));
  form.append("branch", "main");
  const d = await cloudflare.request({method:"POST",
    path:`/accounts/${accountId}/pages/projects/hagora-world/deployments`, body:form});
  return {id:d.result.id, url:d.result.url, stage:d.result.latest_stage};
}""" % json.dumps(manifest)
r = execute(code)
print('DEPLOY DONE', r)
