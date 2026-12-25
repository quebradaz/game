<p align="center"><a href="https://quebradaz.github.io/game/"><img src="site/video/faixa.webp" alt="Quebrada Z: a favela na chuva, sob uma lua vermelha" width="100%"></a></p>

<h3 align="center">Faz dois anos que a luz caiu no Rio inteiro.<br>Na Laje, sobraram trinta e sete.</h3>

<p align="center"><b><a href="https://quebradaz.github.io/game/">Jogar agora</a></b> &nbsp;·&nbsp; <a href="https://quebradaz.github.io/game/site/">Conhecer o jogo</a> &nbsp;·&nbsp; <a href="https://quebradaz.github.io/game/site/#trailer">Ver o trailer</a> &nbsp;·&nbsp; <a href="https://quebradaz.github.io/game/site/#bestiario">Bestiário</a></p>

Quebrada Z é um jogo brasileiro de sobrevivência por ondas, em pixel art noir. Roda de graça no navegador, no celular deitado, no computador ou com controle, sozinho ou com até três pessoas. Depois da primeira vez, funciona até sem internet.

## A história

| | | |
|---|---|---|
| ![A festa na porta da adega](site/img/historia/z3_adega_festa.webp) | ![O irmão do Marcos sai para a rua](site/img/historia/z4b_porta.webp) | ![O caderno da Duda](site/img/historia/p03_caderno.webp) |
| Era domingo, festa de despedida da mãe do Marcos. | A luz foi embora. O irmão dele disse: "Fica atrás da porta. Eu volto." | Dois anos depois, a Duda ainda conta todo mundo, toda noite. |

Uma noite, o rádio respondeu: a cura existe, veio de São Paulo de helicóptero, e o helicóptero caiu. Alguém precisa descer o morro.

**A história inteira cabe num verbo: contar.** Contar é somar os vivos, é narrar o que aconteceu e é confiar em alguém. Cada capítulo usa um sentido e deixa uma pergunta:

| Capítulo | Pergunta |
|---|---|
| 1. Adega do Marcão | Quem ainda está aqui? |
| 2. Lava-rápido do Juninho | O que você está escondendo? |
| 3. Quadra do Morro | Quando isso acaba? |
| 4. A Laje | O que você faria por uma pessoa só? |
| 5. Corcovado | Falar muda alguma coisa? |
| 6. Copacabana | Quem ele é? |
| 7. Lapa | Dá para entregar o que se prometeu? |

## Quem está na rua

<p align="center"><img src="site/img/repo/horda.webp" alt="Os infectados do jogo andando em fila" width="100%"></p>

São 19 tipos de infectado, do Zé (onda 1) à Bruta (onda 14): o Pedreiro perde o capacete antes da cabeça, a Grita faz a horda correr, o Botijão é uma granada que anda. E existe quem mande neles: Seu Ademir, Moacir Desmanche, Toninho Recibo, o Observador, o Capitão Brito, o Afogado, o Rei Momo e outros. O último ninguém sabe quem é.

A ficha de cada um, com a onda em que aparece e como sobreviver, está no [bestiário](https://quebradaz.github.io/game/site/#bestiario).

## Jeitos de jogar

![Marcos segura a onda 6 em frente à barbearia](site/img/modos/campanha.webp)

- **Campanha:** prólogo, sete mapas e, entre eles, a van, o posto, o metrô e o trem.
- **Infinito:** abre em cada mapa vencido. Chefe a cada sete ondas.
- **Minigames:** Van sem fim, Hordas, Battle e Defense.
- **Com a galera:** até três pessoas, por convite ou sala.

## Para quem programa

Antes de tudo, leia o [contexto do jogo](docs/CONTEXTO-QUEBRADA-Z.md) e o [registro de updates](docs/REGISTRO-DE-UPDATES.md). O registro é obrigatório: toda mudança publicada entra nele.

```
node tools/serve.js      # abre o jogo em http://127.0.0.1:8377
```

| Pasta | O que tem |
|---|---|
| `index.html` | o jogo: regras, física, ondas, loja e rede |
| `noir/` | o motor que desenha tudo, a história e os chefes ([guia](noir/CONTINUACAO.md)) |
| `site/` | a página de apresentação |
| `launcher/`, `desktop/` | o aplicativo de computador |
| `painel/`, `crm/` | atualizações da dupla e administração |
| `supabase/` | banco de dados e regras do servidor |
| `tools/remotion/` | vídeos do jogo e da página, feitos com Remotion |

Mesclar na `main` publica para todos os jogadores.

<sub>Novidades das versões 26 a 29: [histórico antigo](docs/HISTORICO-ANTIGO.md). [Termos de uso](https://quebradaz.github.io/game/termos.html) · [Privacidade](https://quebradaz.github.io/game/privacidade.html)</sub>
