-- v30.23: presentes por data. O primeiro é o de Natal: gorro e skin PAPEL DE PRESENTE para quem entrar na conta até 30/12/2026.
-- O servidor decide se o presente está aberto, o que vem dentro e se a conta já pegou. Pode rodar de novo sem mudar datas nem resgates.
-- Mudar a data:  update public.gift_events set ends_at = '2027-01-01 00:00-03' where id = 'natal-2026';
-- Desligar:      update public.gift_events set active = false where id = 'natal-2026';
create table if not exists public.gift_events (
  id text primary key,
  items text[] not null check (cardinality(items) between 1 and 12),
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null,
  active boolean not null default true
);
create table if not exists public.gift_claims (
  user_id uuid not null references public.profiles (id) on delete cascade,
  gift_id text not null references public.gift_events (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, gift_id)
);
alter table public.gift_events enable row level security;
alter table public.gift_claims enable row level security;
revoke all on table public.gift_events, public.gift_claims from anon, authenticated;

-- wsk_todas_presente = a skin em todas as armas, com uma marca só. Fecha à meia-noite de 30 para 31 de dezembro, em Brasília
insert into public.gift_events (id, items, starts_at, ends_at) values
  ('natal-2026', array['nv_chapeu_natal', 'wsk_todas_presente'], '2026-12-25 00:00-03', '2026-12-31 00:00-03')
on conflict (id) do nothing;

-- o presente aberto agora: o que a conta ainda não pegou vem primeiro. Nulo quando não há nenhum
create or replace function public.gift_info() returns jsonb language plpgsql stable security definer set search_path to '' as $f$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'SEM_LOGIN'; end if;
  return (select jsonb_build_object('id', e.id, 'items', to_jsonb(e.items), 'ends', e.ends_at, 'now', now(), 'claimed', c.user_id is not null)
    from public.gift_events e left join public.gift_claims c on c.gift_id = e.id and c.user_id = uid
    where e.active and now() >= e.starts_at and now() < e.ends_at order by (c.user_id is not null), e.ends_at limit 1);
end $f$;

-- resgata uma vez por conta. Repetir o pedido (toque duplo, internet que caiu) devolve o mesmo presente sem dar de novo
create or replace function public.gift_claim(p_id text) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare uid uuid := auth.uid(); e public.gift_events;
begin
  if uid is null then raise exception 'SEM_LOGIN'; end if;
  if not exists (select 1 from public.profiles where id = uid) then raise exception 'SEM_PERFIL'; end if;
  select * into e from public.gift_events where id = p_id;
  if not found then raise exception 'PRESENTE_ENCERRADO'; end if;
  if not exists (select 1 from public.gift_claims where user_id = uid and gift_id = e.id) then
    if not e.active or now() < e.starts_at or now() >= e.ends_at then raise exception 'PRESENTE_ENCERRADO'; end if;
    insert into public.gift_claims (user_id, gift_id) values (uid, e.id) on conflict do nothing;
    insert into public.items_owned (user_id, item_id, source, created_at) select uid, i, e.id, now() from unnest(e.items) i on conflict do nothing;
  end if;
  return jsonb_build_object('id', e.id, 'items', to_jsonb(e.items));
end $f$;
revoke execute on function public.gift_info(), public.gift_claim(text) from public, anon;
grant execute on function public.gift_info(), public.gift_claim(text) to authenticated;

-- contas do passe de skins recebem sozinhas (gatilho skin_vip_sync)
insert into public.skin_extras (item_id) values ('nv_chapeu_natal'), ('wsk_todas_presente') on conflict do nothing;
