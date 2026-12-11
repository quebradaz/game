# v29.28 multijogador: medições (tools/qa/multi.js)

| cenário | anfitrião envia | convidado envia | trabalho por quadro (anfitrião / convidado) |
|---|---|---|---|
| direto (WebRTC) | 8,8 KB/s | 1,6 KB/s | 1,4 / 1,2 ms |
| servidor (relay) | 10,5 KB/s | - | 1,3 / 1,2 ms |
| celular lento (CPU 4x, 667x375) | 9,0 KB/s | 1,6 KB/s | 2,0 / 5,2 ms |

- Zumbis no convidado: 0 de 20 afundaram no chão (antes a "adivinhação" de posição passava do chão).
- Anfitrião vê o convidado rolar (15 quadros) e chutar (21 quadros).
- Chute do convidado empurra o zumbi no anfitrião (kbv 340).
- Ping na cabeça: 5 a 8 ms na máquina de teste.
- Janela do anfitrião escondida: 61 passos de jogo em 2 s (antes 0).
- Teste de estresse 40 s com os dois jogando sozinhos: 30 quadros/s estáveis nos dois, nenhum erro.
