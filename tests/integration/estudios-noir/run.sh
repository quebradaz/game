#!/bin/sh
# Testa a v30_03_estudios_noir num Postgres local descartável, com o que o jogo manda de verdade. Não toca no Supabase.
# Uso: sh tests/integration/estudios-noir/run.sh   (como um usuário que pode criar bancos)
# Os testes antigos do estúdio, da loja do dia e do estúdio de armas rodam de novo com a migração nova por cima.
set -e
D=$(cd "$(dirname "$0")" && pwd); M="$D/../../../supabase/migrations"; I="$D/.."; B=qz_estudios_noir_test; N="$M/v30_03_estudios_noir.sql"; A="$M/v29_43_estudio_armas.sql"
novo() { dropdb --if-exists $B 2>/dev/null; createdb $B; P="psql -q -v ON_ERROR_STOP=1 -d $B"; $P -f "$I/crm/mock.sql" -f "$I/estudio/mock.sql" -f "$I/loja-dia/mock.sql" -f "$M/v29_5_crm.sql" -f "$M/v29_29_estudio.sql" -f "$M/v29_31_loja_dia.sql" -f "$A" -f "$M/v29_68_arma_nova.sql" -f "$M/v29_74_arma_animada.sql" -f "$N" -f "$N"; }
novo; $P -v envios="$(cat "$D/envios.json")" -f "$D/test.sql"
novo; $P -f "$I/loja-dia/test.sql"
novo; $P -f "$I/estudio-armas/test.sql"
dropdb $B
echo "estudios noir: todos os testes passaram"
