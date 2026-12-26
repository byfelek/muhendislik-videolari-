"use strict";
/* Full-screen layered skin section. World: skin surface at y=0, mouthparts at x=540. */
const FX=540;
/* how far the fragment has been carried up by skin renewal */
const rise=t=>110*ease(seg(t,16.3,17.9))+280*ease(seg(t,17.8,19.2));
const redness=t=>seg(t,4.3,7)*(1-.75*seg(t,17.5,19.6));
const bump=t=>26*ease(seg(t,6,8.5))+80*ease(seg(t,15.6,17.6))-92*ease(seg(t,19.15,19.6));
const surf=(x,t)=>-bump(t)*gauss((x-FX)/190)+Math.sin(x/61)*7+Math.sin(x/23)*3
  +26*gauss((x-FX)/44)*(1-seg(t,19,19.6));

/* ---------- cached deep layers: dermis, fat, muscle ---------- */
function vesselPath(p){path(p,false)}
const ART=[[-500,640],[-150,560,60,760,250,600],[420,470,560,720,760,640],[950,560,1150,700,1600,600]];
const VEIN=[[-500,790],[-100,860,120,690,330,760],[540,850,700,740,880,800],[1100,880,1350,740,1600,780]];
const CAPS=[[[250,600],[270,470,230,380,300,330],[360,290,390,380,350,430],[320,500,330,640,330,760]],
  [[760,640],[780,520,720,400,790,340],[860,300,870,420,830,480],[800,560,880,700,880,800]],
  [[60,700],[90,520,40,420,110,340],[170,300,180,430,140,520],[100,620,130,720,120,780]],
  [[1020,660],[1000,500,1060,380,990,340],[930,320,920,420,950,500],[990,620,940,720,880,800]]];
const NERVES=[[[1500,880],[1100,820,900,900,820,720],[760,560,700,520,720,400]],[[-400,900],[0,840,150,920,190,720],[220,560,180,470,200,380]],[[820,720],[880,600,960,560,940,420]],[[190,720],[260,640,400,620,420,480]]];
const DEEP=layer(-500,150,2100,2200,1.25,()=>{
  const r=rng(11);
  ctx.fillStyle=lg(0,150,0,1000,['#f39d94','#e2797c','#c45766','#a83f52']);ctx.fillRect(-500,150,2100,900);
  for(let i=0;i<520;i++){const x=-500+r()*2100,y=240+r()*720,l=70+r()*200,a=(r()-.5)*1.1,w=7+r()*18;
    const p=()=>path([[x,y],[x+Math.cos(a)*l*.3,y+Math.sin(a)*l*.3-30,x+Math.cos(a)*l*.7,y+Math.sin(a)*l*.7+30,x+Math.cos(a)*l,y+Math.sin(a)*l]],false);
    p();stroke(i%3?'rgba(150,40,62,.45)':'rgba(255,198,180,.5)',w);ctx.save();ctx.translate(-2,-w*.22);p();stroke('rgba(255,224,208,.30)',w*.28);ctx.restore()}
  for(let i=0;i<260;i++){const x=-500+r()*2100,y=300+r()*640;E(x,y,9+r()*9,5+r()*4,r()*3);fill('rgba(120,40,110,.55)')}
  // fat lobules
  ctx.fillStyle='#b9741f';ctx.fillRect(-500,980,2100,500);
  for(let row=0;row<6;row++)for(let i=0;i<22;i++){const x=-500+i*100+(row%2)*50+(r()-.5)*40,y=960+row*80+(r()-.5)*30,q=52+r()*22;
    blob(x,y+6,q+4,'rgba(130,70,10,.8)');blob(x,y,q,rad(x-q*.35,y-q*.4,3,q*1.35,['#fff3b8','#f6cb4c','#d6971f','#a86410']));blob(x-q*.34,y-q*.38,q*.16,'rgba(255,255,235,.9)')}
  // fascia + striated muscle
  ctx.fillStyle=lg(0,1400,0,1470,['#f8e2c8','#c98a74']);path([[-500,1420],[0,1390,500,1460,1600,1405],[1600,1480],[900,1500,300,1440,-500,1490]]);ctx.fill();
  ctx.fillStyle=lg(0,1470,0,2350,['#c9453a','#8a2226','#4e1018']);ctx.fillRect(-500,1470,2100,900);
  for(let y=1500;y<2350;y+=74){path([[-500,y],[0,y-40,600,y+50,1600,y-10]],false);stroke('#7b1a22',68);ctx.save();ctx.translate(0,-7);path([[-500,y],[0,y-40,600,y+50,1600,y-10]],false);stroke('#d65646',44);ctx.restore();
    ctx.save();ctx.translate(0,-19);path([[-500,y],[0,y-40,600,y+50,1600,y-10]],false);stroke('rgba(255,170,140,.6)',9);ctx.restore()}
  for(let x=-500;x<1600;x+=26){ctx.beginPath();ctx.moveTo(x,1490);ctx.lineTo(x+40,2350);stroke('rgba(70,8,14,.22)',7)}
  // vessels
  const tube=(p,w,d,m,h)=>{vesselPath(p);stroke(d,w+8);vesselPath(p);stroke(m,w);ctx.save();ctx.translate(-w*.1,-w*.2);vesselPath(p);stroke(h,w*.28);ctx.restore()};
  for(const c of CAPS)tube(c,30,'#520a18','#d0203e','rgba(255,170,170,.85)');
  tube(VEIN,54,'#0c1a4e','#2a55cf','rgba(180,205,255,.85)');tube(ART,58,'#4d0712','#d4143a','rgba(255,165,165,.9)');
  // gold nerves with endings
  for(const n of NERVES){tube(n,13,'#7a4a06','#eeb82c','rgba(255,246,185,.95)');const e=n.at(-1),x=e.at(-2),y=e.at(-1);
    for(let k=0;k<5;k++){const a=-Math.PI/2+(k-2)*.55;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+Math.cos(a)*22,y+Math.sin(a)*22-6,x+Math.cos(a)*48,y+Math.sin(a)*48);stroke('#e7ae26',6);blob(x+Math.cos(a)*48,y+Math.sin(a)*48,8,'#ffe27a')}}
  soft(540,2100,1100,600,'30,0,8',.6);
});
const SKY=layer(0,0,W,H,.5,()=>{ctx.fillStyle=lg(0,0,0,1000,['#6b3340','#a65a48','#d99a70']);ctx.fillRect(0,0,W,H);const r=rng(3);
  for(let i=0;i<60;i++)soft(r()*W,r()*900,40+r()*120,40+r()*120,i%2?'255,224,170':'140,40,50',.22)});

/* flowing red cells along vessel curves */
function bez(p,u){const n=p.length-1,i=Math.min(n-1,u*n|0),f=u*n-i,a=p[i].slice(-2),s=p[i+1],m=1-f;
  return[0,1].map(d=>m*m*m*a[d]+3*m*m*f*s[d]+3*m*f*f*s[2+d]+f*f*f*s[4+d])}
function cells(t){const run=(p,n,q,sp,c)=>{for(let i=0;i<n;i++){const u=((i/n+t*sp)%1+1)%1,[x,y]=bez(p,u),[x2,y2]=bez(p,Math.min(.999,u+.004)),a=Math.atan2(y2-y,x2-x);
      E(x,y,q,q*.66,a);fill(c);E(x,y,q*.45,q*.28,a);fill('rgba(90,0,20,.55)')}};
  run(ART,56,15,.045,'#ff5a6a');run(VEIN,50,14,-.035,'#7f93ee');CAPS.forEach((c,k)=>run(c,16,9,.09+k*.006,'#ff7a86'))}

/* ---------- live epidermis ---------- */
const EPI=(()=>{const r=rng(5),a=[];for(let row=0;row<5;row++)for(let x=-500;x<1600;x+=54){a.push({x:x+(row%2)*27+(r()-.5)*14,row,j:r(),k:r()})}return a})();
const basal=x=>255+Math.sin(x/47)*38+Math.sin(x/97+1)*14;
function epidermis(t){
  const line=(off,fn)=>{for(let x=-500;x<=1600;x+=20)ctx.lineTo(x,fn(x)+off)};
  const g=()=>{ctx.beginPath();line(0,x=>surf(x,t));for(let x=1600;x>=-500;x-=20)ctx.lineTo(x,basal(x));ctx.closePath()};
  g();fill(lg(0,-40,0,280,['#f7c9a8','#efa98c','#e58a80','#c9606a']));
  ctx.save();g();ctx.clip();
  const up=rise(t);
  for(const c of EPI){const near=gauss((c.x-FX)/190);
    // renewing cells stream upward under the fragment
    const v=((c.row/5-(up/260)*near)%1+1)%1,top=surf(c.x,t)+44,y=lerp(top,basal(c.x)-24,v)+Math.sin(t*1.7+c.j*9)*2;
    const rx=lerp(36,22,v),ry=lerp(12,28,v);E(c.x,y,rx,ry);fill(rad(c.x-rx*.3,y-ry*.4,1,rx*1.2,['#ffd9c4','#f2a793','#d8756f']));stroke('rgba(150,52,66,.55)',3);
    E(c.x+(c.k-.5)*8,y,lerp(9,11,v),lerp(3,13,v));fill('rgba(135,50,115,.8)')}
  ctx.restore();
  // flaky stratum corneum
  for(const[off,c,w]of[[10,'#b96f52',30],[5,'#f5cfae',20],[-2,'rgba(255,238,214,.9)',5]]){ctx.beginPath();line(off,x=>surf(x,t));stroke(c,w)}
  for(let x=-480;x<1580;x+=62){const y=surf(x,t)+14;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+30,y+10,x+64,y-6);stroke('rgba(255,224,196,.75)',6)}
  ctx.beginPath();line(0,basal);stroke('#8e2f48',9);ctx.beginPath();line(-12,basal);stroke('rgba(255,190,190,.5)',4);
  // fine hairs
  for(const hx of[-120,170,930,1240]){const y=surf(hx,t);ctx.beginPath();ctx.moveTo(hx,y+120);ctx.quadraticCurveTo(hx+4,y-60,hx+80+Math.sin(t*1.3+hx)*8,y-240);stroke('#4a2a20',8);stroke('rgba(150,100,70,.8)',3)}
}

/* ---------- barbed mouthparts ---------- */
function mouthparts(t){
  const tug=win(t,3.5,5.1,.25)*Math.sin((t-3.5)*TAU*1.5),dy=-rise(t)-Math.max(0,tug)*14,out=ease(seg(t,19.15,19.65));
  ctx.save();ctx.translate(FX+Math.sin(t*2)*1.5+out*170,dy-out*230+out*out*90);ctx.rotate(out*1.7+tug*.015);
  soft(0,210,120,280,'60,0,20',.45);
  // two slim chelicerae beside the hypostome
  for(const s of[-1,1]){path([[s*26,20],[s*44,120,s*34,220,s*16,300]],false);stroke('#3a1a0c',17);stroke('#8a4a20',10);stroke('rgba(255,200,130,.7)',3)}
  const body=()=>path([[-34,22],[-18,2],[-8,20],[4,-6],[14,16],[30,4],[36,30],[38,160,30,300,6,398],[0,410,-6,398],[-30,300,-38,160,-34,22]]);
  // recurved barbs: every tooth points back toward the surface
  for(let i=0;i<8;i++)for(const s of[-1,1]){const y=80+i*40+(s>0?14:0),w=36-i*2.6,len=34-i*1.6;
    ctx.beginPath();ctx.moveTo(s*(w-10),y+22);ctx.quadraticCurveTo(s*(w+len*.7),y+8,s*(w+len),y-24);ctx.quadraticCurveTo(s*(w+6),y-4,s*(w-10),y-8);ctx.closePath();
    fill(lg(s*w,y,s*(w+len),y-24,['#7a3c18','#c2772e']));stroke('#2c1208',4)}
  body();fill(lg(-38,0,38,0,['#2e1408','#8d4a1e','#e0a25a','#7a3a16','#2a1006']));stroke('#2a1006',5);
  ctx.save();body();ctx.clip();for(let i=0;i<9;i++){ctx.beginPath();ctx.moveTo(-40,60+i*38);ctx.quadraticCurveTo(0,82+i*38,40,60+i*38);stroke('rgba(40,14,4,.55)',6)}
  path([[-12,30],[-16,160,-10,280,-2,380]],false);stroke('rgba(255,224,170,.65)',9);ctx.restore();
  ctx.restore();
  // tissue gripped by the barbs
  if(tug){for(const s of[-1,1])for(let i=0;i<4;i++){const y=140+i*75+dy;ctx.beginPath();ctx.moveTo(FX+s*62,y-8);ctx.quadraticCurveTo(FX+s*110,y+6+tug*14,FX+s*165,y+24);stroke(`rgba(255,215,205,${Math.abs(tug)*.85})`,7)}}
}

/* ---------- white blood cells ---------- */
const WBC=(()=>{const r=rng(77),a=[];for(let i=0;i<18;i++){const src=CAPS[i%2],u=.28+r()*.36,[sx,sy]=bez(src,u),an=i/18*TAU+.3;
  a.push({sx,sy,an,t0:10.35+i*.17+r()*.25,dur:2.6+r()*1.4,q:34+r()*9,j:r()*9,cx:(r()-.5)*200,cy:(r()-.5)*160})}
  // assign ring slots by side so cells do not cross the fragment
  const L=a.filter(c=>c.sx<FX),R=a.filter(c=>c.sx>=FX);
  L.forEach((c,i)=>c.an=Math.PI*(.56+.9*i/Math.max(1,L.length-1)));R.forEach((c,i)=>c.an=Math.PI*(-.44+.9*i/Math.max(1,R.length-1)));return a})();
function leukocyte(x,y,q,t,j,ang,stretch){
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.scale(1+stretch,1-stretch*.45);
  soft(8,14,q*1.5,q*1.5,'60,0,20',.4);
  ctx.beginPath();for(let i=0;i<=24;i++){const a=i/24*TAU,m=q*(1+.13*Math.sin(a*3+t*4+j)+.08*Math.sin(a*5-t*3+j*2));ctx[i?'lineTo':'moveTo'](Math.cos(a)*m,Math.sin(a)*m)}
  ctx.closePath();fill(rad(-q*.35,-q*.4,2,q*1.35,['#ffffff','#eef2ff','#b9c4ea','#7f8ac0']));stroke('rgba(90,100,170,.9)',3.5);
  for(const[dx,dy,s]of[[-.28,-.05,.34],[.12,-.24,.3],[.24,.2,.33]]){E(dx*q,dy*q,s*q,s*q*.85,j);fill(rad(dx*q-4,dy*q-4,1,s*q,['#a87ad0','#5d2f8c']))}
  const r=rng(j*100|0);for(let i=0;i<14;i++)blob((r()-.5)*q*1.4,(r()-.5)*q*1.4,2+r()*2,'rgba(150,110,190,.7)');
  E(-q*.42,-q*.48,q*.2,q*.11,-.7);fill('rgba(255,255,255,.95)');ctx.restore()}
function immune(t){
  // the shell only wraps the part still buried: white cells stay under the skin surface
  const top=Math.max(surf(FX,t)+62,-rise(t)-40),bot=Math.max(top+130,440-rise(t)),cy=(top+bot)/2,hy=(bot-top)/2;
  // protective capsule and fluid around the fragment
  const k=ease(seg(t,14.3,16.2))*(1-seg(t,19.15,19.6));
  if(k>0){soft(FX,cy,210,hy+50,'255,236,170',.5*k);
    ctx.beginPath();for(let i=0;i<=48;i++){const a=i/48*TAU,m=1+.04*Math.sin(a*6+t*2.4);ctx[i?'lineTo':'moveTo'](FX+Math.cos(a)*128*m,cy+Math.sin(a)*hy*m)}ctx.closePath();
    ctx.save();ctx.globalAlpha=k;fill('rgba(255,244,205,.20)');stroke('rgba(255,232,190,.95)',17);stroke('rgba(214,120,110,.9)',6);
    ctx.setLineDash([26,20]);ctx.lineDashOffset=-t*30;stroke('rgba(255,255,240,.95)',4);ctx.restore()}
  const loose=seg(t,19.2,19.9);ctx.save();ctx.globalAlpha=1-ease(seg(t,19.25,19.65));
  for(const c of WBC){const p=ease(seg(t,c.t0,c.t0+c.dur));if(t<c.t0-.4)continue;
    const born=seg(t,c.t0-.4,c.t0+.25);
    const tx=FX+Math.cos(c.an)*(140+loose*90)+Math.sin(t*2+c.j)*5,ty=cy+Math.sin(c.an)*(hy+8+loose*50)+Math.cos(t*2.3+c.j)*5;
    const x=(1-p)*(1-p)*c.sx+2*p*(1-p)*((c.sx+tx)/2+c.cx)+p*p*tx,y=(1-p)*(1-p)*c.sy+2*p*(1-p)*((c.sy+ty)/2+c.cy)+p*p*ty;
    const settled=seg(p,.85,1),ang=settled>0?lerp(Math.atan2(ty-c.sy,tx-c.sx),c.an+Math.PI/2,settled):Math.atan2(ty-c.sy,tx-c.sx);
    // squeezing through the vessel wall first, then crawling
    leukocyte(x,y,c.q*born,t,c.j,ang,.55*(1-seg(t,c.t0,c.t0+.7))+.14*Math.sin(t*5+c.j)*(1-settled)+.12*settled)}
  ctx.restore();
}

const ICAM=[[2.5,540,210,1.45],[3.4,540,230,1.6],[4.9,545,250,1.85],[5.6,540,400,1.25],[7.6,520,470,1.38],[9.4,540,330,1.3],[10.4,330,520,2.05],[12.0,400,450,1.7],[13.6,560,320,1.45],[14.9,540,260,1.75],[16.2,540,150,1.55],[17.8,540,40,1.5],[19.0,545,-40,1.65],[19.6,560,-60,1.55],[22,560,-60,1.55]];
function renderInside(t){
  let[x,y,z]=keys(ICAM,t);z*=1+.018*Math.sin(t*2.1);x+=Math.sin(t*1.3)*7;y+=Math.cos(t*1.7)*6;
  const sy=800;
  ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(SKY.c,0,0,W,H);
  ctx.setTransform(z,0,0,z,540-x*z,sy-y*z);
  put(DEEP);
  cells(t);
  epidermis(t);
  // local redness and dilated capillaries
  const red=redness(t),pulse=1+.12*Math.sin(t*TAU*1.15);
  if(red>0){soft(FX,190,430*pulse,360*pulse,'228,18,40',.5*red);soft(FX,30,230,130,'255,40,50',.4*red);
    for(const c of[CAPS[0],CAPS[1]]){path(c,false);stroke(`rgba(255,70,80,${.3*red*pulse})`,52)}}
  // the puncture canal left behind
  const heal=seg(t,17.6,19.6);
  if(heal<1){path([[FX-48,surf(FX-48,t)],[FX-34,90,FX-44,250-rise(t),FX,450-rise(t)],[FX+44,250-rise(t),FX+34,90,FX+48,surf(FX+48,t)]]);fill(`rgba(92,16,30,${.75*(1-heal)})`)}
  immune(t);
  mouthparts(t);
  // interstitial fluid specks
  const r=rng(9);for(let i=0;i<110;i++){const px=-200+r()*1500+Math.sin(t*1.4+i)*22,py=120+r()*820+Math.cos(t*1.9+i*2)*18,q=2+r()*5;blob(px,py,q,'rgba(255,228,214,.45)');blob(px-q*.3,py-q*.3,q*.35,'rgba(255,255,255,.8)')}
  const s=rng(4);for(let i=0;i<28;i++){const u=(s()+t*(.05+s()*.06))%1,px=-100+s()*1280;blob(px+Math.sin(t+i)*30,-60-u*520,2+s()*3,`rgba(255,236,200,${.55*(1-u)})`)}
  // skin flakes leaving with the fragment
  const a=t-19.15;if(a>0){const f=rng(61);for(let i=0;i<22;i++){const vx=(f()-.5)*520,vy=-120-f()*300;E(FX+vx*a,surf(FX,t)+vy*a+260*a*a,9+f()*13,4+f()*5,a*7+i);fill('#f6d2b2');stroke('rgba(160,90,60,.6)',2)}
    const g=seg(t,19.3,19.7);soft(FX,0,150*g+20,90*g+10,'255,246,190',.8*(1-seg(t,19.6,20.2)))}
  grade();
}
