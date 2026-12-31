"use strict";
/* Character shots: preset head/torso (S.1.2) + legs, sneakers, arms; hands use the standard finger forms. */
const SHIRT=['#e9967a','#c75e4c','#8c352f','#531b22'];
const PANTS=['#a08c80','#76655c','#4c3f3b','#2b2323'];
const person=characterPreset({clothes:SHIRT,fold:'rgba(90,20,24,.5)',foldLight:'rgba(255,210,190,.35)',glow:'255,224,200',collar:['#7c2a2c','#e08a74']});
const ROOM=layer(-700,-700,2500,4000,.55,()=>{
  ctx.fillStyle=lg(-700,-700,1800,3300,['#c3b7a6','#8a7266','#3c2a2c']);ctx.fillRect(-700,-700,2500,4000);
  blurred(10,()=>{ctx.fillStyle='#efdcc0';ctx.fillRect(-520,20,620,1000);ctx.fillStyle=lg(0,60,0,990,['#a9d9ec','#ffe4b8']);ctx.fillRect(-480,60,540,920);
    for(const[x,y,q]of[[-400,1000,220],[-160,1040,260],[60,960,160]])blob(x,y,q,'#56804e');ctx.fillStyle='#efdcc0';ctx.fillRect(-222,60,24,920);ctx.fillRect(-480,500,540,24);
    ctx.fillStyle='#6e3e2e';ctx.fillRect(1100,760,700,50);ctx.fillStyle='#b9603c';ctx.fillRect(1250,580,170,180);
    for(let i=0;i<12;i++){const a=-1.57+(i-6)*.27;E(1335+Math.cos(a)*140,580+Math.sin(a)*140,130,36,a);fill(i%2?'#66964f':'#3f6c3f')}
    ctx.fillStyle='#57332c';ctx.fillRect(1180,60,300,380);ctx.fillStyle='#e6ac7c';ctx.fillRect(1208,90,244,320)});
  const r=rng(14);for(let i=0;i<60;i++)soft(r()*2500-700,r()*2400-500,50+r()*130,50+r()*130,'255,224,176',.2)});
function floor(off){ctx.fillStyle=lg(0,2450,0,3300,['#a9714c','#7a4a32','#3f2419']);ctx.fillRect(-700,2430,2500,900);ctx.fillStyle='rgba(255,224,190,.4)';ctx.fillRect(-700,2430,2500,9);
  for(const y of[2540,2700,2920])path([[-700,y],[1800,y]],false),stroke('rgba(60,30,18,.4)',4);
  for(let i=0;i<12;i++){const x=((i*260+off)%3120+3120)%3120-900;path([[x,2440],[x-230,3300]],false);stroke('rgba(60,30,18,.35)',4)}}
/* tapered clothed limb segment along a quadratic */
function limb(a,c,b,w0,w1,col,fold=true){
  const L=[],R=[];for(let i=0;i<=20;i++){const g=fingerGeo(a,c,b,w0,w1,i/20),w=lerp(w0,w1,i/20)/2;L.push([g.p[0]+g.n[0]*w,g.p[1]+g.n[1]*w]);R.push([g.p[0]-g.n[0]*w,g.p[1]-g.n[1]*w])}
  const s0=fingerGeo(a,c,b,w0,w1,0),e=fingerGeo(a,c,b,w0,w1,1),m=fingerGeo(a,c,b,w0,w1,.5),a0=Math.atan2(s0.n[1],s0.n[0]),a1=Math.atan2(e.n[1],e.n[0]);
  const d=()=>{ctx.beginPath();L.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...p));ctx.arc(e.p[0],e.p[1],w1/2,a1,a1-Math.PI,true);for(let i=20;i>=0;i--)ctx.lineTo(...R[i]);ctx.arc(s0.p[0],s0.p[1],w0/2,a0-Math.PI,a0-TAU,true);ctx.closePath()};
  const k=Math.max(w0,w1)/2;let n=m.n;if(n[0]*-.6+n[1]*-.8<0)n=[-n[0],-n[1]];
  ctx.save();ctx.shadowColor='rgba(30,8,8,.55)';ctx.shadowBlur=30;ctx.shadowOffsetY=12;d();fill(lg(m.p[0]+n[0]*k,m.p[1]+n[1]*k,m.p[0]-n[0]*k,m.p[1]-n[1]*k,col));ctx.restore();
  if(fold){ctx.save();d();ctx.clip();blurred(6,()=>{for(const u of[.12,.55,.88]){const g=fingerGeo(a,c,b,w0,w1,u),q=lerp(w0,w1,u)/2;path([[g.p[0]+g.n[0]*q,g.p[1]+g.n[1]*q],[g.p[0]+g.t[0]*44,g.p[1]+g.t[1]*44,g.p[0]-g.n[0]*q*.5,g.p[1]-g.n[1]*q*.5]],false);stroke('rgba(20,8,8,.16)',20)}
      ctx.beginPath();for(let i=2;i<=18;i++){const g=fingerGeo(a,c,b,w0,w1,i/20),q=lerp(w0,w1,i/20)/2;let v=g.n;if(v[1]>0)v=[-v[0],-v[1]];ctx[i>2?'lineTo':'moveTo'](g.p[0]+v[0]*q*.45,g.p[1]+v[1]*q*.45)}stroke('rgba(255,236,220,.14)',30)});ctx.restore()}
}
/* sneaker: ankle at 0,0, toe towards -x */
function shoe(x,y,a){ctx.save();ctx.translate(x,y);ctx.rotate(a);
  const up=()=>path([[58,-42],[92,0,96,52,82,78],[-175,82],[-222,70,-214,26,-170,14],[-110,0,-70,-22,-52,-52],[-10,-66,30,-62,58,-42]]);
  shadowFill(up,lg(-60,-60,0,100,['#fffaf2','#ece2d6','#b9aaa2']));
  path([[-214,66],[-200,102,-150,104,-60,102],[60,104,104,96,84,70],[-214,66]]);fill(lg(0,66,0,104,['#f08a6a','#b24a38']));
  for(let i=0;i<4;i++){path([[-96+i*24,-8-i*11],[-62+i*24,14-i*11]],false);stroke('#c96c56',9)}
  path([[-175,78],[-150,30,-100,30,-70,78]],false);stroke('rgba(150,128,118,.55)',5);ctx.restore()}
/* relaxed hand, back to the viewer: four separate fingers + thumb; wrist at x,y, pointing along angle a */
function restHand(x,y,a,s,flip=1){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(s*flip,s);
  fingerF([-38,32],[-78,52],[-80,96],34,24,null);
  for(const[fx,l,w]of[[36,62,22],[13,84,25],[-12,92,26],[-36,80,25]])fingerF([fx,58],[fx*1.12,58+l*.55],[fx*1.08,58+l],w+2,w-3,null);
  const palm=()=>path([[-34,-14],[34,-14],[54,20,54,56,46,74],[24,62,10,86,-2,76],[-16,66,-30,88,-46,70],[-58,46,-52,14,-34,-14]]);
  ctx.save();ctx.shadowColor='rgba(70,16,12,.35)';ctx.shadowBlur=8;palm();fill(SKING(-50,0,60,70));ctx.restore();soft(0,30,36,32,'255,222,200',.6);ctx.restore()}
function arm(sh,el,wr){limb(sh,[(sh[0]+el[0])/2,(sh[1]+el[1])/2],el,150,112,SHIRT,false);limb(el,[(el[0]+wr[0])/2,(el[1]+wr[1])/2],wr,112,78,SHIRT)}
function hips(){const d=()=>path([[255,1690],[870,1690],[910,1760,900,1860,820,1900],[640,1950,420,1930,300,1880],[240,1830,235,1750,255,1690]]);
  shadowFill(d,lg(300,1700,800,1950,PANTS));path([[262,1700],[862,1700]],false);stroke('#2b1c1a',26);E(560,1700,26,18);fill('#d9b870')}
/* preset head and torso, trimmed to a tapered waist so the arms form the sides */
function upper(t,expr,motion){const sil=()=>path([[-700,-700],[1800,-700],[1800,1040],[700,1060],[840,1110,930,1150,930,1280],[920,1420,850,1580,850,1770],[280,1770],[280,1580,215,1420,205,1280],[210,1150,290,1110,430,1060],[-700,1040]]);
  ctx.save();sil();ctx.clip();person.draw(t,expr,motion);soft(930,1500,150,420,'60,12,14',.55);soft(200,1500,130,420,'60,12,14',.3);
  blurred(12,()=>{path([[410,1520],[500,1560,640,1560,720,1525]],false);stroke('rgba(90,22,22,.4)',20);path([[350,1660],[480,1700,660,1700,790,1665]],false);stroke('rgba(90,22,22,.35)',18)});ctx.restore()}
function chair(){const w=['#c98d5c','#97603c','#64391f','#3f2213'];
  for(const x of[520,1010])limb([x,1900],[x,2200],[x+14,2560],48,40,w,false);
  limb([1030,1100],[1055,1500],[1010,1950],56,56,w,false);limb([930,1150],[960,1500],[940,1900],34,34,w,false);limb([800,1110],[920,1090],[1032,1108],70,60,w,false);
  limb([300,1915],[650,1935],[1050,1905],76,76,w,false)}
const ANKLE=[125,2140],KNEE=[315,1745];
function numbWaves(t,x,y,a){if(a<=0)return;ctx.save();ctx.globalCompositeOperation='lighter';soft(x,y,230,200,'56,150,255',.3*a*(.75+.25*Math.sin(t*12)));soft(x,y,130,110,'255,190,60',.18*a);
  for(let i=0;i<3;i++){const k=(t*1.4+i/3)%1;E(x,y,80+k*240,70+k*210);stroke(i%2?`rgba(255,200,70,${(1-k)*a})`:`rgba(80,180,255,${(1-k)*a})`,14*(1-k)+3)}
  const r=rng(1+(t*14|0));for(let i=0;i<10;i++){const an=r()*TAU,d=80+r()*150,px=x+Math.cos(an)*d,py=y+Math.sin(an)*d*.85;path([[px,py],[px+16-r()*32,py-24],[px+6,py-18],[px+20-r()*40,py-50]],false);stroke(i%2?`rgba(255,225,120,${a})`:`rgba(150,215,255,${a})`,5)}ctx.restore()}
function seated(t,expr,motion){
  floor(0);soft(520,2580,620,90,'30,10,4',.55);chair();
  upper(t,expr,motion);
  // supporting leg
  limb([700,1810],[520,1830],[330,1900],250,185,PANTS);limb([320,1910],[300,2200],[360,2500],180,118,PANTS);shoe(368,2540,.02);
  hips();
  // crossed leg on top, its foot dangling
  limb([790,1790],[580,1680],KNEE,255,178,PANTS);
  const wig=Math.sin(t*9)*.03*(1+seg(t,1.6,2.2));
  limb(KNEE,[190,1900],ANKLE,176,112,PANTS);shoe(ANKLE[0]-6,ANKLE[1]+34,-.55+wig);
  arm([270,1240],[180,1570],[360,1650]);restHand(352,1650,-1.15,1.25,1);
  arm([890,1250],[960,1600],[760,1700]);restHand(770,1696,1.35,1.25,-1);
  numbWaves(t,45,2200,.95)}
/* standing and walking towards the viewer */
function pelvis(){const d=()=>path([[290,1700],[840,1700],[870,1800,860,1900,820,1990],[700,2010,620,2010,565,1950],[510,2010,430,2010,310,1990],[270,1900,262,1800,290,1700]]);
  shadowFill(d,lg(300,1700,820,2000,PANTS));path([[292,1712],[838,1712]],false);stroke('#2b1c1a',26);E(565,1712,26,18);fill('#d9b870');
  blurred(8,()=>{path([[565,1740],[560,1850,565,1940,565,1950]],false);stroke('rgba(20,8,8,.35)',14)})}
function walking(t,expr,motion){
  const ph=(t-21.2)*5.4;floor(0);soft(565,2720,430,60,'30,10,4',.55);
  ctx.save();ctx.translate(Math.sin(ph)*12,-Math.abs(Math.cos(ph))*16);
  const leg=(hx,p,side)=>{const up=Math.max(0,Math.sin(p))**2,k=[hx+side*14,2250-up*40],a=[hx+side*20,2640-up*95];
    limb([hx,1850],[hx+side*10,2050],k,235,165,PANTS,false);limb(k,[k[0]+side*12,(k[1]+a[1])/2],a,165,112,PANTS);shoe(a[0]+side*18+22,a[1]+30-up*8,-.12-up*.12)};
  const sw=Math.sin(ph)*28;
  leg(440,ph,-1);leg(690,ph+Math.PI,1);
  upper(t,expr,motion);pelvis();
  arm([265,1225],[185,1590+sw],[190,1950+sw]);restHand(190,1940+sw,.08,1.25,1);
  arm([885,1235],[965,1600-sw],[950,1950-sw]);restHand(950,1940-sw,-.08,1.25,-1);
  ctx.restore()}
const world=c=>ctx.setTransform(c.z,0,0,c.z,540-c.x*c.z,800-c.y*c.z);
function room(cam){const z=.56+(cam.z-.56)*.35;ctx.setTransform(z,0,0,z,540-(540+(cam.x-540)*.4)*z,800-(1100+(cam.y-1100)*.4)*z);put(ROOM)}
function shadowFill(d,g,a=.45){ctx.save();ctx.shadowColor=`rgba(50,10,12,${a})`;ctx.shadowBlur=22;ctx.shadowOffsetY=8;d();fill(g);ctx.restore()}

const ins=document.createElement('canvas');ins.width=W;ins.height=H;const ictx=ins.getContext('2d');
function inside(t){const m=ctx;ctx=ictx;ctx.save();renderInside(t);ctx.restore();ctx=m}
function portal(x,y,r,cx,cy,s,a){if(a<=0||r<=0)return;ctx.setTransform(1,0,0,1,0,0);ctx.save();ctx.globalAlpha=a;E(x,y,r,r*1.15);ctx.save();ctx.clip();ctx.translate(cx,cy);ctx.scale(s,s);ctx.drawImage(ins,-540,-800);ctx.restore();
  E(x,y,r,r*1.15);stroke('rgba(255,214,184,.95)',Math.min(16,r*.08));ctx.restore()}
const IN0=2.5,IN1=3.35,OUT0=21.25,OUT1=21.95;
function opening(t){
  const dive=seg(t,IN0,IN1);
  let z=.7+.05*ease(seg(t,0,IN0))+.04*spring(t-1.9,9,.7),x=lerp(505,470,ease(seg(t,0,2.3))),y=lerp(1130,1180,ease(seg(t,0,2.3)));
  if(dive>0){z*=Math.pow(9,ease(dive));const q=ease(seg(t,IN0,IN0+.6));x=lerp(x,KNEE[0],q);y=lerp(y,KNEE[1],q)}
  const jolt=t>1.85?Math.exp(-(t-1.85)*6)*Math.sin((t-1.85)*30):0,cam={x:x+Math.sin(t*2.1)*7,y:y+jolt*22,z};
  room(cam);world(cam);seated(t,{open:t<1.85?.85:1.12,gx:-5,gy:5,brow:.35+.45*spring(t-1.85,14,.6),smile:-.15,o:.2+.35*spring(t-1.85,14,.6)},{jolt:jolt*.35,tilt:-.045+.01*Math.sin(t*3)});grade();
  if(dive>0){inside(t);const q=ease(seg(t,IN0+.05,IN1)),sx=(KNEE[0]-cam.x)*cam.z+540,sy=(KNEE[1]-cam.y)*cam.z+800,r=lerp(46,1500,q*q);
    portal(sx,sy,r,lerp(sx,540,q),lerp(sy,800,q),Math.max(lerp(.3,1,q),Math.min(1,r/520)),lerp(0,.7,seg(t,IN0,IN0+.2))+.3*seg(t,IN0+.2,IN0+.5));
    const f=ease(seg(t,IN1-.15,IN1));if(f>0){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=f;ctx.drawImage(ins,0,0);ctx.globalAlpha=1}}
}
function closing(t){
  const u=ease(seg(t,OUT0,OUT1)),T=[455,2250];
  const z=lerp(1.4,.66,u)+.035*ease(seg(t,OUT1,DUR)),cam={x:lerp(T[0],525,u)+Math.sin(t*2.1)*5,y:lerp(T[1],1330,u),z};
  const sm=ease(seg(t,21.8,22.6)),blink=1-gauss((t-23.1)/.07);
  room(cam);world(cam);walking(t,{open:.95*blink,gx:-3,gy:1,brow:.2*sm,smile:lerp(.2,.95,sm),o:0},{jolt:0,tilt:-.015+.012*Math.sin(t*5.4)});
  if(t<22.6)numbWaves(t,440,2660,.35*(1-seg(t,21.8,22.6)));grade();
  if(u<1){inside(Math.min(t,OUT0+.4));const q=ease(seg(t,OUT0,OUT1-.05)),sx=(T[0]-cam.x)*cam.z+540,sy=(T[1]-cam.y)*cam.z+800,r=lerp(1500,30,q);
    portal(sx,sy,r,lerp(540,sx,q),lerp(800,sy,q),Math.min(1,r/520),1-seg(t,OUT1-.3,OUT1-.04))}
}
window.render=function(t){
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
  if(t<IN1)opening(t);else if(t<OUT0){inside(t);ctx.drawImage(ins,0,0)}else closing(t);
  ctx.setTransform(1,0,0,1,0,0);captions(t);legal(t);
};
window.setWords=setWords;window.EVENTS=[];
