-- Compra de uma peça com a função que está no ar (buy_look, v29_31), com a loja do dia ligada e desligada.
update public.wallets set coins = 1000 where user_id = '00000000-0000-0000-0000-00000000000b';
do $$ declare r jsonb; e text; fora text;
begin
  perform set_config('qz.uid', '00000000-0000-0000-0000-00000000000b', false);
  -- loja do dia ligada: só compra o que saiu no sorteio
  select item_id into fora from public.coin_prices where item_id like 'at\_%' and not public.shop_rot_has(item_id) limit 1;
  assert fora is not null, 'sobra peça fora do dia';
  begin perform public.buy_look(fora); assert false, 'comprou fora do dia'; exception when others then e := sqlerrm; end;
  assert e = 'FORA_DO_DIA', e;
  update public.shop_rot_cfg set active = false;
  r := public.buy_look('at_luva_couro');
  assert (r->>'coins')::int = 820, 'desconta 180: ' || r::text;
  assert exists (select 1 from public.items_owned where user_id = auth.uid() and item_id = 'at_luva_couro'), 'entra na conta';
  begin perform public.buy_look('at_luva_couro'); assert false, 'comprou duas vezes'; exception when others then e := sqlerrm; end;
  assert e = 'JA_TEM', e;
  begin perform public.buy_look('at_fantasia_dino'); assert false, 'comprou sem moeda'; exception when others then e := sqlerrm; end;
  assert e = 'MOEDAS_INSUFICIENTES', e;
end $$;
