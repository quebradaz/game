// As tomadas que gravar.js sabe fazer. mapa = número da fase; mh = metade da altura que a câmera mostra (58 perto, 112 longe); pre = quadros que rodam antes de gravar;
// go = o que acontece uma vez; cada = a cada quadro, com i = número do quadro (negativo antes de gravar); tecla = [quadro, "down" ou "up", tecla].
/** o Macete no corpo do jogador, com as peças que já existem no jogo. "natal" = Gorro de Natal */
const macete = (ch = "h-pescador") => `{const q=ATELIE.NOVO();Object.assign(q,{pele:'#9e5a36',cabelo:'c-fade',corCabelo:'#17120f',barba:Object.keys(ATELIE.N.barba).find(k=>/cavan/i.test(k+ATELIE.N.barba[k]))||'',chapeu:'${ch}'==='natal'?ROUPEIRO.converte({},{head:'nv_chapeu_natal'},{}).chapeu:'${ch}',ouvido:'f-grande',camiseta:'social',blusa:'sem',calca:'jogger',pe:'tenis',ac:['cordao_ouro'],cores:{'h-pescador':['#18a092','#0e6c70'],'f-grande':['#f27022','#3a3240'],'camiseta:social':['#4a2c74','#f04886'],'calca:jogger':['#c9b48a'],'pe:tenis':['#f0e6dc','#f27022']}});ATELIE.AP=q;ATELIE.usa=true;}`;
/** skin = nome da skin nas armas (vazio = padrão) */
const arma = (id, skin) => `S.player.ws[0]={id:'${id}',rk:'white',mag:30,res:200};S.player.cur=0;SAVE.d.weq={};${skin ? `for(const a of ARM.pele.armas())SAVE.d.weq[a]='${skin}';` : ""}ARM.aplicar();`;
const onda = (n, z) => `startRound(${n});S.toSpawn=${z};`, some = "PONTE.G.PO.desenhaJogador=()=>{};"; // some = tira o jogador: vira fundo da selfie
module.exports = {
  abre: { mh: 112, pre: 200, go: macete() + arma("rifle") + onda(6, 30) + "__robo=1" },
  rua: { mh: 104, pre: 200, go: onda(6, 40), cada: some + "__mh=104-6*Math.min(1,Math.max(0,i)/360);" },
  rua2: { mapa: 6, mh: 112, pre: 190, go: onda(6, 40), cada: some },
  gorro: { mh: 58, pre: 40, go: macete() + arma("rifle") + "S.zs.length=0;startRound(1)", cada: `S.zs.length=0;S.toSpawn=5;S.spawnT=999;S.input.rx=innerWidth*.9;S.input.ry=innerHeight*.72;if(i===16){${macete("natal")}}__mh=66-10*Math.min(1,Math.max(0,i-14)/90);__cam.dx=-17;__cam.dy=3;` },
  corre: { mh: 88, pre: 110, go: macete("natal") + arma("rifle") + onda(4, 14), cada: "__cam.dy=Math.max(0,322-S.player.y);S.input.rx=innerWidth*(i<70?.95:.05);S.input.ry=innerHeight*.7;", tecla: [[0, "down", "KeyD"], [0, "down", "ShiftLeft"], [24, "down", "Space"], [30, "up", "Space"], [70, "up", "KeyD"], [70, "down", "KeyA"], [84, "down", "Space"], [90, "up", "Space"]] },
  armas: { mh: 88, pre: 200, go: macete("natal") + arma("rifle", "presente") + onda(6, 40) + "__robo=1", cada: "if(i>=0&&i%21===0){const a=['spas','ak74','glock','awp','mp5','m249','rifle'].filter(k=>WEAP[k]);S.player.ws[0]={id:a[(i/21|0)%a.length],rk:'white',mag:30,res:200};S.player.cur=0;}" }
};
