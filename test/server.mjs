// Probeserver ohne Supabase: node test/server.mjs, dann http://localhost:8123 öffnen
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { antwort } from '../dienst.js';
const G = new Map(), F = new Map(), root = new URL('..', import.meta.url).pathname, cl = x => structuredClone(x);
const db = { load: async c => G.has(c) ? cl(G.get(c)) : null, create: async (c, S) => { G.set(c, { state: cl(S), v: 0, prev: [] }); }, save: async (c, S, v, prev) => { const r = G.get(c); if (!r || r.v !== v) return false; G.set(c, { state: cl(S), v: S.v, prev: prev ? cl(prev) : r.prev }); return true; }, del: async c => { G.delete(c); }, photo: async (c, i) => F.get(c + i), setPhoto: async (c, i, d) => { d ? F.set(c + i, d) : F.delete(c + i); } };
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png' };
http.createServer((q, r) => {
  if (q.method === 'POST') { let b = ''; q.on('data', d => b += d); q.on('end', async () => { const [s, o] = await antwort(b, db, () => {}); r.writeHead(s, { 'Content-Type': 'application/json' }); r.end(JSON.stringify(o)); }); return; }
  let p = path.normalize(decodeURIComponent(q.url.split('?')[0])); if (p === '/') p = '/index.html'; if (p === '/config.js') { r.writeHead(200, { 'Content-Type': T.js }); return r.end("export const API='';export const KEY='x';"); }
  fs.readFile(root + p, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': T[p.split('.').pop()] || 'text/plain' }); r.end(e ? '' : d); });
}).listen(8123);
