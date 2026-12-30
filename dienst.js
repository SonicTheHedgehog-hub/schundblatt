// Verarbeitet jede Anfrage. db ist die Datenbank (auf dem Server Supabase, im Test ein Speicher). Jedes Gerät weist sich mit einem geheimen Schlüssel (tok) aus.
import { newGame, join, claim, playerAct, hostAct, lauf, view, gast } from './engine.js';
const fail = m => { throw new Error('!' + m); };
const AB = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const rand = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => AB[x % AB.length]).join('');
const show = (S, tok, board) => {
  const p = tok ? S.P.find(q => q.tok === tok) : null;
  if (board) return view(S, 'board'); if (tok && tok === S.host) return view(S, 'host', p); if (p) return view(S, 'player', p); return gast(S, tok);
};
const MERK = ['start', 'next', 'force', 'zeit', 'weg', 'ende', 'for', 'vor'];
export async function anfrage(m, db, ping) {
  const tok = String(m.tok || '').slice(0, 80), code = String(m.code || '').toUpperCase().slice(0, 8);
  const load = async () => await db.load(code) || fail('Dieses Spiel gibt es nicht mehr.');
  // Kommt ein anderes Gerät dazwischen, wird mit dem neuen Stand wiederholt
  const change = async (fn, keep) => {
    for (let i = 0; i < 25; i++) {
      const row = await load(); let S = row.state; const vorher = keep ? structuredClone(S) : null, r = fn(S, row); let prev;
      if (r?.state) { S = r.state; prev = r.prev; } else { lauf(S, Date.now()); if (vorher) prev = [...row.prev, vorher].slice(-5); }
      S.v = row.v + 1; if (await db.save(code, S, row.v, prev)) { ping(code, S.v); return S; }
      await new Promise(z => setTimeout(z, 15 + Math.random() * 90));
    }
    fail('Gerade ist viel los. Bitte tippe noch einmal.');
  };
  if (m.a === 'view') { const { state: S, v } = await load(); return m.since === v ? { same: 1, v, now: Date.now() } : show(S, tok, !!m.board); }
  if (m.a === 'photo') { await load(); return { data: await db.photo(code, String(m.id)) || null }; }
  if (tok.length < 20) fail('Ungültiges Gerät.');
  if (m.a === 'create') { const c = rand(6), S = newGame(c, tok, m.used); await db.create(c, S); return show(S, tok); }
  if (m.a === 'join') return show(await change(S => { if (S.P.some(p => p.tok === tok)) return; if (m.back) claim(S, String(m.back), tok); else join(S, m, tok); }), tok);
  if (m.a === 'host') {
    const own = S => { if (S.host !== tok) fail('Das darf nur die Leitung.'); };
    if (m.do === 'close') { const { state } = await load(); own(state); await db.del(code); ping(code, state.v + 1, true); return { closed: 1 }; }
    if (m.do === 'undo') return show(await change((S, row) => {
      own(S); const prev = [...row.prev], o = prev.pop(); if (!o) fail('Es gibt keinen Schritt zum Zurücknehmen.');
      // Anmeldungen, Fotos, Vorschläge und die Leitung bleiben auf dem neuesten Stand
      o.P.forEach(p => { const q = S.P.find(x => x.id === p.id); if (q) { p.tok = q.tok; p.ph = q.ph; p.phn = q.phn; p.ohne = q.ohne; p.en = q.en; } }); o.P = o.P.filter(p => S.P.some(q => q.id === p.id)); S.P.forEach(q => { if (!o.P.some(p => p.id === q.id)) o.P.push({ ...q, k: 0, pl: 0, mi: 0 }); });
      const da = new Set(o.P.map(p => p.id)); for (const k in o.leg) if (!da.has(k)) delete o.leg[k]; for (const k in o.kuer) if (!da.has(k)) delete o.kuer[k]; if (!da.has(o.ch)) o.ch = o.P[0]?.id || null;
      o.host = S.host; o.hostNeu = S.hostNeu; o.claims = S.claims; o.eigS = S.eigS; o.eigB = S.eigB; o.cfg = S.cfg; o.used = [...new Set([...o.used, ...S.used])]; if (o.tm) o.tm = Date.now() + o.cfg.zeit * 1000; return { state: o, prev };
    }), tok);
    return show(await change(S => { own(S); hostAct(S, m, Date.now()); }, MERK.includes(m.do)), tok);
  }
  const me = S => S.P.find(p => p.tok === tok) || fail('Du bist in diesem Spiel nicht angemeldet.');
  if (m.a === 'act') return show(await change(S => { playerAct(S, me(S), m, Date.now()); }), tok);
  if (m.a === 'setphoto') {
    const pick = S => S.host === tok && m.id ? S.P.find(p => p.id === m.id) || fail('Diese Person gibt es nicht.') : me(S), p = pick((await load()).state);
    if (m.data && (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(m.data) || m.data.length > 70000)) fail('Das Foto konnte nicht gelesen werden.');
    await db.setPhoto(code, p.id, m.data || null);
    return show(await change(S => { const q = pick(S); q.ph = m.data ? (q.phn = (q.phn || 0) + 1) : 0; }), tok);
  }
  fail('Unbekannte Anfrage.');
}
export async function antwort(raw, db, ping) {
  try { if (raw.length > 90000) fail('Die Daten sind zu groß.'); return [200, await anfrage(JSON.parse(raw), db, ping)]; }
  catch (e) { const t = String(e?.message || e); if (t.startsWith('!')) return [400, { error: t.slice(1) }]; console.error(t); return [500, { error: 'Der Server hat gerade ein Problem. Bitte versuche es noch einmal.' }]; }
}
