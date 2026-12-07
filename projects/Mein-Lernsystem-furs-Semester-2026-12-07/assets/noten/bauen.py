"""Notenkarte für „Hier sind meine Noten“. Quelle: 30_Material/Bildkatalog/Logos_und_Screenshots/S04_Leistungsuebersicht_Master.png.
Nur der Tabellenausschnitt (Modul, Note), kein Name, keine Matrikelnummer. Alle Zeilen unverändert, Noten unter 2,0 blau hinterlegt
wie in der von Abi freigegebenen Karte im Video „Wie viel lernen für eine 1,0“ (07.10.2026)."""
from PIL import Image, ImageDraw, ImageFont, ImageChops
import sys
src=Image.open(sys.argv[1]).convert('RGB'); out=sys.argv[2]
F='/Users/abi/Projekte/abi-video-toolchain/templates/fonts/Archivo[wdth,wght].ttf'
rows=[(a,min(b,867)) for a,b in [(358+round(34.2*i),358+round(34.2*(i+1))) for i in range(15)]]+[(872,902)]
unter2={1,2,6,7,8,9,10,11,14,15}   # Zeilenindex (1 = erstes Modul): 1.00 1.87 1.00 1.00 1.70 1.30 1.30 1.70 1.70 1.70
W,H=1640,1040; im=Image.new('RGB',(W,H),'white'); d=ImageDraw.Draw(im)
ft=ImageFont.truetype(F,66); ft.set_variation_by_axes([125,900] if ft.get_variation_axes()[0]['name'] in (b'Width','Width') else [900,125])
d.text((56,22),'MEINE NOTEN IM MASTER',font=ft,fill='#111111')
top=112; rh=(H-top-18)/len(rows); sc=rh/34.2
x0,x1=20,664; n0,n1=1332,1422
for i,(a,b) in enumerate(rows):
    y=round(top+i*rh); h=round(rh)
    blau=i in unter2
    if blau: d.rectangle([40,y,W-40,y+h-2],fill='#A9D2F6')
    for (l,r,dst) in ((x0,x1,60),(n0,n1,W-40-round((n1-n0)*sc)-10)):
        c=src.crop((l,a,r,b)); 
        # Tabellenlinien am Rand und grauer Zeilengrund weg: nur Dunkles übernehmen
        g=c.convert('L').point(lambda v:0 if v>200 else min(255,int((215-v)*1.35)))
        g=g.resize((round((r-l)*sc),round((b-a)*sc)),Image.LANCZOS)
        im.paste(Image.new('RGB',g.size,'#111111'),(dst,y+round((h-g.size[1])/2)),g)
    if i in (0,len(rows)-1): d.line([40,y-2,W-40,y-2],fill='#111111',width=4)
im.save(out)
