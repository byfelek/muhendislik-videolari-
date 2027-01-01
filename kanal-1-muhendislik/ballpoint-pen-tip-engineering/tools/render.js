// SNAP=dir node tools/render.js snap 0.5,2  |  node tools/render.js video [workers]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{spawn,execFileSync}=require('child_process');
const root=path.resolve(__dirname,'..'),words=JSON.parse(fs.readFileSync(root+'/assets/voice/words.json'));
const tok=fs.readFileSync(root+'/assets/script.txt','utf8').trim().split(/\s+/);
const FPS=60,N=Math.round(24.25*FPS);
async function page(b){const p=await b.newPage({viewport:{width:1080,height:1920}});
  p.on('pageerror',e=>{console.error(e.message);process.exit(1)});
  await p.goto('file://'+root+'/tools/scene.html');
  await p.evaluate(async([w,k])=>{await document.fonts.load('900 40px Inter');setWords(w,k)},[words,tok]);return p}
const shot=(p,t)=>p.evaluate(t=>{render(t);return document.getElementById('c').toDataURL('image/jpeg',.96).split(',')[1]},t);
(async()=>{
  const [mode,arg]=process.argv.slice(2);const b=await chromium.launch();
  if(mode==='snap'){const p=await page(b);for(const t of arg.split(','))fs.writeFileSync(`${process.env.SNAP}/s_${t}.jpg`,Buffer.from(await shot(p,+t),'base64'))}
  else{const W=+arg||4,parts=[];
    await Promise.all([...Array(W).keys()].map(async k=>{
      const a=Math.floor(N*k/W),z=Math.floor(N*(k+1)/W),out=`${root}/assets/part${k}.mp4`;parts[k]=out;
      const br=await chromium.launch(),p=await page(br);
      const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate',''+FPS,'-i','-','-vf','scale=1080:1920:flags=lanczos:in_range=full:out_range=tv,format=yuv420p','-c:v','libx264','-preset','slow','-crf','18',out],{stdio:['pipe','inherit','inherit']});
      for(let i=a;i<z;i++){const buf=Buffer.from(await shot(p,i/FPS),'base64');
        if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r))}
      ff.stdin.end();await new Promise((res,rej)=>ff.on('close',c=>c?rej(c):res()));await br.close()}));
    fs.writeFileSync(root+'/assets/parts.txt',parts.map(x=>`file '${x}'`).join('\n'));
    execFileSync('ffmpeg',['-y','-v','error','-f','concat','-safe','0','-i',root+'/assets/parts.txt','-c','copy',root+'/assets/video.mp4']);
    for(const x of parts)fs.unlinkSync(x);fs.unlinkSync(root+'/assets/parts.txt')}
  await b.close();
})();
