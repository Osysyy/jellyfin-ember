// Try the theme on a real Jellyfin server without changing anything there:
//   node preview.mjs                                          Jellyfin's public demo (user "demo", no password)
//   JELLYFIN_URL=http://192.168.1.10:8096 node preview.mjs    your own server
// Then open http://localhost:8788/web/. Every request is passed on, with the theme added the way the README installs it.
// MODE=css shows the CSS-only install.
import http from 'node:http';
import https from 'node:https';
import { readFile } from 'node:fs/promises';

const TARGET = new URL(process.env.JELLYFIN_URL || 'https://demo.jellyfin.org/stable');
const BASE = TARGET.pathname.replace(/\/$/, ''), SECURE = TARGET.protocol === 'https:';
const PORT = Number(process.env.PORT || 8788), FULL = process.env.MODE !== 'css';
const FILES = { '/ember/ember.css': ['dist/ember.css', 'text/css'], '/ember/ember.js': ['dist/ember.js', 'text/javascript'], '/audit.js': ['src/audit.js', 'text/javascript'] };
const CUSTOM_CSS = '@import url("/ember/ember.css");';
const SCRIPT = `<script>const s = document.createElement('script'); s.src = '/ember/ember.js'; document.head.append(s);</script>`;

const pass = (req, more) => (SECURE ? https : http).request({
  host: TARGET.hostname, port: TARGET.port || (SECURE ? 443 : 80), method: req.method, path: BASE + req.url,
  headers: { ...req.headers, host: TARGET.host, origin: TARGET.origin, referer: TARGET.href, ...more }
});

http.createServer(async (req, res) => {
  const url = req.url.split('?')[0];
  const send = (type, body) => { res.writeHead(200, { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store' }); res.end(body); };
  if (FILES[url]) return send(FILES[url][1], await readFile(new URL(FILES[url][0], import.meta.url)));
  if (/^\/Branding\/Css(\.css)?$/i.test(url)) return send('text/css', CUSTOM_CSS);
  if (/^\/Branding\/Configuration$/i.test(url)) return send('application/json', JSON.stringify({ CustomCss: CUSTOM_CSS, SplashscreenEnabled: false }));

  const page = url === '/web/' || url === '/web/index.html';
  const up = pass(req, page ? { 'accept-encoding': 'identity' } : {});
  up.on('response', (r) => {
    if (!page || r.statusCode !== 200) { res.writeHead(r.statusCode, r.headers); return r.pipe(res); }
    const parts = [];
    r.on('data', (d) => parts.push(d));
    r.on('end', () => send('text/html', Buffer.concat(parts).toString('utf8').replace('</body>', `${FULL ? SCRIPT : ''}</body>`)));
  });
  up.on('error', () => { if (!res.headersSent) res.writeHead(502); res.end(); });
  res.on('close', () => up.destroy());
  req.pipe(up);
}).on('upgrade', (req, sock, head) => {
  const up = pass(req);
  up.on('upgrade', (r, there, first) => {
    sock.write(`HTTP/1.1 101 Switching Protocols\r\n${Object.entries(r.headers).map(([k, v]) => `${k}: ${v}`).join('\r\n')}\r\n\r\n`);
    if (first.length) sock.write(first);
    if (head.length) there.write(head);
    there.pipe(sock); sock.pipe(there);
    there.on('error', () => sock.destroy()); sock.on('error', () => there.destroy());
  });
  up.on('response', () => sock.destroy());
  up.on('error', () => sock.destroy());
  up.end();
}).listen(PORT, '127.0.0.1', () => console.log(`Ember on ${TARGET.href}: http://localhost:${PORT}/web/`));
