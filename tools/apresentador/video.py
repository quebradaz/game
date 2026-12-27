"""Vídeo vertical (1080x1920) do Macete falando. Uso: python3 video.py roteiro.json saida.mp4 [--quadros 1.5,8]
Roteiro: {"fundo", "musica", "sem_voz" (boca mexe, voz do computador não sai), "falas": [{"expr", "texto" ou "audio" ou "pausa", "legenda", "cena", "ini", "corte", "selo", "sons"}]}
cena = pasta de quadros .jpg a 30 por segundo, ou uma imagem (ganha um zoom lento); sem cena ele aparece grande. Expressões: ver EXPR em arte.py."""
import sys, os, json, glob, math, subprocess, hashlib
from multiprocessing import Pool
import numpy as np, cv2, soundfile as sf
from PIL import Image, ImageDraw, ImageFont
import arte as A, boca
FPS=30; W,HH=1080,1920; Z=4; RAIZ=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'); SR=48000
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
    n=sum(len(x)+2 for x in L) or 1; t=0; S=[]
    for x in L: d=(len(x)+2)/n*f['lf']; S.append((t,t+d,x)); t+=d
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
FUNDO=None
def fundo(t):
    global FUNDO
    if FUNDO is None:
        im=Image.open(ach(R.get('fundo','noir/cenas/p01_morro.webp'))).convert('RGB'); h=480; im=im.resize((round(im.width*h/im.height),h),Image.LANCZOS); FUNDO=np.asarray(im.crop((x:=R.get('fundo_x',560),0,x+290,h))).astype(np.float32)/255*np.array([.80,.74,.86])
    dx=int(round(10+9*math.sin(t*.12))); a=FUNDO[:,dx:dx+270].copy(); r=np.random.default_rng(3)      # chuva em três distâncias
    for i in range(110):
        x,y,v,l=r.random()*300,r.random()*520,r.choice([260,360,480]),r.integers(5,13); y=(y+v*t)%520-20; x=(x-v*.10*t)%300-15; c=.10+.12*(v/480)
        for j in range(l):
            yy,xx=int(y+j),int(x-j*.12)
            if 0<=yy<480 and 0<=xx<270: a[yy,xx]+=np.array([.6,.75,1])*c
    return np.clip(a,0,1)
def contorno(d,xy,t,f,cor,esp=7,anc='mm'):
    d.text(xy,t,font=f,fill=(12,8,16),stroke_width=esp,stroke_fill=(12,8,16),anchor=anc); d.text(xy,t,font=f,fill=cor,anchor=anc)
_im={}
def cena(f,t):
    p=ach(f['cena'])
    if os.path.isdir(p):
        L=_im.setdefault(p,sorted(glob.glob(p+'/*.jpg'))); im=Image.open(L[min(len(L)-1,int((f.get('ini',0)+t)*FPS))]); c=f.get('corte',[0,0,1,1]); z=0
    else:
        if p not in _im: _im[p]=Image.open(p).convert('RGB')
        im=_im[p]; c=f.get('corte',[0,0,1,1]); z=.05*t/max(f['dur'],1)
    w,h=im.size; x0,y0,x1,y1=c[0]*w,c[1]*h,c[2]*w,c[3]*h; cx,cy=(x0+x1)/2,(y0+y1)/2; s=min((x1-x0)/1080,(y1-y0)/608)*(1-z); return im.resize((1080,608),Image.LANCZOS if s>.6 else Image.BICUBIC,box=(cx-540*s,cy-304*s,cx+540*s,cy+304*s))
def desenha(i):
    t=i/FPS; f,u,P=pose(t); a=fundo(t); tela='cena' in f; larg=206 if tela else 256; q=A.quadro(larg=larg,mic=True,**P); h,w=q.shape[:2]; x=(270-w)//2; y=184 if tela else 112      # queixo sempre acima da legenda
    im=Image.fromarray((a*255).astype(np.uint8)).resize((W,HH),0); d=ImageDraw.Draw(im)
    if tela:
        c=cena(f,u); im.paste((235,150,40),(0,86,W,92)); im.paste(c,(0,92)); im.paste((235,150,40),(0,700,W,706))
    elif f.get('selo',1):
        on=math.sin(t*5)>-.8; d.rounded_rectangle((330,150,750,236),14,fill=(150,18,24) if on else (70,14,20),outline=(20,10,16),width=8); d.text((540,193),'RÁDIO LAJE NO AR',font=letra(44),fill=(255,236,200) if on else (170,120,100),anchor='mm')
    g=Image.fromarray(q[max(0,-y):,max(0,-x):max(0,-x)+270]); g=g.resize((g.width*Z,g.height*Z),0); im.paste(g,(max(0,x)*Z,max(0,y)*Z),g); d=ImageDraw.Draw(im)
    for t0,t1,x in legendas(f):
        if t0<=u<t1:
            T=x.upper(); ft=letra(96); L=[T]
            if d.textlength(T,font=ft)>960:
                W_=T.split(); c=min(range(1,len(W_)),key=lambda n:abs(len(' '.join(W_[:n]))-len(' '.join(W_[n:])))) if len(W_)>1 else 1; L=[' '.join(W_[:c]),' '.join(W_[c:])]
            while max(d.textlength(l,font=ft) for l in L)>980: ft=letra(ft.size-6)
            s=min(1,.86+(u-t0)*1.6); ft=letra(int(ft.size*s)); y0=1565-(len(L)-1)*52
            for n,l in enumerate(L): contorno(d,(540,y0+n*104),l,ft,(255,214,64) if n==len(L)-1 else (255,250,240))
    if f.get('fim'):
        for n,(l,z,c) in enumerate(f['fim']): contorno(d,(540,[150,262,350][n]),l,letra(z),tuple(c),8)
    return im
def passo(n):
    p,N,saida=n; o=f'{saida}.{p}.mp4'; ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{HH}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-threads','1','-pix_fmt','yuv420p',o],stdin=subprocess.PIPE)
    for i in range(N*p//4,N*(p+1)//4): ff.stdin.write(desenha(i).tobytes())
    ff.stdin.close(); ff.wait(); return o
def som(T):
    N=int(T*SR)+SR; v=np.zeros(N,np.float32); x=np.zeros(N,np.float32)
    def poe(b,a,t,g=1): i=int(t*SR); a=a[:N-i]; b[i:i+len(a)]+=a*g
    for f in F:
        poe(v,f['a'],f['t0'])
        for s in f.get('sons',[]): poe(x,le(s[0]),f['t0']+s[1],s[2])
    m=np.zeros(N,np.float32)
    if R.get('musica'): q=le(R['musica']); q=np.tile(q,N//len(q)+1)[:N]; m=q*.075/np.sqrt((q**2).mean())
    e=np.convolve(np.abs(v)[::480],np.ones(25)/25,'same'); e=np.interp(np.arange(N),np.arange(len(e))*480,e); m*=1-.68*np.clip(e/.05,0,1); m[int((T-1)*SR):int(T*SR)]*=np.linspace(1,0,int(T*SR)-int((T-1)*SR)); return np.tanh((v+x+m)*1.05)[:int(T*SR)]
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
