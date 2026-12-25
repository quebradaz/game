-- jogo.linha = "id preço moeda" para skin e "id moeda item,item" para kit (moeda: c = moedas, z = Z-Coin)
do $$
declare n int;
begin
  select count(*) into n from jogo where linha like 'wsk%';
  if n <> 2640 then raise exception 'esperava 2640 skins no jogo, vieram %', n; end if;
  create temp view srv as
    select item_id || ' ' || price || ' c' as l from public.coin_prices where item_id like 'wsk\_%' and active
    union all select id || ' ' || um || ' z' from public.arm_z_shop where id like 'wsk\_%' and active
    union all select kit_id || ' c ' || (select string_agg(i, ',' order by i collate "C") from unnest(items) i) from public.coin_kits where active
    union all select id || ' z ' || (select string_agg(i, ',' order by i collate "C") from unnest(items) i) from public.arm_z_shop where id like 'wkit\_%' and active;
  select count(*) into n from ((select l from srv except select linha from jogo) union all (select linha from jogo except select l from srv)) x;
  if n <> 0 then raise exception '% skins ou kits diferentes entre jogo e servidor', n; end if;
  select count(*) into n from public.items_owned where user_id = '00000000-0000-0000-0000-000000000001' and item_id like 'wsk\_%';
  if n <> 2640 then raise exception 'conta com passe ficou com % das 2640', n; end if;
  if exists (select 1 from public.items_owned where user_id = '00000000-0000-0000-0000-000000000002') then raise exception 'conta comum ganhou skin'; end if;
end $$;

-- compra com Z-Coin, como a conta comum
create function pg_temp.nega(p text, m int, erro text) returns void language plpgsql as $$
begin
  begin perform public.buy_arm_z(p, m); exception when others then
    if sqlerrm <> erro then raise exception 'esperava %, veio %', erro, sqlerrm; end if; return; end;
  raise exception 'devia negar com %', erro;
end $$;
do $$
declare u uuid := '00000000-0000-0000-0000-000000000002'; r jsonb; n int;
begin
  perform pg_temp.nega('wsk_rifle_lava', 150, 'SEM_LOGIN');
  perform set_config('teste.uid', u::text, false);
  perform pg_temp.nega('wsk_rifle_calcadao', 999, 'ITEM_INVALIDO');
  perform pg_temp.nega('wsk_rifle_lava', 150, 'ZCOIN_INSUFICIENTE');
  insert into public.wallets values (u, 1000);
  perform pg_temp.nega('wsk_rifle_lava', 149, 'PRECO_MUDOU');
  perform pg_temp.nega('wsk_rifle_lava', null, 'PRECO_MUDOU');
  r := public.buy_arm_z('wsk_rifle_lava', 150);
  if (r->>'zcoin')::int <> 850 or (r->>'price')::int <> 150 then raise exception 'avulsa: %', r; end if;
  perform pg_temp.nega('wsk_rifle_lava', 150, 'JA_TEM');
  r := public.buy_arm_z('wkit_lava-fuzis', 450);
  if (r->>'zcoin')::int <> 400 or (r->>'price')::int <> 450 then raise exception 'kit: %', r; end if;
  select count(*) into n from public.items_owned where user_id = u;
  if n <> 10 then raise exception 'kit deu % de 10', n; end if;
  -- faltando só uma, paga só ela
  delete from public.items_owned where user_id = u and item_id = 'wsk_fal_lava';
  r := public.buy_arm_z('wkit_lava-fuzis', 450);
  if (r->>'price')::int <> 150 then raise exception 'falta uma: %', r; end if;
  -- animada: 300 cada, classe inteira por 900
  perform pg_temp.nega('wsk_rifle_dragao', 299, 'PRECO_MUDOU');
  update public.wallets set zcoin = 1300 where user_id = u;
  r := public.buy_arm_z('wsk_rifle_dragao', 300);
  if (r->>'price')::int <> 300 then raise exception 'animada: %', r; end if;
  r := public.buy_arm_z('wkit_dragao-fuzis', 900);
  if (r->>'price')::int <> 900 or (r->>'zcoin')::int <> 100 then raise exception 'kit animado: %', r; end if;
  select sum(-delta) into n from public.wallet_log where user_id = u;
  if n <> 1950 then raise exception 'extrato soma %', n; end if;
  if has_function_privilege('anon', 'public.buy_arm_z(text, int)', 'execute') then raise exception 'anon compra'; end if;
  if has_table_privilege('authenticated', 'public.arm_z_shop', 'select') then raise exception 'jogador lê a tabela'; end if;
end $$;
