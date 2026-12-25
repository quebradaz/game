-- jogo.linha = "id preço" para skin e "id item,item" para kit
do $$
declare n int;
begin
  select count(*) into n from jogo where linha like 'wsk%';
  if n <> 800 then raise exception 'esperava 800 skins no jogo, vieram %', n; end if;
  select count(*) into n from ((select item_id || ' ' || price l from public.coin_prices where item_id like 'wsk\_%' and active except select linha from jogo)
    union all (select linha from jogo where linha like 'wsk%' except select item_id || ' ' || price from public.coin_prices where active)) x;
  if n <> 0 then raise exception '% skins diferentes entre jogo e servidor', n; end if;
  select count(*) into n from (
    (select kit_id || ' ' || (select string_agg(i, ',' order by i collate "C") from unnest(items) i) from public.coin_kits where active except select linha from jogo)
    union all (select linha from jogo where linha like 'wkit%' except select kit_id || ' ' || (select string_agg(i, ',' order by i collate "C") from unnest(items) i) from public.coin_kits)) x;
  if n <> 0 then raise exception '% kits diferentes entre jogo e servidor', n; end if;
  select count(*) into n from public.items_owned where user_id = '00000000-0000-0000-0000-000000000001' and item_id like 'wsk\_%';
  if n <> 800 then raise exception 'conta com passe ficou com % das 800', n; end if;
  if exists (select 1 from public.items_owned where user_id = '00000000-0000-0000-0000-000000000002') then raise exception 'conta comum ganhou skin'; end if;
end $$;
