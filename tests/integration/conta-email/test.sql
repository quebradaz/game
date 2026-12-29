-- o que o banco de verdade já tem e o mock da compra não
alter table auth.users add column raw_app_meta_data jsonb, add column raw_user_meta_data jsonb;
create table public.name_blocklist (term text primary key); insert into public.name_blocklist values ('merda');
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin insert into public.profiles (id) values (new.id) on conflict do nothing; return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
\ir ../../../supabase/migrations/v30_35_conta_email.sql
\ir ../../../supabase/migrations/v30_35_conta_email.sql
create function pg_temp.nova(n int, prov text, meta jsonb) returns void language sql as $$
  insert into auth.users values (('00000000-0000-0000-0000-0000000001' || lpad(n::text, 2, '0'))::uuid, jsonb_build_object('provider', prov), meta) $$;
select pg_temp.nova(1, 'email', '{"login":"Zeca","idade":"15","telefone":"+5521987654321"}');
select pg_temp.nova(2, 'email', '{"idade":30}');
select pg_temp.nova(3, 'google', '{"idade":15,"telefone":"+5521987654321"}');
select pg_temp.nova(4, 'email', '{"idade":"7","telefone":"abc"}');
select pg_temp.nova(5, 'email', '{"idade":"999999999999","telefone":{"a":1}}');
select pg_temp.nova(6, 'email', null);
do $$
declare u text := '00000000-0000-0000-0000-0000000001'; r record;
begin
  select * into r from public.conta_dados where user_id = (u || '01')::uuid; assert r.idade = 15 and r.telefone = '+5521987654321', 'guarda idade e telefone';
  select * into r from public.zc_limits where user_id = (u || '01')::uuid; assert r.age = 'minor' and r.limit_cents = 5000, 'menor já nasce com limite';
  select * into r from public.zc_limits where user_id = (u || '02')::uuid; assert r.age = 'adult' and r.limit_cents is null, 'adulto sem limite';
  assert (select count(*) from public.conta_dados) = 2, 'Google e dado torto não gravam';
  assert (select count(*) from public.profiles where id::text like u || '%') = 6, 'a conta nasce sempre';
  assert public.login_livre('ana') = 'NOME_EM_USO' and public.login_livre('Zeca') = 'OK' and public.login_livre('m3rda') = 'NOME_PROIBIDO' and public.login_livre('a') = 'NOME_INVALIDO' and public.login_livre(null) = 'NOME_INVALIDO', 'login_livre';
end $$;
set role anon; select public.login_livre('Zeca');
do $$ begin perform 1 from public.conta_dados; raise exception 'LEU'; exception when insufficient_privilege then null; end $$; reset role;
set role authenticated; do $$ begin insert into public.conta_dados values (gen_random_uuid(), 20); raise exception 'ESCREVEU'; exception when insufficient_privilege then null; end $$; reset role;
delete from auth.users where id = '00000000-0000-0000-0000-000000000101';
do $$ begin assert (select count(*) from public.conta_dados) = 1, 'excluir a conta apaga os dados'; end $$;
