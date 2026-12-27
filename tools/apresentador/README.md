# Macete, o apresentador do Quebrada Z

Personagem dos vídeos de divulgação. **Não está dentro do jogo** (decisão do dono pendente).

**Quem é:** Macete, 27 anos, locutor que manteve a Rádio Laje no ar depois do apagão. Aprendeu o microfone com o Seu Jorge.
**Como fala:** rápido, frase curta, gíria leve do Rio. Sem palavrão, facção ou droga.
- Abre: "Alô, quebrada! Rádio Laje no ar, aqui é o Macete."
- Antes da dica: "Vou te dar o macete."
- Fecha: "Pegou a visão? Então não morre de bobeira."

**Nunca conta:** quem é o Dono do Escuro, o que houve com o irmão do Marcos, a morte do Seu Jorge, o fim da história.

**Voz:** é a do dono, gravada por ele (27/12). A voz do computador foi reprovada: `voz.py` serve só para marcar o tempo da prévia, sem sair no vídeo (`"sem_voz": true` no roteiro).
**Desenho:** simples, a pedido do dono: formas grandes, contorno escuro, poucas cores. Não acrescentar textura nem detalhe.

## Fazer um vídeo
Precisa de Python com numpy, scipy, pillow, opencv, soundfile, sherpa-onnx e do ffmpeg. As falas para gravar ficam na agenda de conteúdo.

    WHISPER=<pasta do modelo> python3 dublagem.py gravacao.m4a roteiros/01-presente.json roteiros/01-dublado.json
    python3 video.py roteiros/01-dublado.json saida.mp4

O primeiro comando corta a gravação em falas, descarta linha repetida e mostra o que ouviu. Linha com CONFERIR: olhar se a pessoa mudou a frase e acertar a `legenda`. A gravação e os cortes não entram no repositório.

Um vídeo de 30 s leva perto de um minuto e meio. Para olhar só alguns momentos: `--quadros 1,8,20`. Prévia sem gravação: `KOKORO=<pasta da voz>` e o roteiro original.

**Formato (dono, 27/12): vertical, tela cheia, imersivo.** Nada de quadro dividido com apresentador de um lado e jogo do outro. O Macete está sempre dentro da cena. Cada fala é um plano:

- **`"plano": "jogo"`**: a cena gravada do jogo ocupa a tela toda, com o Macete jogando no corpo do jogador.
- **`"plano": "selfie"`**: ele fala segurando o celular, na frente da cena. A luz do lugar pinta o corpo e o contorno, e a chuva cai na frente dele. Opções: `zoom` [começo, fim], `gorro`, `presente`, `mic`, `foco` (desfoque do fundo).
- **Nos dois:** `cena`, `ini` (segundo em que a tomada começa), `expr`, `legenda` (`|` diz onde quebrar), `y` da legenda, `flash`, `sons` [arquivo, instante, volume]. `expr` = calado, falando, sorriso, sério, susto, desconfiado ou piscadinha.
- **Ritmo:** trocar de plano a cada fala, alternando jogo e selfie. Começar pela ação, não pelo rosto.
- **Gravar cena nova:** acrescentar a tomada em `tomadas.js` e rodar `node tools/apresentador/gravar.js <tomada> <segundos>` (Playwright). Sai em `roteiros/cenas/pe/`, 1080x1920, de 1 a 2,5 s por quadro com até quatro ao mesmo tempo. Com um número no fim, desenha só aquele quadro, para acertar a câmera. Imagem de `noir/cenas` também serve de fundo e ganha movimento em profundidade.
- **Cenas do vídeo 1:** `cenas/pe.tar`, na pasta `macete` dos arquivos do projeto; abrir em `roteiros/cenas/`.
- **Imagens soltas** (expressões, bocas, recortes sem fundo): `python3 folha.py <pasta>`.
- **Expressão nova:** uma linha em `EXPR`, em `arte.py`. São só números (boca, olhos, sobrancelhas); o vídeo passa de uma para a outra sem pular.
