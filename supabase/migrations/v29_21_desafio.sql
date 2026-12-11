-- v29.21: desafio do dia. Todo mundo joga a mesma quebrada com a mesma semente (mesmo horário, clima, loja e
-- arrumação do mapa) e tem um ranking só do dia. O servidor sorteia o mapa e a semente (pela data de Brasília),
-- abre a partida do desafio e põe no ranking só o que o submit_run aceitou. Rodar depois de v29_19_diaria.
-- Pode rodar de novo sem apagar desafios nem resultados.

create table if not exists public.challenge_maps (
  map_id text primary key,
  active boolean not null default true
);
insert into public.challenge_maps (map_id) values ('adega'), ('lava'), ('quadra'), ('laje'), ('cristo'), ('copa'), ('lapa') on conflict do nothing;

create table if not exists public.challenges (
  day date primary key,
  map_id text not null,
  seed int not null check (seed > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.challenge_scores (
  day date not null references public.challenges on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  best_wave int not null default 0,
  best_kills int not null default 0,
  best_seconds int not null default 0,
  best_at timestamptz,
  tries int not null default 0,
  primary key (day, user_id)
);
create index if not exists challenge_scores_rank on public.challenge_scores (day, best_wave desc, best_kills desc, best_seconds asc);

alter table public.runs add column if not exists challenge date;
alter table public.challenge_maps enable row level security;
alter table public.challenges enable row level security;
alter table public.challenge_scores enable row level security;

-- o desafio de um dia: criado na primeira vez que alguém pergunta, igual para todos
create or replace function public.challenge_for(p_day date) returns public.challenges language plpgsql security definer set search_path to '' as $f$
declare c public.challenges; h text := md5('qz-desafio-' || p_day::text); n int;
begin
  select * into c from public.challenges where day = p_day;
  if found then return c; end if;
  select count(*) into n from public.challenge_maps where active;
  if n = 0 then raise exception 'SEM_DESAFIO'; end if;
  insert into public.challenges (day, map_id, seed)
  select p_day, m.map_id, 1 + (('x' || substr(h, 9, 8))::bit(32)::int & 2147483646)
  from public.challenge_maps m where m.active order by m.map_id
  offset (('x' || substr(h, 1, 8))::bit(32)::int & 2147483647) % n limit 1
  on conflict (day) do nothing;
  select * into c from public.challenges where day = p_day;
  return c;
end $f$;

-- desafio de hoje + ranking do dia (top N e a linha do próprio jogador)
create or replace function public.challenge_today(p_limit int default 20) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare uid uuid := auth.uid(); d date := public.daily_today(); c public.challenges; tz text := (select tz from public.daily_cfg where id = 1);
begin
  if uid is null then raise exception 'SEM_LOGIN'; end if;
  c := public.challenge_for(d);
  return jsonb_build_object('day', d, 'map', c.map_id, 'seed', c.seed, 'ends_at', ((d + 1)::timestamp at time zone tz), 'now', now(),
    'players', (select count(*) from public.challenge_scores s where s.day = d and s.best_wave > 0),
    'me', (select jsonb_build_object('wave', s.best_wave, 'kills', s.best_kills, 'seconds', s.best_seconds, 'tries', s.tries) from public.challenge_scores s where s.day = d and s.user_id = uid),
    'top', coalesce((select jsonb_agg(jsonb_build_object('pos', r.pos, 'name', r.name, 'wave', r.best_wave, 'kills', r.best_kills, 'seconds', r.best_seconds, 'me', r.me) order by r.pos) from (
      select row_number() over (order by s.best_wave desc, s.best_kills desc, s.best_seconds asc, s.best_at asc) pos, p.name::text name,
        s.best_wave, s.best_kills, s.best_seconds, s.user_id = uid me
      from public.challenge_scores s join public.profiles p on p.id = s.user_id
      where s.day = d and s.best_wave > 0 and p.name is not null) r
      where r.pos <= least(greatest(p_limit, 1), 100) or r.me), '[]'::jsonb),
    'yesterday', (select jsonb_build_object('map', y.map_id, 'name', p.name::text, 'wave', s.best_wave, 'kills', s.best_kills)
      from public.challenges y join public.challenge_scores s on s.day = y.day join public.profiles p on p.id = s.user_id
      where y.day = d - 1 and s.best_wave > 0 and p.name is not null order by s.best_wave desc, s.best_kills desc, s.best_seconds asc, s.best_at asc limit 1));
end $f$;

-- abre a partida do desafio de hoje (no mapa do dia); o resultado vai pelo submit_run de sempre
create or replace function public.challenge_start() returns jsonb language plpgsql security definer set search_path to '' as $f$
declare uid uuid := auth.uid(); d date := public.daily_today(); c public.challenges; rid bigint;
begin
  if uid is null then raise exception 'SEM_LOGIN'; end if;
  if not exists (select 1 from public.profiles where id = uid and name is not null) then raise exception 'SEM_NOME'; end if;
  c := public.challenge_for(d);
  update public.runs set ended_at = now(), accepted = false, reason = 'abandonada' where user_id = uid and ended_at is null;
  insert into public.runs (user_id, map_id, challenge) values (uid, c.map_id, d) returning id into rid;
  insert into public.challenge_scores (day, user_id, tries) values (d, uid, 1)
  on conflict (day, user_id) do update set tries = public.challenge_scores.tries + 1;
  update public.profiles set last_seen = now() where id = uid;
  return jsonb_build_object('run', rid, 'map', c.map_id, 'seed', c.seed, 'day', d);
end $f$;

-- partida de desafio aceita pelo submit_run: entra no ranking do dia (vale o melhor: onda, abates, menos tempo)
create or replace function public.challenge_on_run() returns trigger language plpgsql security definer set search_path to '' as $f$
begin
  if new.challenge is null or not coalesce(new.accepted, false) or coalesce(old.accepted, false) then return new; end if;
  insert into public.challenge_scores as s (day, user_id, best_wave, best_kills, best_seconds, best_at, tries)
  values (new.challenge, new.user_id, new.wave, new.kills, new.seconds, now(), 1)
  on conflict (day, user_id) do update set
    best_wave = excluded.best_wave, best_kills = excluded.best_kills, best_seconds = excluded.best_seconds, best_at = excluded.best_at
  where (excluded.best_wave, excluded.best_kills, -excluded.best_seconds) > (s.best_wave, s.best_kills, -s.best_seconds);
  return new;
end $f$;
drop trigger if exists challenge_on_run on public.runs;
create trigger challenge_on_run after update of accepted on public.runs for each row execute function public.challenge_on_run();

revoke all on table public.challenge_maps, public.challenges, public.challenge_scores from anon, authenticated;
revoke execute on function public.challenge_today(int), public.challenge_start() from public, anon;
grant execute on function public.challenge_today(int), public.challenge_start() to authenticated;
revoke execute on function public.challenge_for(date), public.challenge_on_run() from public, anon, authenticated;
