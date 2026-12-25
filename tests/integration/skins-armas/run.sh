#!/bin/sh
# Testa os preços e kits das skins v30.03 num Postgres local descartável. Não toca no Supabase.
# Confere os ids com o catálogo do próprio jogo: ids.txt sai de tools/qa/skins-armas.js (<saida>/ids.txt).
# Uso: sh tests/integration/skins-armas/run.sh <ids.txt>   (como um usuário que pode criar bancos)
set -e
D=$(cd "$(dirname "$0")" && pwd); R="$D/../../.."; M="$R/supabase/migrations"; B=qz_skins_armas_test; IDS=${1:?falta o ids.txt}
q() { psql -q -v ON_ERROR_STOP=1 -d $B "$@"; }
dropdb --if-exists $B; createdb $B
q -f "$D/../passe-skins/mock.sql" -f "$D/mock.sql"
q -f "$M/passe_skins.sql" -c "insert into public.skin_vip values ('00000000-0000-0000-0000-000000000001')"
q -1 -f "$M/v30_03_skins_armas.sql"
q -1 -f "$M/v30_03_skins_armas.sql"
q -1 -f "$M/v30_06_skins_animadas.sql"
q -1 -f "$M/v30_06_skins_animadas.sql"
q -c "create table jogo (linha text)" -c "\\copy jogo from '$IDS'" -f "$D/test.sql"
dropdb $B
echo "skins de armas: preços, kits, contas com passe e compra com Z-Coin conferidos (e a migração reaplica)"
