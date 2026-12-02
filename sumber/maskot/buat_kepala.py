"""Kepala Navi untuk layar muat rak (assets/navi/kepala_*.webp).

Diambil dari ilustrasi dada assets/mascot/exp_*.png: leher dan badan di bawah garis dagu dibuang mengikuti lengkung
rahang (dideteksi per kolom dari ujung kulit dagu lalu dihaluskan dengan polinomial), gumpalan terpisah seperti
kilau dan kepalan tangan dibuang, lalu diberi tepi stiker putih supaya potongannya rapi.

Jalankan dari akar repo:  python3 sumber/maskot/buat_kepala.py
Butuh: Pillow, numpy, scipy.
"""
import sys, numpy as np
from PIL import Image, ImageFilter, ImageDraw
import os
AKAR=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
SRC=os.path.join(AKAR,'assets','mascot')+'/'
OUT=os.path.join(AKAR,'assets','navi')
CEK=sys.argv[1] if len(sys.argv)>1 else None   # folder opsional untuk gambar cek garis potong
TINGGI=200   # tinggi hasil (px): tampil ±84 px CSS, tajam di layar 2x
# titik garis potong (x, y) di bawah garis dagu & telinga, koordinat gambar asli 644 px
TITIK=[(0,452),(40,468),(80,492),(118,522),(160,552),(205,574),(250,590),(320,600),(390,590),(435,574),(478,550),(520,520),(560,486),(600,456),(644,440)]
def kurva(w):
    xs=np.array([p[0] for p in TITIK],float); ys=np.array([p[1] for p in TITIK],float)
    return np.interp(np.arange(w),xs,ys)
def rahang(a, c):
    # garis rahang: per kolom, mulai y=530 cari kulit dagu, lalu piksel gelap (garis dagu) pertama di bawahnya; potong 8 px di bawahnya
    w=a.shape[1]; c=c.copy(); rgb=a[...,:3].astype(int); gelap=(rgb.sum(-1)<220)&(a[...,3]>128)
    kulit=(rgb[...,0]>200)&(rgb[...,1]>165)&(a[...,3]>200)
    xs=np.arange(w); auto=np.full(w,np.nan)
    for x in range(170,480):
        ys=np.where(kulit[530:610,x])[0]
        if not len(ys): continue
        y0=530+ys[0]
        run=kulit[y0:y0+60,x]
        for j in range(len(run)-3):
            if not run[j] and not run[j+1] and not run[j+2]: auto[x]=y0+j+7; break
    ok=~np.isnan(auto)
    # kurva rahang halus: polinomial derajat 4, buang pencilan (leher yang menyambung ke dagu) lalu pas ulang
    px=xs[ok].astype(float); py=auto[ok]
    for _ in range(4):
        f=np.polyfit(px,py,4); r=py-np.polyval(f,px); keep=np.abs(r)<max(3.0,2.0*np.std(r))
        keep&=r>-4   # titik jauh di atas kurva = tepi mulut, bukan dagu
        px,py=px[keep],py[keep]
    auto=np.polyval(np.polyfit(px,py,4),xs.astype(float))
    t=np.clip(np.minimum((xs-170)/30.0,(480-xs)/30.0),0,1)
    return c*(1-t)+auto*t
def potong(nama, cek=False):
    im=Image.open(SRC+nama+'.png').convert('RGBA'); w,h=im.size
    a=np.array(im)
    c=rahang(a,kurva(w)); yy=np.arange(h)[:,None]
    m=(yy<=c[None,:]).astype(float)
    # tepi potong lembut 3 px
    m=np.clip((c[None,:]-yy)/3.0+0.5,0,1)
    al=a[...,3].astype(float)/255*m
    # buang gumpalan kecil terpisah (kilau, kepalan) : ambil komponen terbesar
    from scipy import ndimage
    lab,n=ndimage.label(al>0.1)
    if n>1:
        sz=ndimage.sum(np.ones_like(al),lab,range(1,n+1)); big=1+int(np.argmax(sz))
        keep=ndimage.binary_dilation(lab==big,iterations=2)
        al=al*keep
    a[...,3]=(al*255).astype(np.uint8)
    head=Image.fromarray(a)
    if cek:
        bg=Image.new('RGBA',(w,h),(200,230,255,255)); bg.alpha_composite(head); d=ImageDraw.Draw(bg)
        d.line([(x,float(c[x])) for x in range(w)],fill=(255,0,0,255),width=1); return bg
    return head
def stiker(head, tepi=16, pad=40):
    w,h=head.size
    big=Image.new('RGBA',(w+2*pad,h+2*pad),(0,0,0,0)); big.alpha_composite(head,(pad,pad))
    al=np.array(big.split()[3]).astype(float)/255
    from scipy import ndimage
    bin_=al>0.35
    # tepi putih: dilasi melingkar lalu dihaluskan
    yy,xx=np.mgrid[-tepi:tepi+1,-tepi:tepi+1]; disk=(xx*xx+yy*yy)<=tepi*tepi
    dil=ndimage.binary_dilation(bin_,structure=disk)
    dil=ndimage.binary_closing(dil,structure=disk,iterations=2)
    dil=ndimage.binary_fill_holes(dil)
    lembut=np.array(Image.fromarray((dil*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6))).astype(float)/255
    putih=np.zeros((*al.shape,4),np.uint8); putih[...,:3]=255; putih[...,3]=(lembut*255).astype(np.uint8)
    # garis tipis luar (biru tinta) agar tepi stiker terbaca di latar terang
    dil2=ndimage.binary_dilation(dil,structure=np.ones((5,5)))
    l2=np.array(Image.fromarray((dil2*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6))).astype(float)/255
    garis=np.zeros_like(putih); garis[...,0]=14; garis[...,1]=42; garis[...,2]=71; garis[...,3]=(l2*0.22*255).astype(np.uint8)
    out=Image.fromarray(garis); out.alpha_composite(Image.fromarray(putih)); out.alpha_composite(big)
    bb=out.getbbox(); return out.crop(bb)
NAMA={'exp_senang':'kepala_senang','exp_percaya_diri':'kepala_yakin'}
for n,keluar in NAMA.items():
    if CEK:
        os.makedirs(CEK,exist_ok=True); potong(n,True).save(os.path.join(CEK,'cek_'+n+'.png'))
    s=stiker(potong(n))
    s=s.resize((round(s.width*TINGGI/s.height),TINGGI),Image.LANCZOS)
    s.save(os.path.join(OUT,keluar+'.webp'),'WEBP',quality=90,method=6)
    print(keluar,s.size,os.path.getsize(os.path.join(OUT,keluar+'.webp')),'B')
