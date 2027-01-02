"""MACETE, o apresentador do Quebrada Z, em desenho simples: formas grandes, contorno escuro e poucas cores.
Tudo no rosto é número (boca, olhos, sobrancelhas), então a expressão muda de forma contínua, sem trocar de desenho.
quadro(larg, mic, **pose) devolve um quadro em RGBA na grade de pixel. Precisa de numpy, scipy e pillow."""
import math
import numpy as np
from scipy.interpolate import CubicSpline
from PIL import Image, ImageDraw
W,H=256,424      # medida do desenho; larg diz em quantos pixels ele sai
TRACO=(26,14,26)
COR=dict(traco=TRACO,pele=(158,90,54),pele_s=(118,60,42),pele_l=(190,118,72),pelo=(44,26,30),olho=(250,240,226),pupila=(40,22,24),
 chapeu=(24,160,146),chapeu_s=(14,108,112),chapeu_l=(74,204,180),ouro=(255,200,64),ouro_s=(206,136,34),fone=(58,50,64),laranja=(242,112,34),laranja_s=(186,74,26),
 camisa=(74,44,116),camisa_s=(50,30,84),flor=(240,72,134),folha=(38,150,130),regata=(240,230,220),regata_s=(196,180,184),boca=(92,22,36),lingua=(214,84,84),dente=(255,250,240),
 gorro=(206,34,42),gorro_s=(142,18,38),gorro_l=(244,96,90),metal=(150,146,160),metal_s=(96,92,110),metal_l=(214,212,220))
C=COR
# Pose neutra. boca: abre 0 a 1, larga .5 a 1.4, riso -1 a 1. olhos: 0 fechado, 1 normal, 1.25 arregalado. alegre 0 a 1 = olho fechado vira arco de riso.
# sob_* = altura da sobrancelha; brava = ponta de dentro desce (negativo: sobe). mx, my = olhar. vx, vy = rosto virando.
POSE=dict(abre=0,larga=1,riso=.35,olho_e=.8,olho_d=.8,alegre=0,sob_e=0,sob_d=0,brava=0,mx=0,my=0,vx=0,vy=0,ang=0,dx=0,dy=0,resp=0)
EXPR={'calado':{},'falando':dict(riso=.5,olho_e=.9,olho_d=.9,sob_e=2,sob_d=2),'sorriso':dict(riso=1,larga=1.2,sob_e=4,sob_d=4,alegre=1,olho_e=.95,olho_d=.95),
 'sério':dict(riso=-.15,olho_e=.62,olho_d=.62,brava=5,sob_e=-3,sob_d=-3),'susto':dict(riso=-.2,abre=.75,larga=.75,olho_e=1.25,olho_d=1.25,sob_e=9,sob_d=9,brava=-2),
 'desconfiado':dict(riso=-.1,larga=.85,olho_e=.45,olho_d=.72,sob_e=-4,sob_d=8,brava=3,mx=5),'piscadinha':dict(riso=1,larga=1.2,olho_e=.9,olho_d=0,alegre=1,sob_e=6,sob_d=-2,ang=4)}
FORMA=dict(fecha=(0,1),f=(.10,1.0),e=(.32,1.15),a=(.62,1.0),A=(1,1.0),o=(.62,.66),u=(.30,.52))      # boca de cada som: abre, larga

def curva(p,n=12,fecha=True):
    p=np.array(p,float); q=np.vstack([p,p[:1]]) if fecha else p; t=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T)**.5)]
    return CubicSpline(t,q,bc_type='periodic' if fecha else 'natural')(np.linspace(0,t[-1],n*len(p)))
class Folha:
    """papel transparente S vezes maior que a grade final"""
    def __init__(s,k,im=None): s.k=k; s.im=im or Image.new('RGBA',(round(W*k),round(H*k)),TRACO+(0,)); s.d=ImageDraw.Draw(s.im)
    def p(s,q): return [(float(x)*s.k,float(y)*s.k) for x,y in q]
    def cheia(s,q,cor): s.d.polygon(s.p(q),fill=C[cor]+(255,))
    def linha(s,q,cor,e):
        P=s.p(q); r=e*s.k/2; s.d.line(P,fill=C[cor]+(255,),width=max(1,round(2*r)),joint='curve')
        for x,y in (P[0],P[-1]): s.d.ellipse((x-r,y-r,x+r,y+r),fill=C[cor]+(255,))
    def dentro(s,q,pecas):
        """pinta as peças só dentro da forma q"""
        m=Image.new('L',s.im.size); ImageDraw.Draw(m).polygon(s.p(q),fill=255); f=Folha(s.k,s.im.copy()); pecas(f); s.im.paste(f.im,(0,0),m)
    def forma(s,q,cor,pecas=None,e=4):
        q=[tuple(x) for x in q]; s.cheia(q,cor)
        if pecas: s.dentro(q,pecas)
        s.linha(q+q[:2],'traco',e)
def oval(cx,cy,rx,ry,a0=0,a1=360,n=40,g=0):
    t=np.radians(np.linspace(a0,a1,n)); g=math.radians(g); x,y=rx*np.cos(t),ry*np.sin(t); return np.c_[cx+x*math.cos(g)-y*math.sin(g),cy+x*math.sin(g)+y*math.cos(g)]

def flor(f,x,y,r,g=0,cor='flor'):
    for i in range(5): t=math.radians(g+72*i); f.cheia(oval(x+r*.62*math.cos(t),y+r*.62*math.sin(t),r*.52,r*.40,g=g+72*i),cor)
    f.cheia(oval(x,y,r*.26,r*.26),'ouro')
def folha(f,x,y,r,g): f.cheia(np.r_[oval(x,y,r,r*.62,200,340,g=g),oval(x,y-0,r,r*.62,20,160,g=g)],'folha')
def corpo(k,resp):
    f=Folha(k); r=resp; T=curva([(5,445),(6,310),(14,250),(40,226),(88,212),(128,216),(168,212),(216,226),(242,250),(250,310),(251,445)])
    def estampa(f):
        f.cheia([(188,200),(270,200),(270,440),(214,440)],'camisa_s')
        for q in ((22,256,13,30),(70,238,10,120),(232,270,13,60),(186,236,10,10),(92,318,12,60),(30,312,12,-30),(182,312,12,120),(228,330,13,20),(66,374,13,10),(196,384,12,70)): folha(f,*q)
        flor(f,46,254,17,10); flor(f,212,250,18,40); flor(f,84,274,13,60); flor(f,178,280,13,0); flor(f,56,336,18,30); flor(f,206,350,18,5); flor(f,26,388,15,50); flor(f,96,366,12,0); flor(f,240,296,12,20); flor(f,170,340,11,40)
    f.forma(T+[0,-r],'camisa',estampa)
    R=[(92,208),(164,208),(156,240),(150,290),(150,440),(106,440),(106,290),(100,240)]; f.forma([(x,y-r) for x,y in R],'pele',lambda f:(f.cheia([(90,254),(170,254),(170,440),(90,440)],'regata'),f.cheia([(134,254),(170,254),(170,440),(136,440)],'regata_s')))
    f.linha([(104,254-r),(152,254-r)],'traco',3)
    for s in (1,-1): q=[(128+s*31,203),(128+s*58,211),(128+s*53,238),(128+s*34,250),(128+s*25,268)]; f.forma([(x,y-r) for x,y in q],'camisa' if s<0 else 'camisa_s')      # gola
    # pescoço e corrente
    f.forma([(99,176),(157,176),(158,212),(144,228-r),(128,232-r),(112,228-r),(98,212)],'pele_s')
    f.linha(curva([(97,211-r),(109,233-r),(128,243-r),(147,233-r),(159,211-r)],fecha=False),'traco',8); f.linha(curva([(97,211-r),(109,233-r),(128,243-r),(147,233-r),(159,211-r)],fecha=False),'ouro',4.2)
    return f.im
ROSTO=[(76,84),(75,122),(78,152),(89,177),(110,192),(128,194),(146,192),(167,177),(178,152),(181,122),(180,84),(128,76)]
def gorro(f,b=0):
    """o Gorro de Natal do jogo; b = quanto a ponta balança, de -1 a 1"""
    x,y=206+b*9,92-abs(b)*7; f.forma(curva([(74,70),(78,34),(98,14),(132,6),(168,10),(196,32),(x+9,y-22),(x+6,y-2),(x-10,y),(186,58),(180,72),(128,80)]),'gorro',lambda f:(f.cheia(curva([(150,-10),(230,0),(240,110),(180,90),(166,30)]),'gorro_s'),f.linha(curva([(92,46),(100,29),(116,19)],fecha=False),'gorro_l',4)))
    f.linha([(182,54),(174,34)],'gorro_s',3); f.forma(oval(x,y+8,14,14),'dente',lambda f:f.cheia(oval(x+7,y+13,12,12),'regata_s'))
    f.forma(curva([(62,70),(70,60),(128,66),(186,60),(196,72),(194,90),(186,97),(128,92),(70,97),(61,88)]),'dente',lambda f:f.cheia([(160,50),(210,50),(210,110),(168,110)],'regata_s'))
    for s in (-1,1): f.forma(curva([(128+s*7,78),(128+s*22,66),(128+s*36,76),(128+s*22,90)]),'folha',e=3)
    f.forma(oval(128,79,8,8),'ouro',e=3)
def presente(f,x,y,r,g=0):
    """caixa de presente do pop-up do jogo"""
    c,s=math.cos(g),math.sin(g); q=lambda L:[(x+(a*c-b*s)*r,y+(a*s+b*c)*r) for a,b in L]
    f.forma(q([(-1,-.55),(1,-.55),(.92,1),(-.92,1)]),'gorro',lambda f:(f.cheia(q([(.35,-.6),(1.1,-.6),(1.1,1.1),(.35,1.1)]),'gorro_s'),f.cheia(q([(-.2,-.6),(.2,-.6),(.2,1.1),(-.2,1.1)]),'ouro'),*[f.cheia(oval(*q([(a,b)])[0],r*.1,r*.1),'dente') for a,b in ((-.62,0),(-.45,.6),(.55,.15),(.66,.68))])); f.forma(q([(-1.14,-.95),(1.14,-.95),(1.14,-.5),(-1.14,-.5)]),'gorro',lambda f:f.cheia(q([(-.22,-1),(.22,-1),(.22,-.4),(-.22,-.4)]),'ouro'))
    for d in (-1,1): f.forma(curva(q([(0,-.95),(d*.3,-1.6),(d*.85,-1.62),(d*.72,-1.1)])),'ouro',lambda f,d=d:f.cheia(oval(*q([(d*.5,-1.28)])[0],r*.17,r*.12),'ouro_s'))
    f.forma(oval(*q([(0,-1.05)])[0],r*.2,r*.2),'ouro')
    f.forma(q([(-.75,1.5),(.75,1.5),(1.3,6),(-1.6,6)]),'camisa',lambda f:(flor(f,x-r*.1,y+r*2.3,r*.42),folha(f,x+r*.45,y+r*3,r*.3,40)))      # mão e manga por baixo da caixa
    f.forma(curva(q([(-.62,.82),(0,.98),(.62,.82),(.72,1.3),(.5,1.75),(-.5,1.75),(-.72,1.3)])),'pele'); [f.linha(q([(a,.98),(a*1.06,1.28)]),'traco',3) for a in (-.3,0,.3)]
def braco(f,sx=0):
    """braço que segura o celular: sai do ombro e cresce até o canto da tela, perto da câmera"""
    q=curva([(196,232),(230,236),(262,300),(334,445),(148,445),(172,330),(180,270)]); f.forma([(a+sx,b) for a,b in q],'camisa_s',lambda f:(flor(f,214+sx,292,17,20),flor(f,206+sx,366,24,50),folha(f,178+sx,330,16,40),folha(f,244+sx,330,18,110),folha(f,232+sx,258,12,20)),e=5)
def cabeca(k,gor=None):
    """o que não muda: fone, rosto e chapéu"""
    f=Folha(k); arco=curva([(67,118),(66,60),(88,16),(128,5),(168,16),(190,60),(189,118)],fecha=False); f.linha(arco,'traco',14); f.linha(arco,'laranja',7)
    q=curva(ROSTO); f.forma(q,'pele',lambda f:(f.cheia(curva([(158,60),(166,110),(163,146),(150,172),(128,187),(132,204),(196,200),(196,60)]),'pele_s'),f.cheia([(60,76),(196,76),(196,97),(128,101),(60,97)],'pele_s'),
        f.cheia([(60,80),(83,80),(82,122),(60,126)],'pelo'),f.cheia([(173,80),(196,80),(196,126),(174,122)],'pelo')))
    for s in (-1,1):      # conchas do fone
        x=128+s*61; f.forma(oval(x,128,13,24),'fone'); f.forma(oval(x+s*4,128,8.5,18),'laranja' if s<0 else 'laranja_s',e=3)
    if gor is not None: gorro(f,gor); return f.im
    copa=curva([(74,72),(77,40),(90,18),(128,11),(166,18),(179,40),(182,72),(128,82)]); f.forma(copa,'chapeu',lambda f:(f.cheia([(152,0),(200,0),(200,90),(160,90)],'chapeu_s'),f.cheia(oval(92,36,6,12,g=18),'chapeu_l')))
    aba=curva([(74,62),(128,70),(182,62),(197,78),(206,97),(176,93),(128,96),(80,93),(50,97),(59,78)]); f.forma(aba,'chapeu',lambda f:(f.cheia([(158,50),(220,50),(220,110),(168,110)],'chapeu_s'),f.linha(curva([(66,82),(128,86),(158,84)],fecha=False),'chapeu_l',2.6)))
    f.linha([(128,30),(118,56)],'ouro',4); f.linha([(128,30),(138,56)],'ouro',4); f.linha([(122,47),(134,47)],'ouro',3.4); f.cheia(oval(128,29,4.5,4.5),'ouro')
    for r in (11,19): f.linha(oval(128,29,r,r,-40,40),'ouro',3.6); f.linha(oval(128,29,r,r,140,220),'ouro',3.6)
    return f.im
def olho(f,x,y,s,a,P):
    """s = -1 esquerda da tela, 1 direita; a = abertura"""
    if a<.16:
        c=-7 if P['alegre']>.5 else 5; f.linha(curva([(x-13,y+2-c*.2),(x,y+2+c),(x+13,y+2-c*.2)],fecha=False),'traco',4.6); return
    rx=15; ry=11.5*max(1,a); q=oval(x,y,rx,ry); topo=y+ry-2*ry*min(a,1); inc=P['brava']*.5*s; sob=max(0,P['riso']-.4)*8 if P['alegre'] else 0      # topo = pálpebra de cima; sob = bochecha que sobe no riso
    f.cheia(oval(x,y,rx+2.2,ry+2.2),'traco')
    def miolo(f):
        px,py=x+P['mx'],y+P['my']+1; f.cheia(oval(px,py,7.4,8.4),'pupila'); f.cheia(oval(px-2.6,max(py-3.4,topo+4),2.4,2.4),'dente')
    f.cheia(q,'olho'); f.dentro(q,miolo); w=rx+1.6
    if a<.98:
        def tampa(f): f.cheia([(x-24,y-40),(x+24,y-40),(x+24,topo-inc),(x-24,topo+inc)],'pele')
        f.dentro(oval(x,y,rx+3,ry+3),tampa); w=rx*math.sqrt(max(0,1-((topo-y)/ry)**2))+2.4; f.linha([(x-w,topo+inc),(x+w,topo-inc)],'traco',5)
    else: f.linha(oval(x,y,rx+.6,ry+.6,200,340),'traco',5)
    if sob>0: b=y+ry-sob; f.dentro(oval(x,y,rx+3,ry+3),lambda f:f.cheia(oval(x,b+16,24,16),'pele')); f.linha(oval(x,b+16,24,16,242,298),'traco',3.4)
def rosto(f,P):
    vx,vy=P['vx'],P['vy']; X=128+vx
    for s,n in ((-1,'e'),(1,'d')):
        x=X+s*24; olho(f,x,121+vy,s,P['olho_'+n],P); y=102+vy-P['sob_'+n]*.8; b=P['brava']
        f.linha(curva([(x-s*14,y+1+b),(x+s*2,y-3-b*.1),(x+s*17,y+3-b*.4)],fecha=False),'traco',6.6)
    vx*=1.35; X=128+vx; Y=vy*1.2      # nariz e boca viram um pouco mais: dá volume
    f.linha(curva([(X-10,142+Y),(X-9,148+Y),(X-3,147+Y),(X+1,149.5+Y),(X+5,147+Y),(X+11,148+Y),(X+11,142+Y)],fecha=False),'traco',3.4)
    a,l,r=P['abre'],P['larga'],P['riso']; w=20*l*(.66+.34*min(1,a*4) if r<.75 or a>.2 else 1); y=166+Y-r*1.5+2*max(0,1-a*4); canto=y-r*5; h=a*18
    cima=curva([(X-w,canto),(X-w*.45,y-1+r*1.4-a*2),(X,y+r*2-a*2),(X+w*.45,y-1+r*1.4-a*2),(X+w,canto)],fecha=False); dente=r>.75 and a<.2      # sorriso mostra os dentes
    if dente: h=9
    if h>1.6:
        baixo=curva([(X+w,canto),(X+w*.66,y+h*.72+r*2),(X,y+h+r*3),(X-w*.66,y+h*.72+r*2),(X-w,canto)],fecha=False)
        def miolo(f):
            if dente: f.cheia([(X-40,y-20),(X+40,y-20),(X+40,y+30),(X-40,y+30)],'dente'); return
            if a>.4: f.cheia(oval(X,y+h+r*3+3,w*.62,h*.46),'lingua')
            if l>.7: f.cheia(np.r_[cima,(cima+[0,min(5,h*.42)])[::-1]],'dente')
        f.forma(np.r_[cima,baixo],'boca',miolo,e=3.6)
    else: f.linha(curva([(X-w,canto),(X-w*.5,y+r*1.2),(X,y+r*3),(X+w*.5,y+r*1.2),(X+w,canto)],fecha=False),'traco',4)
    # bigode acompanha o lábio de cima; cavanhaque acompanha o queixo
    bw=15+6*l; bg=np.array([(-bw,-3.5-r),(-13,-9),(-3,-10),(0,-8.4),(3,-10),(13,-9),(bw,-3.5-r),(11,-3.4),(0,-3.6),(-11,-3.4)]); f.cheia(curva(bg+[X,y-2-a*2+r*1.2-2*max(0,1-a*4)]),'pelo')
    q=a*4; f.cheia(curva([(X-9,184+Y*.6+q),(X,182+Y*.6+q),(X+9,184+Y*.6+q),(X+7,191+q),(X,194+q),(X-7,191+q)]),'pelo')
def microfone(f):
    g=lambda q:[(56+(x*math.cos(.2)-y*math.sin(.2)),232+(x*math.sin(.2)+y*math.cos(.2))) for x,y in q]
    f.forma(g([(-7,14),(7,14),(6,220),(-6,220)]),'fone'); f.forma(g(oval(0,-4,17,21)),'metal',lambda f:(f.cheia(g([(4,-40),(30,-40),(30,30),(4,30)]),'metal_s'),f.cheia(g(oval(-6,-13,4,6)),'metal_l'))); f.forma(g([(-17,1),(17,1),(15,10),(-15,10)]),'laranja',e=3)
S=4; _f={}
PAL=np.array(list(COR.values()),np.int32); _g=np.stack(np.meshgrid(*[np.arange(4,256,8)]*3,indexing='ij'),-1).reshape(-1,1,3); LUT=np.concatenate([((b-PAL)**2).sum(-1).argmin(-1) for b in np.array_split(_g,16)]).reshape(32,32,32)
def pronto(n,k,*a):
    q=(n,k)+a
    if q not in _f: _f[q]=globals()[n](k,*a)
    return _f[q]
def quadro(larg=256,mic=False,gor=None,frente=None,selfie=False,**pose):
    """gor = balanço do gorro de Natal (None = chapéu dele); selfie = braço esticado até a câmera; frente(folha) desenha o que fica na mão"""
    P=dict(POSE,**pose); k=larg*S/W; f=Folha(k,(pronto('cabeca',k) if gor is None else pronto('cabeca',k,round(gor*8)/8)).copy()); rosto(f,P)
    c=f.im.rotate(-P['ang'],Image.BILINEAR,center=(128*k,196*k),translate=(P['dx']*k,P['dy']*k)); o=pronto('corpo',k,round(P['resp']*2)/2).copy(); o.alpha_composite(c)
    if selfie: braco(Folha(k,o))
    if mic: microfone(Folha(k,o))
    if frente: frente(Folha(k,o))
    h=round(H*larg/W); a=np.asarray(o.resize((larg,h),Image.BOX)); c=PAL[LUT[tuple((a[...,:3]>>3).transpose(2,0,1))]].astype(np.uint8); return np.dstack([c,np.where(a[...,3]>127,255,0).astype(np.uint8)])
