"""Musik unter die Stimme (Abi 07.12.2026: Hip Hop 02, 20 bis 30 %). python3 schnitt/musik.py <P> <prozent> <aus.wav>
Song auf −14 LUFS gebracht (wie die Stimme), dann prozent/100 als Verstärkung. Taktgenau verlängert: Takte 0–31, 16–31, 24–31, dann Ausklang ab 32.
Kleine Senke bei 2,2 kHz für die Stimme, Ausblenden über die letzten 1,8 s. Gesamtpegel danach −14 LUFS, Spitze ≤ −1,5 dBFS."""
import subprocess,sys,os,re,numpy as np
P,proz,aus=os.path.abspath(sys.argv[1]),float(sys.argv[2]),sys.argv[3]; FF=os.path.expanduser("~/Projekte/abi-video-toolchain/tools/bin/ffmpeg"); SR=48000; SONG=P+"/assets/musik/hip-hop-02.mp3"
def lies(f,af=None): 
    r=subprocess.run([FF,"-v","error","-i",f,"-vn",*(["-af",af] if af else []),"-ac","2","-ar",str(SR),"-f","f32le","-"],capture_output=True); return np.frombuffer(r.stdout,"<f4").reshape(-1,2).astype(np.float64)
def lufs(f): return float(re.findall(r"I:\s*(-?[\d.]+) LUFS",subprocess.run([FF,"-hide_banner","-nostdin","-i",f,"-vn","-af","ebur128=framelog=quiet","-f","null","-"],capture_output=True,text=True).stderr)[-1])
stimme=lies(P+"/media.mp4"); N=len(stimme)
m=lies(SONG,"equalizer=f=2200:t=q:w=0.8:g=-3,highpass=f=45"); mono=m.mean(1)
T0,TAKT=0.345,2.473
# 8-Takt-Länge sekundengenau: Kreuzkorrelation zweier Takte im Abstand 8 Takte
a=int((T0+16*TAKT)*SR); L=int(4*TAKT*SR); s0=int(8*TAKT*SR); r=2400; ref=mono[a:a+L]; best=max(range(-r,r+1),key=lambda d: float(ref[::4]@mono[a+s0+d:a+s0+d+L][::4])); ACHT=s0+best
ps=lambda k: int(T0*SR)+round(k*ACHT/8)
teile=[(0,ps(32)),(ps(16),ps(32)),(ps(24),ps(32)),(ps(32),len(m))]; X=int(.03*SR); out=np.zeros((N+SR,2)); pos=0; naht=[]
for i,(u,v) in enumerate(teile):
    u2=u-X if i else u; seg=m[u2:v].copy()
    if i: k=np.linspace(0,np.pi/2,X)[:,None]; seg[:X]*=np.sin(k); out[pos-X:pos]*=np.cos(k); start=pos-X; naht.append(round(pos/SR,2))
    else: start=0
    e=min(len(out),start+len(seg)); out[start:e]+=seg[:e-start]; pos=start+len(seg)
    if pos>=N: break
mus=out[:N]; f=int(.2*SR); mus[:f]*=np.linspace(0,1,f)[:,None]; f=int(1.8*SR); mus[-f:]*=(np.cos(np.linspace(0,np.pi,f))*.5+.5)[:,None]
g=10**((-14-lufs(SONG))/20)*proz/100; mix=stimme+mus*g
tmp=aus+".tmp.wav"; subprocess.run([FF,"-v","error","-y","-f","f32le","-ar",str(SR),"-ac","2","-i","-","-c:a","pcm_s24le",tmp],input=mix.astype("<f4").tobytes(),check=True)
gain=-14-lufs(tmp); subprocess.run([FF,"-v","error","-y","-i",tmp,"-af",f"volume={gain:.2f}dB,alimiter=limit=0.78:attack=3:release=60:level=disabled","-c:a","pcm_s24le","-ar",str(SR),aus],check=True); os.remove(tmp)
e=lambda x: 10*np.log10(np.mean(x**2)+1e-12)
print(f"{proz:.0f} %: Musik {lufs(SONG):.1f} LUFS → {-14+20*np.log10(proz/100):.1f} LUFS, gesamt {lufs(aus):.1f} LUFS, 8 Takte {ACHT/SR:.4f} s, Nähte {naht}, Länge {N/SR:.2f} s")
