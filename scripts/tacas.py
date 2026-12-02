#!/usr/bin/env python3
"""Prepara a foto de uma taça para o chaveamento: public/img/tacas/<chave>.webp
Uso: python3 scripts/tacas.py <cup-pl|cup-ll|cup-sa|ucl|el> foto.jpg [--keep-bottom 0.80] [--box x0,y0,x1,y1]
 - corta o fundo liso em volta da taça (cor dos cantos), centraliza num retrato 3:4
 - --keep-bottom 0.80 descarta os 20% de baixo (ex.: pedestal com logo)
 - --box recorte manual em frações (0–1) da imagem original
"""
import sys,argparse
from PIL import Image,ImageChops
ap=argparse.ArgumentParser();ap.add_argument('key');ap.add_argument('src')
ap.add_argument('--keep-bottom',type=float,default=1.0);ap.add_argument('--box',default=None)
a=ap.parse_args()
im=Image.open(a.src).convert('RGB');W,H=im.size
if a.box:
  x0,y0,x1,y1=[float(v) for v in a.box.split(',')];im=im.crop((int(x0*W),int(y0*H),int(x1*W),int(y1*H)))
if a.keep_bottom<1:im=im.crop((0,0,im.width,int(im.height*a.keep_bottom)))
bg=Image.new('RGB',im.size,im.getpixel((2,2)))
diff=ImageChops.difference(im,bg).convert('L').point(lambda v:255 if v>28 else 0)
bb=diff.getbbox()
if bb:
  pad=int(0.04*max(im.size));bb=(max(0,bb[0]-pad),max(0,bb[1]-pad),min(im.width,bb[2]+pad),min(im.height,bb[3]+pad));im=im.crop(bb)
w,h=im.size;tw,th=(w,int(w*4/3)) if w*4/3>=h else (int(h*3/4),h)
if (tw,th)!=(w,h):
  # completa até 3:4 com recorte central quando sobra, ou com a cor da borda quando falta
  if tw<=w and th<=h:im=im.crop(((w-tw)//2,(h-th)//2,(w-tw)//2+tw,(h-th)//2+th))
  else:
    c=Image.new('RGB',(tw,th),im.getpixel((1,1)));c.paste(im,((tw-w)//2,(th-h)//2));im=c
im=im.resize((360,480),Image.LANCZOS)
out=f'public/img/tacas/{a.key}.webp';im.save(out,'WEBP',quality=82,method=6)
import os;print(out,os.path.getsize(out)//1024,'KB')
