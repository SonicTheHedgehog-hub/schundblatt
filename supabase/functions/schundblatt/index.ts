// Einziger Zugang zum Spielstand von „Schundblatt“. Die Tabellen der anderen Spiele werden nicht berührt.
import { createClient } from 'npm:@supabase/supabase-js@2.57.4';
import { antwort } from './dienst.js';

const URL_ = Deno.env.get('SUPABASE_URL')!, KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const sb = createClient(URL_, KEY, { auth: { persistSession: false } });
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const ok = ({ data, error }: any) => { if (error) throw error; return data; };
const G = () => sb.from('schundblatt_games'), F = () => sb.from('schundblatt_photos');
const db = {
  load: async (c: string) => ok(await G().select('state,v,prev').eq('code', c).maybeSingle()),
  create: async (c: string, S: any) => ok(await G().insert({ code: c, state: S })),
  save: async (c: string, S: any, v: number, prev?: any) => !!ok(await G().update({ state: S, v: S.v, updated_at: new Date().toISOString(), ...(prev ? { prev } : {}) }).eq('code', c).eq('v', v).select('v')).length,
  del: async (c: string) => ok(await G().delete().eq('code', c)),
  photo: async (c: string, id: string) => ok(await F().select('data').eq('code', c).eq('pid', id).maybeSingle())?.data,
  setPhoto: async (c: string, pid: string, data: string | null) => ok(data ? await F().upsert({ code: c, pid, data }) : await F().delete().eq('code', c).eq('pid', pid)),
};
function ping(code: string, v: number, closed = false) {
  const p = fetch(`${URL_}/realtime/v1/api/broadcast`, { method: 'POST', headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: [{ topic: 'sz:' + code, event: 'v', payload: { v, closed } }] }) }).catch(() => {});
  // @ts-ignore EdgeRuntime gibt es nur auf dem Server
  if (typeof EdgeRuntime !== 'undefined') EdgeRuntime.waitUntil(p);
}
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const [s, o] = await antwort(await req.text(), db, ping);
  return new Response(JSON.stringify(o), { status: s as number, headers: { ...cors, 'Content-Type': 'application/json' } });
});
