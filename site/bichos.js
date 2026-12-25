// Fichas do bestiário. Vida e onda saem do jogo (CONFIG.waves.pool, ZT e ZV no index.html): mudou lá, mudar aqui.
// t = [largura, altura, quadros] da tira em img/bestiario/<id>.webp; vida é comparada com a do infectado comum.
// Regra da história: o Dono do Escuro é só um vulto. Nada aqui pode dizer quem ele é nem como a campanha termina.
window.BICHOS = {
  z: [
    { id: "ze", nome: "Zé", t: [161, 254, 10], onda: 1, vida: 1, faz: "É o infectado comum. Anda devagar, e o problema dele nunca é ele: é o número.", dica: "Mire na cabeça e guarde a munição boa para depois." },
    { id: "civil", nome: "Civil", t: [160, 267, 10], onda: 1, vida: 0.9, faz: "Cai um pouco mais fácil e anda um pouco mais rápido que o Zé.", dica: "Bom para juntar a primeira grana da partida." },
    { id: "corredor", nome: "Corredor", t: [195, 266, 10], onda: 3, vida: 0.7, faz: "Nunca anda. Já entra correndo e passa na frente dos lentos.", dica: "Derrube primeiro: ele chega antes de todos." },
    { id: "rastejante", nome: "Rastejante", t: [221, 117, 10], onda: 4, vida: 0.8, faz: "Vem rente ao chão, escondido atrás das pernas dos outros.", dica: "Baixe a mira ou use o chute." },
    { id: "bombeiro", nome: "Bombeiro", t: [174, 288, 10], onda: 5, vida: 2.4, faz: "Lento, pesado e com o golpe mais forte entre os primeiros.", dica: "Mantenha distância e não deixe ele fechar o corredor." },
    { id: "pedreiro", nome: "Pedreiro", t: [159, 272, 10], onda: 5, vida: 1.35, faz: "O capacete segura o primeiro tiro na cabeça.", dica: "Um tiro tira o capacete. O segundo resolve." },
    { id: "gari", nome: "Gari", t: [178, 277, 10], onda: 5, vida: 1, faz: "Para no meio do caminho e arremessa lixo em você.", dica: "Quando ele parar, mude de lugar." },
    { id: "cao", nome: "Cão", t: [269, 149, 10], onda: 5, vida: 0.45, faz: "Corre em bando de três e salta no fim da corrida.", dica: "Escopeta de perto, ou pule na hora do bote." },
    { id: "vovo", nome: "Vovó", t: [144, 241, 10], onda: 6, vida: 0.77, faz: "Ainda acerta uma chinelada de longe.", dica: "O chinelo faz curva: saia andando que ele passa." },
    { id: "grita", nome: "Grita", t: [170, 264, 10], onda: 6, vida: 0.85, faz: "Vê você, grita, e quem está em volta começa a correr.", dica: "Cale antes que ela chegue perto." },
    { id: "cuspidor", nome: "Cuspidor", t: [163, 278, 10], onda: 7, vida: 1.3, faz: "Cospe ácido de longe, por cima da horda.", dica: "Escute o chiado. É o aviso de que ele vai cuspir." },
    { id: "hazmat", nome: "Hazmat", t: [174, 277, 10], onda: 7, vida: 1.4, faz: "Explode ao encostar e também quando morre.", dica: "Acerte de longe, com a horda em volta dele." },
    { id: "motoboy", nome: "Motoboy", t: [187, 277, 10], onda: 7, vida: 1, faz: "De capacete, acelera no lugar e dispara em linha reta.", dica: "Ele pisca antes de disparar. É a hora de pular." },
    { id: "choque", nome: "Choque", t: [176, 291, 10], onda: 8, vida: 1.9, faz: "Farda grossa e capacete. Aguenta quase dois infectados.", dica: "Tire o capacete e insista na cabeça." },
    { id: "selvagem", nome: "Selvagem", t: [159, 199, 10], onda: 9, vida: 0.55, faz: "Frágil e muito rápido. Fecha a distância num salto.", dica: "Atire enquanto ele ainda corre. De perto é tarde." },
    { id: "botijao", nome: "Botijão", t: [161, 265, 10], onda: 9, vida: 0.55, faz: "Traz um botijão de gás nas costas, e o gás ainda está lá.", dica: "É uma granada que anda. Escolha onde ela estoura." },
    { id: "pixador", nome: "Pixador", t: [139, 224, 10], onda: 10, vida: 0.55, faz: "Pequeno, ligeiro, e vem aos saltos.", dica: "Fique num canto com um lado só para vigiar." },
    { id: "mutante", nome: "Mutante", t: [185, 287, 10], onda: 11, vida: 1.6, faz: "Recupera a vida enquanto ninguém atira nele.", dica: "Começou, termine. Trocar de alvo joga munição fora." },
    { id: "bruta", nome: "Bruta", t: [240, 308, 10], onda: 14, vida: 3.4, faz: "A maior das ondas. O passo dela treme a tela.", dica: "Fogo, explosivo e espaço para recuar." }
  ],
  c: [
    { id: "ademir", nome: "Seu Ademir", t: [240, 330, 6], onde: "Adega", lema: "Ele prometeu que vinha amanhã.", faz: "Vem com a maquita ligada e lança discos rente ao chão.", dica: "Pule os discos e bata quando a máquina engasgar." },
    { id: "moacir", nome: "Moacir Desmanche", t: [240, 345, 6], onde: "Lava-rápido", lema: "Tudo que some na rua aparece com ele.", faz: "Rola pneu em chamas e se protege com placas de lataria.", dica: "Chute o pneu de volta: cada um arranca uma placa." },
    { id: "toninho", nome: "Toninho Recibo", t: [174, 264, 6], onde: "Quadra", lema: "Ele chama pelo nome. E o nome vem.", faz: "Lê a lista no megafone, e quem está cadastrado aparece.", dica: "Quebre o megafone antes de pensar nele." },
    { id: "observador", nome: "O Observador", t: [192, 306, 6], onde: "Laje", lema: "Ele não ameaça. Assiste.", faz: "Enxerga você pelas câmeras que espalhou.", dica: "Quebre todas. Cego, ele deixa as costas livres." },
    { id: "capitao", nome: "Capitão Brito", t: [198, 315, 6], onde: "Corcovado", lema: "Ele conta em voz alta.", faz: "Some na fumaça e reaparece com o fuzil já apontado.", dica: "Não fique parado na linha de tiro." },
    { id: "afogado", nome: "O Afogado", t: [168, 285, 6], onde: "Copacabana", lema: "Ele ainda está salvando gente.", faz: "Com a maré alta é forte. Com a maré baixa, arrasta os pés.", dica: "Aguente a cheia e ataque na vazante." },
    { id: "momo", nome: "Rei Momo", t: [252, 330, 6], onde: "Lapa", lema: "Alguém está mexendo os fios.", faz: "Um corpo de Carnaval movido por sete antenas.", dica: "Derrube as sete. Bater no rei não adianta." },
    { id: "maquinista", nome: "O Maquinista", t: [192, 318, 6], onde: "Metrô", lema: "Dois anos sem parar em estação nenhuma.", faz: "Espera no primeiro vagão. Você entrou pelo último.", dica: "O trem não vai parar para você respirar." },
    { id: "sheila", nome: "Sheila Pedágio", foto: 1, onde: "Van", lema: "Aqui é organizado.", faz: "Cobra para deixar passar, e a estrada é dela.", dica: "Cuide da lataria: van quebrada não paga pedágio." },
    { id: "agente", nome: "Agente 000", foto: 1, onde: "Quadra e Copacabana", lema: "Feito para obedecer. Não obedeceu.", faz: "Abre a maleta, solta um drone e marca o alvo para um laser de satélite.", dica: "Viu a marca no chão? Saia de cima." },
    { id: "guara", nome: "Guará-01", foto: 1, onde: "Operação Limpeza", lema: "Não separa gente de zumbi.", faz: "Robô de guerra que atira em tudo que se mexe.", dica: "Deixe a horda ficar entre vocês dois." },
    { id: "dono", nome: "Dono do Escuro", t: [228, 336, 6], onde: "Ninguém sabe", lema: "Ninguém sabe quem ele é.", faz: "Quem viu, viu no clarão de um raio. Só o vulto.", dica: "Essa página do caderno está em branco.", vulto: 1 }
  ]
};
