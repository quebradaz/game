#!/bin/sh
# Testa a conta por e-mail (v30_35_conta_email) num Postgres local descartável. Não toca no Supabase.
# Uso: sh tests/integration/conta-email/run.sh   (como um usuário que pode criar bancos)
set -e
D=$(dirname "$0"); M="$D/../../../supabase/migrations"
dropdb --if-exists qz_conta_test; createdb qz_conta_test
psql -q -v ON_ERROR_STOP=1 -d qz_conta_test -f "$D/../zcoin/mock.sql" -f "$D/../limite/mock.sql" \
  -f "$M/v29_zcoin_checkout.sql" -f "$M/v29_5_zcoin_pacotes.sql" -f "$M/v29_8_limite_gasto.sql" -f "$D/test.sql"
dropdb qz_conta_test
echo "conta-email: todos os testes passaram"
