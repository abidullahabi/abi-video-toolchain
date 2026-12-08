#!/usr/bin/env python3
"""Weiche Schnittkanten (Standard seit 08.12.2026 bei Ton „studio“; Vorbild „Mein Lernsystem fürs Semester“, Abdullah zuvor: „Enden zu stark abgehackt“).
Aufruf über node workflow.mjs schnitt-plan "<Projekt>"; ersetzt dort plan-edl.py und straffen2.py. Liest schnitt/selection.json und misst
Wortkanten an der enthallten Spur schnitt/speech-trocken.wav (Audio-Mix „studio“, Stärke 0,6, ohne Nachhall; nur zum Messen).
- Ende: letzter Laut + 130 ms, Anfang: erster Laut − 80 ms, nie näher als 30 ms an einen fremden Laut.
- Innerhalb eines Bereichs wird erst ab 0,34 s Pause gekürzt; kürzere Pausen bleiben ungeschnitten.
- hardStart/hardEnd: Zeit gilt genau, aufs 1/30-Raster. keepInner/endHold: Pausen darin bleiben. kantenFest nur nach außen.
python3 schnitt/kanten.py <Projektordner> [--tail 0.13] [--lead 0.08] [--pause 0.34] [--schwelle -52] [-v]"""
import json,os,sys,wave,math,numpy as np
P=sys.argv[1]; arg=lambda k,d: float(sys.argv[sys.argv.index(k)+1]) if k in sys.argv else d
TAIL,LEAD,PAUSE=arg('--tail',.13),arg('--lead',.08),arg('--pause',.34)
w=wave.open(P+'/schnitt/speech-trocken.wav'); sr=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16)/32768
h=80; e=10*np.log10(np.mean(x[:len(x)//h*h].reshape(-1,h)**2,1)+1e-12); n=len(e); I=lambda t:max(0,min(n-1,int(round(t*200))))
laut=e>arg('--schwelle',-52)
# Laute unter 15 ms zählen nicht (Knacks)
i=0
while i<n:
    if laut[i]:
        j=i
        while j<n and laut[j]: j+=1
        if j-i<3: laut[i:j]=False
        i=j
    else: i+=1
def davor(t):   # Ende des letzten Lauts vor t
    m=I(t)-1
    while m>0 and not laut[m]: m-=1
    return (m+1)/200
def danach(t):
    m=I(t)
    while m<n-1 and not laut[m]: m+=1
    return m/200
lo=lambda t: math.floor(t*30+1e-4)/30
hi=lambda t: math.ceil(t*30-1e-4)/30
nah=lambda t: round(t*30)/30
S=json.load(open(P+'/schnitt/selection.json')); out=[]; info=[]
for r in S['ranges']:
    a,b=r['a'],r['b']
    if r.get('hardStart'): s=nah(a)
    else:
        on=danach(a-.04) if not laut[I(a)] else a
        if laut[I(a)]:   # Bereich beginnt in einem Laut: an dessen Anfang, höchstens 200 ms zurück
            m=I(a)
            while m>I(a)-40 and laut[m-1]: m-=1
            on=m/200
        vor=davor(on); s=lo(max(on-LEAD,min(on,vor+.03)))
        if s<vor+.015: s=hi(vor+.015)
    if r.get('hardEnd'): f=nah(b)
    else:
        m=I(b)
        if laut[m]:
            while m<I(b)+40 and laut[m]: m+=1
            off=m/200
        else: off=davor(b+.005)
        nach=danach(off+.005); f=hi(min(off+TAIL,max(off,nach-.03)))
        if f>nach-.015: f=lo(nach-.015)
    stuecke=[[s,f]]
    if not (r.get('keepInner') or r.get('endHold')):
        t=I(s); ende=I(f); cur=s; stuecke=[]
        m=I(danach(s))
        while m<ende:
            if not laut[m]:
                q=m
                while q<ende and not laut[q]: q+=1
                if q<ende and (q-m)/200>=PAUSE:
                    c0,c1=hi(m/200+TAIL),lo(q/200-LEAD)
                    if c1-c0>=2/30-1e-6: stuecke.append([cur,c0]); cur=c1
                m=q
            else: m+=1
        stuecke.append([cur,f])
    for k,(p,q) in enumerate(stuecke): out.append([round(p,6),round(q,6)]); info.append((r['id'],k,len(stuecke),r.get('hardStart') and k==0,r.get('hardEnd') and k==len(stuecke)-1))
# unmittelbar anschließende Bereiche (Nachbarn in der Aufnahme) zusammenlegen
erg=[]; ids=[]; hart=False
for (p,q),z in zip(out,info):
    # Lag dort ein bewusst herausgeschnittenes Wort (hardEnd davor oder hardStart danach), bleibt die Lücke; unter einem Bild gibt es keine.
    l=p-erg[-1][1] if erg else 9
    if abs(l)<.2 and (l<1/60 or not (hart or z[3])): erg[-1][1]=q; ids[-1]+='+'+z[0]
    else: erg.append([p,q]); ids.append(z[0])
    hart=z[4]
# Geprüfte Kanten (selection.json "kantenFest") nur nach außen und nie ins Nachbarstück der Aufnahme
kf=S.get('kantenFest') or {}
for t in kf.get('anfang',[]):
    for z in erg:
        if abs(z[0]-t)<=.25 and lo(t)<z[0] and not any(y is not z and y[0]<z[0] and y[1]>lo(t)+1e-6 for y in erg): z[0]=round(lo(t),6)
for t in kf.get('ende',[]):
    for z in erg:
        if abs(z[1]-t)<=.25 and hi(t)>z[1] and not any(y is not z and y[1]>z[1] and y[0]<hi(t)-1e-6 for y in erg): z[1]=round(hi(t),6)
M=json.load(open(P+'/workflow.json')); T=float(M.get('tempo') or 1)
J=json.load(open(P+'/schnitt.json')) if os.path.exists(P+'/schnitt.json') else {}
J.pop('_straffen2',None); J['behalten']=erg; J['_quelle']=f"schnitt/kanten.py aus schnitt/selection.json (Rohzeit {os.path.basename(M.get('source') or '')}, Sekunden, Raster 1/30 s), Wortkanten am enthallten Ton"
json.dump(J,open(P+'/schnitt.json','w'),indent=1)
s=sorted(erg); ueb=[(u,v) for u,v in zip(s,s[1:]) if v[0]<u[1]-1e-6]
d=sum(q-p for p,q in erg); print(f'{len(erg)} Stücke, {d:.2f} s bei Tempo 1'+(f', ÜBERLAPPUNG {ueb}' if ueb else ''))
t=0
for (p,q),z in zip(erg,ids):
    p0=e[I(p):I(p)+4].mean(); p1=e[I(q)-4:I(q)].mean(); on=(danach(p)-p)*1000; off=(q-davor(q))*1000
    fl=(' <A' if p0>-46 else '')+(' <E' if p1>-46 else '')
    if '-v' in sys.argv or fl: print(f'{t/T:7.2f} {p:8.3f}–{q:8.3f} {z:22s} Anfang {p0:4.0f} dB, Vorlauf {on:4.0f} ms | Ende {p1:4.0f} dB, Nachlauf {off:4.0f} ms{fl}')
    t+=q-p
