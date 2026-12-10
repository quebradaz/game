-- v29.19: recompensa diária com sequência ("VOLTA AMANHÃ").
-- O servidor decide tudo: que dia é (horário de Brasília), se a sequência continua ou volta ao dia 1, qual o prêmio e
-- se já pegou hoje. O jogo só pergunta (daily_info) e pede (daily_claim). Rodar depois de v28_8_moedas_nivel_servidor.
-- Pode rodar de novo sem apagar sequências nem trocar prêmios que o dono já mudou.

create table if not exists public.daily_cfg (
  id int primary key default 1 check (id = 1),
  active boolean not null default true,      -- desliga a recompensa diária inteira
  tz text not null default 'America/Sao_Paulo'
);
insert into public.daily_cfg (id) values (1) on conflict do nothing;

-- os 7 dias do ciclo; depois do dia 7 volta ao dia 1 sem perder a sequência
create table if not exists public.daily_rewards (
  day int primary key check (day between 1 and 7),
  kind text not null check (kind in ('coins', 'chip', 'zcoin', 'item')),
  amount int not null default 0 check (amount >= 0),
  item_id text
);
insert into public.daily_rewards (day, kind, amount) values
  (1, 'coins', 150), (2, 'coins', 250), (3, 'chip', 1), (4, 'coins', 400), (5, 'chip', 2), (6, 'coins', 700), (7, 'zcoin', 10)
on conflict (day) do nothing;

create table if not exists public.daily_streak (
  user_id uuid primary key references public.profiles on delete cascade,
  streak int not null default 0,     -- dias seguidos até last_day
  best int not null default 0,
  total int not null default 0,      -- quantos dias pegou na vida
  last_day date,                     -- último dia (Brasília) em que pegou
  updated_at timestamptz not null default now()
);
alter table public.daily_streak enable row level security;
alter table public.daily_rewards enable row level security;
alter table public.daily_cfg enable row level security;

create or replace function public.daily_today() returns date language sql stable set search_path to '' as $$
  select (now() at time zone (select tz from public.daily_cfg where id = 1))::date;
$$;

-- estado do jogador, sem mudar nada
create or replace function public.daily_info() returns jsonb language plpgsql stable security definer set search_path to '' as $f$
declare uid uuid := auth.uid(); c public.daily_cfg; d date := public.daily_today(); s public.daily_streak; cur int; nxt int; got boolean;
begin
  if uid is null then raise exception 'SEM_LOGIN'; end if;
  select * into c from public.daily_cfg where id = 1;
  select * into s from public.daily_streak where user_id = uid;
  got := found and s.last_day = d;
  -- sequência que ainda vale: pegou hoje ou ontem; senão já quebrou
  cur := case when found and s.last_day >= d - 1 then s.streak else 0 end;
  nxt := cur % 7 + 1;
  return jsonb_build_object(
    'active', c.active, 'today', d, 'claimed', got, 'streak', cur, 'best', coalesce(s.best, 0), 'total', coalesce(s.total, 0),
    'broke', found and s.last_day < d - 1 and s.streak > 0, 'lost', case when found and s.last_day < d - 1 then s.streak else 0 end,
    -- got: o dia do ciclo que pegou hoje; next: o próximo a pegar (hoje se ainda não pegou, amanhã se já pegou)
    'day', case when got then (cur - 1) % 7 + 1 else null end, 'next', nxt,
    'next_at', ((d + 1)::timestamp at time zone c.tz), 'now', now(),
    'rewards', (select jsonb_agg(jsonb_build_object('day', r.day, 'kind', r.kind, 'amount', r.amount, 'item', r.item_id) order by r.day) from public.daily_rewards r));
end $f$;

-- pega a recompensa de hoje (uma vez por conta por dia)
create or replace function public.daily_claim() returns jsonb language plpgsql security definer set search_path to '' as $f$
declare uid uuid := auth.uid(); c public.daily_cfg; d date := public.daily_today(); s public.daily_streak; n int; pos int; r public.daily_rewards;
begin
  if uid is null then raise exception 'SEM_LOGIN'; end if;
  select * into c from public.daily_cfg where id = 1;
  if not c.active then raise exception 'DIARIA_DESLIGADA'; end if;
  if not exists (select 1 from public.profiles where id = uid) then raise exception 'SEM_PERFIL'; end if;
  insert into public.daily_streak (user_id) values (uid) on conflict do nothing;
  select * into s from public.daily_streak where user_id = uid for update;
  if s.last_day = d then raise exception 'JA_PEGOU_HOJE'; end if;
  n := case when s.last_day = d - 1 then s.streak + 1 else 1 end;
  pos := (n - 1) % 7 + 1;
  select * into r from public.daily_rewards where day = pos;
  if not found then raise exception 'SEM_PREMIO'; end if;
  update public.daily_streak set streak = n, best = greatest(best, n), total = total + 1, last_day = d, updated_at = now() where user_id = uid;
  perform public.grant_prize(uid, r.kind, r.amount, r.item_id, 'diaria dia ' || pos || ' (' || d || ')');
  return jsonb_build_object('kind', r.kind, 'amount', r.amount, 'item', r.item_id, 'day', pos, 'streak', n,
    'best', greatest(s.best, n), 'next_at', ((d + 1)::timestamp at time zone c.tz),
    'wallet', (select jsonb_build_object('coins', w.coins, 'chips', w.chips, 'zcoin', w.zcoin) from public.wallets w where w.user_id = uid));
end $f$;

revoke all on table public.daily_cfg, public.daily_rewards, public.daily_streak from anon, authenticated;
revoke execute on function public.daily_info(), public.daily_claim() from public, anon;
grant execute on function public.daily_info(), public.daily_claim() to authenticated;
revoke execute on function public.daily_today() from public, anon, authenticated;
