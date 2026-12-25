-- 20 skins que servem em todas as armas (as 38 da folha, a VAI FALAR COM DEUS e o ROJÃO), com um kit por classe.
-- Comum e rara: moedas (buy_look e buy_kit, que já existem). Lendária: só Z-Coin, pelas funções novas daqui.
-- Preço escolhido pelo dono em 25/12: 150 Z-Coin cada (R$ 2,45 no pacote Punhado) e no máximo 450 pelo que falta da classe (R$ 7,35).
-- Ids iguais aos do jogo (ARM.pele em tools/patches/v30.03-skins-armas/pele.js): wsk_<arma>_<skin> e wkit_<skin>-<classe>.
-- Fica fora de shop_items de propósito: aquela lista enche a loja de roupa e o sorteio dos baús.
-- Quem está em skin_vip recebe todas na hora (as de Z-Coin entram por skin_extras). Pode rodar de novo.
-- As tabelas _skin e _arma somem no fim da transação: rodar o arquivo inteiro numa só (psql -1).
-- Conferido contra o catálogo do jogo em tests/integration/skins-armas/run.sh.

-- um = preço de cada skin; teto = o máximo que se paga pelas que faltam do kit
create table if not exists public.arm_z_shop (
  id text primary key,
  items text[] not null check (cardinality(items) > 0),
  um int not null check (um > 0),
  teto int not null check (teto >= um),
  active boolean not null default true
);
alter table public.arm_z_shop enable row level security;
revoke all on public.arm_z_shop from public, anon, authenticated;

/* compra com Z-Coin: skin avulsa (wsk_...) ou kit (wkit_...). Cobra só o que a pessoa ainda não tem.
   p_max é o preço que apareceu na tela: se o do servidor for maior, não cobra */
create or replace function public.buy_arm_z(p_id text, p_max int)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); k public.arm_z_shop; falta text[]; pr int; have int;
begin
  if uid is null then raise exception 'SEM_LOGIN'; end if;
  select * into k from public.arm_z_shop where id = p_id and active;
  if not found then raise exception 'ITEM_INVALIDO'; end if;
  insert into public.wallets (user_id) values (uid) on conflict do nothing;
  -- a trava da carteira vem antes de olhar o que a pessoa tem: dois toques seguidos não cobram duas vezes
  select zcoin into have from public.wallets where user_id = uid for update;
  select array_agg(i.id) into falta from unnest(k.items) as i(id)
    where not exists (select 1 from public.items_owned o where o.user_id = uid and o.item_id = i.id);
  if falta is null then raise exception 'JA_TEM'; end if;
  pr := least(k.um * cardinality(falta), k.teto);
  if p_max is null or pr > p_max then raise exception 'PRECO_MUDOU'; end if;
  if have < pr then raise exception 'ZCOIN_INSUFICIENTE'; end if;
  perform public.wallet_add(uid, 'zcoin', -pr, 'arma ' || p_id);
  insert into public.items_owned (user_id, item_id, source, created_at)
    select uid, i.id, 'zcoin ' || p_id, now() from unnest(falta) as i(id);
  return jsonb_build_object('items', to_jsonb(k.items), 'price', pr, 'zcoin', (select zcoin from public.wallets where user_id = uid));
end $$;
revoke all on function public.buy_arm_z(text, int) from public, anon;
grant execute on function public.buy_arm_z(text, int) to authenticated;

-- preço em moedas; sem preço = lendária, vendida em Z-Coin
create temp table _skin (id text primary key, preco int) on commit drop;
insert into _skin values
  ('calcadao', 300),
  ('azulejo', 300),
  ('xadrez-de-boteco', 300),
  ('tijolinho', 300),
  ('caixote', 300),
  ('remendo', 300),
  ('onca-pintada', 600),
  ('cobra-coral', 600),
  ('placa-mae', 600),
  ('teia', 600),
  ('trovoada', 600),
  ('escama', 600),
  ('vaca-louca', 600),
  ('baralho', 600),
  ('labareda', null),
  ('caveira-de-ouro', null),
  ('galaxia', null),
  ('lava', null),
  ('cristal', null),
  ('letreiro', null);
create temp table _arma (classe text, id text primary key) on commit drop;
insert into _arma select c, unnest(l) from (values
  ('pistolas', array['pistol', 'quadrada', 'glock', 'uspb', 'usp', 'fiveseven', 'deagle']),
  ('smg', array['smg', 'uzi', 'skorpion', 'mp5', 'p90']),
  ('escopetas', array['shotgun', 'pump', 'serrada', 'tatica', 'spas']),
  ('fuzis', array['rifle', 'm4', 'g36', 'aug', 'scar', 'fal', 'g3', 'ia2', 'galil', 'akcurta']),
  ('precisao', array['caca', 'mosquetao', 'papo', 'dragunov', 'awp', 'barrett']),
  ('pesadas', array['m249', 'm60', 'rocket', 'bazuca', 'ray', 'deus', 'rojao'])
) as t(c, l);

insert into public.coin_prices (item_id, price, active)
  select 'wsk_' || a.id || '_' || s.id, s.preco, true from _arma a cross join _skin s where s.preco is not null
on conflict (item_id) do update set price = excluded.price, active = true;

insert into public.coin_kits (kit_id, items, active)
  select 'wkit_' || s.id || '-' || a.classe, array_agg('wsk_' || a.id || '_' || s.id order by a.id), true
  from _arma a cross join _skin s where s.preco is not null group by s.id, a.classe
on conflict (kit_id) do update set items = excluded.items, active = true;

insert into public.arm_z_shop (id, items, um, teto)
  select 'wsk_' || a.id || '_' || s.id, array['wsk_' || a.id || '_' || s.id], 150, 150 from _arma a cross join _skin s where s.preco is null
  union all
  select 'wkit_' || s.id || '-' || a.classe, array_agg('wsk_' || a.id || '_' || s.id order by a.id), 150, 450
  from _arma a cross join _skin s where s.preco is null group by s.id, a.classe
on conflict (id) do update set items = excluded.items, um = excluded.um, teto = excluded.teto, active = true;

insert into public.skin_extras (item_id)
  select 'wsk_' || a.id || '_' || s.id from _arma a cross join _skin s where s.preco is null
on conflict do nothing;

