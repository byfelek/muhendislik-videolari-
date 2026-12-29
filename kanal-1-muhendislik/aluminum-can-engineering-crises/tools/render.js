// node tools/render.js snap 0.5,2  |  node tools/render.js video [workers]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{spawn,execFileSync}=require('child_process');
const root=path.resolve(__dirname,'..'),T={duration:24.35,words:JSON.parse(fs.readFileSync(root+'/assets/voice/words.json'))};
const FPS=60,N=Math.round(T.duration*FPS);
async function page(b){const p=await b.newPage({viewport:{width:1080,height:1920}});
  p.on('pageerror',e=>{console.error(e.message);process.exit(1)});
  await p.goto('file://'+root+'/tools/scene.html');
  await p.evaluate(async w=>{for(const f of['900'])await document.fonts.load(f+' 40px Inter');window.TOK=w[1];setWords(w[0])},[T.words,fs.readFileSync(root+'/assets/script.txt','utf8').trim().split(/\s+/)]);return p}
const shot=(p,t,q)=>p.evaluate(([t,q])=>{render(t);return document.getElementById('c').toDataURL('image/jpeg',q).split(',')[1]},[t,q]);
(async()=>{
  const [mode,arg]=process.argv.slice(2);const b=await chromium.launch();
  if(mode==='snap'){const p=await page(b);const out=process.env.SNAP;
    for(const t of arg.split(',')){const t0=Date.now();fs.writeFileSync(`${out}/s_${t}.jpg`,Buffer.from(await shot(p,+t,0.9),'base64'));console.log(t,Date.now()-t0,'ms')}}
  else if(mode==='events'){const p=await page(b);fs.writeFileSync(root+'/assets/sfx/events.json',JSON.stringify(await p.evaluate(()=>EVENTS)))}
  else{const W=+arg||4,parts=[];
    await Promise.all([...Array(W).keys()].map(async k=>{
      const a=Math.floor(N*k/W),z=Math.floor(N*(k+1)/W),out=`${root}/assets/part${k}.mp4`;parts[k]=out;
      const br=await chromium.launch(),p=await page(br);
      const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate',''+FPS,'-i','-','-vf','scale=in_range=full:out_range=tv,format=yuv420p','-c:v','libx264','-preset','slow','-crf','18',out],{stdio:['pipe','inherit','inherit']});
      for(let i=a;i<z;i++){const buf=Buffer.from(await shot(p,i/FPS,0.95),'base64');
        if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r))}
      ff.stdin.end();await new Promise((res,rej)=>ff.on('close',c=>c?rej(c):res()));await br.close();console.log('part',k,'done')}));
    fs.writeFileSync(root+'/assets/parts.txt',parts.map(x=>`file '${x}'`).join('\n'));
    execFileSync('ffmpeg',['-y','-v','error','-f','concat','-safe','0','-i',root+'/assets/parts.txt','-c','copy',root+'/assets/video.mp4']);
    for(const x of parts)fs.unlinkSync(x);fs.unlinkSync(root+'/assets/parts.txt')}
  await b.close();
})();
