"""Vídeo vertical (1080x1920) de divulgação, em tela cheia, com o Macete dentro da cena. Uso: python3 video.py roteiro.json saida.mp4 [--quadros 1.5,8]
Roteiro: {"musica", "sem_voz" (boca mexe, voz do computador não sai), "falas": [{"plano", "cena", "ini", "expr", "texto" ou "audio" ou "pausa", "legenda", "sons", ...}]}
plano "jogo": só a cena gravada do jogo, na tela inteira. plano "selfie": ele na frente da cena, segurando o celular, com a luz e a chuva dela.
cena = pasta de quadros .jpg 1080x1920 a 30 por segundo (gravar.js), ou uma imagem de noir/cenas (com o mapa de profundidade _z, a câmera anda dentro dela).
Na selfie: "zoom" [começo, fim], "gorro", "presente", "mic", "foco" (quanto o fundo desfoca). Nas duas: "troca" [instante, {"cena", "ini"}] muda de cena no meio da fala, "flash" [instantes em segundos], "y" da legenda. Expressões: ver EXPR em arte.py."""
import sys, os, json, glob, math, subprocess, hashlib
from multiprocessing import Pool
import numpy as np, cv2, soundfile as sf
from PIL import Image, ImageDraw, ImageFont
import arte as A, boca
FPS=30; W,HH=1080,1920; Z=5; GW,GH=W//Z,HH//Z; RAIZ=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'); SR=48000
arq=sys.argv[1]; R=json.load(open(arq)); BASE=os.path.dirname(os.path.abspath(arq)); ach=lambda p:p if os.path.isabs(p) else next((q for q in (os.path.join(BASE,p),os.path.join(RAIZ,p)) if os.path.exists(q)),p)
letra=lambda t:ImageFont.truetype(os.path.join(RAIZ,'media/fontes/letreiro.ttf'),t)
def le(p):
    x=subprocess.run(['ffmpeg','-v','error','-i',ach(p),'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout; return np.frombuffer(x,np.float32).copy()
def monta_falas():
    t=0; F=[]
    for f in R['falas']:
        if 'pausa' in f: a=np.zeros(int(f['pausa']*SR),np.float32)
        elif 'audio' in f: a=le(f['audio'])
        else:
            import voz; a,sr=voz.fala(f['texto'],f.get('vel',R.get('vel',1.08))); on=np.where(np.abs(a)>.01)[0]; a=a[max(0,on[0]-int(.03*sr)):on[-1]+int(.08*sr)]
            a=np.interp(np.arange(int(len(a)*SR/sr))*sr/SR,np.arange(len(a)),a).astype(np.float32); a*=.13/np.sqrt((a[np.abs(a)>.02]**2).mean())
        B,E=boca.formas(a,SR) if 'pausa' not in f else ([],[]); a=a*(0 if 'audio' not in f and R.get('sem_voz') else 1); d=len(a)/SR+f.get('folga',.22); F.append(dict(f,a=a,t0=t,dur=d,B=B,E=E,lf=len(a)/SR)); t+=d
    return F,t
def legendas(f):
    """parte a fala em pedaços curtos, no tempo proporcional às letras"""
    x=f.get('legenda') or f.get('texto') or ''; L=[q.strip() for q in x.split('|')] if '|' in x else []; c=[]      # "|" na legenda = onde quebrar
    for w in ([] if L else x.split()):
        c.append(w)
        if len(' '.join(c))>=15 or w[-1] in '.,!?:': L.append(' '.join(c)); c=[]
    if c: L.append(' '.join(c))
    n=sum(len(x)+2 for x in L) or 1; t=0; c=0; S=[]; e=f['a'] if np.abs(f['a']).max(initial=0)>0 else np.ones(int(f['lf']*SR)); h=SR//100; e=np.sqrt((e[:len(e)//h*h].reshape(-1,h)**2).mean(1)); v=e>e.max()*.06; soma=np.cumsum(v)/max(1,v.sum())      # tempo contado só onde há voz
    P=[]; i=0
    while i<len(v):
        j=i
        while j<len(v) and not v[j]: j+=1
        if j-i>=11 and 0<i and j<len(v): P.append(j/100)      # fim de cada pausa
        i=max(i,j)+1
    for k,x in enumerate(L):
        c+=(len(x)+2)/n; q=np.searchsorted(soma,c)/100 if k<len(L)-1 else f['lf']+.12
        if k<len(L)-1 and x[-1] in '.,!?:' and P and abs(z:=min(P,key=lambda p:abs(p-q))-q)<.55 and q+z>t+.25: q+=z      # pontuação cai na pausa mais perto
        S.append((t,q,x)); t=q
    return S
def pisca(t):
    """0 a 1: olho fechando, a cada 2,3 a 4,5 s"""
    b=0; i=0
    while b<t+.3:
        b+=2.3+2.2*(math.sin(i*12.9898)*43758.5453%1); i+=1
        if 0<=t-b<.22: return math.sin((t-b)/.22*math.pi)**.6
    return 0
suave=lambda x:(x:=min(1,max(0,x)))*x*(3-2*x)
def pose(t):
    """tudo o que muda no rosto no instante t, sempre deslizando: expressão, boca pelo som, piscada e balanço"""
    n=next((i for i,q in enumerate(F) if q['t0']<=t<q['t0']+q['dur']),len(F)-1); f=F[n]; u=t-f['t0']; alvo=lambda q,u:dict(A.POSE,**A.EXPR['sorriso' if q['expr']=='piscadinha' and u<q.get('pisca',q['lf']-.35) else q['expr']],**({'mx':q['mira'][0],'my':q['mira'][1]} if q.get('mira') else {}))
    P=alvo(f,u); ant=alvo(F[n-1],9e9) if n else P; m=suave(u/.22)
    if f['expr']=='piscadinha' and u>=(x:=f.get('pisca',f['lf']-.35)): ant=alvo(f,0); m=suave((u-x)/.12)
    P={k:ant[k]*(1-m)+P[k]*m for k in P}
    if f['B']:      # boca: passa de uma forma para a outra sem pular
        k=(u+.03)*boca.PASSO-.5; i=int(math.floor(k)); w=suave(k-i); g=lambda j:A.FORMA[f['B'][j]] if 0<=j<len(f['B']) else (0,1); x,y=g(i),g(i+1); a=x[0]*(1-w)+y[0]*w; l=x[1]*(1-w)+y[1]*w
        e=np.mean([f['E'][j] if 0<=j<len(f['E']) else 0 for j in (i-1,i,i+1)]); v=1 if 0<=u<f['lf'] else 0; P['abre']=a; P['larga']=l*(P['larga'] if P['larga']>1 else 1)*v+P['larga']*(1-v); P['riso']=min(P['riso'],.72) if a>.04 else P['riso']
    else: e=0
    b=pisca(t)
    if b and P['olho_d']>.3: P['olho_e']*=1-b; P['olho_d']*=1-b; P['alegre']=0 if P['alegre']<.99 else P['alegre']
    P['sob_e']+=3*e; P['sob_d']+=3*e; P['ang']+=1.7*math.sin(t*.9)+1.1*math.sin(t*2.1+1)-1.2*e; P['dy']+=1.0*math.sin(t*1.7)-2.2*e; P['dx']+=1.2*math.sin(t*.6+2); P['vx']+=4.5*math.sin(t*.75+.5); P['vy']+=1.2*math.sin(t*1.3)-1.2*e; P['resp']=.8+.8*math.sin(t*2.2); return f,u,P
_im={}
def treme(t,k=1): return k*(9*math.sin(t*1.9)+5*math.sin(t*3.7+1)+2*math.sin(t*8.3)),k*(8*math.sin(t*1.5+2)+5*math.sin(t*4.1)+2.5*math.sin(t*9.1+1))      # mão que segura a câmera
def abre(p):
    if p not in _im: _im[p]=np.asarray(Image.open(p).convert('RGB'))
    return _im[p]
def lente(a,z,dx,dy):
    """aproxima z vezes e desloca, sem mostrar a beira"""
    h,w=a.shape[:2]; s=max(W/w,HH/h)*z; return cv2.warpAffine(a,np.float32([[s,0,W/2-w/2*s+dx],[0,s,HH/2-h/2*s+dy]]),(W,HH),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def cena(f,u,t):
    if f.get('troca') and u>=f['troca'][0]: q=f['troca'][0]; f=dict(f,dur=f['dur']-q,troca=None,**f['troca'][1]); u-=q      # corta para outra cena no meio da fala
    p=ach(f['cena']); selfie=f.get('plano')=='selfie'; q=min(1,u/.2); entra=1+.07*(1-q)**3; dx,dy=treme(t,1 if selfie else .55); z=1.03*entra
    if os.path.isdir(p):
        L=_im.setdefault(p+'/',sorted(glob.glob(p+'/*.jpg'))); i0=f.get('ini',0)*FPS; r=min(1,max(.5,(len(L)-1-i0)/max(1,(f['troca'][0] if f.get('troca') else f['dur'])*FPS)))      # fala maior que a tomada: a cena anda mais devagar em vez de congelar
        return lente(np.asarray(Image.open(L[max(0,min(len(L)-1,int(i0+u*FPS*r)))])),z,dx,dy)
    a=abre(p); h,w=a.shape[:2]; cx=int(f.get('meio',.5)*w); m=int(h*W/HH/2*1.12); a=a[:,cx-m:cx+m]; zz=p[:-5]+'_z.webp'
    if not os.path.exists(zz): return lente(a,1.06*entra+.03*u/max(f['dur'],1),dx,dy)
    k=zz+str(cx)
    if k not in _im: _im[k]=cv2.GaussianBlur(cv2.resize(abre(zz)[...,0],(w,h))[:,cx-m:cx+m],(0,0),5).astype(np.float32)/255
    D=_im[k]; h,w=a.shape[:2]; gx,gy=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)); v=(u/max(f['dur'],1)-.5)*2; g=1-(.03+.05*(v+1)/2)*(.25+D)      # perto anda mais que longe
    b=cv2.remap(a,(gx-w/2)*g+w/2+v*(4+17*D),(gy-h/2)*g+h/2-v*5*D,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT); return lente(b,z,dx,dy)
_r=np.random.default_rng(3); GOTA=[(_r.random()*1400-100,_r.random()*2300,v,int(_r.integers(*c)),w,k) for v,c,w,k,n in ((1900,(40,80),2,60,60),(2900,(90,170),4,46,16)) for _ in range(n)]
def chuva(a,t):
    """gotas entre a câmera e ele"""
    m=np.zeros((HH//2,W//2),np.uint8)
    for x,y,v,l,w,k in GOTA: y=(y+v*t)%2300-190; x=(x-v*.09*t)%1400-100; cv2.line(m,(int(x/2),int(y/2)),(int((x-l*.09)/2),int((y+l)/2)),k,max(1,w//2))
    m=cv2.resize(m,(W,HH))[...,None].astype(np.uint16); return np.minimum(255,a+m*np.array([170,205,255],np.uint16)//255).astype(np.uint8)
VIN=None
def acaba(a):
    global VIN
    if VIN is None: x,y=np.meshgrid(np.linspace(-1,1,W),np.linspace(-1,1,HH)); VIN=(np.clip(1.08-.36*(x*x*.55+y*y*.6)**1.2,0,1)*256).astype(np.uint16)[...,None]
    return (np.minimum(255,a*VIN>>8)).astype(np.uint8)
def pessoa(a,f,u,t,P):
    """ele na frente da cena: a luz do cenário pinta o corpo e desenha o contorno do lado de onde ela vem"""
    z0,z1=f.get('zoom',[1,1.05]); k=z0+(z1-z0)*suave(u/max(f['dur'],1)); larg=int(round(214*k/2)*2); s=u/.55; pul=suave(s)*(1+.12*math.sin(min(1,s)*math.pi)) if f.get('presente') else 0
    fr=(lambda F_:A.presente(F_,60,400-92*pul+2*math.sin(t*3),35,-.12+.05*math.sin(t*2.3))) if f.get('presente') else None
    q=A.quadro(larg=larg,mic=bool(f.get('mic')),gor=.75*math.sin(t*3.1)*math.exp(-.12*(t%3)) if f.get('gorro') else None,selfie=True,frente=fr,**P); h,w=q.shape[:2]
    ox,oy=treme(t+.12,-.5); x=int(round((GW-w)/2+ox/Z)); y=int(round(f.get('topo',42)-(k-1)*84+oy/Z)); C=np.zeros((GH,GW,4),np.uint8); sx,sy=max(0,-x),max(0,-y); q=q[sy:sy+GH-max(0,y),sx:sx+GW-max(0,x)]; C[max(0,y):max(0,y)+q.shape[0],max(0,x):max(0,x)+q.shape[1]]=q
    if y+h<GH: C[y+h:]=C[y+h-1]
    L=cv2.GaussianBlur(cv2.resize(a,(GW,GH),interpolation=cv2.INTER_AREA),(0,0),22).astype(np.float32)/255; m=C[...,3]>0; M=m.astype(np.float32); c=C[...,:3].astype(np.float32)/255
    n=(L*.6+L.mean(-1,keepdims=True)*.4)/max(.12,float(L.mean())); amb=np.array([.70,.66,.80])*.62+.40*np.minimum(n,1.9)
    c*=amb*(1-.22*np.linspace(0,1,GH)[:,None,None]); d=cv2.GaussianBlur(M,(0,0),3); esq=np.clip(np.roll(d,-5,1)-d,0,1)*M; dir_=np.clip(np.roll(d,5,1)-d,0,1)*M; cim=np.clip(np.roll(d,-4,0)-d,0,1)*M
    le_,ld=L[:,:60].max((0,1)),L[:,-60:].max((0,1)); c+=(np.round(np.clip(esq*2.2,0,1)*3)/3)[...,None]*le_*.75+(np.round(np.clip(dir_*2.2,0,1)*3)/3)[...,None]*ld*.75+(np.round(np.clip(cim*1.6,0,1)*3)/3)[...,None]*L[:80].max((0,1))*.35
    c=(np.clip(c,0,1)*255).astype(np.uint8); g=cv2.resize(c,(W,HH),interpolation=cv2.INTER_NEAREST); mm=cv2.resize(C[...,3],(W,HH),interpolation=cv2.INTER_NEAREST)>0; som=cv2.resize(cv2.GaussianBlur(M,(0,0),7),(W,HH))[...,None]; a=(a*(1-.38*som)).astype(np.uint8); a[mm]=g[mm]; return a
def contorno(d,xy,t,f,cor,esp=9,anc='mm'):
    d.text((xy[0]+5,xy[1]+8),t,font=f,fill=(8,5,10),stroke_width=esp,stroke_fill=(8,5,10),anchor=anc); d.text(xy,t,font=f,fill=cor,stroke_width=esp,stroke_fill=(14,8,16),anchor=anc); d.text(xy,t,font=f,fill=cor,anchor=anc)
def desenha(i):
    t=i/FPS; f,u,P=pose(t); selfie=f.get('plano')=='selfie'; a=cena(f,u,t)
    if selfie:
        b=f.get('foco',2.2); a=cv2.resize(cv2.GaussianBlur(cv2.resize(a,(W//2,HH//2),interpolation=cv2.INTER_AREA),(0,0),b),(W,HH)) if b else a
        a=(a.astype(np.uint16)*f.get('claro',220)>>8).astype(np.uint8); a=pessoa(a,f,u,t,P); a=chuva(a,t)
    a=acaba(a)
    for x in f.get('flash',[]):
        if 0<=u-x<.3: k=(1-(u-x)/.3)**2; a=(a+(255-a.astype(np.float32))*np.array([1,.92,.72])*k*.85).astype(np.uint8)
    im=Image.fromarray(a); d=ImageDraw.Draw(im)
    for t0,t1,x in legendas(f):
        if t0<=u<t1:
            T=x.upper(); ft=letra(128); L=[T]
            if d.textlength(T,font=ft)>880 and ' ' in T:
                W_=T.split(); c=min(range(1,len(W_)),key=lambda n:abs(len(' '.join(W_[:n]))-len(' '.join(W_[n:])))); L=[' '.join(W_[:c]),' '.join(W_[c:])]
            while max(d.textlength(l,font=ft) for l in L)>900: ft=letra(ft.size-6)
            s=min(1,.8+(u-t0)*2.4); e=ft.size*1.06; ft=letra(int(ft.size*s)); y0=f.get('y',1350 if selfie else 330)-(len(L)-1)*e/2
            for n,l in enumerate(L): contorno(d,(540,y0+n*e),l,ft,(255,214,64) if n==len(L)-1 else (255,250,240))
    if f.get('fim'):
        for n,(l,z,c) in enumerate(f['fim']):
            k=suave((u-f.get('fim_em',0)-n*.12)/.18)
            if k>0: contorno(d,(540,f.get('fim_y',[1330,1450,1540])[n]),l,letra(int(z*(.7+.3*k))),tuple(c))
    return im
def passo(n):
    p,N,saida=n; o=f'{saida}.{p}.mp4'; ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{HH}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-threads','1','-pix_fmt','yuv420p',o],stdin=subprocess.PIPE)
    for i in range(N*p//4,N*(p+1)//4): ff.stdin.write(desenha(i).tobytes())
    ff.stdin.close(); ff.wait(); return o
def som(T):
    N=int(T*SR)+SR; v=np.zeros(N,np.float32); x=np.zeros(N,np.float32)
    def poe(b,a,t,g=1): i=int(t*SR); a=a[:N-i]; b[i:i+len(a)]+=a*g
    for f in F:
        poe(v,f['a'],f['t0'])
        for s in f.get('sons',[]):
            q=le(s[0])[:max(1,int((f['dur']+.25-s[1])*SR))].copy(); k=min(len(q),int(.25*SR)); q[len(q)-k:]*=np.linspace(1,0,k); poe(x,q,f['t0']+s[1],s[2])      # não vaza para a cena seguinte
    m=np.zeros(N,np.float32)
    if R.get('musica'): q=le(R['musica']); q=np.tile(q,N//len(q)+1)[:N]; m=q*.075/np.sqrt((q**2).mean())
    e=np.convolve(np.abs(v)[::480],np.ones(25)/25,'same'); e=np.interp(np.arange(N),np.arange(len(e))*480,e); m*=1-.68*np.clip(e/.05,0,1); x*=1-.74*np.clip(e/.05,0,1)      # a voz abre espaço na música e nos sons
    m[int((T-1)*SR):int(T*SR)]*=np.linspace(1,0,int(T*SR)-int((T-1)*SR)); som.partes=(v,x+m); return np.tanh((v*1.25+x+m)*1.05)[:int(T*SR)]
F,T=monta_falas()
if __name__=='__main__':
    saida=sys.argv[2]; print('duração %.1f s'%T,[(round(f['t0'],1),f['expr']) for f in F])
    if '--quadros' in sys.argv:
        for t in sys.argv[sys.argv.index('--quadros')+1].split(','): desenha(int(float(t)*FPS)).save(f'{saida}-{t}.png')
        sys.exit()
    sf.write(saida+'.wav',som(T),SR); cv2.setNumThreads(1)
    with Pool(4) as p: L=p.map(passo,[(i,int(T*FPS),saida) for i in range(4)])
    open(saida+'.txt','w').write(''.join(f"file '{os.path.abspath(o)}'\n" for o in L)); subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',saida+'.txt','-i',saida+'.wav','-af','loudnorm=I=-15:TP=-1.5','-c:v','copy','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart','-shortest',saida],check=True)
    for o in L+[saida+'.txt',saida+'.wav']: os.remove(o)
