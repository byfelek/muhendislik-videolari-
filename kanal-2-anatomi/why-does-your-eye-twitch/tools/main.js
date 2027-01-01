"use strict";
const person=characterPreset();
const HS=1.7,HX=540,HY=630,head=(x,y)=>[HX+HS*x,HY+HS*y];
const ROOM=layer(-400,-200,1900,2400,.6,()=>{
  ctx.fillStyle=lg(-400,-200,1500,2200,['#d3a07e','#9c6456','#523038']);ctx.fillRect(-400,-200,1900,2400);
  blurred(9,()=>{for(let x=-400;x<1500;x+=190){ctx.fillStyle='rgba(80,30,30,.12)';ctx.fillRect(x,-200,70,2400)}
    ctx.fillStyle='#ecd4b2';ctx.fillRect(-60,120,330,560);ctx.fillStyle=lg(0,140,0,660,['#a8d8e8','#ffe6ba']);ctx.fillRect(-35,145,280,510);
    for(const[x,y,q]of[[0,660,120],[150,690,140],[260,620,80]])blob(x,y,q,'#5a8452');ctx.fillStyle='#ecd4b2';ctx.fillRect(92,145,16,510);ctx.fillRect(-35,390,280,16);
    ctx.fillStyle='#754230';ctx.fillRect(850,520,520,38);ctx.fillStyle='#b9603c';ctx.fillRect(900,420,110,100);
    for(let i=0;i<10;i++){const a=-1.57+(i-5)*.3;E(955+Math.cos(a)*85,420+Math.sin(a)*85,76,22,a);fill(i%2?'#6a9a54':'#416e42')}});
  const r=rng(14);for(let i=0;i<30;i++)soft(r()*1400-150,r()*1700,30+r()*80,30+r()*80,'255,224,176',.24)});

const EYE=head(-85,3),LID=head(-88,13);
const CLOSE=u=>({x:EYE[0]+Math.sin(u*2.1)*1.6,y:EYE[1]+3+Math.sin(u*1.7)*1.2,z:8.7*(1+.022*u)});
const world=c=>ctx.setTransform(c.z,0,0,c.z,540-c.x*c.z,800-c.y*c.z);
const toScreen=(c,p)=>[(p[0]-c.x)*c.z+540,(p[1]-c.y)*c.z+800];

/* the character shot; u = time relative to the loop point, drives the twitch so frame N joins frame 0 */
function outside(u,cam,expr){
  const rz=1+(Math.min(cam.z,3)-1)*.3;ctx.setTransform(rz,0,0,rz,540-(540+(cam.x-540)*.3)*rz,800-(800+(cam.y-800)*.3)*rz);put(ROOM);
  const tw=twitch(u),near=clamp((cam.z-2.6)/2.2);world(cam);
  if(near<1){person.draw(0,expr,{tilt:expr.tilt||0});ctx.save();ctx.translate(540,1150);ctx.rotate(expr.tilt||0);ctx.translate(-540,-1150);ctx.translate(HX,HY);ctx.scale(HS,HS);
    lidPatch(tw,1);rings(u,.85*(1-near),1.5);ctx.restore()}
  if(near>0){world(cam);ctx.translate(HX,HY);ctx.scale(HS,HS);const a=ease(near);eyeClose(u,tw,a,Math.sin(u*1.9)*.7,Math.sin(u*2.6)*.35);rings(u,a,1)}
  grade();
}

const ins=document.createElement('canvas');ins.width=W;ins.height=H;const ictx=ins.getContext('2d');
function offscreen(fn){const m=ctx;ctx=ictx;ctx.save();fn();ctx.restore();ctx=m}
/* growing / shrinking elliptical window: q 0 = tiny at (sx,sy), 1 = full screen */
function portal(sx,sy,q,alpha){if(alpha<=0)return;const r=lerp(26,1650,q*q),x=lerp(sx,540,q),y=lerp(sy,880,q),
    s=Math.max(lerp(.25,1,q),Math.min(1,r/460),(x-Math.max(0,x-1.15*r))/540,(Math.min(W,x+1.15*r)-x)/540,(y-Math.max(0,y-r))/880,(Math.min(H,y+r)-y)/1040);
  ctx.setTransform(1,0,0,1,0,0);ctx.save();ctx.globalAlpha=alpha;E(x,y,r*1.15,r);ctx.save();ctx.clip();ctx.translate(x,y);ctx.scale(s,s);ctx.drawImage(ins,-540,-880);ctx.restore();
  E(x,y,r*1.15,r);stroke('rgba(255,200,165,.9)',Math.min(18,r*.07)*(1-q*.7));ctx.restore()}

const T1=2.5,T2=2.95,IN=3.8,AB0=9.55,AB1=10.25,OUT=18.15;
function opening(t){
  let cam=CLOSE(t);
  if(t>T1){const back=ease(seg(t,T1,T2+.1)),d=ease(seg(t,T2,IN));const z=Math.exp(lerp(Math.log(cam.z),Math.log(5.4),back))*Math.pow(2.6,d);
    cam={x:lerp(cam.x,LID[0],d),y:lerp(cam.y,LID[1],d),z}}
  outside(t,cam,{open:1,smile:.05,brow:.15});
  if(t>T2){offscreen(()=>sceneA(t));const q=ease(seg(t,T2,IN)),[sx,sy]=toScreen(cam,LID);portal(sx,sy,q,seg(t,T2,T2+.18))}
}
function closing(t){
  const u=t-DUR,lm=Math.log;
  const z=keys([[OUT,lm(6)],[19.25,lm(1.12)],[20.4,lm(1.22)],[DUR-1.5,lm(CLOSE(-1.5).z)]],t)[0];
  const a=keys([[OUT,0],[19.25,1],[20.4,1],[DUR-1.5,0]],t)[0];         // 0 = on the eye, 1 = medium shot
  const c=CLOSE(u);let cam={x:lerp(c.x,540,a),y:lerp(c.y,800,a),z:Math.exp(z)};
  if(t>=DUR-1.5)cam=c;else if(t>20.4){const k=ease(seg(t,20.4,DUR-1.5)),w=clamp((CLOSE(-1.5).z/cam.z-1)/(CLOSE(-1.5).z/1.22-1));cam.x=lerp(c.x,540,w);cam.y=lerp(c.y,800,w)}
  const m=seg(t,18.6,19.4)*(1-seg(t,20.6,21.2));
  outside(u,cam,{open:1+.05*m,smile:lerp(.05,-.12,m),brow:lerp(.15,.75,m),gx:-3*m,gy:3*m,tilt:-.035*m});
  const q=1-ease(seg(t,OUT,19.0));if(q>0){offscreen(()=>sceneB(t));const[sx,sy]=toScreen(cam,LID);portal(sx,sy,q,1-seg(t,18.82,19.0))}
}
window.render=function(t){
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
  if(t<IN)opening(t);
  else if(t<AB0){sceneA(t);grade()}
  else if(t<AB1){sceneA(t);offscreen(()=>sceneB(t));const[a,b,z]=keys([[2.9,540,800,1.12],[4.4,545,760,1.2],[6.3,540,900,1.08],[8.0,470,960,1.3],[9.3,380,900,1.6],[10.2,318,770,2.5]],t);
    portal(540+(318-a)*z,880+(760-b)*z,ease(seg(t,AB0,AB1)),seg(t,AB0,AB0+.15));grade()}
  else if(t<OUT){sceneB(t);grade()}
  else closing(t);
  ctx.setTransform(1,0,0,1,0,0);captions(t);legal(t);
};
window.setWords=setWords;
