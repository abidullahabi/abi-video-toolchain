// node vorschau.mjs <aktion> …   html | bild t1,t2,… | film t0 t1
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url'; import { execFileSync, spawnSync } from 'node:child_process';
const ROOT='/Users/abi/Projekte/abi-video-toolchain', P=ROOT+'/projects/Mein-Lernsystem-furs-Semester-2026-12-07', S='/private/tmp/claude-501/s/862758186443/scratchpad';
const { makeMeasure, groupCaptions22, layoutDesign22, makeDesign22Composition } = await import(ROOT+'/theme-composition-design22.mjs');
const cfg=JSON.parse(fs.readFileSync(S+'/broll/vorschau.json'));
const d=JSON.parse(fs.readFileSync(S+'/m16.json')), w=[];
for(const s of d.transcription)for(const t of s.tokens){if(t.text.startsWith('[_')||t.id>=50257)continue;if(t.text.startsWith(' ')||!w.length)w.push({text:t.text.trim(),t:t.t_dtw/100});else w.at(-1).text+=t.text;}
for(const [von,bis,vor,nach] of cfg.korrekturen||[]){const x=w.filter(q=>q.t>=von&&q.t<=bis&&q.text===vor);if(x.length!==1)throw Error('Korrektur '+vor+' '+x.length);x[0].text=nach;}
let ws=w.filter(x=>x.text);
const dauer=cfg.dauer;
ws=ws.map((x,i)=>{const p=ws[i-1],n=ws[i+1];const start=p?Math.max((p.t+x.t)/2,x.t-0.35):Math.max(0,x.t-0.15),end=n?Math.min((x.t+n.t)/2,x.t+0.45):x.t+0.3;return{text:x.text,start:+start.toFixed(3),end:+end.toFixed(3)};});
const measure=makeMeasure(ROOT),errors=[],warnings=[],notes=[];
const plan=layoutDesign22({einstieg:{h1:'LERNSYSTEM FÜR EINSEN',end:3.7},kapitel:cfg.kapitel||[],h2:[],broll:cfg.broll,outroStart:cfg.outro},{measure,heads:()=>[],errors,warnings,notes,duration:dauer,followers:4931});
if(errors.length)throw Error(errors.join('\n'));
plan.captions=groupCaptions22(ws,measure,dauer);plan.zooms=[];plan.title='Vorschau';
plan.brollJs=fs.readFileSync(P+'/broll/broll.js','utf8');plan.brollCss=fs.readFileSync(P+'/broll/broll.css','utf8');
const [,,akt,...a]=process.argv, HTML=P+'/_vorschau-broll.html';
if(akt==='bild'){
  fs.writeFileSync(HTML,makeDesign22Composition(plan));
  const {createRequire}=await import('node:module');const puppeteer=(await import(pathToFileURL(createRequire(ROOT+'/check-design22.mjs').resolve('puppeteer-core')).href)).default;
  const exe=execFileSync(process.execPath,[ROOT+'/node_modules/hyperframes/bin/hyperframes.mjs','browser','path'],{encoding:'utf8',env:{...process.env,HYPERFRAMES_NO_TELEMETRY:'1',HYPERFRAMES_NO_UPDATE_CHECK:'1'}}).trim();
  const br=await puppeteer.launch({executablePath:exe,headless:true,args:['--no-sandbox','--allow-file-access-from-files']}),pg=await br.newPage();
  pg.on('pageerror',e=>console.log('SEITENFEHLER',e.message));pg.on('console',m=>m.type()==='error'&&console.log('KONSOLE',m.text()));
  await pg.setViewport({width:1080,height:1920,deviceScaleFactor:cfg.massstab||0.5});await pg.goto(pathToFileURL(HTML).href,{waitUntil:'load'});await pg.evaluate(()=>document.fonts.ready);
  if(a[1]==='mess')console.log(await pg.evaluate(()=>[...document.querySelectorAll('.hw')].map(e=>e.textContent+':'+Math.round(e.firstElementChild.offsetWidth)+'@'+e.style.fontSize).join(' | ')));
  const out=S+'/broll/bilder';fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
  const zeiten=a[0].split(',').map(Number);
  for(const [i,t] of zeiten.entries()){await pg.evaluate(t=>{const tl=window.__timelines.root;tl.seek(t,false);document.querySelectorAll('.clip').forEach(e=>{if(e.dataset.kind==='broll'||e.dataset.kind==='caption'){const s=+e.dataset.start,d=+e.dataset.duration;e.style.display=t>=s&&t<s+d?'':'none';}});},t);await pg.screenshot({path:`${out}/b${String(i).padStart(2,'0')}.png`});}
  await br.close();
  const sp=Math.min(zeiten.length,6),z=Math.ceil(zeiten.length/sp);
  spawnSync(ROOT+'/tools/bin/ffmpeg',['-v','error','-y','-i',out+'/b%02d.png','-vf',`scale=${Math.floor(1980/sp)}:-1,tile=${sp}x${z}:padding=6:color=gray`,'-frames:v','1',S+'/broll/blatt.png']);
  fs.rmSync(HTML);
}
if(akt==='film'){
  const t0=+a[0],t1=+a[1];fs.writeFileSync(HTML,makeDesign22Composition(plan,{abschnitt:{t0,dauer:+(t1-t0).toFixed(4)}}));
  const aus=S+'/broll/film.mp4';
  const r=spawnSync(process.execPath,[ROOT+'/node_modules/hyperframes/bin/hyperframes.mjs','render',P,'--composition','_vorschau-broll.html','--output',aus,'--fps','30','--quality',a[2]||'standard','--workers','2','--sdr'],{cwd:ROOT,env:{...process.env,PATH:ROOT+'/tools/bin:'+process.env.PATH,HYPERFRAMES_FFMPEG_PATH:ROOT+'/tools/bin/ffmpeg',HYPERFRAMES_FFPROBE_PATH:ROOT+'/tools/bin/ffprobe',HYPERFRAMES_NO_TELEMETRY:'1',HYPERFRAMES_NO_UPDATE_CHECK:'1',HYPERFRAMES_NO_AUTO_INSTALL:'1'},encoding:'utf8',maxBuffer:1<<26});
  fs.rmSync(HTML);console.log((r.stdout||'').slice(-600),(r.stderr||'').slice(-600));if(r.status)process.exit(1);
  spawnSync(ROOT+'/tools/bin/ffmpeg',['-v','error','-y','-i',aus,'-ss',String(t0),'-t',String(t1-t0),'-i',P+'/media.mp4','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart',S+'/broll/film-ton.mp4']);
}
