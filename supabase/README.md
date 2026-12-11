# Supabase do Quebrada Z

Projeto `quebrada-z-br` (id `wjjuuqvdttjuzsgqueuj`, região `sa-east-1`, São Paulo). O projeto antigo `quebrada-z` (EUA) está pausado e não é usado.

## Banco (migração `v28_contas_ranking`, versão `20261119025338`)

A migração está no histórico do projeto. Para trazer o SQL para cá: `supabase db pull` com o projeto ligado, ou a consulta `select statements from supabase_migrations.schema_migrations where version = '20261119025338'`.

| Tabela | O que guarda | Quem lê | Quem escreve |
|---|---|---|---|
| `profiles` | nome único (`citext`, 3 a 16), trocas de nome | o próprio jogador | só `claim_name` |
| `progress` | o save do jogo (`qz_save`) em `data`, carimbo `ts` | o próprio jogador | o próprio jogador (colunas `data`, `ts`, `imported_local`, `updated_at`) |
| `player_stats` | totais do personagem | o próprio jogador | só `submit_run` |
| `map_stats` | totais e melhor resultado por mapa | o próprio jogador (ranking via função) | só `submit_run` |
| `runs` | cada partida (início no servidor, resultado, aceita ou não e por quê) | ninguém pelo cliente | `start_run`, `submit_run` |
| `name_blocklist` | termos proibidos em nome | ninguém pelo cliente | só pelo painel |

Funções chamadas pelo jogo (todas exigem login e usam `auth.uid()`):

- `claim_name(new_name)`: escolhe ou troca o nome. Escolher é livre; a primeira troca é livre; depois, uma a cada 30 dias. Erros: `NOME_INVALIDO`, `NOME_PROIBIDO`, `NOME_EM_USO`, `TROCA_EM_ESPERA`.
- `start_run(map)`: abre uma partida (a aberta anterior é encerrada como abandonada).
- `submit_run(run, wave, kills, seconds, shots, hits, bosses, won)`: confere se o resultado é plausível (tempo não maior que o real no servidor, onda não rápida demais, abates, tiros, chefes, vitória só na onda 20) e só então soma nas estatísticas e no ranking.
- `get_leaderboard(map, limit)`: ranking do mapa (melhor onda, desempate por abates e por menos tempo); devolve só nome e números, e a linha do próprio jogador mesmo fora do top.

Um gatilho em `auth.users` cria perfil, progresso e estatísticas no primeiro login.

O que isso protege: ninguém lê ou altera dado de outro jogador; estatística e ranking não aceitam escrita direta; partida mais rápida que o tempo real não conta. O que não protege: num jogo de navegador, quem mexe no código pode enviar resultados inventados dentro dos limites plausíveis.

## Edge Function `delete-account`

Fonte em `functions/delete-account/index.ts`. Apaga o usuário do Auth; perfil, progresso, estatísticas, partidas e ranking saem em cascata. Exige login (`verify_jwt`).

## Economia (migrações `v28_economia` e `v28_economia_import_seguro`)

Nenhuma tabela é lida ou escrita direto pelo jogo; tudo passa por funções (exigem login):

- `get_economy()`: carteira, habilidades, itens, loja, missões da semana, passe e caixas, numa chamada.
- `boss_drop(run, chefe)`: o servidor sorteia o chip (50%) e a Z-Coin (10%, 5 Z), um sorteio por chefe por partida, com tempo mínimo de partida.
- `buy_skill(skill)`, `buy_item(item)`, `buy_pass()`, `claim_pass(nivel, trilha)`, `claim_mission(slot)`, `open_box(id)`, `next_box()`.
- `import_skills()`: uma vez, traz as habilidades compradas com moedas antes da fase D (lê do save da conta; só contas criadas antes da mudança).
- `submit_run` (v2): além do ranking, soma XP do passe, avança missões e dá uma caixa a quem vence o mapa.

Tabelas: `wallets`, `ledger` (livro de toda entrada e saída de chip e Z-Coin), `boss_rolls`, `skill_costs`, `skill_levels`, `shop_items`, `items_owned`, `mission_pool`, `mission_week`, `mission_progress`, `seasons`, `pass_rewards`, `pass_progress`, `boxes`.

### Venda de Z-Coin pelo checkout da InfinitePay (v29, migração `migrations/v29_zcoin_checkout.sql`)

Crédito automático. O jogo nunca credita nada: ele só pede o link e depois pergunta o resultado.

1. O jogador toca COMPRAR. O jogo chama a Edge Function `zcoin-checkout` (`action: "create"`), que abre um pedido em `zc_orders` com o preço de `zc_packs`, cria o link na InfinitePay (`POST /links`, `order_nsu` = id do pedido) e devolve o endereço.
2. O jogo abre a página da InfinitePay (cartão ou Pix). Ao aprovar, a InfinitePay manda o jogador de volta para `GAME_URL?zcpay=1&order_nsu=...&transaction_nsu=...&slug=...`.
3. A InfinitePay avisa `zcoin-webhook`, e o jogo, ao voltar, chama `zcoin-checkout` com `action: "confirm"`. Nos dois casos o servidor pergunta à InfinitePay (`POST /payment_check`) e só credita se ela disser `paid: true` e o valor for o do pedido. `zc_order_pay` credita uma vez só (pedido travado, `transaction_nsu` único) e lança no `ledger` como `compra InfinitePay`, `ref = ip:<transaction_nsu>`.
4. O jogo mostra "COMPRA APROVADA". Se o jogador fechar o app antes, o pedido fica guardado no aparelho por 24 h e o jogo confere de novo ao abrir; o webhook credita mesmo que o jogo nunca volte.

Configuração: `INFINITEPAY_HANDLE` (padrão `norduk`) e `GAME_URL` (padrão o GitHub Pages) têm valor no código e podem ser sobrepostos em Edge Functions > Secrets; `INFINITEPAY_API_KEY` só se a conta exigir. O token do endereço do webhook é derivado da chave de serviço. Deploy: `zcoin-checkout` com verify_jwt, `zcoin-webhook` sem verify_jwt; no deploy pelo painel/MCP, `_shared/infinitepay.ts` vai junto como `infinitepay.ts` (import `./infinitepay.ts`). Publicadas em 2026-11-22 (versão 1).

Pedidos de hoje:

```sql
select created_at, paid_at, status, pack_id, price_cents, paid_amount, capture_method, transaction_nsu, fail_reason
from public.zc_orders order by created_at desc limit 50;
```

Testes num Postgres local: `tests/integration/zcoin/run.sh`. Crédito manual continua possível (reembolso, suporte):

```sql
select public.admin_credit_zcoin('NomeDoPersonagem', 330, 'infinitepay 12345');
```

## Feedback dos jogadores (v28.5)

No SQL Editor:

```sql
select created_at, kind, body, ver, device from public.feedback order by id desc limit 50;
```

## Caixas (v28.5)

Lendário 4% (roupa 3%, 25 Z-Coin 1%), raro 14% (roupa 11%, chip 3%), comum 82% (roupa 45%, moedas 37%). Itens das caixas: `shop_items.kind = 'box'`, lista em `tools/patches/v28.5-itens.js`.

## Baús à venda (v28.10, migração `migrations/v28_10_baus.sql`)

- `get_chest_shop()`: os baús à venda, preço, modo, a roupa do dia (modo à mostra), quantas faltam e compras de hoje.
- `buy_chest(tier, item)`: cobra a Z-Coin e entrega uma roupa de `shop_items.kind = 'box'` da raridade do baú (2 raro, 3 lendário) que o jogador não tem. Erros: `OFERTA_MUDOU` (nada cobrado), `LIMITE_BAU_DIA`, `TUDO_COLETADO`, `ZCOIN_INSUFICIENTE`, `BAU_INVALIDO`. A compra fica em `boxes` (`source = 'loja'`, coluna `tier`) e no `ledger`.
- Preço, limite por dia, liga/desliga e modo ficam em `chest_shop`. Exemplo:

```sql
update public.chest_shop set price_z = 500 where tier = 3;           -- preço
update public.chest_shop set reveal = false where tier in (2, 3);    -- sorteio (caixa de recompensa paga: ver ECA Digital)
update public.chest_shop set active = false;                         -- tira os baús da loja
```

Testes num Postgres local: `supabase/tests/v28_10_baus_test.sql` (depois de `base_stub.sql` e `v28_8_moedas_nivel_servidor.sql`).

## Painel e eventos (v28.6)

Painel dos últimos 14 dias no SQL Editor:

```sql
select * from public.admin_stats(14);
```

Evento de XP do passe (ex.: fim de semana de lançamento com XP em dobro). O jogo mostra o aviso na tela PASSE enquanto durar:

```sql
insert into public.xp_events (name, starts_at, ends_at, mult)
values ('de lançamento', '2026-12-05 00:00-03', '2026-12-08 00:00-03', 2);
```

## Moedas, nível e XP no servidor (v28.8, migração `v28_8_moedas_nivel_servidor`)

Com conta, moedas comuns, nível e XP do personagem moram em `wallets` (`coins`, `char_level`, `char_xp`). O save do aparelho (`progress.data`) passa a ser só espelho desses três campos.

- `submit_run`: se a partida for aceita, paga moedas (onda × 6 + abates × 0,4, vitória +400) e XP (onda × 45 + abates × 2, vitória +250) e sobe o nível. Partida recusada não paga nada.
- `claim_mission` e `grant_prize` (passe e caixa) creditam as moedas no servidor.
- `buy_look(item)` e `buy_kit(kit)`: loja do menu. Preços em `coin_prices` e `coin_kits`, gerados do jogo por `tools/patches/v28.8-precos-sql.js`. Erros: `MOEDAS_INSUFICIENTES`, `JA_TEM`, `ITEM_INVALIDO`.
- `import_meta()`: uma vez por conta, traz moedas, nível, XP e roupas de moeda do save antigo, com teto por partida aceita (`meta_config`). Contas novas já nascem importadas.
- Toda moeda entra no `ledger` com `currency = 'coin'`. Os valores ficam em `meta_config` (uma linha).
- Curva de nível (migração `v28_8b_curva_nivel`): `lvl_need(n) = 300 + 90(n-1) + 5(n-1)²`, teto no nível 50, igual à nova curva do jogo. Com `meta_config.level_quad` nulo, volta para a curva antiga `300 × 1,22^(n-1)`.
- Moedas de nível (migração `v28_8c_moedas_de_nivel`): `level_rewards` com as moedas de `CONFIG.meta.road` (PR #16); `char_xp_add` paga uma vez por nível (`wallets.lv_paid`) e lança no `ledger` como `nivel N`.

Sem conta ou no modo de teste, o jogo continua somando só no aparelho.

## Amigos (v28.8, migração `migrations/v28_8_amigos.sql`)

Tabela `friendships` (um par por linha, `user_low < user_high`, estado `pending`, `accepted` ou `declined`). RLS ligado e nenhuma política: o jogo não lê nem escreve nela direto. Tudo por funções (exigem login, só agem sobre `auth.uid()`, nunca devolvem o id de outro jogador):

- `friend_request(p_name)`: pede amizade pelo nome exato do personagem (sem diferenciar maiúsculas). Se a outra pessoa já tinha pedido, vira amizade na hora. Erros: `SEM_NOME`, `JOGADOR_NAO_ENCONTRADO`, `VOCE_MESMO`, `JA_AMIGOS`, `JA_PEDIU`, `RECUSADO_ESPERA`, `LIMITE_PEDIDOS`, `LIMITE_AMIGOS`, `LIMITE_AMIGOS_DELE`.
- `friend_respond(p_name, p_accept)`: aceita ou recusa um pedido recebido.
- `friend_remove(p_name)`: desfaz amizade ou cancela um pedido enviado.
- `get_friends()`: amigos (recorde, abates, há quantos dias jogou), pedidos recebidos e enviados. Pedido pendente mostra só nome e foto.
- `get_friends_leaderboard(p_map)`: ranking do mapa só entre você e seus amigos (mesmo critério do ranking geral).

Limites em `friend_limits()`: 100 amigos, 20 pedidos esperando resposta, 30 pedidos por dia, 7 dias de espera para pedir de novo a quem recusou. Testes num Postgres local: `tests/integration/amigos/run.sh`.

## CRM dos jogadores (migração `v29_5_crm`, página `/crm`)

Página em `crm/index.html`, publicada em https://quebradaz.github.io/game/crm/. Login com a mesma conta Google do jogo; só entra quem está em `crm_admins`. Quem decide é o banco: toda função `crm_*` confere `auth.uid()` e para com `SEM_ACESSO`. As tabelas `crm_admins`, `crm_leads`, `crm_events` e `crm_audit` têm RLS sem política (ninguém lê direto).

- Funil: um gatilho em `zc_orders` cria o lead quando o jogador abre o checkout de Z-Coin, move para "Comprou" no pagamento aprovado e para "Comprou de novo" na segunda compra. Boas-vindas, VIP e Desistiu são movidos à mão. Tudo vai para o histórico (`crm_events`).
- Funções: `crm_me`, `crm_resumo`, `crm_jogadores(busca, ordem, limite, offset)`, `crm_jogador(id)`, `crm_leads_lista`, `crm_lead`, `crm_lead_etapa`, `crm_lead_nota`, `crm_lead_retorno`, `crm_apagar_jogador(id, confirmacao)`.
- Apagar perfil: exige digitar o nome do jogador; apaga de `auth.users` (o resto sai em cascata, como na Edge Function `delete-account`), anonimiza o lead mantendo os valores e grava em `crm_audit`. Não apaga admin nem a própria conta.
- Dar acesso (não fica no repositório): `insert into public.crm_admins (user_id) select id from auth.users where email = '<e-mail>';`
- O endereço `https://quebradaz.github.io/game/crm/` precisa estar em Authentication > URL Configuration > Redirect URLs para o login do Google voltar para o CRM.
- Teste local: `sh tests/integration/crm/run.sh`.

## Limite de gasto, idade, minhas compras e devolução (v29.8, migração `migrations/v29_8_limite_gasto.sql`)

- Rodar no SQL Editor depois de `v29_zcoin_checkout` e `v29_5_crm`. Pode rodar de novo sem estragar nada.
- A Edge Function `zcoin-checkout` **não muda**: `zc_order_open` tem a mesma assinatura e passa a recusar com
  `IDADE_PENDENTE` (idade nunca informada) e `LIMITE_MES` (o pacote estoura o teto do mês).
- Valores em `zc_spend_cfg` (uma linha): teto padrão e máximo de menor (R$ 50 / R$ 100), espera para subir o teto (72 h),
  prazo de devolução (7 dias), janela em que pedido aberto conta no mês (1 h).
- Jogo (com login): `zc_spend_info`, `zc_age_set`, `zc_limit_set`, `zc_limit_cancel`, `zc_my_orders`, `zc_refund_request`, `zc_refund_cancel`.
- CRM (só admin): `zc_refunds_list`, `zc_refund_decide`. Aprovar não mexe em dinheiro: o estorno é feito no painel da InfinitePay.
- Testes: `sh tests/integration/limite/run.sh` (Postgres local).

## Recompensa diária com sequência (v29.19, migração `migrations/v29_19_diaria.sql`)

- Rodar depois de `v28_8_moedas_nivel_servidor`. Pode rodar de novo sem apagar sequências nem trocar prêmios.
- `daily_info()`: dia de hoje (Brasília), se já pegou, sequência que ainda vale, melhor sequência, se quebrou, os 7 prêmios e a hora da virada (`next_at`).
- `daily_claim()`: uma vez por conta por dia. Pegou ontem: sequência +1; pulou um dia: volta ao dia 1. Depois do dia 7 o prêmio volta ao do dia 1 e a sequência continua. Paga por `grant_prize` e lança no `ledger` como `diaria dia N (data)`. Erros: `JA_PEGOU_HOJE`, `DIARIA_DESLIGADA`, `SEM_PERFIL`.
- Tabelas com RLS e sem política: `daily_streak`, `daily_rewards` (prêmios: 150, 250 moedas, 1 chip, 400 moedas, 2 chips, 700 moedas, 80 Z-Coin), `daily_cfg` (liga/desliga, fuso).

```sql
update public.daily_rewards set amount = 100 where day = 7;  -- muda um prêmio
update public.daily_cfg set active = false;                 -- pausa a diária
```

- Teste local: `sh tests/integration/diaria/run.sh`.

## Desafio do dia (v29.21, migração `migrations/v29_21_desafio.sql`)

- Rodar depois de `v29_19_diaria` (usa o mesmo dia de Brasília). Pode rodar de novo sem apagar desafios nem resultados.
- `challenge_today(limite)`: mapa e semente de hoje (iguais para todos, sorteados pela data), quando acaba, sua melhor partida e tentativas, ranking do dia (top N + a sua linha) e o campeão de ontem.
- `challenge_start()`: abre a partida do desafio no mapa do dia (`runs.challenge` = dia). O resultado vai pelo `submit_run` de sempre; um gatilho em `runs` põe no ranking (`challenge_scores`) só partida aceita, valendo a melhor (onda, abates, menos tempo). Precisa ter nome (`SEM_NOME`).
- O jogo usa a semente para o horário, o clima, a loja e a arrumação do mapa; o desafio é solo (sem bots).
- Mapas sorteáveis em `challenge_maps` (`update public.challenge_maps set active = false where map_id = 'lapa';`).
- Teste local: `sh tests/integration/desafio/run.sh`.
