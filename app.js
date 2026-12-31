import { API, KEY } from './config.js';
import { THEMEN, RESSORT, setze } from './karten.js';
import { SPRUCH, FIGUR, UNTER, PAPIERKORB } from './texte.js';
import { MIN, CFG, rundenVon } from './engine.js';
import * as T from './ton.js';
import { mops, haken, knuell } from './zeichnung.js';
import { REDAKTION, DRUCK, ABSPANN, MOPSBILD, FIGUREN } from './bilder.js';

const $ = s => document.querySelector(s), app = $('#app'), dlg = $('#dlg');
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('sz-' + k)); localStorage.setItem('sz-' + k, JSON.stringify(v)); } catch { return null; } };
const token = () => [...crypto.getRandomValues(new Uint8Array(24))].map(x => x.toString(16).padStart(2, '0')).join('');
const base = location.origin + location.pathname.replace(/index\.html$/, '');
const mz = (n, a, b) => `${n} ${n === 1 ? a : b}`;

let role = null, code = null, tok = null, V = null, off = 0, chan = null, busy = false, gone = false, ui = {};
const now = () => Date.now() + off;

/* ---------- Verbindung ---------- */
async function api(m) {
  const r = await fetch(API + '/functions/v1/schundblatt', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify({ code, tok, ...m }) }).catch(() => { throw new Error('Keine Verbindung zum Server.'); });
  const j = await r.json().catch(() => ({ error: 'Keine Verbindung zum Server.' })); if (j.error) throw new Error(j.error); return j;
}
function toast(x) { const t = $('#toast'); t.textContent = x; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 3200); }
let syncing = false, again = false;
async function sync(force) {
  if (!code || gone) return; if (syncing) { again = true; return; } syncing = true; const c = code;
  try { const j = await api({ a: 'view', board: role === 'board', since: force || !V ? undefined : V.v }); if (c === code) { if (!j.same) take(j); else off = j.now - Date.now(); } }
  catch (e) { if (/gibt es nicht mehr/.test(e.message)) closed(); else if (!V) { app.dataset.k = 'fehler'; app.innerHTML = `<main><h1>Keine Verbindung</h1><p>${esc(e.message)}</p><div class="row"><button class="go" data-a="retry">Noch einmal</button><button data-a="home">Zum Start</button></div></main>`; } }
  syncing = false; if (again) { again = false; sync(); }
}
function take(j) { if (V && j.v < V.v && j.who === V.who) return; if (j.now) off = j.now - Date.now(); const o = V; V = j; if (j.used) store('used', j.used); render(o); }
async function send(m) { if (busy) return false; busy = true; app.classList.add('busy'); try { const j = await api(m); if (j.closed) closed(); else take(j); return true; } catch (e) { toast(e.message); if (/gibt es nicht mehr/.test(e.message)) closed(); else sync(true); return false; } finally { busy = false; app.classList.remove('busy'); } }
const host = (d, x = {}) => send({ a: 'host', do: d, ...x }), act = (d, x = {}) => send({ a: 'act', do: d, rd: V.rd, ...x });
function closed() { gone = true; V = null; T.stop(); credStop(); if (dlg.open) dlg.close(); try { localStorage.removeItem('sz-last'); } catch { } app.dataset.k = 'ende'; document.body.className = 'quiet'; app.innerHTML = '<main><h1>Die Redaktion ist geschlossen</h1><p>Alle Fotos und Schlagzeilen dieses Spiels wurden gelöscht.</p><div><button class="go" data-a="home">Zum Start</button></div></main>'; }
let sb = null;
function connect() {
  history.replaceState(null, '', base + '?c=' + code + (role === 'board' ? '&t=1' : '')); store('last', { code, role }); gone = false; V = null; ui = {}; sync(true);
  if (KEY !== 'x') try { sb = sb || window.supabase.createClient(API, KEY, { auth: { persistSession: false } }); if (chan) sb.removeChannel(chan); chan = sb.channel('sz:' + code).on('broadcast', { event: 'v' }, p => p.payload?.closed ? closed() : sync()).subscribe(); } catch { /* Abfrage im Takt reicht als Ersatz */ }
  navigator.wakeLock?.request('screen').catch(() => {});
}
setInterval(() => { if (!document.hidden) sync(); }, KEY === 'x' ? 500 : 4000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && code) { sync(); navigator.wakeLock?.request('screen').catch(() => {}); } });
function myTok() { const a = store('tok') || {}; if (!a[code]) { a[code] = token(); const k = Object.keys(a); if (k.length > 12) delete a[k[0]]; store('tok', a); } return a[code]; }

/* ---------- Bausteine ---------- */
const P = id => V.P.find(p => p.id === id) || { id, n: 'Jemand', ph: 0 }, nm = id => esc(P(id).n);
const und = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' und ' + a.at(-1);
const pics = {}, want = new Set();
function photo(p, cls = 'ph') {
  const k = code + p.id + '-' + p.ph; if (p.ph && pics[k]) return `<img class="${cls}" src="${pics[k]}" alt="">`;
  if (p.ph && !want.has(k)) { want.add(k); api({ a: 'photo', id: p.id }).then(j => { if (j.data?.startsWith('data:image/jpeg')) { pics[k] = j.data; if (V) render(V); } }).catch(() => want.delete(k)); }
  const c = ['#d8482f', '#1c8f86', '#b57a12', '#4d57c4', '#4f8a35', '#a63f86'][[...p.n].reduce((a, c) => a + c.charCodeAt(0), 0) % 6];
  return `<svg class="${cls}" viewBox="0 0 60 60" aria-hidden="true"><path fill="${c}" d="M0 0h60v60H0z"/><path d="M30 11a12.500 13 0 0 1 0 26 12.500 13 0 0 1 0-26zM8 60q1-21 22-21t22 21z" fill="#17181c"/><text x="30" y="31" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="Barlow,sans-serif">${esc([...p.n.replace(/^Bot /, '')][0]?.toUpperCase())}</text></svg>`;
}
const qr = () => { const q = window.qrcode(0, 'M'); q.addData(base + '?c=' + code); q.make(); return `<div class="qr">${q.createSvgTag({ scalable: true, margin: 0 })}</div>`; };
const last = {};
function put(id, html) { const e = document.getElementById(id); if (!e || last[id] === html) return false; const f = document.activeElement, fi = f?.id, s = f?.selectionStart, val = f?.value; last[id] = html; const T0 = [...e.querySelectorAll('input[type=text],textarea')].map(x => [x.id, x.value]); e.innerHTML = html; T0.forEach(([i, v]) => { const n = document.getElementById(i); if (n && v) n.value = v; }); if (fi && fi !== id) { const n = document.getElementById(fi); if (n && e.contains(n)) { if (n.type === 'text' || n.tagName === 'TEXTAREA') n.value = val; n.focus(); try { n.setSelectionRange(s, s); } catch { } } } return true; }
function shell(k, html) { if (app.dataset.k === k) return; app.dataset.k = k; for (const i in last) if (i !== 'dlgin') delete last[i]; app.innerHTML = html; hoch(); }
// Nur <main> scrollt, nie die ganze Seite. Sonst verrutschen auf dem iPad Balken und Satz
function hoch() { const m = $('main'); if (m) m.scrollTop = 0; scrollTo(0, 0); }
// Nach dem Schließen der Tastatur lässt iOS die Seite manchmal verschoben stehen
document.addEventListener('focusout', () => setTimeout(() => { if (!/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '')) scrollTo(0, 0); }, 120));
let wecker;
const aufgedeckt = () => V.ph === 'erg' && now() >= V.res.ende;
function render(o) {
  if (gone || !V) return;
  if (o && o.who === 'host' && V.who !== 'host' && role !== 'board') toast('Jemand anderes leitet jetzt das Spiel.');
  if (o && o.q && V.q && o.ph === 'legen' && V.ph === 'legen' && o.q.id !== V.q.id && o.rd === V.rd) toast('Neuer Satz. Der alte wurde übersprungen.');
  // Während der Auszählung gilt der alte Punktestand, sonst wäre das Urteil verraten
  if (V.ph === 'erg' && !aufgedeckt()) V.P?.forEach(p => { p.kw ??= p.k; p.k = ui.ks?.[p.id] ?? ''; }); else if (V.P) { V.P.forEach(p => { if (p.kw != null) p.k = p.kw; }); ui.ks = Object.fromEntries(V.P.map(p => [p.id, p.k])); }
  clearTimeout(wecker); if (V.ph === 'erg' && !aufgedeckt()) wecker = setTimeout(() => V && render(V), V.res.ende - now() + 30);
  const br = role === 'board' || (ui.schau && V.who === 'host' && V.ph === 'credits');
  document.body.className = br ? 'gross ' + V.ph : 'quiet'; kulisse(br);
  if (V.ph !== 'credits') { credStop(); ui.schau = false; }
  if (V.who === 'gast') guest(); else if (br) board(o); else spieler(o);
  dialog(); uhr();
}
function kulisse(br) {
  const s = $('#scene'), L = !br ? REDAKTION.slice(0, 1) : V?.ph === 'credits' ? ABSPANN : V?.ph === 'erg' && DRUCK.length ? DRUCK : REDAKTION, src = L.length ? L[(V?.rd || 0) % L.length] : '';
  // Alle Bilder liegen geladen übereinander und blenden weich um. Handys laden nur eines
  if (REDAKTION.length) for (const u of br ? [...REDAKTION, ...DRUCK, ...ABSPANN] : [REDAKTION[0]]) if (!s.querySelector(`[src="${u}"]`)) { const i = new Image(); i.src = u; i.alt = ''; s.append(i); }
  s.querySelectorAll('img').forEach(i => i.classList.toggle('da', i.getAttribute('src') === src)); s.classList.toggle('gemalt', !!REDAKTION.length); s.dataset.b = V?.ph === 'credits' ? 'abspann' : V?.ph === 'erg' ? 'druck' : V?.ph || 'start';
}
// Restzeit. Läuft sie ab, schließt das Gerät der Leitung die Abstimmung
function uhr() { const l = V?.tm && V.ph === 'legen' ? Math.max(0, Math.ceil((V.tm - now()) / 1000)) : null; document.querySelectorAll('.uhr').forEach(e => { e.textContent = l == null ? '' : `${Math.floor(l / 60)}:${String(l % 60).padStart(2, '0')}`; e.classList.toggle('knapp', l != null && l < 11); }); if (l === 0 && V.who === 'host' && !busy && uhr.k !== V.tm) { uhr.k = V.tm; host('zeit', { rd: V.rd }); } }
setInterval(uhr, 500);

/* ---------- Start und Beitritt ---------- */
function home() {
  role = code = tok = V = null; gone = false; ui = {}; credStop(); T.stop(); history.replaceState(null, '', base); document.body.className = 'quiet'; const l = store('last'); kulisse(); app.dataset.k = 'home';
  app.innerHTML = `<main class="start"><div class="marke"><h1 class="logo">Schundblatt</h1><p>Unabhängig, unseriös, unverantwortlich. Wer legt die beste Schlagzeile?</p></div>
  ${l ? `<div class="pan"><h3>Letztes Spiel: ${esc(l.code)}</h3><div><button class="go" data-a="resume">Weiterspielen</button></div></div>` : ''}
  <div class="pan"><h3>Mitspielen</h3><input type="text" id="code" autocapitalize="characters" autocomplete="off" maxlength="6" placeholder="Code, z. B. K7MWQ2" aria-label="Spielcode"><div class="row"><button class="${l ? '' : 'go'}" data-a="joincode">Beitreten</button><button data-a="boardcode">Als großer Bildschirm</button></div></div>
  <div class="pan"><h3>Neues Spiel</h3><p class="soft">Du leitest und kannst selbst mitspielen. Dein Gerät verrät nicht, wer was geschrieben hat.</p><div><button data-a="create">Spiel eröffnen</button></div></div></main>`;
}
const DATENSCHUTZ = 'Nur diese Runde sieht das Foto. Es wird gelöscht, sobald das Spiel beendet wird, spätestens nach etwa sieben Stunden ohne Aktivität. Dein Handy merkt sich Name und Foto fürs nächste Mal.';
function formular(knopf) {
  if (ui.name == null) { const i = store('ich') || {}; ui.name = i.n || ''; ui.photo = i.photo || null; }
  return `<label for="name"><h3>Wie heißt du?</h3></label><input type="text" id="name" maxlength="16" autocomplete="given-name" value="${esc(ui.name)}"><div class="row">${ui.photo ? `<img class="ph" src="${ui.photo}" alt="Dein Foto">` : ''}<button data-a="snap">${ui.photo ? 'Neues Foto' : 'Foto aufnehmen'}</button><button data-a="gal">Aus Fotos wählen</button>${ui.photo ? '<button class="leise" data-a="nophoto">Ohne Foto</button>' : ''}</div><p class="soft klein">${DATENSCHUTZ}</p><div><button class="go" data-a="enter">${knopf}</button></div>`;
}
function guest() {
  const run = V.ph !== 'lobby'; shell('gast', '<main><h1 class="logo">Schundblatt</h1><div id="g" class="stapel"></div></main>');
  if (V.pending) return put('g', '<div class="pan"><h3>Einen Moment</h3><p>Die Leitung muss bestätigen, dass du es bist.</p></div>');
  put('g', `<div class="pan">${formular(run ? 'Noch dazukommen' : 'Beitreten')}</div>${run && V.names.length ? `<div class="pan"><h3>Warst du schon dabei?</h3><p class="soft">Tippe auf deinen Namen. Die Leitung bestätigt dich dann.</p><div class="row">${V.names.map(n => `<button data-a="back" data-v="${esc(n)}">${esc(n)}</button>`).join('')}</div></div>` : ''}`);
}
const fileIn = document.createElement('input'); fileIn.type = 'file'; fileIn.accept = 'image/*'; fileIn.id = 'cam'; fileIn.hidden = true; document.body.append(fileIn);
function kamera(selfie, id) { ui.pfor = id || null; if (selfie) fileIn.setAttribute('capture', 'user'); else fileIn.removeAttribute('capture'); fileIn.click(); }
fileIn.onchange = async () => {
  const f = fileIn.files[0]; fileIn.value = ''; if (!f) return;
  try {
    const u = URL.createObjectURL(f), i = new Image(); await new Promise((a, b) => { i.onload = a; i.onerror = b; i.src = u; }); const s = Math.min(i.naturalWidth, i.naturalHeight), c = document.createElement('canvas'); c.width = c.height = 260; c.getContext('2d').drawImage(i, (i.naturalWidth - s) / 2, (i.naturalHeight - s) / 3, s, s, 0, 0, 260, 260); URL.revokeObjectURL(u); const data = c.toDataURL('image/jpeg', .78);
    if (ui.pfor) { const id = ui.pfor; ui.pfor = null; if (await send({ a: 'setphoto', id, data })) toast('Foto gespeichert'); return; }
    ui.photo = data; store('ich', { ...(store('ich') || {}), photo: data }); if (V?.me) { if (await send({ a: 'setphoto', data })) toast('Foto gespeichert'); } else render(V);
  } catch { toast('Das Foto konnte nicht gelesen werden.'); }
};

/* ---------- Handy: Spielen und Leiten ---------- */
const H = () => V.who === 'host';
const STUFE = { 1: ['Harmlos', 'Albern. Geht auch mit Oma und Kindern.'], 2: ['Frech', 'Derb und peinlich, aber nichts Eindeutiges.'], 3: ['Ab 18', 'Unanständig, nur für Erwachsene.'] };
// Satz als HTML: Gefülltes wird markiert, Leeres zum Balken
const satz = t => esc(t).replace(/\u0001/g, '<mark>').replace(/\u0002/g, '</mark>').replace(/\u0003/g, '<i class="luecke"></i>');
// Nur das Eingesetzte. Beim Auswählen steht der Satz einmal oben, das liest sich viel schneller
const fuellung = t => (t.match(/\u0001[^\u0002]*/g) || []).map(x => esc(cap(x.slice(1)))).join(' <i class="plus">+</i> ');
const ressort = () => RESSORT[V.q.r] || 'Titelseite';
const cap = t => t[0].toUpperCase() + t.slice(1);
// Zustand der Eingabe, getrennt für mich und für Personen ohne Handy
const Z = w => { const k = V.rd + V.ph + V.q?.id, z = (ui.z ||= {})[w]; return z?.k === k ? z : (ui.z[w] = { k, sel: [], jt: '' }); };
const ich = w => w ? V.fuer[w] : V.me;
const tu = (w, d, x = {}) => w ? host('for', { id: w, was: d, rd: V.rd, ...x }) : act(d, x);
function spieler() {
  shell('sp', `<main class="${H() ? 'leitet' : ''}"><div id="oben"></div><div id="mitte" class="stapel"></div></main><div id="leiste"></div>`); $('main').classList.toggle('leitet', H());
  put('oben', `<header class="kopfzeile"><b class="logo">Schundblatt</b>${V.ph !== 'lobby' && V.ph !== 'credits' ? `<span>${V.rd} von ${V.max}</span>` : ''}<span class="uhr"></span>${V.me ? `<span class="ich">${photo(P(V.me.id))}${V.ph !== 'lobby' && P(V.me.id).k !== '' ? `<b>${P(V.me.id).k}</b>` : ''}</span>` : ''}</header>`);
  const k = V.rd + V.ph + (V.q?.id || ''); if (ui.k !== k) { ui.k = k; ui.sure = null; hoch(); }
  put('mitte', { lobby, legen: legenH, lesen: lesenH, wahl: wahlH, erg: ergH, credits: finale }[V.ph]() + uebernahme()); put('leiste', H() ? leiste() : '');
}
// Jeder kann die Leitung übernehmen, falls das leitende Gerät weg ist. Zweimal tippen, damit es nicht aus Versehen passiert
const uebernahme = () => H() || !V.me ? '' : V.ph === 'credits' ? `<div class="pan"><h3>Noch eine Runde?</h3><p class="soft">${V.host ? nm(V.host) + ' leitet.' : 'Ein anderes Gerät leitet.'} Du kannst die Leitung übernehmen und mit denselben Leuten neu starten.</p><div><button class="go" data-a="uebern">${ui.sure === 'uebern' ? 'Ja, ich leite jetzt' : 'Leitung übernehmen'}</button></div></div>` : `<div><button class="leise klein" data-a="uebern">${ui.sure === 'uebern' ? 'Wirklich? Dann steuerst du das Spiel' : 'Leitung übernehmen'}</button></div>`;
const anfragen = () => H() ? V.claims.map(c => `<div class="pan rot"><h3>Neues Gerät: Ist das ${nm(c.pid)}?</h3><div class="row"><button class="go" data-a="claim" data-v="${c.id}" data-ok="1">Ja, bestätigen</button><button data-a="claim" data-v="${c.id}">Nein</button></div></div>`).join('') : '';
function lobby() {
  const n = V.P.length, liste = `<div class="pan"><h3>In der Redaktion: ${n}</h3>${n ? `<div class="raster">${V.P.map(p => `<div class="kopf">${photo(p)}<span>${esc(p.n)}</span></div>`).join('')}</div>` : '<p class="soft">Noch ist niemand da.</p>'}</div>`;
  if (!H()) return `<h1>Willkommen im Team, ${nm(V.me.id)}</h1><p>Gleich geht es los. Denk schon mal an etwas Peinliches.</p><div class="row"><button data-a="snap">${V.me.ph ? 'Neues Foto' : 'Foto aufnehmen'}</button><button data-a="d" data-v="eigen">Eigene Karte vorschlagen</button></div>${liste}`;
  const c = V.cfg, neu = V.eig.length;
  return `${anfragen()}<div class="pan einladung">${qr()}<div><p class="soft">Alle scannen den Code oder geben ihn ein:</p><p class="code">${code}</p><button class="small" data-a="boardlink">Bildschirm in der Mitte</button></div></div>
  ${V.me ? '' : `<div class="pan">${ui.nichtmit ? '<div class="row"><span class="grow">Du leitest, ohne mitzuspielen.</span><button class="small" data-a="domit">Doch mitspielen</button></div>' : `${formular('Ich spiele mit')}<div><button class="leise" data-a="nichtmit">Ich leite nur</button></div>`}</div>`}
  <div class="kacheln"><button data-a="d" data-v="leute"><b>Leute</b><span>${mz(n, 'Person', 'Personen')}</span></button><button data-a="d" data-v="spiel"><b>Spiel</b><span>${STUFE[c.stufe][0]}, ${mz(V.max || rundenVon(c, n), 'Runde', 'Runden')}</span></button><button data-a="d" data-v="karten"><b>Karten</b><span>${neu ? mz(neu, 'neuer Vorschlag', 'neue Vorschläge') : `${V.vorrat.b} Begriffe, ${V.vorrat.s} Sätze`}</span></button><button data-a="d" data-v="regeln"><b>Regeln</b><span>in einer Minute</span></button></div>${liste}`;
}
const zettel = (inh, x = '') => `<div class="zettel ${x}"><small>${ressort()}</small><p class="zeile1">${inh}</p></div>`;
const fehltText = (n, w) => n ? `Es ${n === 1 ? 'fehlt' : 'fehlen'} noch ${mz(n, w[0], w[1])}.` : 'Alles da.';
function hand(w) {
  const B = ich(w), z = Z(w), l = V.q.l; z.sel = z.sel.filter(c => c === '!' || B.h.some(x => x.c === c));
  const F = z.sel.map(c => c === '!' ? { g: 'x', f: Array(3).fill(z.jt || 'dein eigener Begriff') } : B.h.find(x => x.c === c)), voll = z.sel.length === l && (!z.sel.includes('!') || z.jt.trim().length > 1);
  if (z.tausch) return `<h2>Was soll weg?</h2><p class="soft">Du bekommst dafür neue Begriffe. Das geht einmal pro Spiel.</p><div class="hand">${B.h.map(x => `<button class="${z.weg.includes(x.c) ? 'an' : ''}" data-a="tw" data-w="${w}" data-v="${esc(x.c)}">${esc(cap(x.f[0]))}</button>`).join('')}</div><div class="row"><button class="go" data-a="tauschen" data-w="${w}" ${z.weg.length ? '' : 'disabled'}>${mz(z.weg.length, 'Begriff', 'Begriffe')} tauschen</button><button data-a="tauschaus" data-w="${w}">Doch nicht</button></div>`;
  return `<div class="kleb">${zettel(satz(setze(V.q.t, F)))}${voll ? `<button class="go breit" data-a="legen" data-w="${w}">In Druck geben</button>` : `<p class="soft mittig">${l === 2 ? (z.sel.length ? 'Jetzt der zweite Begriff' : 'Wähle zwei Begriffe, die Reihenfolge zählt') : 'Welcher Begriff passt am besten?'}</p>`}</div>
  <div class="hand">${B.h.map(x => { const i = z.sel.indexOf(x.c); return `<button class="${i >= 0 ? 'an' : ''}" data-a="karte" data-w="${w}" data-v="${esc(x.c)}">${i >= 0 && l === 2 ? `<b>${i + 1}</b>` : ''}${esc(cap(x.f[0]))}</button>`; }).join('')}
  ${B.jo ? '' : `<button class="joker ${z.sel.includes('!') ? 'an' : ''}" data-a="karte" data-w="${w}" data-v="!">Joker: eigener Begriff</button>${z.sel.includes('!') ? `<label class="jfeld">Schreib ihn so, wie er in den Satz passt<input type="text" id="jt${w}" data-w="${w}" class="jt" maxlength="60" autocomplete="off" value="${esc(z.jt)}"></label>` : ''}`}</div>
  <div class="row klein">${B.ta ? '' : `<button class="leise" data-a="tauschan" data-w="${w}">Begriffe tauschen</button>`}${w ? '' : ui.sure === 'weg' ? '<button data-a="weg">Ja, neuer Satz</button><button class="leise" data-a="sure" data-v="">Doch nicht</button><p class="soft">Niemand erfährt, dass du es warst.</p>' : '<button class="leise" data-a="sure" data-v="weg">Satz still überspringen</button>'}</div>`;
}
function legenH() {
  const f = V.P.filter(p => !p.da).length, me = V.me;
  if (!me || V.ch === me.id) return `${anfragen()}<p class="amt">${me ? 'Du bist Chefredaktion: Lies den Satz laut vor.' : `${nm(V.ch)} liest vor`}</p>${zettel(satz(V.q.leer))}<p>${fehltText(f, ['Schlagzeile', 'Schlagzeilen'])}</p>${me ? (ui.sure === 'weg' ? '<div class="row"><button data-a="weg">Ja, neuer Satz</button><button class="leise" data-a="sure" data-v="">Doch nicht</button></div>' : '<div><button class="leise" data-a="sure" data-v="weg">Satz still überspringen</button></div>') : ''}`;
  if (me.leg) return `${anfragen()}<h2>Im Druck</h2>${zettel(satz(me.leg))}<p>${fehltText(f, ['Schlagzeile', 'Schlagzeilen'])}</p><div><button data-a="zurueck">Doch etwas anderes</button></div>`;
  return anfragen() + hand('');
}
function lesenH() {
  const ich_ = V.ch === V.me?.id, fuerO = H() && P(V.ch).ohne;
  return `${anfragen()}<p class="amt">${ich_ ? 'Lies die Schlagzeile laut vor.' : `${nm(V.ch)} liest vor`}</p>${zettel(satz(V.lis[V.li].t), 'gr')}<p class="soft">Schlagzeile ${V.li + 1} von ${V.ln}</p>${ich_ || fuerO ? `<button class="go breit" data-a="vor">${V.li < V.ln - 1 ? 'Nächste Schlagzeile' : 'Zur Entscheidung'}</button>` : ''}`;
}
function auswahl(w) {
  const B = ich(w), z = Z(w), dritt = V.minus, fertig = z.b != null && (!dritt || z.s != null);
  return `<h2>${z.b == null ? 'Was kommt auf die Titelseite?' : fertig ? 'So drucken?' : 'Und was fliegt in den Papierkorb?'}</h2>${fertig ? `<button class="go breit" data-a="kuer" data-w="${w}">Drucken</button>` : `<p class="soft">${z.b == null ? 'Tippe auf die beste Schlagzeile.' : 'Tippe auf die schwächste.'}</p>`}${zettel(satz(V.q.leer))}<div class="hand liste">${V.lis.map((l, i) => `<button class="${z.b === i ? 'an' : z.s === i ? 'muell' : ''}" data-a="wahl" data-w="${w}" data-v="${i}" ${B.mein === i ? 'disabled' : ''}>${fuellung(l.t)}${z.b === i ? '<em>Titelseite</em>' : z.s === i ? '<em>Papierkorb</em>' : B.mein === i ? '<em>deine</em>' : ''}</button>`).join('')}</div>`;
}
function wahlH() {
  const f = V.P.filter(p => !p.da); if (V.me?.dran) return anfragen() + auswahl('');
  return `${anfragen()}<h2>${V.me?.kuer ? 'Deine Wahl steht' : V.cfg.jury === 'alle' ? 'Alle entscheiden' : `${nm(V.ch)} entscheidet`}</h2><p>${V.cfg.jury === 'alle' ? fehltText(f.length, ['Stimme', 'Stimmen']) : 'Nicht verraten, welche deine ist.'}</p>${zettel(satz(V.q.leer))}<div class="hand liste">${V.lis.map(l => `<p>${fuellung(l.t)}</p>`).join('')}</div>`;
}
function ergH() {
  if (!aufgedeckt()) return '<div class="mittig stapel"><h1>Die Druckmaschine läuft</h1><p class="soft">Augen auf den großen Bildschirm.</p></div>';
  const r = V.res, letzte = V.rd >= V.max;
  return `${anfragen()}${r.best.map(i => `<div class="titelh"><div class="row nw">${photo(P(V.lis[i].pid), 'ph mi')}<div><b class="logo">Titelseite</b><h2>${nm(V.lis[i].pid)}</h2></div></div><p class="zeile1">${satz(V.lis[i].t)}</p></div>`).join('')}${r.sch.map(i => `<div class="pan"><h3>Papierkorb: ${nm(V.lis[i].pid)}</h3><p>${satz(V.lis[i].t)}</p></div>`).join('')}
  ${V.lis.length > r.best.length + r.sch.length ? `<h3>Außerdem in dieser Ausgabe</h3><div class="hand liste">${V.lis.map((l, i) => r.best.includes(i) || r.sch.includes(i) ? '' : `<p>${satz(l.t)}<em>${nm(l.pid)}</em></p>`).join('')}</div>` : ''}${letzte ? `<div class="pan rot"><h2>${und(V.sieger.map(nm))} ${V.sieger.length > 1 ? 'gewinnen' : 'gewinnt'}</h2><p>Das war die letzte Runde. Gleich kommt der Abspann.</p></div>` : ''}<div><button class="leise" data-a="d" data-v="eigen">Eigene Karte vorschlagen</button></div>`;
}
function finale() {
  const z = V.me && V.ab.pers[V.me.id];
  return `<h1>Redaktionsschluss</h1>${z ? `<div class="pan"><div class="row nw">${photo(P(V.me.id), 'ph mi')}<div><h2>${nm(V.me.id)}</h2><p>${V.ab.titel.filter(t => t.id === V.me.id).map(t => esc(t.t)).join(', ') || 'Ohne Titel, aber mit Würde'}</p></div></div>${z.z ? `<h3>Deine beste Schlagzeile</h3><p>${satz(z.z)}</p>` : ''}</div>` : ''}${tabelle()}${V.ab.top.length ? `<h3>Die Titelseiten des Abends</h3><div class="hand liste">${V.ab.top.map(t => `<p>${satz(t.t)}<em>${nm(t.pid)}</em></p>`).join('')}</div>` : ''}`;
}
function tabelle() {
  const L = [...V.P].sort((a, b) => b.k - a.k || b.pl - a.pl), m = V.cfg.opt.minus;
  return `<table class="tab"><thead><tr><th>${mz(V.ab.rd, 'Runde', 'Runden')}</th><th>Punkte</th><th>Titelseiten</th>${m ? '<th>Papierkorb</th>' : ''}</tr></thead><tbody>${L.map(p => `<tr><td>${photo(p)}<span>${esc(p.n)}</span></td><td><b>${p.k}</b></td><td>${p.pl}</td>${m ? `<td>${p.mi}</td>` : ''}</tr>`).join('')}</tbody></table>`;
}
/* Leiste der Leitung: immer unten, immer nur ein großer Knopf */
const ohneOffen = () => V.P.filter(p => p.ohne && (V.ph === 'legen' ? p.id !== V.ch && !V.fuer[p.id].leg : V.ph === 'wahl' && V.fuer[p.id].dran));
function leiste() {
  const ph = V.ph, mehr = '<button data-a="d" data-v="menu">Mehr</button>'; let info = '', b = '';
  if (ph === 'lobby') { const z = MIN - V.P.length; return `<div class="leiste"><span>${z > 0 ? `Noch ${mz(z, 'Person', 'Personen')} nötig` : ''}</span><button data-a="d" data-v="ton">Ton</button><button class="go" data-a="h" data-v="start" ${z > 0 ? 'disabled' : ''}>Ausgabe starten</button></div>`; }
  const f = V.P.filter(p => p.da === false), o = ohneOffen(), wer = f.length > 2 ? fehltText(f.length, ph === 'legen' ? ['Schlagzeile', 'Schlagzeilen'] : ['Stimme', 'Stimmen']) : `Es ${f.length === 1 ? 'fehlt' : 'fehlen'} ${und(f.map(p => esc(p.n)))}`, selbst = V.me && (ph === 'legen' ? V.ch !== V.me.id && !V.me.leg : V.me.dran);
  if (ph === 'legen' || ph === 'wahl') { info = wer; if (o.length) b = `<button class="${selbst ? '' : 'go'}" data-a="d" data-v="fuer">Eintragen</button>`; else if (!selbst && f.length && (ph === 'legen' ? f.length < V.P.length - 1 : V.cfg.jury === 'alle' && f.length < V.P.length)) b = '<button data-a="h" data-v="force">Ohne sie weiter</button>'; }
  if (ph === 'lesen') { info = `${V.li + 1} von ${V.ln}`; if (V.ch !== V.me?.id && !P(V.ch).ohne) b = `<button class="${P(V.ch).bot ? 'go' : ''}" data-a="vor">${V.li < V.ln - 1 ? 'Nächste' : 'Zur Wahl'}</button>`; }
  if (ph === 'erg') { if (!aufgedeckt()) info = 'Wird gedruckt'; else b = `<button class="go" data-a="h" data-v="next">${V.rd >= V.max ? 'Zum Abspann' : 'Nächste Runde'}</button>`; }
  if (ph === 'credits') { info = '<button class="small" data-a="schau">Abspann zeigen</button>'; b = '<button class="go" data-a="h" data-v="neu">Neue Ausgabe</button>'; }
  return `<div class="leiste"><span>${info}</span>${mehr}${b}</div>`;
}

/* ---------- Dialoge ---------- */
const OPT = { minus: ['Papierkorb', 'Die schwächste Schlagzeile bringt einen Minuspunkt.'], joker: ['Joker', 'Jeder darf einmal pro Spiel einen eigenen Begriff schreiben.'], tausch: ['Begriffe tauschen', 'Jeder darf einmal pro Spiel Handkarten austauschen.'], zwei: ['Sätze mit zwei Lücken', 'Kommen ab und zu vor. Die Reihenfolge zählt.'], namen: ['Namen aus der Runde', 'Manche Sätze und Begriffe handeln von euch.'] };
const JURY = { chef: ['Chefredaktion', 'Reihum entscheidet eine Person allein.'], alle: ['Alle stimmen ab', 'Jeder wählt, nur nicht die eigene Schlagzeile.'] };
const wahlknopf = (a, k, an, [t, d], dis) => `<button class="option ${an ? 'an' : ''}" data-a="${a}" data-v="${k}" aria-pressed="${!!an}" ${dis ? 'disabled' : ''}><b>${t}</b><span>${d}</span></button>`;
const chips = (a, L, an) => `<div class="row">${L.map(([k, t]) => `<button class="small ${an === k ? 'an' : ''}" data-a="${a}" data-v="${k}">${t}</button>`).join('')}</div>`;
const D = {
  regeln: () => `<h2>So läuft es</h2><ol class="regeln"><li>Reihum ist jemand Chefredaktion und liest eine Schlagzeile mit Lücke vor.</li><li>Alle anderen füllen sie am Handy mit einem Begriff aus ihrer Hand.</li><li>Die fertigen Schlagzeilen erscheinen einzeln und ohne Namen. Die Chefredaktion liest sie vor.</li><li>${V.cfg.jury === 'alle' ? 'Dann wählen alle die beste' : 'Dann wählt die Chefredaktion die beste'} für die Titelseite: plus ein Punkt.${V.cfg.opt.minus ? ' Die schwächste landet im Papierkorb: minus ein Punkt.' : ''}</li><li>Nach ${V.max || 'allen'} Runden gewinnt, wer die meisten Punkte hat. Bei Gleichstand zählen die Titelseiten.</li></ol><p class="soft">Ein Satz passt euch nicht? Jeder kann ihn still überspringen. Niemand erfährt, wer es war.</p>`,
  eigen: () => `<h2>Eigene Karte</h2><p class="soft">Die Leitung gibt sie frei und sieht dabei keinen Namen.</p>${chips('ek', [['b', 'Begriff'], ['s', 'Satz mit Lücke']], ui.ek || 'b')}${ui.ek === 's' ? `<textarea id="eigt" rows="3" maxlength="130" placeholder="Skandal! Nachbar versteckt ___ im Keller" aria-label="Dein Satz"></textarea><p>Was passt in die Lücke ___?</p>${chips('ef', [['N', 'ein Mops'], ['A', 'einen Mops'], ['D', 'einem Mops']], ui.ef)}` : `${chips('eg', [['m', 'ein (der)'], ['f', 'eine (die)'], ['n', 'ein (das)'], ['p', 'Mehrzahl']], ui.eg)}<input type="text" id="eigt" maxlength="60" placeholder="Toaster mit Gefühlen" aria-label="Dein Begriff"><p class="soft klein">Ohne Artikel schreiben und ohne Eigenschaftswort davor, dann stimmt die Grammatik immer.</p>`}<div><button class="go" data-a="eigen">Einreichen</button></div>`,
  leute: () => `<h2>Leute</h2>${V.P.map(p => `<div class="person">${photo(p)}<b>${esc(p.n)}<small>${p.bot ? 'Computer' : p.ohne ? 'ohne Handy' : p.id === V.host ? 'leitet' : ''}</small></b>${p.bot ? '' : `<button class="small" data-a="fotofuer" data-v="${p.id}">Foto</button>`}${!p.bot && !p.ohne && p.id !== V.host ? `<button class="small" data-a="sicher" data-d="leiter" data-v="${p.id}">${ui.sure === 'leiter' + p.id ? 'Wirklich?' : 'Leitung geben'}</button>` : ''}<button class="small leise" data-a="sicher" data-d="kick" data-v="${p.id}">${ui.sure === 'kick' + p.id ? 'Wirklich?' : 'Entfernen'}</button></div>`).join('') || '<p class="soft">Noch ist niemand da.</p>'}<h3>Jemand ohne Handy</h3><div class="row nw"><input type="text" id="oname" maxlength="16" placeholder="Name" aria-label="Name der Person"><button data-a="ohne">Dazu</button></div><p class="soft klein">Diese Person bekommt ihre Begriffe auf deinem Gerät zu sehen.</p><h3>Zum Ausprobieren</h3><div><button data-a="h" data-v="bot">Computerspieler dazu</button></div>`,
  spiel: () => { const c = V.cfg, L = V.ph === 'lobby', m = V.max || rundenVon(c, V.P.length); return `<h2>Spiel</h2><h3>Wie derb?</h3><div class="opts">${[1, 2, 3].map(s => wahlknopf('stufe', s, c.stufe === s, STUFE[s])).join('')}</div>${c.stufe === 3 ? '<p class="hinweis">Bitte nur, wenn alle in der Runde volljährig sind.</p>' : ''}<h3>Wer entscheidet?</h3><div class="opts">${Object.keys(JURY).map(k => wahlknopf('jury', k, c.jury === k, JURY[k], !L && c.jury !== k)).join('')}</div>
    <div class="zeile"><b>Runden<small>${c.runden ? 'selbst gewählt' : 'automatisch, alle sind gleich oft dran'}</small></b><button class="small" data-a="runden" data-v="-1" aria-label="weniger">−</button><b class="zahl">${m}</b><button class="small" data-a="runden" data-v="1" aria-label="mehr">+</button>${c.runden ? '<button class="small leise" data-a="runden" data-v="0">Auto</button>' : ''}</div>
    <h3>Zeit bis Redaktionsschluss</h3>${chips('zeit', [[0, 'Ohne Uhr'], [60, '60 s'], [90, '90 s'], [120, '2 min']], c.zeit)}<h3>Extras</h3><div class="opts">${Object.keys(OPT).map(k => `<label class="schalter"><input type="checkbox" data-a="opt" data-v="${k}" ${c.opt[k] ? 'checked' : ''}><span><b>${OPT[k][0]}</b><small>${OPT[k][1]}</small></span></label>`).join('')}</div><p class="soft klein">Dieses Gerät merkt sich alles fürs nächste Mal.</p>`; },
  karten: () => `<h2>Karten</h2>${V.eig.length ? `<h3>Vorschläge aus der Runde</h3>${V.eig.map(e => `<div class="pan hell"><p>${e.b ? 'Begriff: ' : ''}${satz(e.t)}</p><div class="row"><button class="small go" data-a="eig" data-v="${e.id}" data-ok="1">Freigeben</button><button class="small" data-a="eig" data-v="${e.id}">Ablehnen</button></div></div>`).join('')}` : ''}<h3>Themen der Begriffe</h3><p class="soft">${V.vorrat.b} Begriffe und ${V.vorrat.s} Sätze im Stapel. Tippe an, was wegbleiben soll.</p><div class="row">${Object.entries(THEMEN).filter(([k]) => k !== 'n' || V.cfg.opt.namen).map(([k, t]) => `<button class="small ${V.cfg.aus.includes(k) ? 'aus' : 'an'}" data-a="thema" data-v="${k}" aria-pressed="${!V.cfg.aus.includes(k)}">${t}</button>`).join('')}</div>${V.me ? '<h3>Selbst etwas schreiben</h3><div><button data-a="d" data-v="eigen">Eigene Karte vorschlagen</button></div>' : ''}`,
  ton: () => `<h2>Ton</h2><p class="soft">Am besten nur auf dem großen Bildschirm einschalten.</p><div class="row"><button class="${T.isOn() ? 'an' : 'go'}" data-a="mute">${T.isOn() ? 'Ton ist an' : 'Ton einschalten'}</button><button data-a="full">Vollbild</button></div><label>Musik<input type="range" id="vm" min="0" max="100" value="${T.vol.music * 100}"></label><label>Geräusche<input type="range" id="vf" min="0" max="100" value="${T.vol.fx * 100}"></label>`,
  menu: () => `<h2>Mehr</h2><div class="menu">${V.ph === 'legen' ? '<button data-a="hz" data-v="weg">Anderen Satz ziehen</button>' : ''}${V.ph === 'legen' && V.P.some(p => !p.da) ? '<button data-a="hz" data-v="force">Ohne die Fehlenden weiter</button>' : ''}${ohneOffen().length ? '<button data-a="d" data-v="fuer">Für jemanden eintragen</button>' : ''}<button data-a="hz" data-v="undo">Einen Schritt zurück</button><button data-a="d" data-v="spiel">Spiel einstellen</button><button data-a="d" data-v="karten">Karten${V.eig.length ? ` (${V.eig.length} neu)` : ''}</button><button data-a="d" data-v="leute">Leute</button><button data-a="d" data-v="einladen">Einladen</button><button data-a="d" data-v="ton">Ton</button><button data-a="d" data-v="regeln">Regeln</button>${V.ph !== 'credits' ? `<button data-a="sicher" data-d="ende" data-v="">${ui.sure === 'ende' ? 'Wirklich zum Abspann?' : 'Schluss machen und Abspann zeigen'}</button>` : ''}<button class="leise" data-a="sicher" data-d="close" data-v="">${ui.sure === 'close' ? 'Wirklich alles löschen?' : 'Spiel beenden und alles löschen'}</button></div>`,
  einladen: () => `<h2>Einladen</h2><div class="einladung">${qr()}<div><p class="soft">Code</p><p class="code">${code}</p><button class="small" data-a="boardlink">Bildschirm in der Mitte</button></div></div>`,
  bildschirm: () => `<h2>Bildschirm in der Mitte</h2><ol class="regeln"><li>Am iPad diese Adresse öffnen:<br><b class="adr">${esc(base.replace(/^https?:\/\//, ''))}</b></li><li>Den Code <b>${code}</b> eingeben.</li><li>„Als großer Bildschirm“ antippen und dort den Ton einschalten.</li></ol><p class="soft">Es geht auch ganz ohne: Alles Wichtige steht auch auf den Handys.</p>`,
  fuer: () => {
    const L = ohneOffen(), p = L.find(x => x.id === ui.fuer) || L[0]; if (!p) return '<h2>Alles eingetragen</h2>';
    return `${L.length > 1 ? `<div class="row">${L.map(x => `<button class="small ${x === p ? 'an' : ''}" data-a="fuerwen" data-v="${x.id}">${esc(x.n)}</button>`).join('')}</div>` : ''}<p class="amt">Gib ${esc(p.n)} kurz das Gerät.</p>${V.ph === 'legen' ? hand(p.id) : auswahl(p.id)}`;
  }
};
function dialog() {
  if (!ui.d) { if (dlg.open) dlg.close(); return; } if (V.who === 'gast' || (!H() && !['regeln', 'eigen', 'ton'].includes(ui.d))) { ui.d = null; return dialog(); }
  if (!dlg.firstChild) dlg.innerHTML = '<div id="dlgin"></div><div class="dfuss"><button class="go" data-a="dzu">Fertig</button></div>';
  if (ui.d === 'fuer' && !ohneOffen().length) { ui.d = null; return dialog(); }
  const t = $('#dlgin'), neu = ui.dlast !== ui.d; if (neu) { delete last.dlgin; ui.dlast = ui.d; } put('dlgin', D[ui.d]()); if (!dlg.open) dlg.showModal(); if (neu) t.scrollTop = 0;
}
dlg.addEventListener('close', () => { ui.d = ui.dlast = ui.sure = null; });
const cfg = async c => { if (await host('cfg', { cfg: c })) store('cfg', V.cfg); };

/* ---------- Großer Bildschirm ---------- */
const auswahlText = (L, seed) => L[[...String(seed)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % L.length];
// Jede Runde eine andere Figur. Der Startpunkt hängt am Spielcode, die ersten zwölf Runden wiederholt sich keine
const figur = n => FIGUREN[(n + [...code].reduce((a, c) => a + c.charCodeAt(0), 0)) % FIGUREN.length], figBild = f => `<img class="mops" src="bilder/figuren/${f}.webp" alt="">`;
const kopfblatt = x => `<div class="mast"><span>Nr. ${V.rd || 1}</span><b class="logo">Schundblatt</b><span>${x}</span></div>`;
let btimer;
function board(o) {
  shell('board', '<div id="tafel"><header id="kopf"></header><section id="buehne"></section><div id="mops"></div><footer id="bank"></footer></div>');
  const cr = V.ph === 'credits', da = aufgedeckt(), r = V.res;
  put('kopf', cr ? '' : `${V.ph === 'lobby' ? '<span></span>' : `<b class="logo">Schundblatt</b><span>Runde ${V.rd} von ${V.max}</span>`}<span class="uhr"></span><span class="grow"></span>${V.ph === 'lobby' ? '' : `<span>Mitspielen: ${code}</span>`}<button data-a="d2" class="small">${T.isOn() ? 'Ton' : 'Ton einschalten'}</button>`);
  if (V.ph === 'legen') new Image().src = `bilder/figuren/${figur(V.rd)}.webp`; // vorladen, damit beim Aufdecken nichts springt
  T.musik(['lobby', 'legen', 'wahl'].includes(V.ph));
  if (cr) { put('bank', ''); put('mops', MOPSBILD ? `<img class="mops" src="${MOPSBILD}" alt="">` : mops(1)); return credits(); }
  $('#mops').className = ''; put('mops', '');
  const n = V.P.length, quer = innerWidth > innerHeight, sp = quer || n <= 8 ? n : Math.ceil(n / 2); $('#bank').style.setProperty('--sp', sp);
  put('bank', V.ph === 'lobby' || (V.ph === 'erg' && !quer && n > 8) ? '' : V.P.map(p => `<div class="sitz ${p.id === V.ch ? 'chef' : ''}">${photo(p)}${p.da && p.id !== V.ch ? haken : ''}<span>${esc(p.n)}</span>${V.rd > 1 || da ? (p.k !== '' ? `<b class="k">${p.k}</b>` : '') : ''}</div>`).join(''));
  clearTimeout(btimer);
  if (V.ph === 'lobby') put('buehne', `<div class="lob"><div><h1 class="logo riesig">Schundblatt</h1><p class="motto">Unabhängig. Unseriös. Unverantwortlich.</p><div class="einl">${qr()}<div><p>Handy zücken, Code scannen</p><p class="code">${code}</p><p class="adr">${esc(base.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</p></div></div></div><div class="papier liste1"><h2>${n ? `In der Redaktion: ${n}` : 'Die Redaktion ist noch leer'}</h2><div class="koepfe" style="--c:${n > 12 ? 5 : n > 6 ? 4 : 3}">${V.P.map(p => `<div>${photo(p)}<span>${esc(p.n)}</span></div>`).join('')}</div>${n < 7 ? figBild(figur(0)) : ''}</div></div>`);
  if (V.ph === 'legen') { const f = V.P.filter(p => !p.da).length; put('buehne', `<div class="papier blatt"><div class="rub"><b>${ressort()}</b><span class="vor">${photo(P(V.ch))} ${nm(V.ch)} liest vor</span></div><p class="gz">${satz(V.q.leer)}</p><p class="fehlt">${fehltText(f, ['Schlagzeile', 'Schlagzeilen'])}</p></div>`); }
  if (V.ph === 'lesen') put('buehne', `<div class="papier blatt neu" data-li="${V.li}"><div class="rub"><b>${ressort()}</b><span>${V.li + 1} von ${V.ln}</span></div><p class="gz">${satz(V.lis[V.li].t)}</p><p class="unterz">${auswahlText(UNTER, V.q.id + V.li)}</p></div>`);
  if (V.ph === 'wahl') { const alle = V.cfg.jury === 'alle', f = V.P.filter(p => !p.da).length; put('buehne', `<div class="papier blatt"><div class="rub"><b>${alle ? 'Alle entscheiden' : 'Die Chefredaktion tagt'}</b><span class="vor">${alle ? fehltText(f, ['Stimme', 'Stimmen']) : `${photo(P(V.ch))} ${nm(V.ch)} entscheidet`}</span></div><p class="gz kl">${satz(V.q.leer)}</p><ol class="spalten wahlen ${V.lis.length > 4 ? 'zwei' : ''} ${V.lis.length > 9 ? 'drei' : ''}">${V.lis.map(l => `<li>${fuellung(l.t)}</li>`).join('')}</ol></div>`); }
  if (V.ph === 'erg') ergebnis(da);
  if (o && V.ph === 'legen' && (o.ph !== 'legen' || o.q?.id !== V.q.id)) T.ding(); if (V.ph === 'lesen' && o && (o.ph !== 'lesen' || o.li !== V.li)) T.blatt();
  passe();
}
// Erst die Druckmaschine, dann der Papierkorb, zuletzt die Titelseite. Rechnet nach der Uhr, damit auch ein neu geladener Bildschirm richtig einsteigt
function ergebnis(da) {
  const r = V.res, t = now(), pk = r.ende - 4400, frisch = t - r.at < 1500, k = V.rd + '-' + r.at;
  if (!da && (!r.sch.length || t < pk)) {
    put('buehne', '<div class="mitte druckt"><h2 class="gross2">Die Druckmaschine läuft</h2><div class="walzen"><i></i><i></i><i></i></div></div>'); if (ui.pr !== k) { ui.pr = k; if (frisch) { const d = (r.sch.length ? pk : r.ende) - t; T.presse(d / 1000); if (!r.sch.length) T.wirbel(d / 1000); } } if (r.sch.length) btimer = setTimeout(() => V && render(V), pk - t + 30); return;
  }
  if (!da) { const i = r.sch[0], p = P(V.lis[i].pid); put('buehne', `<div class="mitte korb">${knuell}<h2>Papierkorb für ${esc(p.n)}</h2><p class="gz kl">${satz(V.lis[i].t)}</p><p class="unterz">${auswahlText(PAPIERKORB, k)}</p></div>`); if (ui.kn !== k) { ui.kn = k; T.knuellen(); setTimeout(() => V?.ph === 'erg' && T.wirbel(1.8), 2500); } return; }
  const viele = r.best.length > 1, letzte = V.rd >= V.max, x = r.sch.length ? `<div class="randn"><b>Papierkorb</b>${nm(V.lis[r.sch[0]].pid)}: ${satz(V.lis[r.sch[0]].t)}</div>` : '';
  put('buehne', `<div class="papier titel ${ui.ti === k ? '' : 'knall'} ${viele ? 'viele' : ''}">${kopfblatt(ressort())}<div class="tfoto">${r.best.slice(0, 3).map(i => `<figure>${photo(P(V.lis[i].pid))}<figcaption>Exklusiv von ${nm(V.lis[i].pid)}${r.zb && r.zb[i] ? `, ${mz(r.zb[i], 'Stimme', 'Stimmen')}` : ''}</figcaption></figure>`).join('')}</div><div class="tz">${r.best.slice(0, 3).map(i => `<p class="gz">${satz(V.lis[i].t)}</p>`).join('')}<p class="unterz">${auswahlText(UNTER, k)}</p></div><div class="rand">${x}<figure class="mf">${figBild(figur(V.rd))}<figcaption>${auswahlText(FIGUR[figur(V.rd)], k + 'm')}</figcaption></figure>${letzte ? `<div class="randn sieg"><b>Letzte Runde</b>${und(V.sieger.map(nm))} ${V.sieger.length > 1 ? 'gewinnen' : 'gewinnt'}</div>` : ''}</div></div>`);
  if (ui.ti !== k) { ui.ti = k; if (t - r.ende < 2500) { T.tusch(); setTimeout(() => T.wuff(), 1500); } }
}
// Passt der Inhalt nicht, wird die Schrift kleiner, bis alles ohne Scrollen sichtbar ist
function passe() {
  const b = $('#buehne'); if (!b) return; const k = innerWidth + 'x' + innerHeight + (b.querySelector('.akt') ? Math.random() : last.buehne) + (document.fonts?.status || '') + $('#bank').offsetHeight; if (passe.k === k) return; passe.k = k;
  b.classList.add('mess'); let z = Math.min(innerWidth / (innerWidth > innerHeight ? 46 : 32), innerHeight / 32); b.style.fontSize = z + 'px';
  for (let i = 0; i < 40 && (b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1); i++) { z *= .96; b.style.fontSize = z + 'px'; }
  b.classList.remove('mess');
}
addEventListener('resize', () => V && $('#buehne') && (render(V), passe()));
document.fonts?.ready.then(() => $('#buehne') && passe());

/* ---------- Abspann ---------- */
let cred = null;
function credStop() { if (cred) clearTimeout(cred.t); cred = null; document.querySelectorAll('.abgang').forEach(e => e.remove()); }
function zufall(seed) { let h = 7; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0; return () => (h = (h * 1664525 + 1013904223) >>> 0) / 2 ** 32; }
function szenen() {
  const A = V.ab, rn = zufall(code + A.rd), misch = a => a.map(x => [rn(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), topf = { oben: misch(SPRUCH.oben), mitte: misch(SPRUCH.mitte), unten: misch(SPRUCH.unten) };
  const wer = [...V.P].sort((a, b) => a.k - b.k || a.pl - b.pl), mx = Math.max(...wer.map(p => p.k));
  // Jeder Spruch nur einmal. Ist ein Topf leer, helfen die anderen aus
  const spr = wer.map(p => { const k = p.k < 0 ? 'unten' : p.k > 0 && p.k >= mx - 1 ? 'oben' : 'mitte'; return topf[k].shift() || topf.mitte.shift() || topf.oben.shift() || topf.unten.shift() || ''; });
  return [`<div class="akt titelei auftakt"><p>Extrablatt!</p><h1 class="logo riesig">Schundblatt</h1><p>Die Gesichter hinter ${mz(A.rd, 'Titelseite', 'Titelseiten')}, ohne die alles besser wäre</p></div>`,
    ...wer.map((p, i) => { const z = A.pers[p.id], T1 = A.titel.filter(t => t.id === p.id);
      return `<div class="akt papier ganz"><div class="mast"><span>${z.z ? RESSORT[z.r] : 'Personalien'}</span><b class="logo">Schundblatt</b><span>${mz(p.k, 'Punkt', 'Punkte')}</span></div><figure class="gross1">${photo(p)}</figure><div class="akte"><h1>${esc(p.n)}</h1><p class="witz">${esc(spr[i])}</p>${z.z ? `<div class="best"><b>${z.art === 'w' ? 'Schrieb die Titelseite' : z.art === 'x' ? 'Unvergessen im Papierkorb' : 'Leider übersehen'}</b><p>${satz(z.z)}</p></div>` : ''}<p class="za"><span>${mz(p.pl, 'Titelseite', 'Titelseiten')}</span>${V.cfg.opt.minus ? `<span>${p.mi}-mal Papierkorb</span>` : ''}</p>${T1.map(t => `<p class="orden"><b>${esc(t.t)}</b> ${esc(t.d)}</p>`).join('')}</div></div>`; }),
    ...(A.top.length > 1 ? [`<div class="akt papier blatt"><div class="rub"><b>Die Titelseiten des Abends</b></div><ol class="spalten ${A.top.length > 3 ? 'zwei' : ''}">${A.top.map(t => `<li>${satz(t.t)} <em>${nm(t.pid)}</em></li>`).join('')}</ol></div>`] : []),
    `<div class="akt titelei"><h1 class="logo riesig">Applaus!</h1>${V.sieger.length ? `<p class="gewinn">${und(V.sieger.map(nm))} ${V.sieger.length > 1 ? 'gewinnen' : 'gewinnt'} mit ${mz(P(V.sieger[0]).k, 'Punkt', 'Punkten')}</p>` : ''}<div class="alle">${wer.map(p => photo(p)).join('')}</div></div>`,
    `<div class="akt stat papier">${tabelle()}</div>`];
}

function credits() {
  if (cred) return; const S = szenen(), lauf = cred = { i: 0, t: 0, S };
  const show = async () => {
    if (cred !== lauf || !V) return; clearTimeout(cred.t); const n = cred.i++; if (!S[n]) { cred.i = S.length; return; }
    const frisch = szenen()[n] || S[n], x = document.createElement('div'); x.innerHTML = frisch; const neu = x.firstElementChild;
    await Promise.race([Promise.all([...neu.querySelectorAll('img')].map(b => b.decode().catch(() => {}))), new Promise(f => setTimeout(f, 900))]);
    const e = $('#buehne'); if (!e || cred !== lauf || cred.i !== n + 1) return; delete last.buehne;
    const alt = e.querySelector('.akt'), ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches; document.querySelectorAll('.abgang').forEach(a => a.remove());
    if (alt && !ruhig) { const w = document.createElement('div'); w.className = 'abgang'; const q = e.getBoundingClientRect(); w.style.cssText = `left:${q.left}px;top:${q.top}px;width:${q.width}px;height:${q.height}px;font-size:${e.style.fontSize}`; w.append(alt); document.body.append(w); setTimeout(() => w.remove(), 2250); }
    $('#mops').classList.toggle('klein', n >= S.length - 3); $('#mops').classList.toggle('weg', n === 0); e.replaceChildren(neu); passe(); if (alt && !ruhig) neu.classList.add('rein'); if (n) T.applaus(n === S.length - 2 ? 5 : 2.4); if (n === S.length - 2) T.wuff();
    cred.t = cred.i < S.length ? setTimeout(show, n ? 10500 : 5500) : 0;
  };
  cred.show = show; show();
}

/* ---------- Eingaben ---------- */
const val = id => (document.getElementById(id)?.value || '').trim();
async function enter() {
  const name = val('name'); if (!name) return toast('Bitte gib deinen Namen ein.'); ui.name = name; const ph = ui.photo; store('ich', { ...(store('ich') || {}), n: name });
  if (await send({ a: 'join', name }) && ph && V?.me) await send({ a: 'setphoto', data: ph });
}
const A = {
  retry: () => sync(true), home, enter, resume: () => { const l = store('last'); if (!l) return home(); code = l.code; role = l.role; tok = role === 'board' ? '' : myTok(); connect(); },
  joincode: () => { const c = val('code').toUpperCase(); if (c.length !== 6) return toast('Der Code hat sechs Zeichen.'); code = c; role = 'ich'; tok = myTok(); connect(); },
  boardcode: () => { const c = val('code').toUpperCase(); if (c.length !== 6) return toast('Gib zuerst den Code ein.'); T.start(); code = c; role = 'board'; tok = ''; connect(); },
  create: async () => { if (busy) return; busy = true; const t = token(); try { tok = t; code = null; const j = await api({ a: 'create', used: store('used') || [] }); code = j.code; const a = store('tok') || {}; a[code] = t; store('tok', a); role = 'ich'; busy = false; const c = store('cfg'); if (c) await api({ a: 'host', do: 'cfg', cfg: { ...c, opt: { ...CFG().opt, ...c.opt } } }).catch(() => {}); connect(); } catch (e) { toast(e.message); } finally { busy = false; } },
  uebern: async () => { if (ui.sure !== 'uebern') { ui.sure = 'uebern'; return render(V); } ui.sure = null; if (await send({ a: 'act', do: 'uebernehmen' })) toast('Du leitest jetzt. Die Knöpfe sind unten.'); },
  snap: () => kamera(true), gal: () => kamera(false), nophoto: () => { ui.photo = null; ui.name = val('name') || ui.name; const i = store('ich') || {}; delete i.photo; store('ich', i); render(V); }, back: v => send({ a: 'join', back: v }),
  nichtmit: () => { ui.nichtmit = true; render(V); }, domit: () => { ui.nichtmit = false; render(V); }, boardlink: () => { ui.d = 'bildschirm'; render(V); },
  d: v => { ui.d = v; ui.sure = null; render(V); }, d2: () => { if (!T.isOn()) { T.start(); T.ding(); delete last.kopf; render(V); } else tonDlg(); }, dzu: () => { dlg.close(); },
  h: v => host(v, ['next', 'force'].includes(v) ? { rd: V.rd } : {}), hz: async v => { ui.d = null; dlg.close(); if (await host(v) && v === 'undo') toast('Einen Schritt zurückgegangen'); },
  claim: (v, e) => host('claim', { id: v, ok: !!e.dataset.ok }), eig: (v, e) => host('eig', { id: v, ok: !!e.dataset.ok }),
  sure: v => { ui.sure = v || null; render(V); }, weg: () => { ui.sure = null; act('weg', { q: V.q.id }); },
  karte: (v, e) => { const w = e.dataset.w, z = Z(w), i = z.sel.indexOf(v); if (i >= 0) z.sel.splice(i, 1); else { if (z.sel.length >= V.q.l) z.sel.pop(); z.sel.push(v); } render(V); if (v === '!' && i < 0) document.getElementById('jt' + w)?.focus(); },
  legen: async (v, e) => { const w = e.dataset.w, z = Z(w); if (await tu(w, 'legen', { c: z.sel.map(c => c === '!' ? '!' + z.jt.trim() : c) })) { delete ui.z[w]; if (w) toast('Ist im Druck'); render(V); } }, zurueck: () => act('zurueck'),
  tauschan: (v, e) => { const z = Z(e.dataset.w); z.tausch = true; z.weg = []; render(V); }, tauschaus: (v, e) => { Z(e.dataset.w).tausch = false; render(V); }, tw: (v, e) => { const z = Z(e.dataset.w); z.weg = z.weg.includes(v) ? z.weg.filter(x => x !== v) : [...z.weg, v]; render(V); },
  tauschen: async (v, e) => { const w = e.dataset.w, z = Z(w); if (await tu(w, 'tausch', { c: z.weg })) { z.tausch = false; z.sel = []; toast('Frische Begriffe sind da'); render(V); } },
  vor: () => V.ch === V.me?.id ? act('vor', { li: V.li }) : host('vor', { li: V.li, rd: V.rd }), wahl: (v, e) => { const z = Z(e.dataset.w), i = +v; if (z.b === i) z.b = z.s = null; else if (z.s === i) z.s = null; else if (z.b == null || !V.minus) z.b = i; else z.s = i; render(V); hoch(); },
  kuer: (v, e) => { const w = e.dataset.w, z = Z(w); tu(w, 'kuer', { b: z.b, s: V.minus ? z.s : null }); },
  ek: v => { ui.ek = v; render(V); }, eg: v => { ui.eg = v; render(V); }, ef: v => { ui.ef = v; render(V); },
  eigen: async () => { const s = ui.ek === 's'; if (await send({ a: 'act', do: s ? 'eigS' : 'eigB', t: val('eigt'), f: ui.ef, g: ui.eg })) { const e = $('#eigt'); if (e) e.value = ''; dlg.close(); toast('Eingereicht. Die Rechtsabteilung zittert.'); } },
  fotofuer: v => kamera(false, v), ohne: async () => { const n = val('oname'); if (await host('ohne', { name: n })) { const e = $('#oname'); if (e) e.value = ''; } },
  sicher: async (v, e) => { const d = e.dataset.d, k = d + v; if (ui.sure !== k) { ui.sure = k; return render(V); } ui.sure = null; if (['ende', 'close'].includes(d)) { ui.d = null; dlg.close(); } await host(d, { id: v }); },
  fuerwen: v => { ui.fuer = v; render(V); },
  stufe: v => cfg({ stufe: +v }), jury: v => cfg({ jury: v }), zeit: v => cfg({ zeit: +v }), runden: v => cfg({ runden: +v ? Math.max(1, Math.min(40, V.max + +v)) : 0 }), opt: (v, e) => cfg({ opt: { [v]: e.checked ? 1 : 0 } }), thema: v => cfg({ aus: V.cfg.aus.includes(v) ? V.cfg.aus.filter(x => x !== v) : [...V.cfg.aus, v] }),
  mute: () => { T.isOn() ? T.stop() : (T.start(), T.ding()); role === 'board' ? tonDlg() : dialog(); }, full: () => { const d = document.documentElement; document.fullscreenElement ? document.exitFullscreen() : (d.requestFullscreen || d.webkitRequestFullscreen)?.call(d); },
  schau: () => { ui.schau = true; T.start(); render(V); }, dzub: () => dlg.close()
};
function tonDlg() { dlg.innerHTML = `<div>${D.ton()}</div><div class="dfuss"><button class="go" data-a="dzub">Fertig</button></div>`; if (!dlg.open) dlg.showModal(); dlg.addEventListener('close', () => { dlg.innerHTML = ''; }, { once: true }); }
const klick = e => { const b = e.target.closest('[data-a]'); if (!b) { if (cred && e.type === 'click' && e.target.closest('#buehne') && cred.i < cred.S.length) cred.show(); return; } if (b.disabled) return; if ((b.type === 'checkbox') !== (e.type === 'change')) return; A[b.dataset.a]?.(b.dataset.v, b); };
document.addEventListener('click', klick); document.addEventListener('change', klick);
document.addEventListener('input', e => { if (e.target.id === 'vm') { T.vol.music = e.target.value / 100; T.level(); } if (e.target.id === 'vf') { T.vol.fx = e.target.value / 100; T.level(); } if (e.target.id === 'name') ui.name = e.target.value; if (e.target.classList?.contains('jt')) { Z(e.target.dataset.w).jt = e.target.value; render(V); } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'code') A.joincode(); if (e.key === 'Enter' && e.target.id === 'name') enter(); if (e.key === 'Enter' && e.target.classList?.contains('jt')) e.target.blur(); });

const q = new URLSearchParams(location.search), c0 = (q.get('c') || '').toUpperCase().slice(0, 8);
if (c0) { code = c0; role = q.get('t') ? 'board' : 'ich'; tok = role === 'board' ? '' : myTok(); connect(); } else home();
