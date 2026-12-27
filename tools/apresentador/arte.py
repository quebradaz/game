"""MACETE, o apresentador do Quebrada Z: rosto, expressões, bocas, chapéu, fone, camisa e microfone.
Parte dos retratos aprovados do jogo (noir/cenas/r_dede.webp e r_jorge.webp) e muda rosto, pele, barba, roupa e cores.
quadro(...) devolve um quadro pronto em RGBA, já na grade de pixel. Precisa de numpy, scipy, pillow e opencv-python-headless."""
import os
import numpy as np, cv2
from scipy.interpolate import PchipInterpolator, CubicSpline
from scipy.ndimage import gaussian_filter as gf, map_coordinates
from PIL import Image
rng=np.random.default_rng(7)
PT=44; H=512+PT; Wd=512
Y,X=np.mgrid[0:H,0:Wd].astype(np.float32); Yc=Y-PT      # Yc = coordenada da célula original
CENAS=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../noir/cenas/r_')
def cel(n,k): a=np.asarray(Image.open(CENAS+n+'.webp').convert('RGB')).astype(np.float32)/255; a=a[(k//2)*512:(k//2)*512+512,(k%2)*512:(k%2)*512+512]; return np.vstack([np.full((PT,512,3),a[3,3]),a])
def poly(p,soft=0):
    m=np.zeros((H,Wd),np.uint8); cv2.fillPoly(m,[np.round((np.array(p,float)+[0,PT])*16).astype(np.int32)],255,cv2.LINE_AA,4); m=m.astype(np.float32)/255
    return gf(m,soft) if soft else m
def curva(p,n=200):
    p=np.array(p,float); t=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; s=np.linspace(0,t[-1],n); return np.c_[CubicSpline(t,p[:,0])(s),CubicSpline(t,p[:,1])(s)]
def hsv(a): return cv2.cvtColor(np.clip(a,0,1).astype(np.float32),cv2.COLOR_RGB2HSV)
def rgb(a): return cv2.cvtColor(a.astype(np.float32),cv2.COLOR_HSV2RGB)
def mix(a,b,m): return a*(1-m[...,None])+b*m[...,None]
ss=lambda a,b,x: np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def ruido(s,seed): r=np.random.default_rng(seed).standard_normal((H,Wd)); r=gf(r,s); return r/r.std()

# ---- corpo: camisa florida, outra estampa de cor, sem o pandeiro
def corpo():
    a=cel('jorge',0); fundo=a[PT+5,5]
    # tampa o pandeiro com a estampa de baixo e do lado
    m=poly([(352,455),(362,430),(405,402),(445,398),(472,412),(474,440),(440,470),(385,498),(360,490)],1.5)
    src=np.roll(np.roll(a,328,1),-10,0)      # estampa da manga esquerda
    a=mix(a,src*np.array([.8,.8,.85]),m)
    h=hsv(a); roupa=(Yc>270)&(h[...,1]>.35)
    H0=h[...,0].copy(); verm=ss(18,8,np.minimum(H0,360-H0)); azul=ss(150,175,H0)*ss(265,240,H0); ama=ss(24,32,H0)*ss(66,52,H0); verde=ss(66,80,H0)*ss(175,150,H0)
    borda=gf((a.max(-1)>.09).astype(np.float32),7)<.9
    k=lambda dh,sat,val:np.dstack([(H0+dh)%360,np.clip(h[...,1]*sat,0,1),np.clip(h[...,2]*val,0,1)])
    o=a.copy()
    for w,z in ((verm,k(-38,.95,1.02)),(azul,k(42,1.0,.88)),(verde,k(48,1.0,1.0)),(ama,k(-2,.95,1.05))): o=mix(o,rgb(z),w*roupa*(~(borda&(azul>.2))))
    return o,fundo
TORSO,FUNDO=corpo()

# ---- cabeça
def deforma(a):
    """rosto próprio: queixo mais largo, nariz mais largo, boca maior"""
    dx=np.zeros((H,Wd),np.float32);dy=dx.copy()
    def incha(cx,cy,rx,ry,fx,fy):
        g=np.exp(-(((X-cx)/rx)**2+((Yc-cy)/ry)**2)); dx[...]+=(X-cx)*g*fx; dy[...]+=(Yc-cy)*g*fy
    incha(178,182,34,30,.20,.10)          # nariz
    incha(220,268,95,48,.13,.10)          # maxilar
    incha(185,232,55,26,.05,.06)
    dy+= -9*np.exp(-(((X-190)/90)**2+((Yc-318)/40)**2))*0
    return np.dstack([map_coordinates(a[...,c],[Y-dy,X-dx],order=1,mode='nearest') for c in range(3)])
def limpa_suor(a,k):
    """tira os fios de suor: brilho fino que foge da vizinhança"""
    u=(np.clip(a,0,1)*255).astype(np.uint8); med=cv2.medianBlur(u,9).astype(np.float32)/255; d=(a-med).max(-1)
    v=np.zeros((H,Wd),np.float32)
    for x0,y0,x1,y1,l in ((262,55,262,170,9),(275,100,290,250,8),(268,290,272,440,9),(180,75,200,110,30),(130,200,165,240,0)):
        if l: cv2.line(v,(x0,y0+PT),(x1,y1+PT),1,l)
    g=ss(.035,.09,d)*np.maximum(gf(v,3),.75*ss(.05,.12,d))
    olho=np.exp(-(((X-190)/75)**4+((Yc-155)/22)**4))+np.exp(-(((X-190)/60)**4+((Yc-235)/30)**4))
    return mix(a,med,np.clip(g*(1-np.clip(olho,0,1)),0,1))
def cabeca(k):
    a=cel('dede',k); a=limpa_suor(a,k); h=hsv(a); lum=a.max(-1)
    loiro=poly([(95,0),(400,0),(400,262),(338,240),(352,175),(312,168),(306,150),(285,95),(250,62),(200,66),(165,72),(140,100),(134,155),(100,160)],3)
    dark=np.clip(lum,0,1)[...,None]**1.7*np.array([.36,.25,.22]); azul=((h[...,0]>170)&(h[...,0]<250)&(h[...,1]>.25)); dark=np.where(azul[...,None],a*.8,dark); dark*=(1-.6*ss(170,110,X))[...,None]
    pele=a**1.10*np.array([.95,.86,.88]); pele=mix(pele,a,(azul&(lum>.25)).astype(float))
    # dente e olho ficam claros
    claro=ss(.45,.25,h[...,1])*ss(.4,.6,lum); pele=mix(pele,a*.97,claro)
    a=mix(pele,dark,loiro)
    alfa=ss(.045,.10,lum); alfa=np.maximum(alfa,poly([(140,80),(300,60),(350,170),(330,250),(330,330),(360,350),(300,450),(180,440),(180,300),(150,270),(135,190)],2))
    return deforma(a),np.clip(map_coordinates(alfa,[Y,X],order=1),0,1)

# ---- bigode e cavanhaque
#       canto esq, meio do lábio de cima, canto dir, meio de baixo, queixo
BOCA={0:[(146,240),(166,222),(211,243),(178,262),(182,300)],1:[(150,236),(172,216),(211,238),(180,282),(184,312)],2:[(146,240),(168,226),(211,243),(180,254),(186,300)],3:[(150,232),(178,214),(230,222),(190,252),(180,296)]}
def pelos(a,m,seed,dens=1):
    r=np.random.default_rng(seed); g=1-(.35*r.random((H//2+1,Wd//2+1))).repeat(2,0).repeat(2,1)[:H,:Wd]
    luz=a.mean(-1,keepdims=True); tom=np.array([.085,.05,.045])+luz*np.array([.34,.19,.12]); return mix(a,tom*g[...,None],np.clip(m*dens,0,1))
def barba(a,k):
    e,c,d,b,q=[np.array(p,float) for p in BOCA[k]]
    cima=curva([e+[-3,2],(e+c)/2+[-3,-4],c+[0,-3],(c+d)/2+[2,-3],d+[9,6]]); alto=curva([e+[-2,-6],(e+c)/2+[-3,-13],c+[2,-12],(c+d)/2+[6,-13],d+[13,2]])
    m=poly(np.r_[cima,alto[::-1]],1.3)*.93; m*=1-.45*np.exp(-((X-c[0])/3)**2)
    g=poly(np.r_[curva([b+[-10,8],b+[2,6],b+[14,8]]),curva([q+[34,-10],q+[22,6],q+[2,11],q+[-16,2],q+[-20,-10]])],3)*.85
    g=poly(np.r_[curva([b+[-7,9],b+[3,7],b+[13,9]]),curva([b+[8,20],b+[2,24],b+[-3,20]])],1)*.85          # mosca
    q=q+[4,0]; ch=poly(np.r_[curva([q+[-22,-9],q+[-6,-3],q+[14,-4],q+[40,-20]]),curva([q+[62,-16],q+[36,4],q+[10,13],q+[-14,6],q+[-22,-9]])],1.2)
    gr=np.random.default_rng(5).random((H//2+1,Wd//2+1)).repeat(2,0).repeat(2,1)[:H,:Wd]; ch=ch*(gr>.22)*(.55+.4*gr)
    return pelos(a,np.maximum.reduce([m,g,ch]),11+k)

# ---- chapéu bucket e fone
def grao(seed):
    r=np.random.default_rng(seed).random((H//3+2,Wd//3+2)); return np.kron(r,np.ones((3,3)))[:H,:Wd]-.5
def dobra(seed,ang,s=5):
    t=np.deg2rad(ang); r=np.random.default_rng(seed).standard_normal((H,Wd)); r=gf(r,(s*3.2,s)); M=cv2.getRotationMatrix2D((Wd/2,H/2),ang,1.4); r=cv2.warpAffine(r,M,(Wd,H),borderMode=cv2.BORDER_REFLECT); return r/r.std()
def tecido(cor,u,v,seed,fio=.05):
    l=.30+1.0*np.exp(-((u-.16)/.24)**2)+.18*np.exp(-((u-.9)/.12)**2); l=l*(1+.13*dobra(seed,28,7)+.09*dobra(seed+3,-35,5)+.07*ruido(16,seed)+.24*grao(seed)); l=np.maximum(l,.1)
    q=np.array([1.12,.93,.72]);f=np.array([.62,.80,1.12]); w=ss(.15,.7,u)[...,None]; return cor*l[...,None]*(q*(1-w)+f*w)
def rim(m,lado,esp):
    d=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5); return ss(esp,esp*.4,d)*lado*(m>.5)
ABA=curva([(88,120),(90,137),(103,138),(120,124),(152,110),(200,103),(252,107),(302,121),(350,147),(384,176),(400,194),(410,192),(409,176)])
COST=curva([(120,86),(150,66),(200,55),(252,56),(302,67),(348,90),(378,120)])
TOPO=np.r_[curva([(378,120),(374,72),(362,24),(350,0)]),curva([(350,0),(336,-14),(290,-25),(232,-30),(178,-24),(152,-13)]),curva([(152,-13),(141,4),(130,42),(120,86)])]
def chapeu(a,al):
    cor=np.array([.06,.62,.60])
    # sombra na testa
    s=poly(np.r_[ABA+[0,-6],(ABA+[4,24])[::-1]],7); a=a*(1-.62*np.clip(s*1.3,0,1)[...,None]*(al[...,None]>.3))
    cop=poly(np.r_[COST,TOPO]); u=np.clip((X-116)/(384-116),0,1); c=tecido(cor,u,0,21); c*= (1-.22*ss(60,-20,Yc)*ss(.2,.8,u))[...,None]
    for off in (.42,): c*=(1-.35*np.exp(-((u-off-.03*np.sin(Yc/30))/.006)**2))[...,None]     # costura vertical
    seam=np.interp(X,COST[:,0],COST[:,1]); c*=(1-.55*np.exp(-((Yc-seam)/7)**2))[...,None]
    c=mix(c,np.array([1.0,.62,.22]),rim(cop,ss(230,120,X),5)*.8); c=mix(c,np.array([.45,.88,1.0]),rim(cop,ss(250,330,X),6)*.85)
    bd=np.interp(X,TOPO[200:400,0][::-1],TOPO[200:400,1][::-1]); c*=(1-.35*np.exp(-((Yc-bd-13)/2.2)**2)*(X>150)*(X<352))[...,None]; c*=(1+.22*ss(13,3,Yc-bd))[...,None]
    a=mix(a,c,cop); al=np.maximum(al,cop)
    ab=poly(np.r_[ABA,COST[::-1]]); base=np.interp(X,ABA[:,0],ABA[:,1]); topo=np.interp(X,COST[:,0],COST[:,1],left=100,right=130); t=np.clip((Yc-topo)/(base-topo+1e-3),0,1); u=np.clip((X-86)/(412-86),0,1)
    c=tecido(cor,u,0,33)*(1.12-.30*t)[...,None]
    for r in (.2,.4,.6,.8): c*=(1-.28*np.exp(-((t-r)/.035)**2)*(np.sin(X*.9)>-.3))[...,None]
    c=mix(c,np.array([1.0,.66,.25]),rim(ab,ss(250,100,X),4)*.85); c=mix(c,np.array([.45,.88,1.0]),rim(ab,ss(290,380,X),5)*.8)
    c*=(1-.5*ss(.93,1,t))[...,None]; a=mix(a,c,ab); al=np.maximum(al,ab)
    # bordado: antena de rádio com ondas
    L=np.zeros((H,Wd),np.float32); P=lambda x,y:(int((x)*8),int((y+PT)*8)); kw=dict(lineType=cv2.LINE_AA,shift=3)
    cx,cy=206,14
    cv2.line(L,P(cx,cy),P(cx-11,cy+30),1,4,**kw);cv2.line(L,P(cx,cy),P(cx+12,cy+31),1,4,**kw);cv2.line(L,P(cx-6,cy+19),P(cx+7,cy+20),1,3,**kw);cv2.circle(L,P(cx,cy),40,1,-1,**kw)
    for R in (14,24): 
        for s0 in (0,180): cv2.ellipse(L,P(cx,cy),(R*8,R*8),0,s0-42,s0+42,1,4,**kw)
    a=mix(a,np.array([1.0,.78,.30])*(.95-.25*ss(180,240,X))[...,None],np.clip(L,0,1)); return a,al
def fone(a,al):
    arco=curva([(338,176),(351,120),(350,52),(330,4),(296,-24),(262,-31)],300); m=np.zeros((H,Wd),np.float32); L2=np.zeros_like(m)
    for i in range(299):
        e=15-9*(i/299)**2; p0,p1=[tuple(np.round((arco[j]+[0,PT])*8).astype(int).tolist()) for j in (i,i+1)]; cv2.line(m,p0,p1,1,int(round(e)),cv2.LINE_AA,3); cv2.line(L2,p0,p1,1,max(1,int(round(e*.22))),cv2.LINE_AA,3)
    a=a*(1-.35*np.roll(gf(m,5),-7,1)*(al>.4))[...,None]
    c=np.array([.10,.09,.11])*(1+.05*ruido(1,3))[...,None]*np.ones((H,Wd,1)); c=mix(c,np.array([.45,.85,1.0]),rim(m,1.0*(X>300),4)*.55); m2=np.roll(L2,-3,1)*m; c=mix(c,np.array([.95,.45,.12]),m2*.9)
    a=mix(a,c,m); al=np.maximum(al,m)
    def disco(cx,cy,rx,ry,ang):
        t=np.deg2rad(ang);p=(X-cx)*np.cos(t)+(Yc-cy)*np.sin(t);q=-(X-cx)*np.sin(t)+(Yc-cy)*np.cos(t); return np.hypot(p/rx,q/ry),p/rx,q/ry
    s,_,_=disco(330,212,40,52,-6); a=a*(1-.5*ss(1.25,.8,s)*(al>.4))[...,None]
    for cx,rx,ry,cor,lu in ((336,33,45,(.13,.115,.125),.9),(343,27,38,(.93,.36,.10),1.0),(345,18,27,(.12,.10,.12),1.0),(346,8,12,(.98,.62,.18),1.0)):
        d,p,q=disco(cx,206,rx,ry,-6); m=ss(1.03,.97,d); l=lu*(.62-.45*p-.25*q); c=np.array(cor)*np.clip(l+.25,.2,1.4)[...,None]*(1+.22*grao(9))[...,None]
        c=mix(c,np.array([1,.7,.4]),ss(.80,.95,d)*ss(-.2,-.9,p-.3*q)*.5); c=mix(c,np.array([.4,.85,1.0]),ss(.80,.95,d)*ss(.2,.8,p)*.8); a=mix(a,c,m); al=np.maximum(al,m)
    return a,al

DY=6
# ---- olhos: pinta o globo no buraco do olho, com a íris onde mandar; pálpebra fecha por cima
OLHO={0:([(212,163),(217,156),(224,152),(232,151.5),(240,155),(249,161)],[(246,163.5),(238,166),(228,167),(219,165.5),(212,163)],[(137,167),(141,160),(148,157.5),(156,159),(165,166)],[(160,169),(150,171),(142,170),(137,167)]),
      3:([(212,161),(219,153),(228,149.5),(237,150.5),(251,157)],[(245,160.5),(232,163),(220,162.5),(212,161)],[(136,166),(142,158),(150,156),(158,158),(167,163)],[(160,167),(150,168.5),(141,168),(136,166)])}
def olhos(a,k,fecha=(0,0),mira=(5,0),abre=0):
    """fecha = (perto, longe) de 0 a 1; mira = deslocamento da íris; abre = olho arregalado"""
    E=OLHO[3 if k==3 else 0]
    for n,(up,lo,cx,cy,r,f) in enumerate(((E[0],E[1],229,157.5 if k!=3 else 155,8.6,fecha[0]),(E[2],E[3],148,164 if k!=3 else 162,7.6,fecha[1]))):
        U,L=curva(up),curva(lo); 
        if abre: U=U-np.c_[0*U[:,0],abre*np.sin(np.linspace(0,np.pi,len(U)))]; L=L+np.c_[0*L[:,0],.4*abre*np.sin(np.linspace(0,np.pi,len(L)))]
        m=poly(np.r_[U,L],.6); w=(U[:,0].max()-U[:,0].min())/2; mx=U[:,0].mean(); luz=1.0 if n==0 else .85
        g=np.array([.80,.66,.62])*luz*(1-.35*np.abs((X-mx)/w).clip(0,1)**2)[...,None]
        yu=np.interp(X,U[:,0],U[:,1]); g=g*(.45+.55*ss(0,6,Yc-yu))[...,None]
        ix,iy=cx+mira[0]*(1 if n==0 else .85),cy+mira[1]; d=np.hypot((X-ix)*(1 if n==0 else 1.12),Yc-iy)
        iris=np.array([.20,.095,.05])*(1.0+.6*ss(-2,7,Yc-iy))[...,None]*luz; g=mix(g,iris,ss(r+.6,r-.6,d)); g=mix(g,np.array([.03,.015,.02]),ss(r*.52,r*.4,d)); g=mix(g,np.array([.07,.03,.03]),ss(1.6,.6,np.abs(d-r+.6))*.8)
        g=mix(g,np.array([1,.97,.95]),ss(2.2,1.4,np.hypot(X-ix-2.2,Yc-iy+3.2))); g=mix(g,np.array([1,.6,.25])*.7,ss(1.8,1,np.hypot(X-ix+4,Yc-iy-3))*.6)
        a=mix(a,g,m)
        if abre: a=mix(a,np.array([.05,.025,.03]),ss(2.2,.8,np.abs(Yc-yu+1))*((X>U[:,0].min()+1)&(X<U[:,0].max()-1)))
        if f>0:
            yl=np.interp(X,np.sort(L[:,0]),L[np.argsort(L[:,0]),1]); x0,x1=U[:,0].min(),U[:,0].max(); xs=((X-mx)/w)
            alto=yu-5.5*np.sqrt(np.clip(1-xs**2,0,1)); fim=yu+(yl-yu)*f+.8*f; dentro=(np.abs(xs)<1.02)
            c0=a[int((143 if k!=3 else 139)+PT),int(228 if n==0 else 146)]; c1=a[int(173+PT),int(226 if n==0 else 150)]; c0=np.minimum(c0,np.array([.56,.27,.15])); c1=np.minimum(c1,np.array([.52,.24,.13]))
            t=np.clip((Yc-alto)/(fim-alto+.1),0,1); pal=c1*.62*(1-t[...,None])+(c0*.55+c1*.45)*t[...,None]; pal=pal*(1.05-.35*np.abs(xs)**2+.10*grao(3))[...,None]*(1 if n==0 else .8)
            a=mix(a,pal,ss(-.5,.8,Yc-alto)*ss(.6,-.4,Yc-fim)*dentro); a=mix(a,np.array([.045,.022,.025]),ss(2.6,1.2,np.abs(Yc-fim))*dentro)
            if f>.9: a=mix(a,a*.6,ss(2.2,.5,np.abs(Yc-yl-5))*(np.abs(xs)<.8)*.6)
    return a
def desloca(a,al,*B):
    dx=np.zeros((H,Wd),np.float32);dy=dx.copy()
    for f in B: u,v=f(); dx+=u; dy+=v
    M=[Y-dy,X-dx]; return np.dstack([map_coordinates(a[...,c],M,order=1,mode='nearest') for c in range(3)]),map_coordinates(al,M,order=1)
G=lambda cx,cy,rx,ry:np.exp(-(((X-cx)/rx)**2+((Yc-cy)/ry)**2))
_c={}
def base(k):
    if k not in _c: c,al=cabeca(k); _c[k]=(barba(c,k),al)
    return _c[k]
face=lambda:ss(335,300,X)*ss(345,318,Yc)      # só o rosto, nunca o pescoço
def boca(n):
    """formas da boca: fecha, f (dente no lábio), e, a, A (aberta), o, u"""
    if n=='fecha': return base(0)
    if n=='f': return base(2)
    c,al=base(1); j=lambda v:(lambda:(0*X,v*ss(236,266,Yc)*face()))
    o=lambda q:(lambda:(-(X-182)*(q)*G(182,244,44,34),0*X))
    return desloca(c,al,*{'e':[j(-9)],'a':[],'A':[j(8)],'o':[o(.30),j(-1)],'u':[o(.42),j(-8)]}[n])
def rosto(topo,b):
    """topo: calmo, fala, bravo, riso. boca: as de cima, ou 'riso' (dentes)"""
    k={'calmo':0,'fala':1,'bravo':2,'riso':3}[topo]; T,ta=base(k)
    if k==3 and b!='riso':
        if 'nu' not in _c: _c['nu']=cabeca(3)
        T,ta=_c['nu']        # sem o bigode do sorriso por baixo
    if b=='riso' and k==3: return T,ta,k
    if b=='riso': c,al=base(3)
    else: c,al=boca(b)
    if k==3 and b!='riso':     # fala sorrindo: canto da boca sobe
        c,al=desloca(c,al,lambda:(9*G(214,238,16,14)-5*G(148,234,12,12),-7*G(214,238,18,14)-5*G(150,234,14,12)))
    m=ss(198,214,Yc) if k!=3 else np.clip(ss(1.25,.85,np.hypot((X-182)/50,(Yc-250)/42))+ss(272,292,Yc),0,1)*ss(204,220,Yc)
    return mix(T,c,m),ta*(1-m)+al*m,k
def cabecao(topo,b,fecha=(0,0),mira=(5,0),abre=0,cenho=0):
    c,ca,k=rosto(topo,b); c=olhos(c,k,fecha,mira,abre)
    if cenho: c,ca=desloca(c,ca,lambda:(0*X,-cenho*(G(226,130,38,11)+.8*G(147,139,24,11))))
    c,ca=chapeu(c,ca); return fone(c,ca)
VAO=poly([(60,-44),(500,-44),(500,290),(362,290),(352,318),(330,345),(296,380),(262,404),(238,432),(222,462),(172,452),(172,392),(186,352),(178,322),(60,300)],1.2)
def _tronco():
    t=TORSO.copy(); velha=poly([(60,-44),(500,-44),(500,296),(400,304),(366,276),(345,283),(338,315),(300,352),(268,362),(186,352),(180,330),(150,318),(60,322)],1.5); t=mix(t,np.ones(3)*FUNDO,velha)
    peito=poly([(180,330),(345,290),(330,345),(296,380),(262,404),(222,462),(172,452),(176,392)],2); t=mix(t,t**1.1*np.array([.88,.78,.84]),peito)
    talf=ss(.05,.11,t.max(-1)); talf=np.maximum(talf,poly([(20,512),(40,420),(110,370),(180,345),(300,340),(380,300),(440,330),(505,370),(512,512)],2)); return t,talf
TR=_tronco()
def corr(z):
    for (x0,y0) in curva([(181,352),(180,386),(190,420),(207,440),(224,430),(250,404),(282,378)],34):
        d=np.hypot(X-x0,(Yc-y0)); q=ss(3.6,2.4,d); z=z*(1-.35*ss(6,3,np.hypot(X-x0,Yc-y0-3)))[...,None]; z=mix(z,np.array([1.0,.74,.24])*(1.05-.09*np.clip(d+(X-x0)*.8+(Yc-y0)*.8,0,6))[...,None]*(1.1-.6*ss(190,285,x0)),q)
    return z
def _mic():
    """microfone de mesa da rádio, na frente do peito"""
    a=np.zeros((H,Wd,3),np.float32); al=np.zeros((H,Wd),np.float32); cx,cy,t=84,372,np.deg2rad(-24)
    p=(X-cx)*np.cos(t)+(Yc-cy)*np.sin(t); q=-(X-cx)*np.sin(t)+(Yc-cy)*np.cos(t)
    def poe(m,c):
        nonlocal a,al
        a=mix(a,np.clip(c,0,1),m); al=np.maximum(al,m)
    luz=lambda u:(.30+1.0*np.exp(-((u+.55)/.35)**2)+.25*np.exp(-((u-.1)/.2)**2))[...,None]
    def metal(u,cor): return np.array(cor)*luz(u)*np.array([1.05,.92,.78])+np.array([.25,.55,.70])*ss(.68,.92,u)[...,None]
    poe(poly([(70,430),(86,424),(112,520),(94,520)],.8),metal((X-88-(Yc-430)*.22)/11,(.20,.19,.20)))
    poe(ss(1.02,.97,np.maximum(np.abs(p)/19,np.abs(q-52)/22)),metal(p/19,(.24,.22,.22))*(1-.4*(np.abs((q-52)%9-4.5)<1.2))[...,None])
    d=np.hypot(p/34,q/46); gr=.62+.38*((np.floor(p/4)+np.floor(q/4))%2); poe(ss(1.02,.98,d),metal(p/34,(.62,.58,.54))*gr[...,None])
    poe(ss(1.02,.98,d)*(np.abs(q-6)<7),metal(p/34,(.95,.36,.10))); poe(ss(1.02,.98,d)*(np.abs(p)<2.4)*(q<0),metal(p/34,(.40,.38,.38)))
    return a,al
MIC=_mic()
def grade(o,al,larg):
    """leva para a grade final; larg = largura do busto em pixels da arte"""
    h=round(H*larg/Wd); o=cv2.resize(o.astype(np.float32),(larg,h),interpolation=cv2.INTER_AREA); al=cv2.resize(al.astype(np.float32),(larg,h),interpolation=cv2.INTER_AREA); return np.clip(o,0,1),(al>.5)
_h={}
def quadro(topo='calmo',b='fecha',fecha=(0,0),mira=(5,0),abre=0,cenho=0,ang=0,dx=0,dy=0,larg=256,mic=False,peito=0):
    """um quadro pronto: RGBA uint8. topo, b: ver rosto(); fecha, mira, abre: ver olhos(); cenho sobe a sobrancelha; ang, dx, dy mexem a cabeça; peito = respiração"""
    q=(topo,b,fecha,mira,abre,cenho)
    if q not in _h: _h[q]=cabecao(*q)
    c,ca=_h[q]; M=cv2.getRotationMatrix2D((250,400+PT),-ang,1); M[0,2]+=dx-4; M[1,2]+=dy+DY
    c=cv2.warpAffine(c.astype(np.float32),M,(Wd,H),borderMode=cv2.BORDER_REPLICATE); ca=cv2.warpAffine(ca.astype(np.float32),M,(Wd,H))
    pes=ca*VAO*ss(462,415,Yc); t,talf=TR; t,talf=(np.roll(t,-peito,0),np.roll(talf,-peito,0)) if peito else (t,talf); som=np.roll(gf(pes,10),14,0)*(1-pes); t=t*(1-.55*som*VAO)[...,None]
    o,al=corr(mix(t,c,pes)),np.maximum(talf,pes)
    if mic: s=np.roll(gf(MIC[1],7),6,1)*al; o=mix(o*(1-.5*s*(1-MIC[1]))[...,None],MIC[0],MIC[1]); al=np.maximum(al,MIC[1])
    o,al=grade(o,al,larg); return np.dstack([(o*255).astype(np.uint8),(al*255).astype(np.uint8)])

# nome da expressão, como nos roteiros: [quadro com a boca parada, topo usado na fala]
EXPR={'calado':dict(topo='calmo',b='fecha'),'falando':dict(topo='fala',b='a'),'sorriso':dict(topo='riso',b='riso',fecha=(.2,.2)),'sério':dict(topo='calmo',b='fecha',fecha=(.12,.12),cenho=-2),
      'susto':dict(topo='calmo',b='o',abre=4,cenho=8),'desconfiado':dict(topo='bravo',b='fecha',fecha=(.4,.4),mira=(8,0)),'piscadinha':dict(topo='riso',b='riso',fecha=(1,.15),ang=-3)}
