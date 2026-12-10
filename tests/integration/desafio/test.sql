-- Testes do desafio do dia v29.21 (Postgres local; ver run.sh).
\set ON_ERROR_STOP 1
insert into public.profiles (id, name) values ('00000000-0000-0000-0000-00000000000a', 'Ana'), ('00000000-0000-0000-0000-00000000000b', 'Beto'), ('00000000-0000-0000-0000-00000000000c', null);

do $$ declare r jsonb; r2 jsonb; e text; d date := public.daily_today(); rid bigint; rid2 bigint; c1 public.challenges; c2 public.challenges;
begin
  perform set_config('test.uid', '', false);
  begin perform public.challenge_today(20); assert false, 'sem login'; exception when others then e := sqlerrm; end;
  assert e = 'SEM_LOGIN', e;

  -- mesmo desafio para todos, mapa da lista, semente positiva, e muda de um dia pro outro de forma fixa
  perform set_config('test.uid', '00000000-0000-0000-0000-00000000000a', false);
  r := public.challenge_today(20);
  perform set_config('test.uid', '00000000-0000-0000-0000-00000000000b', false);
  r2 := public.challenge_today(20);
  assert r->>'map' = r2->>'map' and r->>'seed' = r2->>'seed', 'igual para todos';
  assert (r->>'seed')::int > 0 and exists (select 1 from public.challenge_maps where map_id = r->>'map'), 'mapa e semente ' || r::text;
  assert jsonb_array_length(r->'top') = 0 and r->'me' = 'null'::jsonb, 'ranking vazio';
  c1 := public.challenge_for(d + 1); c2 := public.challenge_for(d + 1);
  assert c1.seed = c2.seed and c1.map_id = c2.map_id, 'fixo por dia';
  assert (select count(distinct map_id) from (select (public.challenge_for(d + i)).map_id from generate_series(2, 40) i) q) >= 4, 'mapas variam';

  -- sem nome não entra no ranking
  perform set_config('test.uid', '00000000-0000-0000-0000-00000000000c', false);
  begin perform public.challenge_start(); assert false, 'sem nome'; exception when others then e := sqlerrm; end;
  assert e = 'SEM_NOME', e;

  -- Ana joga: partida no mapa do dia, marcada como desafio; só entra quando o servidor aceita
  perform set_config('test.uid', '00000000-0000-0000-0000-00000000000a', false);
  r2 := public.challenge_start();
  rid := (r2->>'run')::bigint;
  assert (select map_id from public.runs where id = rid) = r->>'map' and (select challenge from public.runs where id = rid) = d, 'run do desafio';
  update public.runs set ended_at = now(), wave = 9, kills = 120, seconds = 600, accepted = false, reason = 'rapido demais' where id = rid;
  assert (select best_wave from public.challenge_scores where day = d and user_id = auth.uid()) = 0, 'recusada não conta';
  rid := (public.challenge_start()->>'run')::bigint;
  update public.runs set ended_at = now(), wave = 7, kills = 90, seconds = 500, accepted = true where id = rid;
  rid := (public.challenge_start()->>'run')::bigint;
  update public.runs set ended_at = now(), wave = 6, kills = 200, seconds = 400, accepted = true where id = rid;
  r := public.challenge_today(20);
  assert (r->'me'->>'wave')::int = 7 and (r->'me'->>'tries')::int = 3, 'vale o melhor ' || r::text;

  -- partida comum não entra
  rid2 := public.start_run(r->>'map');
  update public.runs set ended_at = now(), wave = 15, kills = 300, seconds = 900, accepted = true where id = rid2;
  assert (select best_wave from public.challenge_scores where day = d and user_id = auth.uid()) = 7, 'partida comum fora';

  -- Beto passa a Ana
  perform set_config('test.uid', '00000000-0000-0000-0000-00000000000b', false);
  rid := (public.challenge_start()->>'run')::bigint;
  update public.runs set ended_at = now(), wave = 8, kills = 100, seconds = 700, accepted = true where id = rid;
  r := public.challenge_today(1);
  assert (r->'top'->0->>'name') = 'Beto' and (r->'top'->0->>'pos')::int = 1 and (r->>'players')::int = 2, 'ranking ' || r::text;
  perform set_config('test.uid', '00000000-0000-0000-0000-00000000000a', false);
  r := public.challenge_today(1);
  assert jsonb_array_length(r->'top') = 2 and (r->'top'->1->>'me')::boolean and (r->'top'->1->>'pos')::int = 2, 'minha linha fora do top ' || r::text;

  -- ontem: campeão aparece
  begin insert into public.challenges values (d - 1, 'adega', 5); exception when unique_violation then null; end;
  update public.challenge_scores set day = d - 1 where day = d and user_id = '00000000-0000-0000-0000-00000000000b';
  r := public.challenge_today(20);
  assert r->'yesterday'->>'name' = 'Beto', 'campeão de ontem ' || r::text;
  raise notice 'desafio: TUDO OK';
end $$;
