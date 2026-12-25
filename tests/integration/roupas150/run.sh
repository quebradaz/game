#!/bin/sh
# Testa a migração das 150 roupas (v30.04) num Postgres local descartável, junto com o passe de skins. Não toca no Supabase.
# Uso: sh tests/integration/roupas150/run.sh   (como um usuário que pode criar bancos)
set -e
D=$(dirname "$0"); S="$D/../../../supabase/migrations"; B=qz_roupas150_test
q() { psql -q -v ON_ERROR_STOP=1 -d $B "$@"; }
dropdb --if-exists $B; createdb $B
q -f "$D/../passe-skins/mock.sql" -f "$S/passe_skins.sql" -c "create table if not exists public.shop_item_slot (item_id text primary key, slot text not null check (slot in ('head', 'chest', 'legs', 'feet', 'acc')))"
q -f "$S/v30_04_roupas150.sql" -f "$S/v30_04_roupas150.sql" -f "$D/test.sql"
dropdb $B
echo "150 roupas: todos os testes passaram (e a migração reaplica)"
