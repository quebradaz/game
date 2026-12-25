-- Testes do formato novo dos estúdios (v30.03). :envios = o que o jogo manda de verdade, gravado por tools/qa/estudios-noir.js
\set ON_ERROR_STOP 1
insert into public.crm_admins (user_id) values ('00000000-0000-0000-0000-00000000000a');
create temp table e as select :'envios'::jsonb j;
grant select on e to public;
create function pg_temp.erro(q text) returns text language plpgsql as $$ begin execute q; return 'PASSOU'; exception when others then return sqlerrm; end $$;

do $$ declare j jsonb := (select j from e); p jsonb; b jsonb; m jsonb; r jsonb; k text; caso record;
begin
  b := j->'roupas'->0; m := (select x from jsonb_array_elements(j->'roupas') x where x->>'slot' in ('back', 'front'));
  perform set_config('qz.uid', '00000000-0000-0000-0000-00000000000b', false);
  assert pg_temp.erro(format('select public.studio_save(%L)', b)) = 'SEM_ACESSO', 'jogador salvou';
  perform set_config('qz.uid', '00000000-0000-0000-0000-00000000000a', false);
  -- o que o jogo manda entra e volta igual
  for p in select * from jsonb_array_elements(j->'roupas') loop
    r := public.studio_save(p);
    assert r->'px'->'p' = p->'px'->'p' and r->'px'->'pal' = p->'px'->'pal' and r->'px'->'zona' = p->'px'->'zona' and r->'px'->'edit'->'cam'->0->'p' = p->'px'->'edit'->'cam'->0->'p', 'mudou: ' || (p->>'id');
    assert (select active from public.coin_prices where item_id = p->>'id'), 'preço';
  end loop;
  assert not exists (select 1 from jsonb_array_elements(public.studio_catalog()) x where x->'px' ? 'edit'), 'catálogo com camadas';
  -- campo estranho não fica guardado
  r := public.studio_save(jsonb_set(b, '{px,lixo}', '1')); assert not r->'px' ? 'lixo', 'lixo';
  r := public.studio_save(jsonb_set(m, '{px,p,f0,fx}', '900')); assert r->'px'->'p'->'f0'->>'fx' = '119', 'ponto preso fora da folha';
  -- torto não entra
  for caso in select * from (values
    ('{slot}', '"feet"', 'PONTO_INVALIDO'), ('{px,lugar}', '"calca"', 'PONTO_INVALIDO'), ('{px,lugar}', '"nada"', 'PONTO_INVALIDO'), ('{px,pal,0}', '"red"', 'DESENHO_INVALIDO'), ('{px,pal}', '[]', 'DESENHO_INVALIDO'),
    ('{px,zona}', '"9"', 'DESENHO_INVALIDO'), ('{px,p}', '[]', 'DESENHO_INVALIDO'), ('{px,p}', '{}', 'DESENHO_VAZIO'), ('{px,p,cab,d}', '"AQE="', 'DESENHO_INVALIDO'), ('{px,p,cab,d}', '"<b>"', 'DESENHO_INVALIDO'), ('{px,p,cab,d}', '5', 'DESENHO_INVALIDO'),
    ('{px,p,peito}', '{"d":"AQE="}', 'DESENHO_INVALIDO'), ('{px,edit,pal}', '"x"', 'CAMADA_INVALIDA'), ('{px,edit,cam}', '[1]', 'CAMADA_INVALIDA'), ('{px,edit,cam}', '[1,1,1,1,1,1,1,1,1]', 'CAMADAS_DEMAIS'),
    ('{px,edit,cam,0,p,cab}', '"AQE="', 'CAMADA_INVALIDA'), ('{c}', '["#aa0000"]', 'CORES_INVALIDAS'), ('{price}', '0', 'PRECO_INVALIDO')) v(c, v, e) loop
    assert pg_temp.erro(format('select public.studio_save(%L)', jsonb_set(b, caso.c::text[], caso.v::jsonb))) = caso.e, caso.c || ' ' || caso.v || ' deu ' || pg_temp.erro(format('select public.studio_save(%L)', jsonb_set(b, caso.c::text[], caso.v::jsonb)));
  end loop;
  -- cor além da paleta, com o tamanho certo (5180 pontos da cor 200)
  assert pg_temp.erro(format('select public.studio_save(%L)', jsonb_set(b, '{px,p,cab,d}', to_jsonb(translate(encode((select string_agg(set_byte(set_byte('\x0000'::bytea, 0, 185), 1, 200), ''::bytea) from generate_series(1, 28)), 'base64'), E'\n', ''))))) = 'DESENHO_INVALIDO', 'cor fora da paleta';
  assert pg_temp.erro(format('select public.studio_save(%L)', jsonb_set(m, '{px,p,f0,em}', '"pe"'))) = 'DESENHO_INVALIDO', 'osso';
  assert pg_temp.erro(format('select public.studio_save(%L)', jsonb_set(m, '{px,p,f0,fis}', '"voa"'))) = 'DESENHO_INVALIDO', 'balanço';
  -- arma: a marca do desenho novo fica, e só ela
  r := public.arm_studio_save(j->'arma'); assert r->'receita'->'arte'->>'noir' = '1' and r->'receita'->'arte'->'px' = j->'arma'->'receita'->'arte'->'px', 'marca noir';
  r := public.arm_studio_save(jsonb_set(j->'arma', '{receita,arte,noir}', '"<x>"')); assert not r->'receita'->'arte' ? 'noir', 'marca torta';
  -- permissões
  assert not has_function_privilege('anon', 'public.studio_save(jsonb)', 'execute') and has_function_privilege('authenticated', 'public.studio_save(jsonb)', 'execute'), 'studio_save';
  foreach k in array array['public.studio_px2(text, jsonb)', 'public.studio_rle_n(jsonb, int, int)', 'public.studio_pal_ok(jsonb, jsonb, int)', 'public.arm_arte_so(jsonb)'] loop
    assert not has_function_privilege('authenticated', k, 'execute') and not has_function_privilege('anon', k, 'execute'), k || ' aberta'; end loop;
end $$;
