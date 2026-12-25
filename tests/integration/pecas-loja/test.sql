-- Preços das 102 peças em moedas (v30.15). Ver run.sh.
do $$
begin
  assert (select count(*) from public.shop_item_slot where item_id like 'at\_%') = 102, '102 peças com lugar no corpo';
  assert (select count(*) from public.coin_prices where item_id like 'at\_%' and active and price between 80 and 1800) = 102, '102 em moedas';
  assert not exists (select 1 from public.shop_items where item_id like 'at\_%'), 'nenhuma em Z-Coin';
  assert (select count(*) from public.shop_item_slot where item_id like 'at\_fantasia\_%' and slot = 'chest') = 24, '24 fantasias vestem o tronco';
  assert (select count(*) from public.shop_item_slot where item_id like 'at\_%' and slot = 'acc') = 44, '44 acessórios';
end $$;
-- quem está no passe de skins ganha as 102 sozinho; quem não está, nenhuma
do $$
declare u uuid := (select id from public.profiles order by id limit 1); v uuid := (select id from public.profiles order by id desc limit 1);
begin
  insert into public.skin_vip (user_id) values (u) on conflict do nothing;
  assert (select count(*) from public.items_owned where user_id = u and item_id like 'at\_%') = 102, 'passe de skins recebe as 102';
  assert u = v or (select count(*) from public.items_owned where user_id = v and item_id like 'at\_%') = 0, 'outros não recebem';
end $$;
