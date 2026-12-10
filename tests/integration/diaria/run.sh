#!/bin/sh
# Testa a recompensa diária (v29_19_diaria) num Postgres local descartável. Não toca no Supabase.
# Uso: sh tests/integration/diaria/run.sh   (como um usuário que pode criar bancos)
set -e
D=$(dirname "$0"); M="$D/../../../supabase/migrations"; T="$D/../../../supabase/tests"
dropdb --if-exists qz_diaria_test; createdb qz_diaria_test
psql -q -v ON_ERROR_STOP=1 -d qz_diaria_test -f "$T/base_stub.sql" -f "$M/v28_8_moedas_nivel_servidor.sql" -f "$M/v29_19_diaria.sql" -f "$D/test.sql"
# aplicar de novo não pode quebrar nem apagar sequências
psql -q -v ON_ERROR_STOP=1 -d qz_diaria_test -f "$M/v29_19_diaria.sql"
test "$(psql -tAq -d qz_diaria_test -c 'select count(*) from public.daily_streak')" -eq 2
dropdb qz_diaria_test
echo "diaria: todos os testes passaram (e a migração reaplica sem perder nada)"
