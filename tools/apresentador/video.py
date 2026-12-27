"""Vídeo vertical (1080x1920) do Macete falando. Uso: python3 video.py roteiro.json saida.mp4 [--quadros 1.5,8]
Roteiro: {"fundo", "musica", "falas": [{"expr", "texto" ou "audio" ou "pausa", "legenda", "cena", "ini", "corte", "selo", "sons"}]}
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
        B,E=boca.formas(a,SR) if 'pausa' not in f else ([],[]); d=len(a)/SR+f.get('folga',.22); F.append(dict(f,a=a,t0=t,dur=d,B=B,E=E,lf=len(a)/SR)); t+=d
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
_q={}
def macete(**k):
    q=tuple(sorted(k.items()))
    if q not in _q:
        if len(_q)>400: _q.clear()
        _q[q]=A.quadro(**k)
    return _q[q]
def pisca(t):
    """0 a 1: olho fechando, a cada 2,3 a 4,5 s"""
    b=0; i=0
    while b<t+.3:
        b+=2.3+2.2*(math.sin(i*12.9898)*43758.5453%1); i+=1
        if 0<=t-b<.25: return (.6,1,.5)[min(2,int((t-b)*12))]
    return 0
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
    t=i/FPS; f=next((q for q in F if q['t0']<=t<q['t0']+q['dur']),F[-1]); u=t-f['t0']; k=int(u*boca.PASSO); E=dict(A.EXPR[f['expr']]); base=E['b']; falando=k<len(f['B'])
    e=np.mean(f['E'][max(0,k-2):k+1]) if falando else 0; b=f['B'][k] if falando else None
    if b is not None:
        if E['topo']=='riso': b='riso' if b in ('fecha','e') and (b=='e' or e<.12) else b
        E['b']=b
    elif f['expr']=='falando': E['b']='fecha'
    if falando and f['expr']=='susto': E['cenho']=6
    if f['expr']=='piscadinha' and u<f.get('pisca',f['lf']-.25): E['fecha']=(.2,.2); E['ang']=0      # a piscadinha vem no fim da frase
    p=pisca(t)
    if p and E.get('fecha',(0,0))[0]<1: E['fecha']=(p,p)
    if f.get('mira'): E['mira']=tuple(f['mira'])
    s=math.floor(t*12)/12; E['ang']=E.get('ang',0)+round((1.6*math.sin(s*.9)+1.0*math.sin(s*2.1+1)-1.6*e)/.75)*.75; E['dy']=2*round((-3.0*e+1.2*math.sin(s*1.7))/2); E['dx']=2*round(1.6*math.sin(s*.6+2)/1.2); E['peito']=2*round(.5+.5*math.sin(s*2.2))
    a=fundo(t); tela='cena' in f; larg=288 if tela else 344; q=macete(larg=larg,mic=True,**E); h,w=q.shape[:2]; x=(270-w)//2+(0 if tela else 4); y=480-h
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
            s=min(1,.86+(u-t0)*1.6); ft=letra(int(ft.size*s)); y0=1480-(len(L)-1)*52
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
