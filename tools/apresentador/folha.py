"""Folha do personagem. Uso: python3 folha.py <pasta>  -> expressoes.png, bocas.png e um PNG transparente por expressão"""
import sys, os
from PIL import Image
import arte as A
def folha(L,col,rec=(0,0,256,272),z=2):
    w,h=rec[2]-rec[0],rec[3]-rec[1]; W=Image.new('RGB',(col*w,(len(L)+col-1)//col*h),(44,36,60))
    for i,q in enumerate(L): g=Image.fromarray(A.quadro(**q)).crop(rec); W.paste(g,(i%col*w,i//col*h),g)
    return W.resize((W.width*z,W.height*z),0)
if __name__=='__main__':
    d=sys.argv[1]; os.makedirs(d,exist_ok=True); E=A.EXPR
    folha([*E.values(),dict(E['falando'],abre=.8,mic=True,vx=-5,ang=-3)],4).save(d+'/expressoes.png')
    folha([dict(E['falando'],abre=a,larga=l) for a,l in A.FORMA.values()],7,(62,76,194,204),3).save(d+'/bocas.png')
    for n,q in E.items(): g=Image.fromarray(A.quadro(**q)); g.resize((g.width*4,g.height*4),0).save(f'{d}/macete-{n}.png')
