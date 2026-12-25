-- v30.03: 20 skins que servem em todas as armas (as 38 da folha, a VAI FALAR COM DEUS e o ROJÃO), com um kit por classe.
-- Só dados: a compra usa buy_look (avulsa) e buy_kit (20% de desconto sobre o que falta), que já existem.
-- Ids iguais aos do jogo (ARM.pele em tools/patches/v30.03-skins-armas/pele.js): wsk_<arma>_<skin> e wkit_<skin>-<classe>.
-- Quem está em skin_vip recebe todas na hora, pelo gatilho skin_vip_sync. Pode rodar de novo: atualiza preço e reativa.
-- Conferido contra o catálogo do jogo em tests/integration/skins-armas/run.sh.

create temp table _skin (id text primary key, preco int);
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
  ('labareda', 1200),
  ('caveira-de-ouro', 1200),
  ('galaxia', 1200),
  ('lava', 1200),
  ('cristal', 1200),
  ('letreiro', 1200);
create temp table _arma (classe text, id text primary key);
insert into _arma select c, unnest(l) from (values
  ('pistolas', array['pistol', 'quadrada', 'glock', 'uspb', 'usp', 'fiveseven', 'deagle']),
  ('smg', array['smg', 'uzi', 'skorpion', 'mp5', 'p90']),
  ('escopetas', array['shotgun', 'pump', 'serrada', 'tatica', 'spas']),
  ('fuzis', array['rifle', 'm4', 'g36', 'aug', 'scar', 'fal', 'g3', 'ia2', 'galil', 'akcurta']),
  ('precisao', array['caca', 'mosquetao', 'papo', 'dragunov', 'awp', 'barrett']),
  ('pesadas', array['m249', 'm60', 'rocket', 'bazuca', 'ray', 'deus', 'rojao'])
) as t(c, l);

insert into public.coin_prices (item_id, price, active)
  select 'wsk_' || a.id || '_' || s.id, s.preco, true from _arma a cross join _skin s
on conflict (item_id) do update set price = excluded.price, active = true;

insert into public.coin_kits (kit_id, items, active)
  select 'wkit_' || s.id || '-' || a.classe, array_agg('wsk_' || a.id || '_' || s.id order by a.id), true
  from _arma a cross join _skin s group by s.id, a.classe
on conflict (kit_id) do update set items = excluded.items, active = true;

drop table _skin;
drop table _arma;
