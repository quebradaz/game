#!/bin/sh
# Testa a migração das 102 peças em moedas (v30.15) num Postgres local descartável, junto com o passe de skins. Não toca no Supabase.
# Uso: sh tests/integration/pecas-loja/run.sh   (como um usuário que pode criar bancos)
set -e
D=$(dirname "$0"); S="$D/../../../supabase/migrations"; B=qz_pecasloja_test
q() { psql -q -v ON_ERROR_STOP=1 -d $B "$@"; }
dropdb --if-exists $B; createdb $B
q -f "$D/../passe-skins/mock.sql" -f "$S/passe_skins.sql" -c "create table if not exists public.shop_item_slot (item_id text primary key, slot text not null check (slot in ('head', 'chest', 'legs', 'feet', 'acc')))"
q -f "$S/v30_15_pecas_na_loja.sql" -f "$S/v30_15_pecas_na_loja.sql" -f "$D/test.sql"
dropdb $B; createdb $B
q -f "$D/../crm/mock.sql" -f "$D/../estudio/mock.sql" -f "$D/../loja-dia/mock.sql" -f "$S/v29_5_crm.sql" -f "$S/v29_29_estudio.sql" -f "$S/v29_31_loja_dia.sql" -f "$S/v30_15_pecas_na_loja.sql" -f "$D/compra.sql"
dropdb $B
echo "102 peças: todos os testes passaram (e a migração reaplica)"
