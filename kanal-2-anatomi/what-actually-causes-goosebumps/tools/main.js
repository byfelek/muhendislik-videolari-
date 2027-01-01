"use strict";
const person=characterPreset({clothes:['#79a99a','#4b7d72','#2c534d','#1a3432'],fold:'rgba(10,40,36,.5)',foldLight:'rgba(220,255,240,.3)',glow:'214,255,236',collar:['#2c534d','#8fc0ae']});
const SHIRT=['#86b7a6','#55897c','#2f5a52','#1c3a36'];
const ROOM=layer(-500,-400,2100,2900,.7,()=>{
  ctx.fillStyle=lg(-500,-400,1600,2500,['#d9ab85','#a46c58','#53343a']);ctx.fillRect(-500,-400,2100,2900);
  blurred(8,()=>{ctx.fillStyle='#ecd4b2';ctx.fillRect(-150,150,470,830);ctx.fillStyle=lg(0,180,0,950,['#8fb4d8','#dcecf8']);ctx.fillRect(-118,182,406,766);
    for(const[x,y,q]of[[-70,930,120],[100,960,150],[270,920,100]])blob(x,y,q,'#7e98a4');const r=rng(3);for(let i=0;i<70;i++)blob(-100+r()*370,200+r()*700,3+r()*6,'rgba(255,255,255,.9)');
    ctx.fillStyle='#ecd4b2';ctx.fillRect(70,182,18,766);ctx.fillRect(-118,540,406,18);ctx.fillStyle='#b77e58';ctx.fillRect(-190,975,550,48);
    ctx.fillStyle='#754230';ctx.fillRect(860,640,520,38);ctx.fillStyle='#b9603c';ctx.fillRect(910,540,110,100);
    for(let i=0;i<10;i++){const a=-1.57+(i-5)*.3;E(965+Math.cos(a)*85,540+Math.sin(a)*85,76,22,a);fill(i%2?'#6a9a54':'#416e42')}});
  const r=rng(14);for(let i=0;i<34;i++)soft(r()*1600-250,r()*2000-100,34+r()*90,34+r()*90,'255,224,176',.2)});
/* a cat on the sill: its fur fluffs up and holds a layer of warm air */
function cat(t){const f=ease(seg(t,TC.fur,TC.fur+.7)),x=212,y=885;
  soft(x,y+92,140,20,'40,14,8',.45);
  if(f>0)soft(x,y-10,190,175,'255,190,90',.5*f*(.85+.15*Math.sin(t*5)));
  const fur=(cx,cy,rx,ry,n,seed,len)=>{const r=rng(seed);for(let i=0;i<n;i++){const a=r()*TAU,px=cx+Math.cos(a)*rx*.94,py=cy+Math.sin(a)*ry*.94,l=len*(.6+r()*.6);
    path([[px,py],[px+Math.cos(a)*l,py+Math.sin(a)*l+2]],false);stroke(r()<.5?'#d98b45':'#b5642c',3.2)}};
  const grow=7+19*f;
  path([[x+70,y+66],[x+150,y+80,x+160,y-6,x+120,y-48]],false);stroke('#b5642c',30+24*f);path([[x+70,y+66],[x+150,y+80,x+160,y-6,x+120,y-48]],false);stroke('#d98b45',18+18*f);
  fur(x,y+26,82+8*f,70+6*f,190,5,grow);E(x,y+26,82+8*f,70+6*f);fill(rad(x-26,y-4,6,120,['#ffd296','#e59a50','#a85a28']));
  fur(x-22,y-52,50,44,110,9,grow*.6);
  for(const s of[-1,1]){path([[x-22+s*44,y-68],[x-22+s*40,y-122],[x-22+s*8,y-92]]);fill('#c9783a');path([[x-22+s*37,y-76],[x-22+s*35,y-104],[x-22+s*17,y-89]]);fill('#f0b09a')}
  E(x-22,y-52,50,44);fill(rad(x-38,y-70,4,70,['#ffdcaa','#e8a058','#b5642c']));
  for(const s of[-1,1]){path([[x-22+s*29,y-56],[x-22+s*18,y-49,x-22+s*8,y-56]],false);stroke('#4a2410',4)}
  path([[x-27,y-42],[x-17,y-42],[x-22,y-36]]);fill('#b0524a');
  for(const s of[-1,1])for(const d of[-5,5]){path([[x-22+s*14,y-36],[x-22+s*62,y-40+d]],false);stroke('rgba(255,244,224,.85)',1.8)}
  for(const dx of[-34,6]){E(x+dx,y+88,21,13);fill('#f4c48c')}}
/* ---------- arms: one continuous smooth shape per arm (no stacked capsules) ---------- */
function spine(pts,n=64){const out=[],m=pts.length-1;for(let k=0;k<=n;k++){const f=k/n*m,i=Math.min(m-1,f|0),u=f-i,p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(m,i+2)];
  out.push([0,1,2].map(d=>.5*(2*p1[d]+(-p0[d]+p2[d])*u+(2*p0[d]-5*p1[d]+4*p2[d]-p3[d])*u*u+(-p0[d]+3*p1[d]-3*p2[d]+p3[d])*u*u*u)))}return out}
/* pts [x,y,width]; returns the outline path; part = fraction of the spine to draw (sleeve) */
function armShape(sp,grow=0,part=1){const N=Math.round((sp.length-1)*part),L=[],R=[];for(let i=0;i<=N;i++){const a=sp[Math.max(0,i-1)],b=sp[Math.min(sp.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=sp[i][2]/2+grow;
    L.push([sp[i][0]-dy/l*w,sp[i][1]+dx/l*w]);R.push([sp[i][0]+dy/l*w,sp[i][1]-dx/l*w])}
  return{L,R,d:()=>{ctx.beginPath();L.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...p));if(part<1){ctx.lineTo(...R[N])}else{const e=sp[N],an=Math.atan2(L[N][1]-e[1],L[N][0]-e[0]);ctx.arc(e[0],e[1],e[2]/2+grow,an,an-Math.PI,true)}
    for(let i=N;i>=0;i--)ctx.lineTo(...R[i]);const s=sp[0],a0=Math.atan2(R[0][1]-s[1],R[0][0]-s[0]);ctx.arc(s[0],s[1],s[2]/2+grow,a0,a0-Math.PI,true);ctx.closePath()}}}
function skinArm(sp){const s=armShape(sp);ctx.save();ctx.shadowColor='rgba(30,14,10,.6)';ctx.shadowBlur=34;ctx.shadowOffsetY=12;s.d();fill('#e9a585');ctx.restore();
  ctx.save();s.d();ctx.clip();blurred(22,()=>{dline(s.R);stroke('rgba(120,48,36,.7)',58);dline(s.L);stroke('rgba(140,58,42,.6)',46);ctx.beginPath();sp.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0]-p[2]*.1,p[1]-p[2]*.14));stroke('rgba(255,222,198,.75)',44)});ctx.restore();return s}
function sleeve(sp,part){const s=armShape(sp,6,part),N=s.L.length-1,m=sp[Math.round(N*.5)];
  ctx.save();ctx.shadowColor='rgba(10,24,22,.55)';ctx.shadowBlur=24;ctx.shadowOffsetY=8;s.d();fill(lg(m[0]-110,m[1]-90,m[0]+110,m[1]+90,SHIRT));ctx.restore();
  ctx.save();s.d();ctx.clip();blurred(20,()=>{dline(s.R);stroke('rgba(8,30,28,.55)',46);ctx.beginPath();sp.slice(0,N).forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0]-p[2]*.12,p[1]-p[2]*.16));stroke('rgba(206,245,232,.28)',48)});ctx.restore();
  const a=s.L[N],b=s.R[N],t=sp[N],p=sp[N-2],dx=(t[0]-p[0])*1.6,dy=(t[1]-p[1])*1.6;path([a,[(a[0]+b[0])/2+dx,(a[1]+b[1])/2+dy,b[0],b[1]]],false);stroke('#1f3f3a',16);path([a,[(a[0]+b[0])/2+dx,(a[1]+b[1])/2+dy,b[0],b[1]]],false);stroke('#7fb2a1',7)}
function goose(d,x0,y0,w,h,n,a,seed){if(a<=0)return;ctx.save();d();ctx.clip();const r=rng(seed);for(let i=0;i<n;i++){const x=x0+r()*w,y=y0+r()*h,q=3+r()*2.6;
  blob(x+1.6,y+2.4,q,`rgba(140,60,46,${.34*a})`);blob(x,y,q*.8,`rgba(255,222,200,${.75*a})`);path([[x,y-1],[x+3,y-8-r()*5]],false);stroke(`rgba(100,54,34,${.45*a})`,1.3)}ctx.restore()}
/* the rubbing right hand: BACK of the hand to the viewer, wrist at 0,0, fingers toward +x, thumb on top.
   Length about 3/4 of the face, fingers as long as the palm, each one a separate tapered form. */
/* template finger (no nail: its nail shape is the torn one from the nail-biting video) + a healthy nail */
function fingerClean(a,c,b,w0,w1){fingerF(a,c,b,w0,w1,null);const g=fingerGeo(a,c,b,w0,w1,.9),an=Math.atan2(g.t[1],g.t[0]),w=g.w;
  ctx.save();ctx.translate(...g.p);ctx.rotate(an);ctx.beginPath();ctx.roundRect(-w*.78,-w*.54,w*1.38,w*1.08,[w*.34,w*.54,w*.54,w*.34]);
  fill(lg(0,-w*.54,0,w*.54,['#ffe4dc','#f1b7aa','#d8938a']));stroke('rgba(160,80,66,.5)',1.6);
  path([[-w*.4,-w*.26],[w*.28,-w*.28]],false);stroke('rgba(255,255,255,.7)',2.6);ctx.restore()}
function rubFingers(){
  fingerClean([150,58],[236,80],[282,132],44,31);            // little
  fingerClean([92,-34],[128,-118],[214,-118],68,40);         // thumb
  fingerClean([170,30],[292,34],[346,108],50,34);            // ring
  fingerClean([178,-9],[312,-18],[378,60],54,36);            // middle
  fingerClean([170,-48],[288,-68],[362,-6],52,35);           // index
}
/* drawn once, then faded in over the wrist so no seam shows between forearm and hand */
const HANDBACK=(()=>{const L=layer(-40,-100,260,200,2.5,()=>{
  // back of the hand grows out of the forearm: same wrist width and base colour, edges continue the arm's
  const back=()=>path([[-34,-52],[10,-54,44,-72,110,-78],[170,-82,204,-70,204,-48],[212,-34,214,-22,208,-6],[212,10,206,22,200,34],[196,50,186,64,168,70],[140,86,92,78,52,62],[24,52,0,52,-34,52]]);
  back();fill('#e9a585');
  ctx.save();back();ctx.clip();blurred(20,()=>{path([[-110,52],[0,52],[50,62,110,90,200,60]],false);stroke('rgba(120,48,36,.62)',50);path([[-110,-52],[0,-54],[50,-72,110,-80,200,-72]],false);stroke('rgba(140,58,42,.45)',36);path([[-110,-13],[40,-15],[170,-24]],false);stroke('rgba(255,222,198,.75)',40)});
  for(const[x,y]of[[172,-48],[182,-9],[174,30],[154,60]]){soft(x,y,26,17,'255,226,208',.35);soft(x+6,y+21,26,6,'150,66,50',.2)}
  blurred(5,()=>{for(const y of[-48,-9,30]){path([[40,y*.3],[90,y*.6,158,y]],false);stroke('rgba(255,232,214,.2)',10);path([[44,y*.3+12],[96,y*.6+15,158,y+15]],false);stroke('rgba(150,70,54,.1)',8)}});ctx.restore()
});const g=L.c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-in';const f=g.createLinearGradient(6*2.5,0,44*2.5,0);f.addColorStop(0,'rgba(0,0,0,0)');f.addColorStop(1,'#000');g.fillStyle=f;g.fillRect(0,0,L.c.width,L.c.height);return L})();
function rubHand(){rubFingers();put(HANDBACK)}
function torso(t,expr,motion){const sil=()=>path([[-700,-700],[1800,-700],[1800,1040],[700,1056],[800,1090,900,1120,920,1200],[880,1500,830,1750,850,2500],[250,2500],[260,1750,210,1500,175,1200],[190,1120,300,1085,430,1056],[-700,1040]]);
  ctx.save();sil();ctx.clip();person.draw(t,expr,motion);blurred(30,()=>{path([[900,1250],[830,1600],[850,2300]],false);stroke('rgba(6,24,22,.5)',90);path([[205,1250],[260,1600],[245,2300]],false);stroke('rgba(6,24,22,.35)',80)});ctx.restore()}
function outsideCam(t){const k=keys([[TC.out,600,1090,.9],[TC.out+1.3,610,1130,.93],[TC.push-.2,640,1180,.98],[TC.push+.5,900,1520,1.8]],t);return{x:k[0],y:k[1],z:k[2]}}
const world=c=>ctx.setTransform(c.z,0,0,c.z,540-c.x*c.z,800-c.y*c.z);
const toScreen=(c,p)=>[(p[0]-c.x)*c.z+540,(p[1]-c.y)*c.z+800];
function outside(t){
  const cam=outsideCam(t),rz=1+(cam.z-1)*.35;ctx.setTransform(rz,0,0,rz,540-(540+(cam.x-540)*.35)*rz,800-(800+(cam.y-800)*.35)*rz);put(ROOM);
  world(cam);cat(t);
  const shiver=1-.65*ease(seg(t,TC.out+1,TC.out+3.2)),rub=Math.sin((t-TC.out)*TAU*1.9);
  torso(t,{open:.92,gx:3,gy:4,brow:.55*shiver,smile:lerp(.28,-.12,shiver),o:.12*shiver},{tilt:.018+Math.sin(t*34)*.006*shiver,jolt:0});
  const bumps=1-.75*ease(seg(t,TC.out+1.4,TC.push));
  // her/his left arm (screen right) hangs at the side: bare upper arm with goosebumps under a short sleeve
  const L=spine([[844,1180,132],[930,1292,176],[980,1520,170],[990,1760,138],[1008,1930,150],[1030,2300,112],[1040,2700,90]]);
  const s1=skinArm(L);goose(s1.d,880,1380,220,560,190,bumps,7);sleeve(L,.3);
  // right arm bends and crosses the body; the hand rubs the other upper arm
  const dx=rub*8,dy=rub*46,wr=[706+dx,1592+dy];
  const R=spine([[250,1185,132],[176,1320,178],[150,1540,166],[205,1735,158],[390,1735+dy*.25,150],[565,1661+dy*.7,124],[wr[0]-26,wr[1]+11,106],[wr[0],wr[1],104]]);
  const s2=skinArm(R);goose(s2.d,200,1500,540,330,120,bumps*.8,12);sleeve(R,.36);
  ctx.save();ctx.translate(...wr);ctx.rotate(-.42+rub*.02);rubHand();ctx.restore();
  grade()}

const ins=document.createElement('canvas');ins.width=W;ins.height=H;const ictx=ins.getContext('2d');
function offscreen(fn){const m=ctx;ctx=ictx;ctx.save();fn();ctx.restore();ctx=m}
/* growing / shrinking elliptical window: q 0 = tiny at (sx,sy), 1 = full screen */
function portal(sx,sy,q,alpha){if(alpha<=0||q<=0)return;const r=lerp(26,1650,q*q),x=lerp(sx,540,q),y=lerp(sy,880,q),
    s=Math.max(lerp(.25,1,q),Math.min(1,r/460),(x-Math.max(0,x-1.15*r))/540,(Math.min(W,x+1.15*r)-x)/540,(y-Math.max(0,y-r))/880,(Math.min(H,y+r)-y)/1040);
  ctx.setTransform(1,0,0,1,0,0);ctx.save();ctx.globalAlpha=alpha;E(x,y,r*1.15,r);ctx.save();ctx.clip();ctx.translate(x,y);ctx.scale(s,s);ctx.drawImage(ins,-540,-880);ctx.restore();
  E(x,y,r*1.15,r);stroke('rgba(255,200,165,.9)',Math.min(18,r*.07)*(1-q*.7));ctx.restore()}

const T1=2.5,IN=3.45;
const DIVE=[540,1180];
window.render=function(t){
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
  if(t<IN){
    const d=ease(seg(t,T1,IN)),z=(1+.075*ease(seg(t,0,T1)))*(1+1.35*d);
    ctx.save();macro(t,z);ctx.restore();ctx.setTransform(1,0,0,1,0,0);grade();
    if(t>T1){offscreen(()=>{drawSection(t);grade()});portal(DIVE[0],960+(DIVE[1]-960)*z,ease(seg(t,T1,IN)),seg(t,T1,T1+.15))}
  }else if(t<TC.out){drawSection(t);grade()}
  else if(t<TC.out+.85){outside(t);offscreen(()=>{drawSection(t);grade()});const[sx,sy]=toScreen(outsideCam(t),[985,1560]);portal(sx,sy,1-ease(seg(t,TC.out,TC.out+.85)),1-seg(t,TC.out+.7,TC.out+.85))}
  else if(t<TC.macro){
    outside(t);
    if(t>TC.push){offscreen(()=>{macro(t-DUR,1);ctx.setTransform(1,0,0,1,0,0);grade()});const[sx,sy]=toScreen(outsideCam(t),[985,1600]);portal(sx,sy,ease(seg(t,TC.push,TC.macro)),seg(t,TC.push,TC.push+.12))}
  }else{macro(t-DUR,1);ctx.setTransform(1,0,0,1,0,0);grade()}
  ctx.setTransform(1,0,0,1,0,0);captions(t);legal(t);
};
const baseSetWords=setWords;
window.setWords=(w,dur)=>{baseSetWords(w,dur);
  const at=(re,from=0)=>w.find(x=>x.start>=from&&re.test(x.text)).start;
  TC.arr=at(/^arrector/i);TC.cold=at(/^cold/i);TC.sig=at(/^signal/i);TC.con=at(/^contracts/i);
  TC.out=at(/^furry/i)-.35;TC.fur=at(/^furry/i)-.1;TC.macro=dur-1.6;TC.push=dur-2.25};
