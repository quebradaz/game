-- Testes da recompensa diária v29.19 (Postgres local; ver run.sh).
\set ON_ERROR_STOP 1
insert into public.profiles (id) values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');
insert into public.wallets (user_id) values ('00000000-0000-0000-0000-00000000000a');

do $$ declare r jsonb; e text; d date := public.daily_today(); i int;
begin
  -- sem login
  perform set_config('test.uid', '', false);
  begin perform public.daily_claim(); assert false, 'sem login pegou'; exception when others then e := sqlerrm; end;
  assert e = 'SEM_LOGIN', e;

  perform set_config('test.uid', '00000000-0000-0000-0000-00000000000a', false);
  r := public.daily_info();
  assert not (r->>'claimed')::boolean and (r->>'streak')::int = 0 and (r->>'next')::int = 1, 'info inicial ' || r::text;
  assert jsonb_array_length(r->'rewards') = 7, 'sete prêmios';

  -- dia 1: 150 moedas, no livro
  r := public.daily_claim();
  assert r->>'kind' = 'coins' and (r->>'amount')::int = 150 and (r->>'day')::int = 1 and (r->>'streak')::int = 1, 'dia 1 ' || r::text;
  assert (select coins from public.wallets where user_id = auth.uid()) = 150, 'moedas creditadas';
  assert exists (select 1 from public.ledger where user_id = auth.uid() and currency = 'coin' and delta = 150 and reason like 'diaria dia 1%'), 'ledger';

  -- duas vezes no mesmo dia: não
  begin perform public.daily_claim(); assert false, 'pegou 2x'; exception when others then e := sqlerrm; end;
  assert e = 'JA_PEGOU_HOJE', e;
  r := public.daily_info();
  assert (r->>'claimed')::boolean and (r->>'day')::int = 1 and (r->>'next')::int = 2, 'info depois de pegar ' || r::text;

  -- volta amanhã (simula: último dia = ontem) -> dia 2, sequência 2
  update public.daily_streak set last_day = d - 1 where user_id = auth.uid();
  r := public.daily_claim();
  assert (r->>'day')::int = 2 and (r->>'streak')::int = 2 and (r->>'amount')::int = 250, 'dia 2 ' || r::text;

  -- segue até o dia 7 (Z-Coin) e o 8 volta para o prêmio do dia 1 sem zerar a sequência
  for i in 3..8 loop
    update public.daily_streak set last_day = d - 1 where user_id = auth.uid();
    r := public.daily_claim();
  end loop;
  assert (r->>'day')::int = 1 and (r->>'streak')::int = 8, 'ciclo ' || r::text;
  assert (select zcoin from public.wallets where user_id = auth.uid()) = 80, 'dia 7 deu 80 Z-Coin';
  assert (select chips from public.wallets where user_id = auth.uid()) = 3, 'dias 3 e 5 deram 3 chips';

  -- pulou um dia: info mostra que quebrou, e pegar volta ao dia 1
  update public.daily_streak set last_day = d - 2 where user_id = auth.uid();
  r := public.daily_info();
  assert (r->>'broke')::boolean and (r->>'lost')::int = 8 and (r->>'streak')::int = 0 and (r->>'next')::int = 1, 'quebrou ' || r::text;
  r := public.daily_claim();
  assert (r->>'day')::int = 1 and (r->>'streak')::int = 1 and (r->>'best')::int = 8, 'recomeçou ' || r::text;

  -- desligada
  update public.daily_cfg set active = false;
  update public.daily_streak set last_day = d - 1 where user_id = auth.uid();
  begin perform public.daily_claim(); assert false, 'desligada pegou'; exception when others then e := sqlerrm; end;
  assert e = 'DIARIA_DESLIGADA', e;
  update public.daily_cfg set active = true;

  -- outro jogador não mexe na sequência do primeiro
  perform set_config('test.uid', '00000000-0000-0000-0000-00000000000b', false);
  r := public.daily_claim();
  assert (r->>'streak')::int = 1, 'jogador b';
  assert (select streak from public.daily_streak where user_id = '00000000-0000-0000-0000-00000000000a') = 1, 'a intacto';
  raise notice 'diaria: TUDO OK';
end $$;
