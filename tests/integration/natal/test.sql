create function pg_temp.erro(cmd text) returns text language plpgsql as $$ begin execute cmd; return 'nada'; exception when others then return sqlerrm; end $$;
do $$
declare v uuid := '00000000-0000-0000-0000-000000000002'; j jsonb; n int;
begin
  assert (select ends_at from public.gift_events where id = 'natal-2026') = '2026-12-31 03:00+00', 'fecha à meia-noite de 30 para 31 em Brasília';
  assert (select count(*) from public.items_owned where user_id = '00000000-0000-0000-0000-000000000001' and item_id in ('nv_chapeu_natal', 'wsk_todas_presente')) = 2, 'passe de skins recebe sozinho';
  assert pg_temp.erro('select public.gift_info()') = 'SEM_LOGIN' and pg_temp.erro($q$select public.gift_claim('natal-2026')$q$) = 'SEM_LOGIN', 'sem conta não pega';
  update public.gift_events set starts_at = now() - interval '1 day', ends_at = now() + interval '1 day';
  perform set_config('teste.uid', '00000000-0000-0000-0000-000000000009', false);
  assert pg_temp.erro($q$select public.gift_claim('natal-2026')$q$) = 'SEM_PERFIL', 'conta sem perfil';
  perform set_config('teste.uid', v::text, false);
  j := public.gift_info(); assert j->>'id' = 'natal-2026' and not (j->>'claimed')::boolean and jsonb_array_length(j->'items') = 2, 'aberto e não resgatado';
  assert pg_temp.erro($q$select public.gift_claim('outro')$q$) = 'PRESENTE_ENCERRADO', 'id que não existe';
  j := public.gift_claim('natal-2026'); assert j->'items' ? 'nv_chapeu_natal' and j->'items' ? 'wsk_todas_presente', 'devolve os dois';
  perform public.gift_claim('natal-2026');
  select count(*) into n from public.items_owned where user_id = v and source = 'natal-2026'; assert n = 2, 'dá uma vez só';
  assert (public.gift_info()->>'claimed')::boolean, 'marca como resgatado';
  delete from public.gift_claims; update public.gift_events set ends_at = now();
  assert public.gift_info() is null and pg_temp.erro($q$select public.gift_claim('natal-2026')$q$) = 'PRESENTE_ENCERRADO', 'acabou o prazo';
  update public.gift_events set ends_at = now() + interval '1 day', active = false; assert public.gift_info() is null, 'desligado';
  assert not has_function_privilege('anon', 'public.gift_info()', 'execute') and not has_function_privilege('anon', 'public.gift_claim(text)', 'execute') and has_function_privilege('authenticated', 'public.gift_claim(text)', 'execute'), 'permissões';
  assert not has_table_privilege('authenticated', 'public.gift_events', 'select') and not has_table_privilege('authenticated', 'public.gift_claims', 'insert'), 'tabelas fechadas';
end $$;
