#!/bin/sh
# Testa o desafio do dia (v29_21_desafio) num Postgres local descartável. Não toca no Supabase.
# Uso: sh tests/integration/desafio/run.sh   (como um usuário que pode criar bancos)
set -e
D=$(dirname "$0"); M="$D/../../../supabase/migrations"; T="$D/../../../supabase/tests"
dropdb --if-exists qz_desafio_test; createdb qz_desafio_test
psql -q -v ON_ERROR_STOP=1 -d qz_desafio_test -f "$T/base_stub.sql" -f "$M/v28_8_moedas_nivel_servidor.sql" -f "$M/v29_19_diaria.sql" -f "$M/v29_21_desafio.sql" -f "$D/test.sql"
psql -q -v ON_ERROR_STOP=1 -d qz_desafio_test -f "$M/v29_21_desafio.sql"
test "$(psql -tAq -d qz_desafio_test -c 'select count(*) from public.challenge_scores')" -ge 2
dropdb qz_desafio_test
echo "desafio: todos os testes passaram (e a migração reaplica sem perder nada)"
