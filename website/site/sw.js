// عالم هجورة service worker — version 6f629c02b1ab
"use strict";
var VERSION = "6f629c02b1ab";
var SHELL = "hagora-shell-" + VERSION;
// Runtime cache is versioned too: activating a new SW deletes the old
// runtime cache, so runtime entries expire with each release instead
// of living forever.
var RUNTIME = "hagora-runtime-" + VERSION;
var RUNTIME_MAX = 400;
var PRECACHE = [
 "/",
 "/assets/site.css?v=f41d8a0f16",
 "/assets/site.js?v=a0e3e6c457",
 "/favicon.png",
 "/img/apple-touch-icon.png",
 "/img/icon-192.png",
 "/img/icon-512.jpg",
 "/img/icon-512.png",
 "/img/maskable-512.png",
 "/manifest.webmanifest",
 "/offline",
 "/play/",
 "/play/assets/game.css?v=3f187a1e",
 "/play/assets/game.js?v=533e26b7",
 "/play/assets/music/00.bin",
 "/play/assets/music/01.bin",
 "/play/assets/music/02.bin",
 "/play/assets/music/03.bin",
 "/play/assets/music/04.bin",
 "/play/assets/music/05.bin",
 "/play/assets/music/06.bin",
 "/play/assets/music/07.bin",
 "/play/assets/music/08.bin",
 "/play/assets/music/09.bin",
 "/play/assets/music/10.bin",
 "/play/assets/music/11.bin",
 "/play/assets/music/12.bin",
 "/play/assets/music/13.bin",
 "/play/assets/music/14.bin",
 "/play/assets/music/15.bin",
 "/play/assets/music/16.bin",
 "/play/assets/music/17.bin",
 "/play/assets/music/18.bin",
 "/play/assets/music/19.bin",
 "/play/assets/music/20.bin",
 "/play/assets/sfx/candy.mp3",
 "/play/assets/sfx/garden.mp3",
 "/play/assets/sfx/night.mp3",
 "/play/assets/sfx/snow.mp3",
 "/play/assets/sprites/00-base.webp",
 "/play/assets/sprites/00-blink.webp",
 "/play/assets/sprites/00-bored.webp",
 "/play/assets/sprites/00-dead.webp",
 "/play/assets/sprites/00-fear.webp",
 "/play/assets/sprites/00-happy.webp",
 "/play/assets/sprites/00-left.webp",
 "/play/assets/sprites/00-right.webp",
 "/play/assets/sprites/00-up.webp",
 "/play/assets/sprites/01-base.webp",
 "/play/assets/sprites/01-blink.webp",
 "/play/assets/sprites/01-bored.webp",
 "/play/assets/sprites/01-dead.webp",
 "/play/assets/sprites/01-fear.webp",
 "/play/assets/sprites/01-happy.webp",
 "/play/assets/sprites/01-left.webp",
 "/play/assets/sprites/01-right.webp",
 "/play/assets/sprites/01-up.webp",
 "/play/assets/sprites/02-base.webp",
 "/play/assets/sprites/02-blink.webp",
 "/play/assets/sprites/02-bored.webp",
 "/play/assets/sprites/02-fear.webp",
 "/play/assets/sprites/02-happy.webp",
 "/play/assets/sprites/02-left.webp",
 "/play/assets/sprites/02-right.webp",
 "/play/assets/sprites/02-up.webp",
 "/play/assets/sprites/03-blink.webp",
 "/play/assets/sprites/03-bored.webp",
 "/play/assets/sprites/03-dead.webp",
 "/play/assets/sprites/03-fear.webp",
 "/play/assets/sprites/03-happy.webp",
 "/play/assets/sprites/03-left.webp",
 "/play/assets/sprites/03-right.webp",
 "/play/assets/sprites/03-up.webp",
 "/play/assets/sprites/04-base.webp",
 "/play/assets/sprites/04-blink.webp",
 "/play/assets/sprites/04-bored.webp",
 "/play/assets/sprites/04-dead.webp",
 "/play/assets/sprites/04-fear.webp",
 "/play/assets/sprites/04-happy.webp",
 "/play/assets/sprites/04-left.webp",
 "/play/assets/sprites/04-right.webp",
 "/play/assets/sprites/04-up.webp",
 "/play/assets/sprites/05-base.webp",
 "/play/assets/sprites/05-blink.webp",
 "/play/assets/sprites/05-bored.webp",
 "/play/assets/sprites/05-dead.webp",
 "/play/assets/sprites/05-fear.webp",
 "/play/assets/sprites/05-happy.webp",
 "/play/assets/sprites/05-left.webp",
 "/play/assets/sprites/05-right.webp",
 "/play/assets/sprites/05-up.webp",
 "/play/assets/sprites/06-base.webp",
 "/play/assets/sprites/06-blink.webp",
 "/play/assets/sprites/06-bored.webp",
 "/play/assets/sprites/06-dead.webp",
 "/play/assets/sprites/06-fear.webp",
 "/play/assets/sprites/06-happy.webp",
 "/play/assets/sprites/06-left.webp",
 "/play/assets/sprites/06-right.webp",
 "/play/assets/sprites/06-up.webp",
 "/play/assets/sprites/07-base.webp",
 "/play/assets/sprites/07-blink.webp",
 "/play/assets/sprites/07-bored.webp",
 "/play/assets/sprites/07-dead.webp",
 "/play/assets/sprites/07-fear.webp",
 "/play/assets/sprites/07-happy.webp",
 "/play/assets/sprites/07-left.webp",
 "/play/assets/sprites/07-right.webp",
 "/play/assets/sprites/07-up.webp",
 "/play/assets/sprites/08-base.webp",
 "/play/assets/sprites/08-blink.webp",
 "/play/assets/sprites/08-bored.webp",
 "/play/assets/sprites/08-dead.webp",
 "/play/assets/sprites/08-fear.webp",
 "/play/assets/sprites/08-happy.webp",
 "/play/assets/sprites/08-left.webp",
 "/play/assets/sprites/08-right.webp",
 "/play/assets/sprites/08-up.webp",
 "/play/assets/sprites/09-base.webp",
 "/play/assets/sprites/09-blink.webp",
 "/play/assets/sprites/09-bored.webp",
 "/play/assets/sprites/09-dead.webp",
 "/play/assets/sprites/09-fear.webp",
 "/play/assets/sprites/09-happy.webp",
 "/play/assets/sprites/09-left.webp",
 "/play/assets/sprites/09-right.webp",
 "/play/assets/sprites/09-up.webp",
 "/play/assets/sprites/10-base.webp",
 "/play/assets/sprites/10-blink.webp",
 "/play/assets/sprites/10-bored.webp",
 "/play/assets/sprites/10-fear.webp",
 "/play/assets/sprites/10-happy.webp",
 "/play/assets/sprites/10-left.webp",
 "/play/assets/sprites/10-right.webp",
 "/play/assets/sprites/10-up.webp",
 "/play/assets/sprites/11-base.webp",
 "/play/assets/sprites/11-blink.webp",
 "/play/assets/sprites/11-bored.webp",
 "/play/assets/sprites/11-dead.webp",
 "/play/assets/sprites/11-fear.webp",
 "/play/assets/sprites/11-happy.webp",
 "/play/assets/sprites/11-left.webp",
 "/play/assets/sprites/11-right.webp",
 "/play/assets/sprites/11-up.webp",
 "/play/assets/sprites/12-base.webp",
 "/play/assets/sprites/12-blink.webp",
 "/play/assets/sprites/12-bored.webp",
 "/play/assets/sprites/12-dead.webp",
 "/play/assets/sprites/12-fear.webp",
 "/play/assets/sprites/12-happy.webp",
 "/play/assets/sprites/12-left.webp",
 "/play/assets/sprites/12-right.webp",
 "/play/assets/sprites/12-up.webp",
 "/play/assets/sprites/13-base.webp",
 "/play/assets/sprites/13-blink.webp",
 "/play/assets/sprites/13-bored.webp",
 "/play/assets/sprites/13-dead.webp",
 "/play/assets/sprites/13-fear.webp",
 "/play/assets/sprites/13-happy.webp",
 "/play/assets/sprites/13-left.webp",
 "/play/assets/sprites/13-right.webp",
 "/play/assets/sprites/13-up.webp",
 "/play/assets/sprites/14-base.webp",
 "/play/assets/sprites/14-blink.webp",
 "/play/assets/sprites/14-bored.webp",
 "/play/assets/sprites/14-dead.webp",
 "/play/assets/sprites/14-fear.webp",
 "/play/assets/sprites/14-happy.webp",
 "/play/assets/sprites/14-left.webp",
 "/play/assets/sprites/14-right.webp",
 "/play/assets/sprites/14-up.webp",
 "/play/assets/sprites/15-base.webp",
 "/play/assets/sprites/15-blink.webp",
 "/play/assets/sprites/15-bored.webp",
 "/play/assets/sprites/15-dead.webp",
 "/play/assets/sprites/15-fear.webp",
 "/play/assets/sprites/15-happy.webp",
 "/play/assets/sprites/15-left.webp",
 "/play/assets/sprites/15-right.webp",
 "/play/assets/sprites/15-up.webp",
 "/play/assets/sprites/16-base.webp",
 "/play/assets/sprites/16-blink.webp",
 "/play/assets/sprites/16-bored.webp",
 "/play/assets/sprites/16-dead.webp",
 "/play/assets/sprites/16-fear.webp",
 "/play/assets/sprites/16-happy.webp",
 "/play/assets/sprites/16-left.webp",
 "/play/assets/sprites/16-right.webp",
 "/play/assets/sprites/16-up.webp",
 "/play/assets/sprites/17-base.webp",
 "/play/assets/sprites/17-blink.webp",
 "/play/assets/sprites/17-bored.webp",
 "/play/assets/sprites/17-dead.webp",
 "/play/assets/sprites/17-fear.webp",
 "/play/assets/sprites/17-happy.webp",
 "/play/assets/sprites/17-left.webp",
 "/play/assets/sprites/17-right.webp",
 "/play/assets/sprites/17-up.webp",
 "/play/assets/sprites/18-base.webp",
 "/play/assets/sprites/18-blink.webp",
 "/play/assets/sprites/18-bored.webp",
 "/play/assets/sprites/18-dead.webp",
 "/play/assets/sprites/18-fear.webp",
 "/play/assets/sprites/18-happy.webp",
 "/play/assets/sprites/18-left.webp",
 "/play/assets/sprites/18-right.webp",
 "/play/assets/sprites/18-up.webp",
 "/play/assets/sprites/19-base.webp",
 "/play/assets/sprites/19-blink.webp",
 "/play/assets/sprites/19-bored.webp",
 "/play/assets/sprites/19-dead.webp",
 "/play/assets/sprites/19-fear.webp",
 "/play/assets/sprites/19-happy.webp",
 "/play/assets/sprites/19-left.webp",
 "/play/assets/sprites/19-right.webp",
 "/play/assets/sprites/19-up.webp",
 "/play/assets/sprites/20-base.webp",
 "/play/assets/sprites/20-blink.webp",
 "/play/assets/sprites/20-bored.webp",
 "/play/assets/sprites/20-dead.webp",
 "/play/assets/sprites/20-fear.webp",
 "/play/assets/sprites/20-happy.webp",
 "/play/assets/sprites/20-left.webp",
 "/play/assets/sprites/20-right.webp",
 "/play/assets/sprites/20-up.webp",
 "/play/assets/sprites/21-base.webp",
 "/play/assets/sprites/21-blink.webp",
 "/play/assets/sprites/21-bored.webp",
 "/play/assets/sprites/21-dead.webp",
 "/play/assets/sprites/21-fear.webp",
 "/play/assets/sprites/21-happy.webp",
 "/play/assets/sprites/21-left.webp",
 "/play/assets/sprites/21-right.webp",
 "/play/assets/sprites/21-up.webp",
 "/play/assets/sprites/22-base.webp",
 "/play/assets/sprites/22-blink.webp",
 "/play/assets/sprites/22-bored.webp",
 "/play/assets/sprites/22-dead.webp",
 "/play/assets/sprites/22-fear.webp",
 "/play/assets/sprites/22-happy.webp",
 "/play/assets/sprites/22-left.webp",
 "/play/assets/sprites/22-right.webp",
 "/play/assets/sprites/22-up.webp",
 "/play/assets/sprites/23-base.webp",
 "/play/assets/sprites/23-blink.webp",
 "/play/assets/sprites/23-bored.webp",
 "/play/assets/sprites/23-dead.webp",
 "/play/assets/sprites/23-fear.webp",
 "/play/assets/sprites/23-happy.webp",
 "/play/assets/sprites/23-left.webp",
 "/play/assets/sprites/23-right.webp",
 "/play/assets/sprites/23-up.webp",
 "/play/assets/sprites/24-blink.webp",
 "/play/assets/sprites/24-bored.webp",
 "/play/assets/sprites/24-dead.webp",
 "/play/assets/sprites/24-fear.webp",
 "/play/assets/sprites/24-happy.webp",
 "/play/assets/sprites/24-left.webp",
 "/play/assets/sprites/24-right.webp",
 "/play/assets/sprites/24-up.webp",
 "/play/assets/sprites/25-base.webp",
 "/play/assets/sprites/25-blink.webp",
 "/play/assets/sprites/25-bored.webp",
 "/play/assets/sprites/25-dead.webp",
 "/play/assets/sprites/25-fear.webp",
 "/play/assets/sprites/25-happy.webp",
 "/play/assets/sprites/25-left.webp",
 "/play/assets/sprites/25-right.webp",
 "/play/assets/sprites/25-up.webp",
 "/play/assets/sprites/26-base.webp",
 "/play/assets/sprites/26-blink.webp",
 "/play/assets/sprites/26-bored.webp",
 "/play/assets/sprites/26-dead.webp",
 "/play/assets/sprites/26-fear.webp",
 "/play/assets/sprites/26-happy.webp",
 "/play/assets/sprites/26-left.webp",
 "/play/assets/sprites/26-right.webp",
 "/play/assets/sprites/26-up.webp",
 "/play/assets/sprites/27-base.webp",
 "/play/assets/sprites/27-blink.webp",
 "/play/assets/sprites/27-bored.webp",
 "/play/assets/sprites/27-dead.webp",
 "/play/assets/sprites/27-fear.webp",
 "/play/assets/sprites/27-happy.webp",
 "/play/assets/sprites/27-left.webp",
 "/play/assets/sprites/27-right.webp",
 "/play/assets/sprites/27-up.webp",
 "/play/assets/sprites/28-base.webp",
 "/play/assets/sprites/28-blink.webp",
 "/play/assets/sprites/28-dead.webp",
 "/play/assets/sprites/28-fear.webp",
 "/play/assets/sprites/28-happy.webp",
 "/play/assets/sprites/28-left.webp",
 "/play/assets/sprites/28-right.webp",
 "/play/assets/sprites/28-up.webp",
 "/play/assets/sprites/29-base.webp",
 "/play/assets/sprites/29-blink.webp",
 "/play/assets/sprites/29-bored.webp",
 "/play/assets/sprites/29-dead.webp",
 "/play/assets/sprites/29-fear.webp",
 "/play/assets/sprites/29-happy.webp",
 "/play/assets/sprites/29-left.webp",
 "/play/assets/sprites/29-right.webp",
 "/play/assets/sprites/29-up.webp",
 "/play/assets/sprites/30-base.webp",
 "/play/assets/sprites/30-blink.webp",
 "/play/assets/sprites/30-bored.webp",
 "/play/assets/sprites/30-dead.webp",
 "/play/assets/sprites/30-fear.webp",
 "/play/assets/sprites/30-happy.webp",
 "/play/assets/sprites/30-left.webp",
 "/play/assets/sprites/30-right.webp",
 "/play/assets/sprites/30-up.webp",
 "/play/assets/sprites/31-base.webp",
 "/play/assets/sprites/31-blink.webp",
 "/play/assets/sprites/31-bored.webp",
 "/play/assets/sprites/31-dead.webp",
 "/play/assets/sprites/31-fear.webp",
 "/play/assets/sprites/31-happy.webp",
 "/play/assets/sprites/31-left.webp",
 "/play/assets/sprites/31-right.webp",
 "/play/assets/sprites/31-up.webp",
 "/play/assets/sprites/32-base.webp",
 "/play/assets/sprites/32-blink.webp",
 "/play/assets/sprites/32-bored.webp",
 "/play/assets/sprites/32-dead.webp",
 "/play/assets/sprites/32-fear.webp",
 "/play/assets/sprites/32-happy.webp",
 "/play/assets/sprites/32-left.webp",
 "/play/assets/sprites/32-right.webp",
 "/play/assets/sprites/32-up.webp",
 "/play/assets/sprites/33-base.webp",
 "/play/assets/sprites/33-blink.webp",
 "/play/assets/sprites/33-bored.webp",
 "/play/assets/sprites/33-dead.webp",
 "/play/assets/sprites/33-fear.webp",
 "/play/assets/sprites/33-happy.webp",
 "/play/assets/sprites/33-left.webp",
 "/play/assets/sprites/33-right.webp",
 "/play/assets/sprites/33-up.webp",
 "/play/assets/sprites/34-base.webp",
 "/play/assets/sprites/34-blink.webp",
 "/play/assets/sprites/34-bored.webp",
 "/play/assets/sprites/34-dead.webp",
 "/play/assets/sprites/34-fear.webp",
 "/play/assets/sprites/34-happy.webp",
 "/play/assets/sprites/34-left.webp",
 "/play/assets/sprites/34-right.webp",
 "/play/assets/sprites/34-up.webp",
 "/play/assets/sprites/35-base.webp",
 "/play/assets/sprites/35-blink.webp",
 "/play/assets/sprites/35-bored.webp",
 "/play/assets/sprites/35-dead.webp",
 "/play/assets/sprites/35-fear.webp",
 "/play/assets/sprites/35-happy.webp",
 "/play/assets/sprites/35-left.webp",
 "/play/assets/sprites/35-right.webp",
 "/play/assets/sprites/35-up.webp",
 "/play/assets/sprites/36-base.webp",
 "/play/assets/sprites/36-blink.webp",
 "/play/assets/sprites/36-bored.webp",
 "/play/assets/sprites/36-dead.webp",
 "/play/assets/sprites/36-fear.webp",
 "/play/assets/sprites/36-happy.webp",
 "/play/assets/sprites/36-left.webp",
 "/play/assets/sprites/36-right.webp",
 "/play/assets/sprites/36-up.webp",
 "/play/assets/sprites/37-blink.webp",
 "/play/assets/sprites/37-bored.webp",
 "/play/assets/sprites/37-dead.webp",
 "/play/assets/sprites/37-fear.webp",
 "/play/assets/sprites/37-happy.webp",
 "/play/assets/sprites/37-left.webp",
 "/play/assets/sprites/37-right.webp",
 "/play/assets/sprites/37-up.webp",
 "/play/assets/sprites/38-base.webp",
 "/play/assets/sprites/38-blink.webp",
 "/play/assets/sprites/38-bored.webp",
 "/play/assets/sprites/38-dead.webp",
 "/play/assets/sprites/38-fear.webp",
 "/play/assets/sprites/38-happy.webp",
 "/play/assets/sprites/38-left.webp",
 "/play/assets/sprites/38-right.webp",
 "/play/assets/sprites/38-up.webp",
 "/play/assets/sprites/39-base.webp",
 "/play/assets/sprites/39-blink.webp",
 "/play/assets/sprites/39-bored.webp",
 "/play/assets/sprites/39-dead.webp",
 "/play/assets/sprites/39-fear.webp",
 "/play/assets/sprites/39-happy.webp",
 "/play/assets/sprites/39-left.webp",
 "/play/assets/sprites/39-right.webp",
 "/play/assets/sprites/39-up.webp",
 "/play/assets/sprites/40-base.webp",
 "/play/assets/sprites/40-blink.webp",
 "/play/assets/sprites/40-bored.webp",
 "/play/assets/sprites/40-dead.webp",
 "/play/assets/sprites/40-fear.webp",
 "/play/assets/sprites/40-happy.webp",
 "/play/assets/sprites/40-left.webp",
 "/play/assets/sprites/40-right.webp",
 "/play/assets/sprites/40-up.webp",
 "/play/assets/sprites/42-base.webp",
 "/play/assets/sprites/42-blink.webp",
 "/play/assets/sprites/42-bored.webp",
 "/play/assets/sprites/42-dead.webp",
 "/play/assets/sprites/42-fear.webp",
 "/play/assets/sprites/42-happy.webp",
 "/play/assets/sprites/42-left.webp",
 "/play/assets/sprites/42-right.webp",
 "/play/assets/sprites/42-up.webp",
 "/play/assets/sprites/43-base.webp",
 "/play/assets/sprites/43-blink.webp",
 "/play/assets/sprites/43-bored.webp",
 "/play/assets/sprites/43-dead.webp",
 "/play/assets/sprites/43-fear.webp",
 "/play/assets/sprites/43-happy.webp",
 "/play/assets/sprites/43-left.webp",
 "/play/assets/sprites/43-right.webp",
 "/play/assets/sprites/43-up.webp",
 "/play/assets/sprites/44-base.webp",
 "/play/assets/sprites/44-blink.webp",
 "/play/assets/sprites/44-bored.webp",
 "/play/assets/sprites/44-dead.webp",
 "/play/assets/sprites/44-fear.webp",
 "/play/assets/sprites/44-happy.webp",
 "/play/assets/sprites/44-left.webp",
 "/play/assets/sprites/44-right.webp",
 "/play/assets/sprites/44-up.webp",
 "/play/assets/sprites/45-base.webp",
 "/play/assets/sprites/45-blink.webp",
 "/play/assets/sprites/45-bored.webp",
 "/play/assets/sprites/45-dead.webp",
 "/play/assets/sprites/45-fear.webp",
 "/play/assets/sprites/45-happy.webp",
 "/play/assets/sprites/45-left.webp",
 "/play/assets/sprites/45-right.webp",
 "/play/assets/sprites/45-up.webp",
 "/play/assets/sprites/46-base.webp",
 "/play/assets/sprites/46-blink.webp",
 "/play/assets/sprites/46-bored.webp",
 "/play/assets/sprites/46-dead.webp",
 "/play/assets/sprites/46-fear.webp",
 "/play/assets/sprites/46-happy.webp",
 "/play/assets/sprites/46-left.webp",
 "/play/assets/sprites/46-right.webp",
 "/play/assets/sprites/46-up.webp",
 "/play/assets/sprites/47-base.webp",
 "/play/assets/sprites/47-blink.webp",
 "/play/assets/sprites/47-bored.webp",
 "/play/assets/sprites/47-dead.webp",
 "/play/assets/sprites/47-fear.webp",
 "/play/assets/sprites/47-happy.webp",
 "/play/assets/sprites/47-left.webp",
 "/play/assets/sprites/47-right.webp",
 "/play/assets/sprites/47-up.webp",
 "/play/assets/sprites/48-base.webp",
 "/play/assets/sprites/48-blink.webp",
 "/play/assets/sprites/48-bored.webp",
 "/play/assets/sprites/48-dead.webp",
 "/play/assets/sprites/48-fear.webp",
 "/play/assets/sprites/48-happy.webp",
 "/play/assets/sprites/48-left.webp",
 "/play/assets/sprites/48-right.webp",
 "/play/assets/sprites/48-up.webp",
 "/play/assets/sprites/49-base.webp",
 "/play/assets/sprites/49-blink.webp",
 "/play/assets/sprites/49-bored.webp",
 "/play/assets/sprites/49-dead.webp",
 "/play/assets/sprites/49-fear.webp",
 "/play/assets/sprites/49-happy.webp",
 "/play/assets/sprites/49-left.webp",
 "/play/assets/sprites/49-right.webp",
 "/play/assets/sprites/49-up.webp",
 "/play/assets/sprites/50-base.webp",
 "/play/assets/sprites/50-blink.webp",
 "/play/assets/sprites/50-bored.webp",
 "/play/assets/sprites/50-dead.webp",
 "/play/assets/sprites/50-fear.webp",
 "/play/assets/sprites/50-happy.webp",
 "/play/assets/sprites/50-left.webp",
 "/play/assets/sprites/50-right.webp",
 "/play/assets/sprites/50-up.webp",
 "/play/assets/sprites/51-base.webp",
 "/play/assets/sprites/51-blink.webp",
 "/play/assets/sprites/51-bored.webp",
 "/play/assets/sprites/51-dead.webp",
 "/play/assets/sprites/51-fear.webp",
 "/play/assets/sprites/51-happy.webp",
 "/play/assets/sprites/51-left.webp",
 "/play/assets/sprites/51-right.webp",
 "/play/assets/sprites/51-up.webp",
 "/play/assets/sprites/52-base.webp",
 "/play/assets/sprites/52-blink.webp",
 "/play/assets/sprites/52-bored.webp",
 "/play/assets/sprites/52-dead.webp",
 "/play/assets/sprites/52-fear.webp",
 "/play/assets/sprites/52-happy.webp",
 "/play/assets/sprites/52-left.webp",
 "/play/assets/sprites/52-right.webp",
 "/play/assets/sprites/52-up.webp",
 "/privacy",
 "/pwa.js",
 "/video/captions-ar.vtt",
 "/video/captions-de.vtt",
 "/video/captions-en.vtt",
 "/video/captions-fr.vtt",
 "/video/captions-tr.vtt",
 "/video/poster.jpg"
];

self.addEventListener("install", function (e) {
  // Precache everything (all sprite expressions, SFX, music) so the
  // first install works fully offline. Batched + per-file tolerant:
  // one failed file must not abort the whole install. Deliberately NO
  // skipWaiting here: the page shows an update banner and only asks
  // to activate when the player accepts (never mid-game).
  e.waitUntil(
    caches.open(SHELL).then(function (cache) {
      var i = 0;
      var failed = [];
      function batch2() {
        var slice = PRECACHE.slice(i, i + 24);
        i += 24;
        if (!slice.length) return Promise.resolve();
        return Promise.all(slice.map(function (url) {
          return cache.add(url).catch(function () { failed.push(url); });
        })).then(batch2);
      }
      return batch2().then(function () {
        if (!failed.length) return null;
        // Surface + retry once (v8.0): failures are no longer
        // silently swallowed; a second pass fixes transient drops.
        console.warn("Hagora precache failed, retrying:", failed);
        var retry = failed.slice(); failed = [];
        return Promise.all(retry.map(function (url) {
          return cache.add(url).catch(function () { failed.push(url); });
        })).then(function () {
          if (failed.length)
            console.warn("Hagora precache still missing:", failed);
        });
      });
    })
  );
});

self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  e.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true })
      .then(function (list) {
        for (var i = 0; i < list.length; i++) {
          if (list[i].url.indexOf("/play/") >= 0 && "focus" in list[i]) {
            return list[i].focus();
          }
        }
        return clients.openWindow("/play/?daily=1");
      })
  );
});

self.addEventListener("message", function (e) {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return (k !== SHELL && k !== RUNTIME) ? caches.delete(k) : null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function trimRuntime() {
  caches.open(RUNTIME).then(function (cache) {
    cache.keys().then(function (keys) {
      var excess = keys.length - RUNTIME_MAX;
      for (var i = 0; i < excess; i++) cache.delete(keys[i]);
    });
  });
}

function cachePut(cacheName, req, res) {
  if (res && res.ok) {
    var copy = res.clone();
    // Store under the bare pathname so versioned (?v=hash) requests
    // still match offline after a cache loss.
    var key = typeof req === "string" ? req : new URL(req.url).pathname;
    caches.open(cacheName).then(function (c) {
      c.put(key, copy).then(function () {
        if (cacheName === RUNTIME) trimRuntime();
      });
    });
  }
  return res;
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // The update feed and the SW itself: network only, never cached.
  // Video: poster/captions are precached; the mp4 itself is
  // runtime-cached after a full watch so it replays offline.
  // Range requests go to the network (partial responses must not
  // enter the cache). Note (v8.11 audit): Cloudflare Pages may
  // ignore Range and answer 200 with the whole file; that is a
  // platform behaviour we cannot change from here.
  if (url.pathname.indexOf("/video/") === 0) {
    if (req.headers.get("range")) { e.respondWith(fetch(req)); return; }
    e.respondWith(
      caches.match(req, { ignoreSearch: true }).then(function (cached) {
        return cached || fetch(req).then(function (res) {
          return cachePut(RUNTIME, req, res);
        });
      })
    );
    return;
  }
  if (url.pathname === "/version.json" || url.pathname === "/sw.js") {
    e.respondWith(fetch(req));
    return;
  }

  // Pages: stale-while-revalidate with offline fallback. Cache key is
  // the bare pathname, so ?lang=en and Arabic share one HTML entry
  // (language is applied by JS) instead of mixing/staling per query.
  if (req.mode === "navigate") {
    var key = url.pathname;
    e.respondWith(
      caches.match(key).then(function (cached) {
        var network = fetch(req).then(function (res) {
          return cachePut(SHELL, key, res);
        }).catch(function () {
          return cached || caches.match("/offline");
        });
        return cached || network;
      })
    );
    return;
  }

  // Sprites / sfx / music / images: cache-first (precached at install;
  // anything new goes to the versioned, size-capped runtime cache).
  if (/\.(webp|png|jpg|mp3|bin)$/.test(url.pathname)) {
    e.respondWith(
      caches.match(req, { ignoreSearch: true }).then(function (cached) {
        return cached || fetch(req).then(function (res) {
          return cachePut(RUNTIME, req, res);
        }).catch(function (err) {
          var m = url.pathname.match(/^(\/play\/assets\/sprites\/\d+)-\w+\.webp$/);
          if (m) return caches.match(m[1] + "-base.webp", { ignoreSearch: true });
          throw err;
        });
      })
    );
    return;
  }

  // JS/CSS/manifest/pwa.js: exact-version cache match (the ?v=hash
  // is part of the identity; serving a previous version's code to a
  // new page wedges the loader). Network fills misses; the
  // ignoreSearch match is only an offline fallback.
  e.respondWith(
    caches.match(req).then(function (cached) {
      if (cached) {
        fetch(req).then(function (res) {
          return cachePut(SHELL, req, res);
        }).catch(function () {});
        return cached;
      }
      return fetch(req).then(function (res) {
        return cachePut(SHELL, req, res);
      }).catch(function (err) {
        return caches.match(req, { ignoreSearch: true }).then(
          function (fallback) {
            if (fallback) return fallback;
            throw err;
          });
      });
    })
  );
});
