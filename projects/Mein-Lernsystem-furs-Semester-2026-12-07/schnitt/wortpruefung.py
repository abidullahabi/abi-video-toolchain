"""Kurzprüfung auf media.mp4 (Grenzen an Nähten) → word-review-turbo. python3 schnitt/wortpruefung.py <P>"""
import json,sys,os,subprocess,glob
P=os.path.abspath(sys.argv[1]); W=os.path.expanduser('~/Projekte/abi-video-toolchain/tools'); RV=P+'/word-review-turbo'
tempo=float(json.load(open(P+'/workflow.json')).get('tempo',1)); t=0; st=[]
for a,b in json.load(open(P+'/schnitt.json'))['behalten']: st.append((round(t/tempo,3),a)); t+=b-a
ende=round(t/tempo,3); gr=[z for z,a in st if any(abs(a-v)<.08 for v in (81.3,103.13,403.43,157.77,189.93,214.43,249.03,327.57,39.97,133.33,481.77,522.47))]
gr=[0]+gr+[ende]; ch=[[a,b] for a,b in zip(gr,gr[1:])]
for f in glob.glob(RV+'/part-*'): os.remove(f)
PR="Lernsystem, Einsen, Master, Mindmap, Marketingkanäle, Bib, Probeklausuren, Altklausuren, AI, Claude, NotebookLM, LinkedIn, Karteikarten."
subprocess.run([W+'/bin/ffmpeg','-v','error','-y','-i',P+'/media.mp4','-vn','-ac','1','-ar','16000',RV+'/ganz.wav'],check=True)
for i,(a,b) in enumerate(ch):
    s=f'{RV}/part-{i}'; subprocess.run([W+'/bin/ffmpeg','-v','error','-y','-ss',str(a),'-to',str(b),'-i',RV+'/ganz.wav','-c:a','pcm_s16le',s+'.wav'],check=True)
    subprocess.run([W+'/bin/whisper-cli','-m',W+'/models/ggml-large-v3-turbo-q5_0.bin','-f',s+'.wav','-l','de','-ojf','-of',s,'-dtw','large.v3.turbo','-nfa','-t','8','--prompt',PR],check=True,capture_output=True); os.remove(s+'.wav')
    w=[]
    for sg in json.load(open(s+'.json',encoding='utf-8',errors='replace'))['transcription']:
        for k in sg['tokens']:
            x=k['text']
            if x.startswith('[_') or k['id']>=50257: continue
            z=a+k.get('t_dtw',-1)/100
            if x.startswith(' ') or not w: w.append([x.strip(),z])
            else: w[-1][0]+=x
    print(i,f'[{a:.2f}–{b:.2f}]',' '.join(f'{x}@{z:.2f}' for x,z in w)); print()
json.dump(ch,open(RV+'/chunks.json','w'),indent=1); os.remove(RV+'/ganz.wav')
