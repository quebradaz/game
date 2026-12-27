-- v30.35: conta criada com e-mail e senha (sem Google).
-- Guarda idade e telefone informados no cadastro numa tabela que o jogo não lê nem escreve, e já marca o limite de gasto
-- de quem é menor. Pode rodar mais de uma vez. O jogo anterior continua funcionando com ela.
-- Para ver: select p.name, u.email, c.idade, c.telefone from conta_dados c join profiles p on p.id = c.user_id join auth.users u on u.id = c.user_id;

create table if not exists public.conta_dados (
  user_id uuid primary key references auth.users (id) on delete cascade,
  idade smallint check (idade between 12 and 110),        -- a idade no dia do cadastro
  telefone text check (telefone ~ '^\+55[1-9][0-9]{9,10}$'), -- só guardado; ninguém confere nem manda mensagem
  criado_em timestamptz not null default now()
);
alter table public.conta_dados enable row level security;
revoke all on public.conta_dados from anon, authenticated;

-- Roda depois de on_auth_user_created (a ordem é a do nome). Só vale para cadastro por e-mail, e nunca impede a conta de nascer:
-- dado torto fica de fora, e aí o jogo pergunta a idade na hora da compra, como já fazia.
create or replace function public.conta_email_nova() returns trigger
language plpgsql security definer set search_path = '' as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb); i int; t text;
begin
  if coalesce(new.raw_app_meta_data->>'provider', '') <> 'email' then return new; end if;
  if m->>'idade' ~ '^[0-9]{1,3}$' then i := (m->>'idade')::int; end if;
  if i not between 12 and 110 then i := null; end if;
  t := m->>'telefone';
  if t !~ '^\+55[1-9][0-9]{9,10}$' then t := null; end if;
  if i is null and t is null then return new; end if;
  insert into public.conta_dados (user_id, idade, telefone) values (new.id, i, t) on conflict (user_id) do nothing;
  if i is not null then
    insert into public.zc_limits (user_id, age, limit_cents)
      select new.id, case when i < 18 then 'minor' else 'adult' end, case when i < 18 then least(c.minor_default_cents, c.minor_max_cents) end
      from public.zc_spend_cfg c
      on conflict (user_id) do nothing;
  end if;
  return new;
exception when others then
  raise warning 'conta_email_nova: %', sqlerrm;
  return new;
end $$;
revoke all on function public.conta_email_nova() from public, anon, authenticated;
drop trigger if exists on_auth_user_email on auth.users;
create trigger on_auth_user_email after insert on auth.users for each row execute function public.conta_email_nova();

-- O login escolhido no cadastro é o nome do personagem. Confere antes, para a pessoa não descobrir só depois de confirmar o e-mail.
-- Quem grava continua sendo claim_name, com as mesmas regras.
create or replace function public.login_livre(p_nome text) returns text
language plpgsql stable security definer set search_path = '' as $$
declare n text := btrim(coalesce(p_nome, '')); norm text;
begin
  if n !~ '^[A-Za-z0-9_ .ÁÉÍÓÚÂÊÔÃÕÇáéíóúâêôãõç-]{3,16}$' or n ~ '  ' then return 'NOME_INVALIDO'; end if;
  norm := replace(translate(lower(n), 'áéíóúâêôãõç0134578@$ _.-', 'aeiouaeoaoco1eastb as'), ' ', '');
  if exists (select 1 from public.name_blocklist b where position(b.term in norm) > 0) then return 'NOME_PROIBIDO'; end if;
  if exists (select 1 from public.profiles p where lower(p.name::text) = lower(n)) then return 'NOME_EM_USO'; end if;
  return 'OK';
end $$;
revoke all on function public.login_livre(text) from public;
grant execute on function public.login_livre(text) to anon, authenticated;
