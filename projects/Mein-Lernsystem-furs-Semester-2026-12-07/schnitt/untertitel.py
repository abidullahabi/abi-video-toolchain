"""Untertitel-Korrekturen (Fassung 7, Tempo 1,0). Wörter aus word-review-turbo (schnitt/wortpruefung.py). Zeit = Wortzeit dort. python3 schnitt/untertitel.py <P>"""
import json,sys
C=[(.26,"zeige","zeig"),(2.54,"viel","viele"),(2.64,"an",""),(2.82,"Eisen","Einsen"),(4.52,"Nuten,","Noten."),(5.02,"könnt","Könnt"),(5.14,"mal",""),
(10.59,"habe","hab"),(10.79,"eine","'ne"),(14.17,"dich","nicht"),(14.55,"an","an,"),(25.57,"Definitionen","Definitionen."),(26.37,"und","Und"),(26.71,"brauchst","baust"),(26.79,"du","du dir"),(26.93,"ein","'ne"),
(30.01,"großen","großen,"),(34.15,"dir","die"),(36.63,"dem","der"),(56.45,"eine","die"),(59.39,"dann","da"),(71.67,"2","2."),(72.19,"und","Und"),(74.13,"brauchst,","brauchst."),
(79.49,"misst",""),(79.69,"du",""),(82.17,"80%","80 Prozent"),(95.68,"Klausuren,",""),(102.14,"AI,","„AI,"),(108.30,"Vorlesung.","Vorlesung.“"),
(115.79,"bei",""),(116.07,"AI,","AI."),(117.09,"in","dir"),(117.21,"die",""),(118.07,"schreiben,","schreiben."),(118.55,"wobei","Wobei"),(123.77,"machen","machen."),(123.99,"und","Und"),
(128.59,"erst","dein"),(128.69,"ein",""),(131.01,"er","du"),(132.87,"go","Go-to"),(133.15,"to",""),(133.71,"Claud","Claude"),(137.85,"meiner","my"),(144.99,"Ich",""),(144.99,"habe","Habe"),(145.65,"dahin","hingesetzt"),(145.89,"gesetzt",""),(148.85,"weil","weil,"),(150.87,"noch","nur"),(151.09,"vor","vor."),(151.41,"und","Und"),
(155.69,"Folg","Folgt"),(157.45,"folg","folgen")]
P=sys.argv[1]; ch=json.load(open(P+'/word-review-turbo/chunks.json')); n=len(ch); W=[]
for i,(a,b) in enumerate(ch):
    w=[]
    for sg in json.load(open(f'{P}/word-review-turbo/part-{i}.json',encoding='utf-8',errors='replace'))['transcription']:
        for k in sg['tokens']:
            x=k['text']
            if x.startswith('[_') or k['id']>=50257: continue
            z=a+k.get('t_dtw',-1)/100
            if x.startswith(' ') or not w: w.append([x.strip(),z])
            else: w[-1][0]+=x
    W+=w
# Whisper erkennt nicht jedes Mal gleich: fehlt das zu korrigierende Wort, aber das richtige steht schon da, entfällt die Korrektur.
ok=[]
for t,x,y in C:
    nah=[w for w,z in W if abs(z-t)<=.35]
    if x in nah: ok.append((t,x,y))
    elif y and all(v in nah for v in y.split()): print('schon richtig:',t,y)
    else: print('PRÜFEN:',t,x,'→',y,'| da steht:',nah)
C=ok
json.dump({"_hinweis":"Wörter aus der Kurzprüfung auf media.mp4 (word-review-turbo), Korrekturen nach Abgleich mehrerer Erkennungen.","replaceFromReview":list(range(n)),"reviewReplacements":[],"corrections":[{"from":round(max(0,t-.35),2),"to":round(t+.35,2),"before":x,"after":y,"basis":"Abgleich mehrerer Erkennungen"} for t,x,y in C]},open(sys.argv[1]+'/caption-edit-plan.json','w'),indent=1,ensure_ascii=False)
