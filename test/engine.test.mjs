import { newGame, join, hostAct, playerAct, lauf, view, gast, handVon, MIN } from '../engine.js'; import assert from 'node:assert';
const R = a => a[Math.floor(Math.random() * a.length)]; let sp = 0, saetze = 0;
for (let k = 0; k < +(process.env.N || 150); k++) {
  const n = 3 + k % 13, S = newGame('ABC', 'HOSTTOK', []); let now = 1e6; join(S, { name: 'Chef' }, 'HOSTTOK'); for (let i = 1; i < n; i++) i % 5 === 4 ? hostAct(S, { do: 'ohne', name: 'O' + i }, now) : i % 5 === 3 ? hostAct(S, { do: 'bot' }, now) : join(S, { name: 'P' + i }, 'TOK' + i);
  const jury = k % 2 ? 'alle' : 'chef', opt = Object.fromEntries(['minus', 'joker', 'tausch', 'zwei', 'namen'].map(x => [x, Math.random() < .75])); hostAct(S, { do: 'cfg', cfg: { stufe: 1 + k % 3, jury, opt, zeit: k % 3 ? 0 : 60, runden: k % 7 === 0 ? 20 : 0 } }, now);
  playerAct(S, S.P[0], { do: 'eigS', t: 'Test: Heute gibt es ___ für alle', f: 'A' }, now); playerAct(S, S.P[0], { do: 'eigB', t: 'eine Testkarte', g: 'f' }, now); [...S.eigS, ...S.eigB].forEach(e => hostAct(S, { do: 'eig', id: e.id, ok: 1 }, now));
  hostAct(S, { do: 'start' }, now); lauf(S, now); let st = 0, chefs = {}; const seen = new Set();
  const pruef = () => {
    const ges = JSON.stringify([view(S, 'board', null, now), ...S.P.map(p => view(S, 'player', p, now)), view(S, 'host', S.P[0], now), gast(S, 'x')]); assert(!/TOK|bot-|ohne-|undefined/.test(ges.replace(/:undefined/g, '')), ges.match(/.{40}(TOK|bot-|ohne-|undefined).{40}/)?.[0]);
    for (const p of [null, ...S.P.filter(p => p.tok !== 'HOSTTOK')]) { const v = view(S, p ? 'player' : 'board', p, now), { me, ...rest } = v, t = JSON.stringify(rest); if (['lesen', 'wahl'].includes(S.ph)) { assert(!/"pid"/.test(t), 'Urheber sichtbar'); } if (S.ph === 'legen') assert(!rest.lis && !/"h":/.test(t)); if (me) assert.deepEqual(me.h.map(x => x.c), p.h); }
    const all = S.P.flatMap(p => p.h.map(c => c.split('@')[0])); assert.equal(new Set(all).size, all.length, 'Begriff doppelt auf der Hand');
  };
  while (S.ph !== 'credits' && st++ < 5000) {
    if (Math.random() < .08) pruef(); now += 9000; const hand = p => p.ohne ? m => hostAct(S, { ...m, do: 'for', id: p.id, was: m.do }, now) : m => playerAct(S, p, m, now);
    if (S.ph === 'legen') {
      if (!Object.keys(S.leg).length || Object.keys(S.leg).every(id => S.P.find(p => p.id === id).bot)) { chefs[S.ch + S.rd] = S.ch; } if (Math.random() < .02) playerAct(S, S.P[0], { do: 'weg', q: S.q.id }, now);
      const L = S.P.filter(p => p.id !== S.ch && !S.leg[p.id]); if (L.length) { const p = R(L); assert(p.h.length >= Math.min(7, handVon(n)), 'Hand zu klein ' + p.h.length); if (opt.tausch && !p.ta && Math.random() < .2) hand(p)({ do: 'tausch', c: p.h.slice(0, 4) }); let c = [...p.h].sort(() => Math.random() - .5).slice(0, S.q.l); if (opt.joker && !p.jo && Math.random() < .1) c[0] = '!meine Tante'; hand(p)({ do: 'legen', c }); if (Math.random() < .1) hand(p)({ do: 'zurueck' }); }
    } else if (S.ph === 'lesen') { const p = S.P.find(p => p.id === S.ch); p.bot ? hostAct(S, { do: 'vor', li: S.li }, now) : hand(p)({ do: 'vor', li: S.li }); }
    else if (S.ph === 'wahl') { const p = S.P.find(p => (jury === 'alle' || p.id === S.ch) && !S.kuer[p.id]); const I = S.lis.map((_, i) => i).filter(i => S.lis[i].pid !== p.id).sort(() => Math.random() - .5); hand(p)({ do: 'kuer', b: I[0], s: I[1] ?? null }); }
    else if (S.ph === 'erg') { saetze += S.lis.length; assert(!seen.has(S.q.id), 'Satz doppelt'); seen.add(S.q.id); assert.equal(S.P.reduce((a, p) => a + p.k, 0), S.P.reduce((a, p) => a + p.pl - p.mi, 0)); hostAct(S, { do: 'next' }, now); }
    lauf(S, now); if (st % 40 === 0) Object.assign(S, JSON.parse(JSON.stringify(S)));
  }
  assert.equal(S.ph, 'credits'); assert.equal(S.hist.length, S.max); if (S.max % n === 0) { const c = {}; S.hist.forEach(h => c[h.ch] = (c[h.ch] || 0) + 1); assert.equal(new Set(Object.values(c)).size, 1, 'Chefredaktion ungleich'); } view(S, 'board').ab.titel.forEach(t => assert(t.id)); assert(S.sieger.length); sp++;
}
console.log(sp, 'Partien fertig,', saetze, 'Schlagzeilen gebaut');
