# Macete, o apresentador do Quebrada Z

Personagem dos vídeos de divulgação. **Não está dentro do jogo** (decisão do dono pendente).

**Quem é:** Macete, 27 anos, locutor que manteve a Rádio Laje no ar depois do apagão. Aprendeu o microfone com o Seu Jorge.
**Como fala:** rápido, frase curta, gíria leve do Rio. Sem palavrão, facção ou droga.
- Abre: "Alô, quebrada! Rádio Laje no ar, aqui é o Macete."
- Antes da dica: "Vou te dar o macete."
- Fecha: "Pegou a visão? Então não morre de bobeira."

**Nunca conta:** quem é o Dono do Escuro, o que houve com o irmão do Marcos, a morte do Seu Jorge, o fim da história.

## Fazer um vídeo
Precisa de Python com numpy, opencv, pillow, soundfile, kokoro-onnx e do ffmpeg. Os dois arquivos da voz estão indicados em `voz.py`.

    KOKORO=<pasta da voz> python3 tools/apresentador/video.py tools/apresentador/roteiros/01-presente.json saida.mp4

Um vídeo de 30 s leva perto de um minuto e meio. Para olhar só alguns momentos: `--quadros 1,8,20`.

- **Roteiro:** uma fala por linha. `expr` = calado, falando, sorriso, sério, susto, desconfiado ou piscadinha. `|` em `legenda` diz onde quebrar. `cena` = imagem ou pasta de quadros .jpg a 30 por segundo; sem `cena`, ele aparece grande. `corte` = pedaço da imagem, de 0 a 1.
- **Voz gravada:** trocar `texto` por `"audio": "arquivo.wav"` e manter `legenda`. A boca segue o som, seja qual for a voz.
- **Cenas do exemplo:** `cenas/tiro.tar` e `cenas/corre.tar`, na pasta `macete` dos arquivos do projeto; abrir em `roteiros/cenas/`.
- **Imagens soltas** (expressões, bocas, recortes sem fundo): `python3 tools/apresentador/folha.py <pasta>`.

A arte sai de `arte.py`, a partir dos retratos do jogo (`noir/cenas/r_dede.webp` e `r_jorge.webp`): mudou um deles, conferir o Macete.
