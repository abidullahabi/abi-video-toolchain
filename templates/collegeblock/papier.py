"""Kariertes Collegeblock-Blatt als Hintergrund der Animationen (1080 × 1920). python3 broll/papier.py → assets/broll/papier.png"""
import numpy as np, os
from PIL import Image, ImageFilter
B,H=1080,1920; r=np.random.default_rng(7)
def weich(s,amp): 
    k=r.normal(0,1,(H//s+2,B//s+2)); im=Image.fromarray(((k-k.min())/(k.max()-k.min())*255).astype('uint8')).resize((B,H),Image.BICUBIC); a=np.asarray(im).astype(float)/255; return (a-a.mean())*amp
p=np.ones((H,B,3))*np.array([251.5,251.5,248.0]); p+=(r.normal(0,1.5,(H,B))+weich(6,5)+weich(90,7))[...,None]
# Karos 5 mm = 54 px, Druck leicht ungleichmäßig
G=54; lin=np.zeros((H,B))
for x in range(0,B,G): lin[:,x:x+2]=np.maximum(lin[:,x:x+2],(.50+.10*np.sin(np.arange(H)/170+x))[:,None])
for y in range(0,H,G): lin[y:y+2,:]=np.maximum(lin[y:y+2,:],(.50+.10*np.sin(np.arange(B)/150+y))[None,:])
lin*=.9+weich(5,.5); lin=np.clip(lin,0,1)[...,None]; p=p*(1-lin)+np.array([176,201,228])*lin
# Randlinie rot
x=108; a=np.full((H,3),.62)[...,None]; p[:,x-1:x+2]=p[:,x-1:x+2]*(1-a)+np.array([230,104,104])*a
# Licht von links oben
yy,xx=np.mgrid[0:H,0:B]; licht=1.012-.055*((xx/B*.45+yy/H*.55)**1.6); p*=licht[...,None]
# Lochung
for cy in (430,1010,1590):
    d=np.sqrt((xx-46)**2+(yy-cy)**2); m=np.clip(24-d,0,1)[...,None]; tief=np.clip(1-(yy-cy+24)/60,0,1)[...,None]
    p=p*(1-m)+(np.array([96,84,74])*(1-.45*tief))*m
    ring=np.clip(1-np.abs(d-25)/1.6,0,1)[...,None]*.25; p=p*(1-ring)+np.array([150,150,150])*ring
ziel=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'assets/broll/papier.png'); os.makedirs(os.path.dirname(ziel),exist_ok=True)
Image.fromarray(np.clip(p,0,255).astype('uint8')).save(ziel,optimize=True)
