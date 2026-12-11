# Rede do multijogador antes x depois (v29.23 x v29.25)

`node tools/qa/multi.js <saida> <index.html> --old [--relay] [--cpu4]` — 2 jogadores, onda 9, ~20 zumbis vivos, 6 s medidos.

| Medida | v29.23 | v29.25 |
|---|---|---|
| Anfitrião envia (conexão direta) | 29,7 KB/s | 8,0 KB/s |
| Pelo servidor (Realtime, sem WebRTC) | 22,8 KB/s | 9,8 KB/s |
| Convidado envia | 1,3 KB/s | 1,3 KB/s |
| Trabalho por quadro do convidado, CPU 4x lenta | 14,4 ms | 12,7 ms |

Perfil do convidado (CPU 4x): a parte da rede (mensagens + zumbis da rede) fica abaixo de 1% do quadro; o resto é o desenho do cenário, igual ao modo solo.
