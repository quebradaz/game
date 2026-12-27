"""Forma da boca a partir do som da fala, 12 por segundo (como as cenas do jogo): fecha, f, e, a, A, o, u"""
import numpy as np
from collections import Counter
PASSO=12
def formas(a,sr):
    n=int(sr/PASSO); N=len(a)//n+1; a=np.r_[a,np.zeros(n*2)]; R=[]
    for i in range(N):
        x=a[i*n:i*n+int(n*1.3)]; e=float(np.sqrt((x**2).mean())); w=np.abs(np.fft.rfft(x*np.hanning(len(x)),4096))**2; f=np.fft.rfftfreq(4096,1/sr); s=lambda lo,hi:float(w[(f>=lo)&(f<hi)].sum())+1e-9
        R.append((e,s(3500,9000)/s(100,3500),s(1500,3200)/s(250,1100),s(600,1100)/s(200,550)))
    pk=np.percentile([r[0] for r in R],95)+1e-6; B=[]
    for e,ch,agudo,aberto in R:
        k=e/pk
        if k<.10: b='fecha'
        elif ch>1.2: b='f' if k<.5 else 'e'
        elif k<.28: b='u' if agudo<.05 else 'e'
        elif agudo<.035 and aberto<1.4: b='o'
        elif aberto>.8 and k>.85: b='A'
        elif aberto>.45 or k>.8: b='a'
        else: b='e'
        B.append(b)
    for i in range(1,len(B)-1):      # sem tremer: a mesma boca não pisca por um passo só no meio de duas iguais, e nunca fica mais de 3 passos parada na fala
        if B[i-1]==B[i+1]=='fecha' : B[i]='fecha'
    for i in range(3,len(B)):
        if B[i]!='fecha' and B[i]==B[i-1]==B[i-2]==B[i-3]: B[i]={'a':'e','A':'a','e':'a','o':'u','u':'o','f':'e'}[B[i]]
    return B,[min(1,r[0]/pk) for r in R]
if __name__=='__main__':
    import sys,soundfile as sf; a,sr=sf.read(sys.argv[1]); a=a if a.ndim==1 else a.mean(1); B,_=formas(a,sr); print(Counter(B)); print(' '.join(B))
