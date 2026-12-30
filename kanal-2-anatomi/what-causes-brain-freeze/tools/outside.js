"use strict";
/* Character shots: approved preset (S.1.2), iced drink through a straw, joined-finger hand on the forehead. */
const ROOM=layer(-400,-200,1900,2400,.6,()=>{
  ctx.fillStyle=lg(-400,-200,1500,2200,['#d9ab82','#a4695a','#523038']);ctx.fillRect(-400,-200,1900,2400);
  blurred(9,()=>{ctx.fillStyle='#ecd4b2';ctx.fillRect(-60,120,330,560);ctx.fillStyle=lg(0,140,0,660,['#b8e0ee','#ffe6ba']);ctx.fillRect(-35,145,280,510);
    for(const[x,y,q]of[[0,660,120],[150,690,140],[260,620,80]])blob(x,y,q,'#5a8452');ctx.fillStyle='#ecd4b2';ctx.fillRect(92,145,16,510);ctx.fillRect(-35,390,280,16);
    ctx.fillStyle='#754230';ctx.fillRect(850,520,520,38);ctx.fillStyle='#b9603c';ctx.fillRect(900,420,110,100);
    for(let i=0;i<10;i++){const a=-1.57+(i-5)*.3;E(955+Math.cos(a)*85,420+Math.sin(a)*85,76,22,a);fill(i%2?'#6a9a54':'#416e42')}
    ctx.fillStyle='#5a332c';ctx.fillRect(860,100,180,240);ctx.fillStyle='#e6ac7c';ctx.fillRect(878,118,144,204)});
  const r=rng(14);for(let i=0;i<30;i++)soft(r()*1400-150,r()*1700,30+r()*80,30+r()*80,'255,224,176',.24)});
const person=characterPreset({clothes:['#8fd0c4','#4f9e98','#2c6a6e','#173f48'],fold:'rgba(16,62,70,.5)',foldLight:'rgba(215,250,240,.35)',glow:'220,255,240',collar:['#26575c','#66b0a8']});
const MOUTH=[496,860];
const world=c=>ctx.setTransform(c.z,0,0,c.z,540-c.x*c.z,800-c.y*c.z);
function room(cam){const z=1+(cam.z-1)*.3;ctx.setTransform(z,0,0,z,540-(540+(cam.x-540)*.3)*z,800-(800+(cam.y-800)*.3)*z);put(ROOM)}
function glass(t,straw){
  const x=235,y=1275,h=350;
  ctx.fillStyle=lg(0,1630,0,2300,['#8a5034','#4c2618']);ctx.fillRect(-500,1625,2100,900);ctx.fillStyle='rgba(255,214,170,.5)';ctx.fillRect(-500,1625,2100,9);
  soft(x,y+h+8,170,34,'30,8,4',.6);
  const g=()=>path([[x-125,y],[x+125,y],[x+98,y+h],[x-98,y+h]]);
  if(straw>0){const m=MOUTH,end=[lerp(x+40,m[0],straw),lerp(y-190,m[1]+4,straw)];const d=[[x-20,y+h-40],[x+60,y-30],[x+66,y-90,x+110,y-220,end[0],end[1]]];
    path(d,false);stroke('#f6f2ea',28);path(d,false);stroke('#e2493c',12);
    if(straw>.99&&t<.8){const r=rng(2);for(let i=0;i<5;i++){const u=(i/5+t*1.6)%1,v=1-u,px=v*v*(x+60)+2*v*u*(x+66)+u*u*end[0],p2=v*v*(y-30)+2*v*u*(y-90)+u*u*end[1];blob(px,p2,7,'rgba(255,214,90,.95)')}}}
  ctx.save();g();ctx.clip();ctx.fillStyle=lg(x-125,0,x+125,0,['#c4501e','#f29a34','#ffc457','#c85a20']);ctx.fillRect(x-130,y+44,260,h);
  for(const[i,p]of[[-55,95,.3],[45,120,-.4],[-15,190,.8],[60,230,.1]].entries()){ctx.save();ctx.translate(x+p[0],y+p[1]+Math.sin(t*2.4+i)*6);ctx.rotate(p[2]);ctx.beginPath();ctx.roundRect(-42,-36,84,72,18);fill('rgba(235,250,255,.62)');stroke('rgba(255,255,255,.95)',4);ctx.restore()}
  const r=rng(19);for(let i=0;i<30;i++){const u=(r()+t*(.2+r()*.4))%1;blob(x-90+r()*180,y+h-u*290,3+r()*5,'rgba(255,244,210,.8)')}ctx.restore();
  g();fill('rgba(225,244,255,.2)');stroke('rgba(255,255,255,.9)',7);path([[x-92,y+22],[x-70,y+h-30]],false);stroke('rgba(255,255,255,.6)',17);
  soft(x,y+150,260,250,'190,235,255',.22+.06*Math.sin(t*3));for(let i=0;i<9;i++){const u=(t*.35+i/9)%1;soft(x-100+i*26+Math.sin(t*2+i)*14,y+10-u*140,22+u*34,16+u*26,'235,250,255',.45*(1-u))}
  const q=rng(61);for(let i=0;i<90;i++){const px=x-105+q()*210,py=y+50+((q()*(h-70)+t*(i%7===0?60:2))%(h-70)),s=2+q()*7;blob(px,py,s,'rgba(235,248,255,.5)');blob(px-s*.3,py-s*.3,s*.35,'#fff')}
}
/* wrist, back of hand and joined gently curved fingers; fingertips rest on the forehead */
function hand(k,press){
  if(k<=0)return;ctx.save();ctx.translate(lerp(420,0,k),lerp(760,0,k)-press*6);
  const arm=()=>path([[905,800],[990,900,1085,1150,1200,1500],[960,1600],[920,1300,830,1020,770,850]]);
  ctx.save();ctx.shadowColor='rgba(40,10,10,.45)';ctx.shadowBlur=30;ctx.shadowOffsetY=12;arm();fill(lg(780,900,1080,1100,['#ffd2b0','#eeaa88','#c8765c','#9a4c3e']));
  const h=()=>path([[775,880],[720,760,700,660,682,560],[668,500,640,455,596,430],[560,412,556,380,594,370],[660,352,748,400,796,470],[830,520,868,600,900,650],[936,710,940,780,915,850],[880,900,810,915,775,880]]);
  h();fill(lg(610,520,920,690,['#ffdcc0','#f7bd9a','#e29878','#b46450']));ctx.restore();
  for(const d of[[[612,412],[680,420,736,492,770,600]],[[640,388],[712,392,780,452,822,560]],[[598,440],[650,462,694,520,720,610]]]){path(d,false);stroke('rgba(150,70,54,.55)',4);ctx.translate(-4,5);path(d,false);stroke('rgba(255,226,206,.6)',4);ctx.translate(4,-5)}
  path([[800,860],[740,790,742,700,780,650]],false);stroke('rgba(160,76,58,.35)',5);soft(820,640,70,100,'255,232,212',.6,-.6);
  path([[880,1080],[1010,1040],[1120,1100],[1250,1560],[940,1640]]);fill(lg(890,1100,1200,1300,['#8fd0c4','#4f9e98','#2c6a6e','#173f48']));
  path([[880,1080],[940,1030,1000,1030,1045,1055]],false);stroke('#26575c',34);ctx.restore();
}
function painWave(t,a){
  if(a<=0)return;const x=525,y=465,p=.75+.25*Math.sin(t*19);
  ctx.save();ctx.globalCompositeOperation='source-over';soft(x,y,300,170,'255,40,20',.8*a*p);ctx.globalCompositeOperation='lighter';soft(x,y,170,90,'255,110,20',.55*a*p);
  for(let i=0;i<3;i++){const u=(t*1.8+i/3)%1;ctx.beginPath();ctx.ellipse(x,y,70+u*330,36+u*185,0,Math.PI*.95,Math.PI*2.05);stroke(`rgba(255,${70+50*i},20,${a*(1-u)})`,13*(1-u*.5))}
  for(let i=0;i<7;i++){const an=-Math.PI*.92+i*Math.PI*.14,r0=150+20*Math.sin(t*23+i);path([[x+Math.cos(an)*r0,y+Math.sin(an)*r0*.75],[x+Math.cos(an+.06)*(r0+40),y+Math.sin(an+.06)*(r0+40)*.75],[x+Math.cos(an-.02)*(r0+85),y+Math.sin(an-.02)*(r0+85)*.75]],false);stroke(`rgba(255,170,60,${a})`,8)}
  ctx.restore();
}
function scene(t,cam,expr,motion,fx){room(cam);world(cam);person.draw(t,expr,motion);painWave(t,fx.pain);glass(t,fx.straw);hand(fx.hand,fx.press);
  if(fx.sigh>0){const r=rng(8);for(let i=0;i<14;i++){const u=(t*.8+r())%1;soft(MOUTH[0]-30-u*170,MOUTH[1]+20+(r()-.5)*70+u*30,20+u*40,14+u*30,'255,250,242',.3*fx.sigh*(1-u))}}
  grade()}

const ins=document.createElement('canvas');ins.width=W;ins.height=H;const ictx=ins.getContext('2d');
function inside(t){const m=ctx;ctx=ictx;ctx.save();renderInside(t);ctx.restore();ctx=m}
function portal(x,y,r,cx,cy,s,a){if(a<=0||r<=0)return;ctx.setTransform(1,0,0,1,0,0);ctx.save();ctx.globalAlpha=a;E(x,y,r,r*1.15);ctx.save();ctx.clip();ctx.translate(cx,cy);ctx.scale(s,s);ctx.drawImage(ins,-540,-820);ctx.restore();
  E(x,y,r,r*1.15);stroke('rgba(255,210,180,.95)',Math.min(16,r*.08));ctx.restore()}

const IN0=2.5,IN1=3.3,OUT0=21.7,OUT1=22.6;
function opening(t){
  const pain=ease(seg(t,.6,1.05)),hit=spring(t-.65,22,.55),dive=seg(t,IN0,IN1);
  let z=1.0+.07*ease(seg(t,0,IN0)),x=540,y=lerp(815,790,ease(seg(t,0,2.2)));
  if(dive>0){z*=Math.pow(5.5,ease(dive));const k=ease(seg(t,IN0,IN0+.55));x=lerp(x,MOUTH[0],k);y=lerp(y,MOUTH[1]-20,k)}
  const sh=t>.65&&t<1.05?Math.sin(t*80)*(1.05-t)*30:0;
  const cam={x:x+Math.sin(t*2.1)*5,y:y+sh,z};
  const sq=ease(seg(t,.6,.95));
  scene(t,cam,{open:lerp(.9+.08*Math.sin(t*3),.1,sq),gx:-3,gy:2,brow:lerp(.1,-.65,sq),smile:lerp(.1,-.55,sq),o:t<.6?.75:lerp(.75,.45,seg(t,.6,1))},
    {jolt:t>.65?Math.exp(-(t-.65)*4)*Math.min(1,hit)*.6:0,tilt:-.035*sq},{pain,straw:1-ease(seg(t,.75,1.2)),hand:ease(seg(t,.9,1.6)),press:sq*(1+Math.sin(t*12))*.8});
  if(dive>0){inside(t);const q=ease(seg(t,IN0,IN1-.08)),sx=(MOUTH[0]-cam.x)*cam.z+540,sy=(MOUTH[1]-cam.y)*cam.z+800,r=lerp(30,1500,q*q);
    portal(sx,sy,r,lerp(sx,540,q),lerp(sy,820,q),Math.max(lerp(.22,1,q),Math.min(1,r/500)),seg(t,IN0,IN0+.18));
    const f=ease(seg(t,IN1-.18,IN1));if(f>0){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=f;ctx.drawImage(ins,0,0);ctx.globalAlpha=1}}
}
function closing(t){
  inside(t);
  const u=ease(seg(t,OUT0,OUT1)),z=Math.exp(lerp(Math.log(1.3),Math.log(1.0),u))*(1+.05*ease(seg(t,OUT1-.2,24.1)));
  const again=ease(seg(t,23.35,24.05));
  const cam={x:lerp(505,540,u),y:lerp(830,815,u),z:lerp(z,1,again)},ah=ease(seg(t,22.2,22.8)),blink=1-gauss((t-23.35)/.07);
  scene(t,cam,{open:lerp(.25,.95,ease(seg(t,22.5,23.0)))*blink,gx:-2,gy:1,brow:lerp(.15*ah,.1,again),smile:lerp(lerp(-.2,.85,ah),.1,again),o:.75*again},
    {jolt:0,tilt:.02*ah},{pain:.35*(1-seg(t,22.0,22.7)),straw:again,hand:1-ease(seg(t,22.1,22.9)),press:0,sigh:win(t,22.6,24.4,.4)});
  const q=ease(seg(t,OUT0,OUT1-.1)),sx=(MOUTH[0]-cam.x)*cam.z+540,sy=(MOUTH[1]-cam.y)*cam.z+800,r=lerp(1500,24,q);
  portal(sx,sy,r,lerp(540,sx,q),lerp(820,sy,q),Math.min(1,r/500),1-seg(t,OUT1-.3,OUT1));
}
window.render=function(t){
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
  if(t<IN1)opening(t);else if(t<OUT0){inside(t);ctx.drawImage(ins,0,0)}else closing(t);
  ctx.setTransform(1,0,0,1,0,0);captions(t);legal(t);
};
window.EVENTS=[];
window.setWords=setWords;
