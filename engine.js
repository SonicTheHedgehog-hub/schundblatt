// Alle Regeln von „Schundblatt“. Ohne Netzwerk und Oberfläche, läuft auf dem Server und im Test.
import { BEGRIFFE, SAETZE, THEMEN, beuge, setze, kid } from './karten.js';

export const MIN = 3, MAX = 20;
const fail = m => { throw new Error('!' + m); };
const rnd = a => a[Math.floor(Math.random() * a.length)];
const mix = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.floor(Math.random() * i--); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nid = () => Math.random().toString(36).slice(2, 8);
const text = (x, n) => String(x ?? '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
export const get = (S, id) => S.P.find(p => p.id === id);
const need = (S, id) => get(S, id) || fail('Diese Person gibt es nicht mehr.');
const LEX = new Map(BEGRIFFE.map(b => [b.id, b]));

export const CFG = () => ({ stufe: 2, aus: [], jury: 'chef', runden: 0, zeit: 0, opt: { minus: 1, joker: 1, tausch: 1, zwei: 1, namen: 1 } });
export const newGame = (code, host, used = []) => ({ code, host, v: 0, ph: 'lobby', P: [], cfg: CFG(), used: (Array.isArray(used) ? used : []).filter(x => typeof x === 'string' && x.length < 10).slice(-600), eigS: [], eigB: [], claims: [], rd: 0, max: 0, ch: null, q: null, leg: {}, lis: [], li: 0, kuer: {}, res: null, tm: null, deck: [], abl: [], hist: [], sieger: [] });
// Automatik: bei kleinen Runden sind alle zweimal Chefredaktion, sonst einmal. Je mehr Leute, desto kleiner die Hand
export const rundenVon = (c, n) => c.runden || (n <= 5 ? n * 2 : n);
export const handVon = n => n <= 8 ? 10 : n <= 11 ? 8 : 7;

/* ---------- Begriffe: Kennung, bei Namenskarten mit „@Name“, beim Joker „!Text“ ---------- */
export function karte(S, c) {
  if (c[0] === '!') { const t = c.slice(1); return { g: 'x', f: [t, t, t] }; }
  const [id, n] = c.split('@'), b = LEX.get(id) || S.eigB.find(x => x.id === id); if (!b) return { g: 'x', f: ['nichts', 'nichts', 'nichts'] };
  const f = b.f || beuge(b.g, b.t); return { g: b.g, f: n ? f.map(x => x.replaceAll('@', n)) : f };
}
const passtB = (c, b) => b.s <= c.stufe && b.s >= c.stufe - 1 && !c.aus.includes(b.k) && (c.opt.namen || b.k !== 'n');
const passtS = (c, s) => s.s <= c.stufe && s.s >= c.stufe - 1 && (c.opt.zwei || s.l === 1) && (c.opt.namen || !s.t.includes('{P}'));
export const vorrat = c => ({ b: BEGRIFFE.filter(b => passtB(c, b)).length, s: SAETZE.filter(s => passtS(c, s)).length });
function neuesDeck(S) { const hand = new Set(S.P.flatMap(p => p.h || []).map(c => c.split('@')[0])); S.deck = mix([...S.eigB.filter(b => b.ok).map(b => b.id), ...BEGRIFFE.filter(b => passtB(S.cfg, b)).map(b => b.id)].filter(i => !hand.has(i))); S.abl = []; }
function zieh(S, p) {
  if (!S.deck.length) { S.deck = mix(S.abl); S.abl = []; } if (!S.deck.length) neuesDeck(S); const id = S.deck.pop(); if (!id) return false;
  if (LEX.get(id)?.k === 'n') { const L = S.P.filter(q => q !== p && !q.bot), w = rnd(L.length ? L : S.P.filter(q => q !== p)); if (!w) return zieh(S, p); p.h.push(id + '@' + w.n); } else p.h.push(id); return true;
}
const fuell = (S, p) => { p.h ||= []; let k = 0; while (p.h.length < handVon(S.P.length) && k++ < 40 && zieh(S, p)); };
const ablegen = (S, cs) => cs.forEach(c => { if (c[0] !== '!') S.abl.push(c.split('@')[0]); });

/* ---------- Leute ---------- */
export function join(S, m, tok, extra = {}) {
  const n = text(m.name, 16).replace(/[@!{}[\]|]/g, ''); if (!n) fail('Bitte gib einen Namen ein.');
  if (S.P.length >= MAX) fail(`Mehr als ${MAX} Personen passen nicht in die Redaktion.`); if (S.ph === 'credits') fail('Der Abspann läuft gerade. Komm gleich zur nächsten Runde dazu.');
  if (S.P.some(p => p.n.toLowerCase() === n.toLowerCase())) fail('Den Namen gibt es schon. Nimm einen anderen.');
  const p = { id: nid(), n, tok, ph: 0, k: 0, pl: 0, mi: 0, h: [], ...extra }; S.P.push(p); if (S.ph !== 'lobby') fuell(S, p); return p;
}
export function claim(S, name, tok) {
  if (S.claims.some(c => c.tok === tok)) return; const p = S.P.find(q => q.n === name && !q.bot) || fail('Diese Person gibt es nicht.');
  if (S.claims.length > 20) S.claims.shift(); S.claims.push({ id: nid(), tok, pid: p.id });
}
const BOTS = ['Bot Berta', 'Bot Bruno', 'Bot Carla', 'Bot Dieter', 'Bot Elke', 'Bot Fritz', 'Bot Gisela', 'Bot Horst', 'Bot Inge', 'Bot Jürgen', 'Bot Karin', 'Bot Lothar', 'Bot Moni', 'Bot Norbert', 'Bot Olga', 'Bot Paul', 'Bot Rita', 'Bot Sepp', 'Bot Tina', 'Bot Uwe'];

/* ---------- Ablauf ---------- */
function satz(S) {
  const c = S.cfg, da = new Set(S.used), eig = S.eigS.filter(e => e.ok && !da.has(e.id)); let q;
  if (eig.length && Math.random() < .45) q = { ...eig[0], r: 'T', l: 1 };
  else {
    let L = SAETZE.filter(s => passtS(c, s) && !da.has(s.id)); if (!L.length) { const alt = new Set(SAETZE.filter(s => passtS(c, s)).map(s => s.id)), jetzt = new Set(S.hist.slice(-15).map(h => h.id)); S.used = S.used.filter(x => !alt.has(x)); L = SAETZE.filter(s => passtS(c, s) && !jetzt.has(s.id)); }
    const hoch = L.filter(s => s.s === c.stufe); q = rnd(hoch.length && Math.random() < .7 ? hoch : L);
  }
  const P = S.P.filter(p => p.id !== S.ch && !p.bot), w = rnd(P.length ? P : S.P); S.used.push(q.id); S.q = { id: q.id, r: q.r, l: q.l, t: q.t.replaceAll('{P}', w.n), wer: q.t.includes('{P}') ? w.id : null };
}
function runde(S, now) {
  S.rd++; S.P.forEach(p => fuell(S, p)); const i = S.P.findIndex(p => p.id === S.ch); S.ch = S.P[(i + 1) % S.P.length].id;
  S.leg = {}; S.lis = []; S.li = 0; S.kuer = {}; S.res = null; S.ph = 'legen'; satz(S); S.tm = S.cfg.zeit ? now + S.cfg.zeit * 1000 : null;
}
const spieler = S => S.P.filter(p => p.id !== S.ch), waehler = S => S.cfg.jury === 'alle' ? S.P : S.P.filter(p => p.id === S.ch);
function legen(S, p, cs) {
  if (S.ph !== 'legen') fail('Der Redaktionsschluss war schon.'); if (p.id === S.ch) fail('Du bist diese Runde Chefredaktion und legst keinen Begriff.');
  if (!Array.isArray(cs) || cs.length !== S.q.l) fail(S.q.l === 2 ? 'Dieser Satz braucht zwei Begriffe.' : 'Wähle genau einen Begriff.');
  if (S.leg[p.id]) zurueck(S, p); cs = cs.map(c => String(c)[0] === '!' ? '!' + text(String(c).slice(1), 60).replace(/[\u0001-\u0003]/g, '') : String(c));
  const j = cs.filter(c => c[0] === '!'); if (j.length > 1) fail('Nur ein Joker pro Satz.');
  if (j.length) { if (!S.cfg.opt.joker || p.jo) fail('Dein Joker ist schon verbraucht.'); if (j[0].length < 3) fail('Dein eigener Begriff ist zu kurz.'); }
  const H = cs.filter(c => c[0] !== '!'); if (new Set(H).size !== H.length || H.some(c => !p.h.includes(c))) fail('Diesen Begriff hast du nicht auf der Hand.');
  p.h = p.h.filter(c => !H.includes(c)); if (j.length) p.jo = 1; S.leg[p.id] = cs;
}
function zurueck(S, p) { const cs = S.leg[p.id]; if (!cs) return; cs.forEach(c => { if (c[0] === '!') p.jo = 0; else p.h.push(c); }); delete S.leg[p.id]; }
function schluss(S) {
  const L = Object.keys(S.leg).filter(id => get(S, id)); if (!L.length) fail('Es ist noch keine Schlagzeile da.');
  S.lis = mix(L).map(pid => ({ pid, c: S.leg[pid] })); S.li = 0; S.ph = 'lesen'; S.tm = null;
}
function weiter(S) { if (S.ph !== 'lesen') return; if (S.li < S.lis.length - 1) S.li++; else { S.ph = 'wahl'; } }
const schwach = S => S.cfg.opt.minus && S.lis.length > 2;
function kueren(S, p, b, s) {
  if (S.ph !== 'wahl' || !waehler(S).includes(p)) fail('Du bist gerade nicht dran.'); const ok = i => Number.isInteger(i) && S.lis[i] && S.lis[i].pid !== p.id;
  if (!ok(b)) fail('Diese Schlagzeile kannst du nicht wählen.'); if (schwach(S)) { if (!ok(s) || s === b) fail('Wähle auch die schwächste Schlagzeile.'); } else s = null; S.kuer[p.id] = [b, s];
}
export const DAUER = 7400, KNAPP = 3000; // Druckmaschine, Papierkorb (4,4 Sekunden), Titelseite
function druck(S, now) {
  const Z = k => { const c = S.lis.map(() => 0); Object.values(S.kuer).forEach(x => { if (x[k] != null) c[x[k]]++; }); return c; }, b = Z(0), s = Z(1), mb = Math.max(...b), ms = Math.max(...s);
  const best = S.lis.map((_, i) => i).filter(i => b[i] === mb && mb > 0), sch = S.lis.map((_, i) => i).filter(i => s[i] === ms && ms > 0 && !best.includes(i)); if (sch.length > 1) sch.length = 0; // Bei Gleichstand bekommt niemand einen Minuspunkt
  best.forEach(i => { const p = get(S, S.lis[i].pid); if (p) { p.k++; p.pl++; } }); sch.forEach(i => { const p = get(S, S.lis[i].pid); if (p) { p.k--; p.mi++; } });
  S.ph = 'erg'; S.res = { best, sch, at: now, ende: now + (sch.length ? DAUER : KNAPP), zb: b };
  S.lis.forEach(l => ablegen(S, l.c)); S.hist.push({ id: S.q.id, r: S.q.r, ch: S.ch, L: S.lis.map((l, i) => ({ pid: l.pid, t: zeile(S, l.c), b: b[i], w: best.includes(i), x: sch.includes(i), j: l.c.some(c => c[0] === '!') })) });
  if (S.rd >= S.max) ende(S);
}
function ende(S) { const v = p => p.k * 1000 + p.pl, m = Math.max(...S.P.map(v)); S.sieger = S.P.filter(p => v(p) === m).map(p => p.id); }
export const zeile = (S, cs) => setze(S.q.t, cs.map(c => karte(S, c)));
export function lauf(S, now) {
  if (S.ph === 'legen') {
    spieler(S).filter(p => p.bot && !S.leg[p.id]).forEach(p => legen(S, p, mix(p.h).slice(0, S.q.l)));
    if (spieler(S).length && spieler(S).every(p => S.leg[p.id])) schluss(S);
  }
  if (S.ph === 'wahl') { waehler(S).filter(p => p.bot && !S.kuer[p.id]).forEach(p => { const L = mix(S.lis.map((_, i) => i).filter(i => S.lis[i].pid !== p.id)); kueren(S, p, L[0], schwach(S) ? L[1] : null); }); if (waehler(S).every(p => S.kuer[p.id] || !S.lis.some(l => l.pid !== p.id))) druck(S, now); }
}
export function start(S, now) {
  if (S.P.length < MIN) fail(`Ihr braucht mindestens ${MIN} Personen.`); const v = vorrat(S.cfg); if (v.b < S.P.length * handVon(S.P.length) + 8) fail('Mit diesen Themen gibt es zu wenige Begriffe. Schalte ein Thema wieder ein.');
  S.P.forEach(p => { p.k = p.pl = p.mi = 0; p.h = []; p.jo = p.ta = 0; }); S.rd = 0; S.hist = []; S.sieger = []; S.max = rundenVon(S.cfg, S.P.length); S.ch = rnd(S.P).id; neuesDeck(S); runde(S, now);
}
function handeln(S, p, m) {
  if (m.do === 'legen') return legen(S, p, m.c); if (m.do === 'zurueck') { if (S.ph === 'legen') zurueck(S, p); return; } if (m.do === 'kuer') return kueren(S, p, m.b, m.s);
  if (m.do === 'vor') { if (S.ch !== p.id) fail('Nur die Chefredaktion blättert weiter.'); if (m.li === S.li) weiter(S); return; }
  if (m.do === 'tausch') {
    if (S.ph !== 'legen' || S.leg[p.id]) fail('Tauschen geht nur, bevor du abgibst.'); if (!S.cfg.opt.tausch || p.ta) fail('Du hast heute schon getauscht.'); const cs = (Array.isArray(m.c) ? m.c : []).filter(c => p.h.includes(c)); if (!cs.length) fail('Wähle aus, was weg soll.');
    p.ta = 1; p.h = p.h.filter(c => !cs.includes(c)); fuell(S, p); ablegen(S, cs); return;
  }
  fail('Unbekannte Anfrage.');
}
function andererSatz(S, now) { S.P.forEach(p => zurueck(S, p)); satz(S); S.tm = S.cfg.zeit ? now + S.cfg.zeit * 1000 : null; }
export function playerAct(S, p, m, now) {
  if (m.do === 'uebernehmen') { S.host = p.tok; S.hostNeu = (S.hostNeu || 0) + 1; return; } // Falls das Gerät der Leitung weg ist
  if (m.rd != null && m.rd !== S.rd) fail('Diese Runde ist schon vorbei.');
  if (m.do === 'weg') { if (S.ph !== 'legen') fail('Das geht nur vor dem Redaktionsschluss.'); if (m.q !== S.q.id) return; return andererSatz(S, now); }
  if (m.do === 'eigS' || m.do === 'eigB') {
    if ((p.en || 0) >= 12) fail('Zwölf Vorschläge sind genug für einen Abend.'); let x;
    if (m.do === 'eigS') { const t = text(m.t, 130).replace(/[{}[\]]/g, ''); if (!'NAD'.includes(m.f || '?')) fail('Wähle, was in die Lücke passt.'); if ((t.match(/_{2,}/g) || []).length !== 1) fail('Der Satz braucht genau eine Lücke: ___'); if (t.length < 12) fail('Der Satz ist zu kurz.'); x = { id: 's' + kid(t), t: t.replace(/_{2,}/, `{${m.f}}`), ok: 0 }; if (S.eigS.some(e => e.id === x.id)) fail('Den gibt es schon.'); S.eigS = mix([...S.eigS, x]); }
    else { const t = text(m.t, 60).replace(/[*~+@!]/g, ''); if (t.length < 3) fail('Der Begriff ist zu kurz.'); if (!'mfnp'.includes(m.g || '?')) fail('Wähle ein, eine oder Mehrzahl.'); const v = m.g === 'p' ? t : 'ein ' + t.replace(/^(einen|einem|einer|eine|ein|der|die|das) /i, ''); x = { id: 'b' + kid(v), g: m.g, t: v, ok: 0 }; if (S.eigB.some(e => e.id === x.id)) fail('Den gibt es schon.'); S.eigB = mix([...S.eigB, x]); }
    p.en = (p.en || 0) + 1; return;
  }
  handeln(S, p, m);
}
function kick(S, id) {
  if (['lesen', 'wahl', 'erg'].includes(S.ph)) fail('Bitte erst nach dieser Runde, also während die Begriffe gelegt werden.'); if (S.ph === 'legen' && S.P.length <= MIN) fail(`Weniger als ${MIN} Personen gehen nicht.`);
  const i = S.P.findIndex(p => p.id === id); if (i < 0) return; const p = S.P[i]; if (S.ph === 'legen') { zurueck(S, p); ablegen(S, p.h || []); } S.P.splice(i, 1); S.claims = S.claims.filter(c => c.pid !== id); S.sieger = S.sieger.filter(x => x !== id);
  if (S.ch === id) { S.ch = S.P.length ? S.P[i % S.P.length].id : null; if (S.ph === 'legen') zurueck(S, get(S, S.ch)); }
}
export function hostAct(S, m, now) {
  if (m.rd != null && m.rd !== S.rd) fail('Diese Runde ist schon vorbei.');
  switch (m.do) {
    case 'start': if (S.ph !== 'lobby') return; return start(S, now);
    case 'next': if (S.ph !== 'erg') fail('Diese Runde läuft noch.'); if (S.rd >= S.max) { S.ph = 'credits'; return; } return runde(S, now);
    case 'vor': if (m.li === S.li) weiter(S); return;
    case 'force': if (S.ph === 'legen') return schluss(S); if (S.ph === 'wahl') { if (!Object.keys(S.kuer).length) fail('Es hat noch niemand gewählt.'); return druck(S, now); } return;
    case 'zeit': if (S.ph === 'legen' && S.tm && now >= S.tm - 800) { if (Object.keys(S.leg).length > 1) schluss(S); else S.tm = now + S.cfg.zeit * 1000; } return;
    case 'weg': if (S.ph !== 'legen') fail('Das geht nur vor dem Redaktionsschluss.'); return andererSatz(S, now);
    case 'ende': if (S.ph === 'lobby') return; if (!S.hist.length) { S.ph = 'lobby'; return; } ende(S); S.ph = 'credits'; S.tm = null; return;
    case 'neu': S.ph = 'lobby'; S.rd = 0; S.q = S.res = S.tm = null; S.leg = {}; S.lis = []; S.kuer = {}; S.P.forEach(p => { p.k = p.pl = p.mi = 0; p.h = []; }); S.sieger = []; S.hist = []; return;
    case 'kick': return kick(S, m.id);
    case 'ohne': join(S, m, 'ohne-' + nid() + nid(), { ohne: 1 }); return;
    case 'bot': { const n = BOTS.find(b => !S.P.some(p => p.n === b)); join(S, { name: n }, 'bot-' + nid() + nid(), { bot: 1 }); return; }
    case 'for': { const p = need(S, m.id); if (!p.ohne) fail('Diese Person spielt am eigenen Handy.'); return handeln(S, p, { ...m, do: m.was }); }
    case 'eig': { for (const k of ['eigS', 'eigB']) { const e = S[k].find(x => x.id === m.id); if (!e) continue; if (m.ok) { e.ok = 1; if (k === 'eigB') { S.deck.push(e.id); S.deck = mix(S.deck); } } else S[k] = S[k].filter(x => x !== e); } return; }
    case 'claim': { const c = S.claims.find(x => x.id === m.id); if (!c) return; S.claims = S.claims.filter(x => x !== c); if (m.ok) { const p = need(S, c.pid); if (p.tok === S.host) fail('Das ist die Leitung selbst.'); p.tok = c.tok; delete p.ohne; } return; }
    case 'leiter': { const p = need(S, m.id); if (p.bot || p.ohne) fail('Diese Person hat kein Handy im Spiel.'); S.host = p.tok; return; }
    case 'cfg': {
      const c = structuredClone(S.cfg), x = m.cfg || {}, L = S.ph === 'lobby'; if (x.stufe) c.stufe = Math.max(1, Math.min(3, +x.stufe | 0)); if (Array.isArray(x.aus)) c.aus = x.aus.filter(k => THEMEN[k]);
      if (['chef', 'alle'].includes(x.jury)) { if (x.jury !== c.jury && !L) fail('Das lässt sich nur vor dem Start ändern.'); c.jury = x.jury; }
      if (x.runden != null) c.runden = Math.max(0, Math.min(40, +x.runden | 0)); if (x.zeit != null) c.zeit = Math.max(0, Math.min(300, +x.zeit | 0)); if (x.opt) for (const k in c.opt) if (k in x.opt) c.opt[k] = x.opt[k] ? 1 : 0;
      if (!L && x.runden != null && S.ph !== 'erg') S.max = Math.max(S.rd, rundenVon(c, S.P.length)); const n = vorrat(c).b; if (n < Math.max(60, L ? 0 : S.P.length * handVon(S.P.length) + 8)) fail('Dann bleiben zu wenige Begriffe übrig.');
      const alt = JSON.stringify([S.cfg.stufe, S.cfg.aus, S.cfg.opt.namen]); S.cfg = c; if (!L && alt !== JSON.stringify([c.stufe, c.aus, c.opt.namen])) neuesDeck(S); return;
    }
  }
  fail('Unbekannte Anfrage.');
}

/* ---------- Abspann ---------- */
export function abspann(S) {
  const Z = {}; S.P.forEach(p => Z[p.id] = { pl: p.pl, mi: p.mi, st: 0, z: null, r: 'T', w: -1 });
  S.hist.forEach(h => h.L.forEach(l => { const z = Z[l.pid]; if (!z) return; z.st += l.b; const w = (l.w ? 100 : l.x ? 40 : 0) + l.b; if (w > z.w || (w === z.w && l.t.length > z.z.length)) { z.w = w; z.z = l.t; z.r = h.r; z.art = l.w ? 'w' : l.x ? 'x' : ''; } }));
  const T = [], frei = id => T.filter(t => t.id === id).length < 2, best = (f, min, t, d) => { const L = S.P.filter(p => frei(p.id)).map(p => [f(p, Z[p.id]), p.id]); if (!L.length) return; const m = Math.max(...L.map(x => x[0])); if (m < min) return; const W = L.filter(x => x[0] === m); if (W.length < 3) W.forEach(([v, id]) => T.push({ id, t, d: d(v) })); };
  best(p => p.pl, 1, 'Goldene Feder', v => `${v}-mal auf der Titelseite`); best(p => p.mi, 1, 'Stammgast im Papierkorb', v => `${v}-mal zerknüllt`); best(p => p.pl && p.mi ? p.pl + p.mi : 0, 2, 'Genie und Wahnsinn', () => 'Titelseite und Papierkorb');
  if (S.cfg.jury === 'alle') best((p, z) => z.st, 2, 'Liebling der Leser', v => `${v} Stimmen insgesamt`);
  const jo = S.hist.flatMap(h => h.L).find(l => l.j && l.w && Z[l.pid]); if (jo && frei(jo.pid)) T.push({ id: jo.pid, t: 'Joker des Abends', d: 'eigener Begriff, erste Seite' });
  best(p => !p.pl && !p.mi ? 1 : 0, 1, 'Geheimtipp der Redaktion', () => 'weder gelobt noch zerknüllt');
  return { titel: T, pers: Z, rd: S.hist.length, top: S.hist.flatMap(h => h.L.filter(l => l.w && Z[l.pid]).map(l => ({ pid: l.pid, t: l.t, r: h.r, b: l.b }))).sort((a, b) => b.b - a.b).slice(0, 6) };
}

/* ---------- Wer darf was sehen ---------- */
export function view(S, who, p, now = Date.now()) {
  const alle = S.cfg.jury === 'alle', W = S.ph === 'wahl' ? waehler(S) : [], V = { v: S.v, who, now, code: S.code, ph: S.ph, rd: S.rd, max: S.ph === 'lobby' ? rundenVon(S.cfg, S.P.length) : S.max, cfg: S.cfg, ch: S.ch, sieger: S.sieger, tm: S.tm, host: S.P.find(q => q.tok === S.host)?.id || null,
    P: S.P.map(q => ({ id: q.id, n: q.n, ph: q.ph, bot: q.bot, ohne: q.ohne, k: q.k, pl: q.pl, mi: q.mi, da: S.ph === 'legen' ? q.id === S.ch || !!S.leg[q.id] : S.ph === 'wahl' ? !W.includes(q) || !!S.kuer[q.id] : undefined })) };
  if (S.q) V.q = { ...S.q, leer: setze(S.q.t, []) };
  if (S.ph === 'lesen') { V.li = S.li; V.ln = S.lis.length; V.lis = S.lis.slice(0, S.li + 1).map(l => ({ t: zeile(S, l.c) })); }
  if (S.ph === 'wahl') { V.minus = !!schwach(S); V.lis = S.lis.map(l => ({ t: zeile(S, l.c) })); }
  if (S.ph === 'erg') { V.res = { ...S.res, zb: alle ? S.res.zb : undefined }; V.lis = S.lis.map(l => ({ t: zeile(S, l.c), pid: l.pid })); }
  if (S.ph === 'credits') V.ab = abspann(S);
  const blatt = q => ({ h: ['legen', 'lesen', 'wahl', 'erg'].includes(S.ph) ? (q.h || []).map(c => ({ c, f: karte(S, c).f, g: karte(S, c).g })) : [], leg: S.ph === 'legen' && S.leg[q.id] ? zeile(S, S.leg[q.id]) : null, jo: !!q.jo || !S.cfg.opt.joker, ta: !!q.ta || !S.cfg.opt.tausch, dran: W.includes(q) && !S.kuer[q.id], kuer: S.kuer[q.id] || null, mein: ['lesen', 'wahl'].includes(S.ph) ? S.lis.findIndex(l => l.pid === q.id) : -1 });
  if (p) { V.me = { id: p.id, ph: p.ph, en: p.en || 0, ...blatt(p) }; if (S.ph === 'lesen' && V.me.mein > S.li) V.me.mein = -1; }
  if (who === 'host') { V.eig = [...S.eigS.filter(e => !e.ok).map(e => ({ id: e.id, t: setze(e.t, []) })), ...S.eigB.filter(e => !e.ok).map(e => ({ id: e.id, t: beuge(e.g, e.t)[0], b: 1 }))]; V.claims = S.claims.map(c => ({ id: c.id, pid: c.pid })); V.used = S.used; V.vorrat = vorrat(S.cfg); V.fuer = {}; S.P.filter(q => q.ohne).forEach(q => V.fuer[q.id] = blatt(q)); }
  return V;
}
export const gast = (S, tok) => ({ v: S.v, who: 'gast', ph: S.ph, code: S.code, pending: S.claims.some(c => c.tok === tok), names: S.P.filter(q => !q.bot && q.tok !== S.host).map(q => q.n) });
