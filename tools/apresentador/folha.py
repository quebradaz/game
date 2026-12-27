"""Folha do personagem. Uso: python3 folha.py <pasta>  -> expressoes.png, bocas.png e um PNG transparente por expressão"""
import sys, os
from PIL import Image
import arte as A
def folha(L,col,rec=None,z=2,larg=256):
    I=[]
    for q in L:
        g=Image.fromarray(A.quadro(larg=larg,**q)); im=Image.new('RGB',g.size,(10,7,18)); im.paste(g,(0,0),g); I.append(im.crop(rec) if rec else im)
    w,h=I[0].size; W=Image.new('RGB',(col*w,(len(I)+col-1)//col*h),(10,7,18))
    for i,im in enumerate(I): W.paste(im,(i%col*w,i//col*h))
    return W.resize((W.width*z,W.height*z),0)
if __name__=='__main__':
    d=sys.argv[1]; os.makedirs(d,exist_ok=True); E=A.EXPR
    folha([*E.values(),dict(topo='riso',b='a',fecha=(.2,.2),mic=True)],4).save(d+'/expressoes.png')
    folha([dict(topo=t,b=b,fecha=(.15,.15) if t=='riso' else (0,0)) for t in ('fala','riso') for b in ('fecha','f','e','a','A','o','u')],7,(50,55,190,205)).save(d+'/bocas.png')
    for n,q in E.items(): g=Image.fromarray(A.quadro(**q)); g.resize((g.width*4,g.height*4),0).save(f'{d}/macete-{n}.png')
