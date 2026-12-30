"use strict";
/* Character shots: approved preset (S.1.2); the hands are mitten-like (joined curved fingers) plus the one finger being pulled. */
const ROOM=layer(-400,-200,1900,2400,.6,()=>{
  ctx.fillStyle=lg(-400,-200,1500,2200,['#9db6b4','#5f7a80','#2e3c48']);ctx.fillRect(-400,-200,1900,2400);
  blurred(9,()=>{ctx.fillStyle='#e8ddc6';ctx.fillRect(770,100,330,560);ctx.fillStyle=lg(0,120,0,640,['#b8e0ee','#ffe6ba']);ctx.fillRect(795,125,280,510);
    for(const[x,y,q]of[[800,650,120],[960,690,140],[1080,610,80]])blob(x,y,q,'#5a8452');ctx.fillStyle='#e8ddc6';ctx.fillRect(927,125,16,510);ctx.fillRect(795,370,280,16);
    ctx.fillStyle='#754230';ctx.fillRect(-260,520,520,38);ctx.fillStyle='#b9603c';ctx.fillRect(40,420,110,100);
    for(let i=0;i<10;i++){const a=-1.57+(i-5)*.3;E(95+Math.cos(a)*85,420+Math.sin(a)*85,76,22,a);fill(i%2?'#6a9a54':'#416e42')}});
  const r=rng(14);for(let i=0;i<30;i++)soft(r()*1400-150,r()*1700,30+r()*80,30+r()*80,'255,224,176',.22)});
const person=characterPreset({clothes:['#e9967a','#cc5f4e','#8f3430','#541c24'],fold:'rgba(90,20,24,.5)',foldLight:'rgba(255,210,190,.35)',glow:'255,224,200',collar:['#7c2a2c','#e08a74']});
const KN=[532,1160],POP0=1.1;
const world=c=>ctx.setTransform(c.z,0,0,c.z,540-c.x*c.z,800-c.y*c.z);
function room(cam){const z=1+(cam.z-1)*.3;ctx.setTransform(z,0,0,z,540-(540+(cam.x-540)*.3)*z,800-(800+(cam.y-800)*.3)*z);put(ROOM)}
const SKIN=['#ffdcc0','#f7bd9a','#e29878','#b46450'];
function limb(d,g){ctx.save();ctx.shadowColor='rgba(40,8,10,.5)';ctx.shadowBlur=26;ctx.shadowOffsetY=12;d();fill(g);ctx.restore()}
function crease(d,w=4){path(d,false);stroke('rgba(150,66,50,.55)',w);ctx.save();ctx.translate(2,5);path(d,false);stroke('rgba(255,226,206,.55)',w*.8);ctx.restore()}
function sleeve(d,a,b){limb(d,lg(a,1350,b,1500,['#e9967a','#cc5f4e','#8f3430','#541c24']))}
/* hand whose index finger is pulled. s = finger stretch in px */
function leftHand(s){
  limb(()=>path([[190,1180],[260,1190,330,1260,350,1300],[260,1420,150,1560,90,1700],[-100,1640],[-40,1500,80,1300,190,1180]]),lg(100,1200,340,1500,SKIN));
  sleeve(()=>path([[175,1400],[270,1460],[150,1620,110,1800,90,2400],[-300,2400],[-200,1800,20,1560,175,1400]]),-100,250);
  // back of the hand with the other fingers curled together underneath
  limb(()=>path([[190,1180],[230,1100,330,1090,450,1112],[500,1130,500,1180,470,1196],[520,1200,535,1250,480,1262],[500,1290,480,1340,420,1335],[370,1360,300,1340,260,1300],[210,1280,180,1230,190,1180]]),lg(250,1090,420,1340,SKIN));
  crease([[330,1196],[380,1205,430,1196,472,1196]]);crease([[320,1250],[370,1268,430,1262,482,1262]]);crease([[310,1302],[350,1318,390,1320,424,1334]],3.5);
  // index finger, stretched by the pull
  limb(()=>path([[390,1106],[450,1122,490,1124,532,1116],[570,1110,610+s,1128,668+s,1134],[706+s,1140,708+s,1190,668+s,1194],[610+s,1200,570,1208,532,1204],[490,1198,450,1200,400,1200]]),lg(540,1100,540,1205,SKIN));
  crease([[522,1130],[514,1150,514,1172,524,1192]]);crease([[548,1132],[542,1150,542,1172,550,1190]],3);
  soft(480,1138,90,18,'255,236,220',.7);
}
/* pinching hand: thumb over the fingertip, joined fingers below */
function rightHand(s,off){
  ctx.save();ctx.translate(s+off*470,off*520);
  limb(()=>path([[860,1150],[960,1240,1080,1420,1200,1640],[1010,1730],[940,1560,840,1380,740,1300]]),lg(780,1150,1060,1450,SKIN));
  sleeve(()=>path([[900,1400],[1040,1320],[1140,1500,1300,1900,1350,2400],[1000,2400],[1010,1900,970,1600,900,1400]]),900,1250);
  limb(()=>path([[640,1190],[680,1184,720,1182,770,1170],[830,1150,900,1190,890,1260],[880,1330,800,1350,720,1330],[650,1330,610,1300,622,1276],[590,1262,596,1230,632,1228],[606,1214,612,1190,640,1190]]),lg(640,1180,840,1340,SKIN));
  crease([[636,1228],[690,1230,740,1240,790,1232]]);crease([[626,1276],[690,1282,740,1290,786,1282]]);
  limb(()=>path([[624,1114],[620,1084,660,1072,700,1082],[760,1070,840,1088,880,1150],[900,1190,860,1230,820,1204],[780,1170,740,1150,690,1150],[650,1150,628,1140,624,1114]]),lg(680,1070,840,1210,SKIN));
  E(646,1108,18,13,.3);fill('rgba(255,224,214,.85)');crease([[760,1120],[782,1140,790,1160,782,1178]],3.5);
  ctx.restore();
}
function ring(t,s){const u=t-s;if(u<0||u>1)return;ctx.save();
  if(u<.14)soft(KN[0],KN[1],190,150,'255,248,220',.95*(1-u/.14));
  for(let i=0;i<3;i++){const k=(u-i*.1)/.7;if(k<=0||k>=1)continue;E(KN[0],KN[1],30+k*330,26+k*260);stroke(`rgba(255,244,200,${1-k})`,18*(1-k)+2);E(KN[0],KN[1],18+k*315,14+k*245);stroke(`rgba(255,130,50,${(1-k)*.9})`,8*(1-k)+1)}
  if(u<.35)for(let i=0;i<8;i++){const a=i/8*TAU+.3,r0=80+u*380;path([[KN[0]+Math.cos(a)*r0,KN[1]+Math.sin(a)*r0*.8],[KN[0]+Math.cos(a)*(r0+60),KN[1]+Math.sin(a)*(r0+60)*.8]],false);stroke(`rgba(255,238,170,${1-u/.35})`,10)}
  ctx.restore()}
function scene(t,cam,expr,motion,fx){room(cam);world(cam);person.draw(t,expr,motion);
  const b=Math.sin(t*2.4)*4;ctx.save();ctx.translate(0,b*.5);
  if(fx.tense>0)soft(KN[0],KN[1],110,80,'255,90,40',.55*fx.tense);
  leftHand(fx.s);rightHand(fx.s,fx.off);
  if(fx.tense>0)soft(KN[0],KN[1],70,52,'255,110,50',.4*fx.tense);
  ring(t,POP0);ring(t,2.04);ctx.restore();grade()}

const ins=document.createElement('canvas');ins.width=W;ins.height=H;const ictx=ins.getContext('2d');
function inside(t){const m=ctx;ctx=ictx;ctx.save();renderInside(t);ctx.restore();ctx=m}
/* X-ray window: the skin turns see-through at the knuckle, the section (turned to match the finger) grows out of it */
function xray(sx,sy,q,a){if(a<=0)return;const r=lerp(46,1500,q*q);ctx.setTransform(1,0,0,1,0,0);ctx.save();ctx.globalAlpha=a;E(sx,sy,r*1.25,r);ctx.save();ctx.clip();
  ctx.translate(lerp(sx,540,q),lerp(sy,800,q));ctx.rotate(-Math.PI/2*(1-ease(q)));const s=Math.max(lerp(.34,1,q),Math.min(1,r/520));ctx.scale(s,s);ctx.drawImage(ins,-540,-800);ctx.restore();
  E(sx,sy,r*1.25,r);stroke('rgba(255,222,200,.9)',Math.min(14,r*.07));ctx.restore()}

const IN0=2.5,IN1=3.4,OUT0=22.25,OUT1=23.15;
function opening(t){
  const dive=seg(t,IN0,IN1),after=t>POP0;
  let z=1.02+.08*ease(seg(t,0,IN0)),x=540,y=lerp(850,880,ease(seg(t,0,2.2)));
  if(dive>0){z*=Math.pow(5,ease(dive));const k=ease(seg(t,IN0,IN0+.6));x=lerp(x,KN[0],k);y=lerp(y,KN[1],k)}
  const sh=t>POP0&&t<POP0+.4?Math.sin(t*85)*(POP0+.4-t)*36:0,cam={x:x+Math.sin(t*2.1)*5,y:y+sh,z};
  const pull=ease(seg(t,-.45,POP0)),s=after?16+26*spring(t-POP0,20,.3):6+22*pull+Math.sin(t*47)*2.5*pull;
  const k=ease(seg(t,POP0,POP0+.3)),j=after?Math.exp(-(t-POP0)*4.5):0;
  scene(t,cam,{open:lerp(.72,1.15,k),gx:lerp(-2,0,k),gy:4,brow:lerp(-.3,.8,k),smile:lerp(-.15,.35,ease(seg(t,1.6,2.3))),o:lerp(.1,.7,k)*(1-ease(seg(t,1.6,2.3)))},
    {jolt:j*.5,tilt:.03*ease(seg(t,0,1))},{s,off:0,tense:after?0:.35+.65*pull});
  if(dive>0){inside(t);const q=ease(seg(t,IN0+.05,IN1)),sx=(KN[0]-cam.x)*cam.z+540,sy=(KN[1]-cam.y)*cam.z+800;
    xray(sx,sy,q,lerp(0,.6,seg(t,IN0,IN0+.2))+.4*seg(t,IN0+.2,IN0+.55));
    const f=ease(seg(t,IN1-.15,IN1));if(f>0){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=f;ctx.drawImage(ins,0,0);ctx.globalAlpha=1}}
}
function closing(t){
  inside(t);
  const u=ease(seg(t,OUT0,OUT1)),again=ease(seg(t,23.95,DUR)),z=lerp(Math.exp(lerp(Math.log(1.45),Math.log(1.05),u)),1.02,again);
  const cam={x:lerp(KN[0],540,u),y:lerp(lerp(1060,870,u),850,again),z},ah=ease(seg(t,22.7,23.4)),blink=1-gauss((t-23.75)/.07);
  const off=ease(seg(t,22.3,23.1))*(1-again);
  scene(t,cam,{open:lerp(.95,.72,again)*blink,gx:-2,gy:3*(again),brow:lerp(.35*ah,-.3,again),smile:lerp(lerp(.2,.85,ah),-.15,again),o:.1*again},
    {jolt:0,tilt:lerp(.02*ah,0,again)},{s:6*again+Math.sin(t*9)*5*(1-again)*ah,off,tense:.35*again});
  const q=1-ease(seg(t,OUT0,OUT1-.05)),sx=(KN[0]-cam.x)*cam.z+540,sy=(KN[1]-cam.y)*cam.z+800;
  xray(sx,sy,q,1-seg(t,OUT1-.3,OUT1));
}
window.render=function(t){
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
  if(t<IN1)opening(t);else if(t<OUT0){inside(t);ctx.drawImage(ins,0,0)}else closing(t);
  ctx.setTransform(1,0,0,1,0,0);captions(t);legal(t);
};
window.EVENTS=[];
window.setWords=setWords;
