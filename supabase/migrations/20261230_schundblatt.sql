create table public.schundblatt_games (
  code text primary key, state jsonb not null, prev jsonb not null default '[]'::jsonb, v integer not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index schundblatt_games_updated_at_idx on public.schundblatt_games (updated_at);
create table public.schundblatt_photos (
  code text not null references public.schundblatt_games(code) on delete cascade, pid text not null, data text not null, primary key (code, pid)
);
alter table public.schundblatt_games enable row level security;
alter table public.schundblatt_photos enable row level security;
revoke all on public.schundblatt_games, public.schundblatt_photos from anon, authenticated;
grant select, insert, update, delete on public.schundblatt_games, public.schundblatt_photos to service_role;
comment on table public.schundblatt_games is 'Nur die Edge Function "schundblatt" greift zu. Bewusst keine Policies.';
select cron.schedule('schundblatt-aufraeumen', '52 * * * *', $$delete from public.schundblatt_games where updated_at < now() - interval '6 hours'$$);
