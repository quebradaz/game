-- carteira e login de mentira, só o que buy_arm_z usa
create table public.coin_kits (kit_id text primary key, items text[], active boolean);
create schema auth;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('teste.uid', true), '')::uuid $$;
create table public.wallets (user_id uuid primary key, zcoin int not null default 0 check (zcoin >= 0));
create table public.wallet_log (user_id uuid, delta int, reason text);
create function public.wallet_add(p_uid uuid, p_cur text, p_delta integer, p_reason text, p_ref text default null, p_run bigint default null) returns void language plpgsql as $$
begin
  if p_cur <> 'zcoin' then raise exception 'moeda errada'; end if;
  update public.wallets set zcoin = zcoin + p_delta where user_id = p_uid;
  insert into public.wallet_log values (p_uid, p_delta, p_reason);
end $$;
