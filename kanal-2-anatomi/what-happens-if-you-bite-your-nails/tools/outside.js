"use strict";
/* Character shots: approved preset (S.1.2), hand from hand.js. */
const ROOM=layer(-400,-200,1900,2400,.6,()=>{
  ctx.fillStyle=lg(-400,-200,1500,2200,['#b9a7b4','#6f5a6c','#31222f']);ctx.fillRect(-400,-200,1900,2400);
  blurred(9,()=>{ctx.fillStyle='#efdcc0';ctx.fillRect(790,90,330,590);ctx.fillStyle=lg(0,110,0,660,['#a9d9ec','#ffe4b8']);ctx.fillRect(815,115,280,540);
    for(const[x,y,q]of[[820,670,120],[970,700,140],[1100,630,80]])blob(x,y,q,'#56804e');ctx.fillStyle='#efdcc0';ctx.fillRect(942,115,16,540);ctx.fillRect(815,375,280,16);
    ctx.fillStyle='#6e3e2e';ctx.fillRect(-300,560,540,38);ctx.fillStyle='#b9603c';ctx.fillRect(20,460,110,100);
    for(let i=0;i<10;i++){const a=-1.57+(i-5)*.3;E(75+Math.cos(a)*85,455+Math.sin(a)*85,76,22,a);fill(i%2?'#66964f':'#3f6c3f')}});
  const r=rng(24);for(let i=0;i<34;i++)soft(r()*1400-150,r()*1700,30+r()*80,30+r()*80,'255,224,176',.22)});
const SHIRT=['#f0b36a','#d07c38','#96501f','#57290f'];
const person=characterPreset({clothes:SHIRT,fold:'rgba(100,44,12,.5)',foldLight:'rgba(255,226,170,.35)',glow:'255,232,190',collar:['#86441a','#eaa45a']});
function shadowFill(d,g,a=.45){ctx.save();ctx.shadowColor=`rgba(50,10,12,${a})`;ctx.shadowBlur=22;ctx.shadowOffsetY=8;d();fill(g);ctx.restore()}
const world=c=>ctx.setTransform(c.z,0,0,c.z,540-c.x*c.z,800-c.y*c.z);
function room(cam){const z=1+(cam.z-1)*.3;ctx.setTransform(z,0,0,z,540-(540+(cam.x-540)*.3)*z,800-(800+(cam.y-800)*.3)*z);put(ROOM)}
function onHead(t,m,fn){const j=m.jolt||0,br=Math.sin(t*2.4)*5;ctx.save();ctx.translate(540,1150);ctx.rotate(j*.045+(m.tilt||0));ctx.translate(-540,-1150-j*78+br);ctx.translate(540,630);ctx.scale(1.7,1.7);fn();ctx.restore()}
/* hand pose: m 0 = thumb between the teeth, 1 = thumb held up to look at */
const TIP=[-24,140],BITE={x:-25,y:138,s:1},SHOW={x:-112,y:168,s:1.18};
const pose=(m,tug=0)=>({x:lerp(BITE.x,SHOW.x,m)+tug*6,y:lerp(BITE.y,SHOW.y,m)+tug*10,s:lerp(BITE.s,SHOW.s,m)});
const poseXf=p=>{ctx.translate(p.x,p.y);ctx.scale(p.s,p.s);ctx.translate(-TIP[0],-TIP[1])};
/* world position of the thumb's nail fold in a pose */
const foldWorld=p=>{const g=fingerGeo(...THUMB,92,48,.76),x=p.x+(g.p[0]-TIP[0])*p.s,y=p.y+(g.p[1]-TIP[1])*p.s;return[540+x*1.7,630+y*1.7]};
/* upper teeth and lip closing over the thumb tip */
function bite(a){if(a<=0)return;ctx.save();ctx.globalAlpha=a;const mx=-26,my=134;
  ctx.beginPath();ctx.roundRect(mx-30,my-8,60,13,5);fill(lg(mx,my-8,mx,my+5,['#d8cfc8','#fffaf6','#e6dcd2']));for(const x of[-12,2,16]){path([[mx+x-2,my-6],[mx+x-2,my+4]],false);stroke('rgba(150,120,110,.5)',1)}
  path([[mx-46,my-2],[mx-25,my-16,mx-10,my-20,mx-4,my-14],[mx+1,my-12,mx+3,my-12,mx+8,my-16],[mx+22,my-21,mx+32,my-14,mx+46,my-2],[mx+24,my-5,mx-24,my-5,mx-46,my-2]]);fill(lg(mx,my-20,mx,my-3,['#cf6f74','#a94a52']));ctx.restore()}
function nailBit(t,t0){const u=t-t0;if(u<0||u>.8)return;ctx.save();ctx.translate(-55-u*150,128-u*190+u*u*330);ctx.rotate(-u*14);
  path([[-17,0],[0,-15,17,0],[0,-7,-17,0]]);fill('#f6e2da');stroke('#a9726a',1.6);ctx.restore();
  if(u<.3){const k=u/.3;for(let i=0;i<7;i++){const a=i*TAU/7;path([[-30+Math.cos(a)*(14+k*30),134+Math.sin(a)*(14+k*30)],[-30+Math.cos(a)*(26+k*44),134+Math.sin(a)*(26+k*44)]],false);stroke(`rgba(255,245,200,${1-k})`,4)}}}
function throb(t,p,a){if(a<=0)return;const g=fingerGeo(...THUMB,92,48,.76),x=p.x+(g.p[0]-TIP[0])*p.s,y=p.y+(g.p[1]-TIP[1])*p.s;ctx.save();ctx.globalCompositeOperation='lighter';
  soft(x,y,54,54,'255,40,30',.45*a*(.7+.3*Math.sin(t*11)));for(let i=0;i<2;i++){const k=(t*1.7+i/2)%1;E(x,y,30+k*62,30+k*62);stroke(`rgba(255,${80+i*40},50,${(1-k)*a})`,7*(1-k)+2)}ctx.restore()}
function bowl(t,a){if(a<=0)return;const x=215,y=1600;ctx.save();ctx.globalAlpha=a;ctx.fillStyle=lg(0,1700,0,2400,['#8a5034','#4c2618']);ctx.fillRect(-400,1740,1900,700);ctx.fillStyle='rgba(255,214,170,.45)';ctx.fillRect(-400,1740,1900,10);
  soft(x,y+175,230,44,'40,10,4',.6);path([[x-190,y],[x-176,y+130,x-90,y+180,x,y+180],[x+90,y+180,x+176,y+130,x+190,y]]);fill(lg(x-190,y,x+190,y+180,['#ffffff','#dfe6ec','#9fb0bd','#6c7c8c']));
  E(x,y,190,52);fill('#eef3f6');E(x,y+4,166,40);fill(lg(x,y-36,x,y+44,['#7fc4d8','#bfe8ee']));for(let i=0;i<3;i++){const k=(t*.5+i/3)%1;E(x,y+4,30+k*130,8+k*31);stroke(`rgba(255,255,255,${(1-k)*.8})`,3)}
  for(let i=0;i<9;i++){const k=(t*.35+i*.137)%1;soft(x-110+i*28+Math.sin(t*2+i)*24,y-20-k*260,26+k*30,40+k*40,'255,255,255',.3*Math.sin(Math.PI*k))}ctx.restore()}
function scene(t,cam,expr,motion,o){room(cam);world(cam);person.draw(t,expr,motion);
  onHead(t,motion,()=>{ctx.save();poseXf(o.p);handShape(o);ctx.restore();bite(o.bite||0);throb(t,o.p,o.throb||0);if(o.snap)nailBit(t,o.snap)});
  world(cam);bowl(t,o.bowl||0);grade()}

const ins=document.createElement('canvas');ins.width=W;ins.height=H;const ictx=ins.getContext('2d');
function inside(t){const m=ctx;ctx=ictx;ctx.save();renderInside(t);ctx.restore();ctx=m}
function portal(x,y,r,cx,cy,s,a){if(a<=0||r<=0)return;ctx.setTransform(1,0,0,1,0,0);ctx.save();ctx.globalAlpha=a;E(x,y,r,r*1.15);ctx.save();ctx.clip();ctx.translate(cx,cy);ctx.scale(s,s);ctx.drawImage(ins,-540,-800);ctx.restore();
  E(x,y,r,r*1.15);stroke('rgba(255,214,184,.95)',Math.min(16,r*.08));ctx.restore()}

const IN0=2.5,IN1=3.35,OUT0=21.55,OUT1=22.3,SNAPT=1.92;
function opening(t){
  const m=spring(t-SNAPT-.02,13,.75),u=t-SNAPT,k=u<0?0:u<.06?u/.06:Math.exp(-(u-.06)*7)*Math.cos((u-.06)*18),dive=seg(t,IN0,IN1);
  const gnaw=t<SNAPT?Math.max(0,Math.sin(t*13))*(.5+.5*ease(seg(t,.8,SNAPT))):0,p=pose(m,gnaw);
  let z=1.08+.1*ease(seg(t,0,SNAPT))+.04*ease(seg(t,SNAPT,IN0)),x=lerp(545,520,m),y=lerp(850,900,m);
  const F=foldWorld(pose(1));
  if(dive>0){z*=Math.pow(5,ease(dive));const q=ease(seg(t,IN0,IN0+.6));x=lerp(x,F[0],q);y=lerp(y,F[1],q)}
  const amp=(u>0&&u<.4?(.4-u)*40:0)+2,cam={x:x+Math.sin(t*71)*amp/z*.5,y:y+Math.sin(t*83)*amp/z*.5,z};
  const hurt=seg(t,SNAPT,SNAPT+.2),wince=u>0?Math.exp(-u*5):0,look=ease(seg(t,2.05,2.4));
  scene(t,cam,{open:t<SNAPT?.78-.1*gnaw:lerp(.95,.25,wince),gx:lerp(1,-5,look),gy:lerp(3,5,look),brow:t<SNAPT?-.35:lerp(-.2,.7,look),smile:t<SNAPT?-.05:-.25,o:t<SNAPT?.42:lerp(.45,.3,look)},
    {jolt:k*.4,tilt:.02*Math.sin(t*4)+.035*(1-m)},{p,hurt,bite:1-seg(t,SNAPT,SNAPT+.12),throb:hurt,snap:SNAPT});
  if(dive>0){inside(t);const q=ease(seg(t,IN0+.05,IN1)),sx=(F[0]-cam.x)*cam.z+540,sy=(F[1]-cam.y)*cam.z+800,r=lerp(40,1500,q*q);
    portal(sx,sy,r,lerp(sx,540,q),lerp(sy,800,q),Math.max(lerp(.3,1,q),Math.min(1,r/520)),lerp(0,.7,seg(t,IN0,IN0+.2))+.3*seg(t,IN0+.2,IN0+.5));
    const f=ease(seg(t,IN1-.15,IN1));if(f>0){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=f;ctx.drawImage(ins,0,0);ctx.globalAlpha=1}}
}
function closing(t){
  const u=ease(seg(t,OUT0,OUT1)),end=ease(seg(t,23.5,DUR)),p=pose(1),F=foldWorld(p);
  const z=lerp(1.6,1.1,u)+.04*ease(seg(t,OUT1,DUR)),cam={x:lerp(F[0],535,u)+Math.sin(t*2.1)*4,y:lerp(F[1],920,u)-20*end,z};
  const sm=ease(seg(t,22.2,23)),blink=1-gauss((t-23.2)/.07);
  scene(t,cam,{open:.95*blink,gx:lerp(-5,0,end),gy:lerp(5,1,end),brow:.3*sm,smile:lerp(.05,.6,sm),o:0},{jolt:0,tilt:.035*sm*(1-end*.5)},
    {p,hurt:.18*(1-seg(t,22.3,23.4)),bowl:1});
  if(u<1){inside(Math.min(t,OUT0+.4));const q=ease(seg(t,OUT0,OUT1-.05)),sx=(F[0]-cam.x)*cam.z+540,sy=(F[1]-cam.y)*cam.z+800,r=lerp(1500,30,q);
    portal(sx,sy,r,lerp(540,sx,q),lerp(800,sy,q),Math.min(1,r/520),1-seg(t,OUT1-.3,OUT1-.04))}
}
window.render=function(t){
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
  if(t<IN1)opening(t);else if(t<OUT0){inside(t);ctx.drawImage(ins,0,0)}else closing(t);
  ctx.setTransform(1,0,0,1,0,0);captions(t);legal(t);
};
window.setWords=setWords;window.EVENTS=[];
