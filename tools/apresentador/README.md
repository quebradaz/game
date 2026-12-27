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

- **Roteiro:** uma fala por linha. `expr` = calado, falando, sorriso, sério, susto, desconfiado ou piscadinha. `|` em `legenda` diz onde quebrar. `cena` = imagem ou pasta de quadros .jpg a 30 por segundo; sem `cena`, ele aparece grande. `corte` = pedaço da imagem, de 0 a 1.
- **Cenas do exemplo:** `cenas/tiro.tar` e `cenas/corre.tar`, na pasta `macete` dos arquivos do projeto; abrir em `roteiros/cenas/`.
- **Imagens soltas** (expressões, bocas, recortes sem fundo): `python3 folha.py <pasta>`.
- **Expressão nova:** uma linha em `EXPR`, em `arte.py`. São só números (boca, olhos, sobrancelhas); o vídeo passa de uma para a outra sem pular.
