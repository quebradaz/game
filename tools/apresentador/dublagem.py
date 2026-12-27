"""Corta a dublagem gravada numa fala por arquivo. Uso: python3 dublagem.py gravacao.m4a roteiro.json saida.json   (a saída na mesma pasta do roteiro)
gravacao pode ser uma pasta com as falas já limpas e cortadas (01.wav, 02.wav...): aí não mexe no som.
Uma gravação por vídeo, com pausa entre as linhas; linha repetida: fica a última que bate com o texto.
Entende o que foi dito com o Whisper small do sherpa-onnx (pasta em WHISPER, de https://github.com/k2-fsa/sherpa-onnx/releases/tag/asr-models),
limpa o chiado, iguala o volume e escreve um roteiro novo, com "audio" no lugar de "texto". Mostra o que ouviu: conferir e acertar a legenda se a pessoa mudou a frase."""
import sys, os, re, json, glob, difflib, unicodedata, subprocess
import numpy as np, soundfile as sf, sherpa_onnx
SR=48000
def le(p,filtro,sr): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-af',filtro,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
def trechos(a,junta=.75):
    """onde há voz: acima do ruído da sala; silêncio menor que `junta` faz parte da mesma fala"""
    n=SR//100; e=np.sqrt((a[:len(a)//n*n].reshape(-1,n)**2).mean(1)+1e-12); e=np.convolve(e,np.ones(5)/5,'same'); lim=max(np.percentile(e,10)*3.5,np.percentile(e,95)*.05); T=[]
    for i in np.where(e>lim)[0]:
        if T and i-T[-1][1]<junta*100: T[-1][1]=int(i)
        else: T.append([int(i),int(i)])
    return [(max(0,i-8)*n,(j+18)*n) for i,j in T if j-i>20]
NUM={'30':'trinta','40':'quarenta','12':'doze','6':'seis','1':'primeiro'}
def chave(t): t=''.join(c for c in unicodedata.normalize('NFD',t.lower()) if not unicodedata.combining(c)); return ' '.join(NUM.get(w,w) for w in re.findall(r'\w+',t))
igual=lambda a,b:difflib.SequenceMatcher(None,chave(a),chave(b)).ratio()
def main():
    grav,rot,saida=sys.argv[1:4]; R=json.load(open(rot)); d=os.path.dirname(os.path.abspath(saida)); pasta=os.path.splitext(os.path.abspath(saida))[0]+'-voz'; os.makedirs(pasta,exist_ok=True)
    a=np.concatenate([np.r_[le(p,'anull',SR),np.zeros(SR,np.float32)] for p in sorted(glob.glob(grav+'/*.wav'))]) if os.path.isdir(grav) else le(grav,'highpass=f=80,lowpass=f=17000,afftdn=nr=12:nf=-45:tn=1',SR); m=os.environ.get('WHISPER','.'); g=lambda n:next(iter(sorted(glob.glob(f'{m}/*{n}*.int8.onnx'))+glob.glob(f'{m}/*{n}*.onnx')))
    w=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=g('encoder'),decoder=g('decoder'),tokens=glob.glob(m+'/*tokens.txt')[0],language='pt',task='transcribe',num_threads=4)
    def ouve(i,j): x=a[i:j]; x=np.interp(np.arange(int(len(x)/3))*3,np.arange(len(x)),np.convolve(x,np.ones(3)/3,'same')).astype(np.float32); s=w.create_stream(); s.set_option('max_tokens_per_second','14'); s.accept_waveform(16000,x); w.decode_stream(s); return s.result.text.strip()
    T=[(i,j,ouve(i,j)) for i,j in trechos(a)]; F=[f for f in R['falas'] if 'texto' in f]
    # junta até 3 trechos seguidos (pausa no meio da frase) e escolhe, em ordem, o melhor; empate fica com o último
    C=[(p,q,T[p][0],T[q][1],' '.join(t[2] for t in T[p:q+1])) for p in range(len(T)) for q in range(p,min(p+3,len(T)))]; melhor={(-1,-1):(0,[])}
    for n,f in enumerate(F):
        novo={}
        for (_,fim),(v,L) in melhor.items():
            for c in [None]+[c for c in C if c[0]>fim]:
                s=igual(c[4],f['texto'])+c[0]*1e-4 if c else 0
                if c and s<.45: continue
                k=(n,c[1] if c else fim); x=(v+s,L+[c])
                if k not in novo or x[0]>novo[k][0]: novo[k]=x
        melhor=novo
    L=max(melhor.values(),key=lambda x:x[0])[1]; falta=0
    for n,(f,c) in enumerate(zip(F,L),1):
        if not c: print(f'{n}. FALTA GRAVAR: {f["texto"]}'); falta+=1; continue
        x=a[c[2]:c[3]].copy(); k=int(.02*SR); x[:k]*=np.linspace(0,1,k); x[-k:]*=np.linspace(1,0,k); x*=.13/np.sqrt((x[np.abs(x)>.15*np.abs(x).max()]**2).mean()); o=f'{pasta}/{n:02}.wav'; sf.write(o,np.tanh(x),SR)
        t=f.pop('texto'); f['audio']=os.path.relpath(o,d); f.setdefault('legenda',t); z=igual(c[4],t); print(f'{n}. {"ok      " if z>.85 else "CONFERIR"} {(c[3]-c[2])/SR:4.1f} s  ouvi: {c[4]}')
    if not falta: R.pop('sem_voz',None)
    json.dump(R,open(saida,'w'),ensure_ascii=False,indent=1); print(f'{len(F)-falta} de {len(F)} falas prontas em {saida}')
if __name__=='__main__': main()
