do $$
begin
  assert (select count(*) from public.shop_item_slot where item_id like 'nv\_%') = 150, '150 peças com lugar no corpo';
  assert (select count(*) from public.coin_prices where item_id like 'nv\_%' and active and price > 0) = 100, '100 em moedas';
  assert (select count(*) from public.shop_items where item_id like 'nv\_%' and active and kind = 'item' and rarity = 3 and price_z >= 600) = 50, '50 lendárias em Z-Coin';
  assert not exists (select 1 from public.shop_items z join public.coin_prices c using (item_id) where z.item_id like 'nv\_%'), 'nenhuma lendária em moedas';
  assert not exists (select 1 from (select slot, count(*) n from public.shop_item_slot where item_id like 'nv\_%' group by slot) q where n <> case slot when 'chest' then 60 else 30 end), '30 de cada tipo';
end $$;
-- quem está no passe de skins ganha as 150 sozinho; quem não está, nenhuma
do $$
declare u uuid := (select id from public.profiles order by id limit 1); v uuid := (select id from public.profiles order by id desc limit 1);
begin
  insert into public.skin_vip (user_id) values (u) on conflict do nothing;
  assert (select count(*) from public.items_owned where user_id = u and item_id like 'nv\_%') = 150, 'passe de skins recebe as 150';
  assert u = v or (select count(*) from public.items_owned where user_id = v and item_id like 'nv\_%') = 0, 'outros não recebem';
end $$;
