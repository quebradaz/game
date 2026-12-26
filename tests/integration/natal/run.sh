#!/bin/sh
# Testa o presente de Natal (v30.23) num Postgres local descartável. Não toca no Supabase.
# Uso: sh tests/integration/natal/run.sh   (como um usuário que pode criar bancos)
set -e
D=$(cd "$(dirname "$0")" && pwd); M="$D/../../../supabase/migrations"; B=qz_natal_test
q() { psql -q -v ON_ERROR_STOP=1 -d $B "$@"; }
dropdb --if-exists $B; createdb $B
q -f "$D/../passe-skins/mock.sql" -c "create schema auth; create function auth.uid() returns uuid language sql stable as \$\$ select nullif(current_setting('teste.uid', true), '')::uuid \$\$"
q -f "$M/passe_skins.sql" -c "insert into public.skin_vip values ('00000000-0000-0000-0000-000000000001')"
q -1 -f "$M/v30_23_natal.sql"
q -1 -f "$M/v30_23_natal.sql"
q -f "$D/test.sql"
dropdb $B
echo "presente de Natal: aberto, resgate uma vez, fechado, sem conta, passe de skins e permissões conferidos (e a migração reaplica)"
