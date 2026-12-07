#!/usr/bin/env python3
"""Nach schnitt-plan und straffen2 (--ende-db -48 --anfang-db -46): Pausen INNERHALB der Stücke kürzen, die der Rauschboden-Schwelle (-58 dB)
entgehen (Raumklang bei -50 dB). Hörbar leiser als -45 dB für >= 200 ms: 70 ms Nachlauf, 50 ms Vorlauf bleiben, Raster 1/30 s. Schlusspose ab 529,3 s bleibt."""
import json,sys,wave,math,array
P=sys.argv[1]; GRENZE=-50
# Fassung 2: Pausen am enthallten Ton messen (speech-trocken.wav, Audio-Mix Studio), der Nachhall verdeckte sie im Original.
w=wave.open(P+'/schnitt/speech-trocken.wav'); sr=w.getframerate(); d=array.array('h',w.readframes(w.getnframes())); n=sr//100
L=[10*math.log10(sum(x*x for x in d[i:i+n])/n/32768**2+1e-12) for i in range(0,len(d)-n,n)]
f=P+'/schnitt.json'; J=json.load(open(f)); out=[]; weg=[]
for a,b in J['behalten']:
    i,e,start=round(a*100),round(b*100),a
    while i<e:
        if L[i]<GRENZE:
            k=i
            while k<e and L[k]<GRENZE: k+=1
            gs,ge=i/100,k/100
            if k-i>=20 and gs<529.2 and i>round(a*100)+5 and k<e-5:
                cs=math.ceil((gs+.08)*30-1e-6)/30; ce=math.floor((ge-.06)*30+1e-6)/30
                if ce-cs>=2/30-1e-6: out.append([round(start,6),round(cs,6)]); start=ce; weg.append((gs,ge,round(ce-cs,3)))
            i=k
        else: i+=1
    out.append([round(start,6),round(b,6)])
# Schlusspose (Daumen) genau so, wie in auswahl.py festgelegt; straffen2 sucht dort sonst einen hörbaren Anfang.
assert out[-1][0]>529.3; out[-1]=[529.966667,530.833333]
J['behalten']=out; J['_quelle']+='; danach straffen2 -48/-46 dB und schnitt/nachstraffen.py'
json.dump(J,open(f,'w'),indent=1)
print(len(out),'Stücke',round(sum(b-a for a,b in out),2),'s, gekürzt',round(sum(x[2] for x in weg),2),'s an',len(weg),'Stellen'); print(weg)
