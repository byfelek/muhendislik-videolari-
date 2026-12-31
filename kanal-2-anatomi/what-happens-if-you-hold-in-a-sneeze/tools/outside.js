"use strict";
/* Character shots: approved preset (S.1.2). Hands are mitten-like (joined curved fingers); cheek puff, eye redness are overlays. */
const ROOM=layer(-400,-200,1900,2400,.6,()=>{
  ctx.fillStyle=lg(-400,-200,1500,2200,['#c9a98c','#80604f','#3a2a30']);ctx.fillRect(-400,-200,1900,2400);
  blurred(9,()=>{ctx.fillStyle='#efdcc0';ctx.fillRect(-60,90,330,590);ctx.fillStyle=lg(0,110,0,660,['#a9d9ec','#ffe4b8']);ctx.fillRect(-35,115,280,540);
    for(const[x,y,q]of[[0,670,120],[150,700,140],[260,630,80]])blob(x,y,q,'#56804e');ctx.fillStyle='#efdcc0';ctx.fillRect(92,115,16,540);ctx.fillRect(-35,375,280,16);
    ctx.fillStyle='#6e3e2e';ctx.fillRect(840,560,540,38);ctx.fillStyle='#b9603c';ctx.fillRect(900,460,110,100);
    for(let i=0;i<10;i++){const a=-1.57+(i-5)*.3;E(955+Math.cos(a)*85,455+Math.sin(a)*85,76,22,a);fill(i%2?'#66964f':'#3f6c3f')}
    ctx.fillStyle='#57332c';ctx.fillRect(860,120,180,240);ctx.fillStyle='#e6ac7c';ctx.fillRect(878,138,144,204)});
  const r=rng(14);for(let i=0;i<34;i++)soft(r()*1400-150,r()*1700,30+r()*80,30+r()*80,'255,224,176',.22)});
const SHIRT=['#86c4a6','#4a9377','#2b614f','#15372e'];
const person=characterPreset({clothes:SHIRT,fold:'rgba(10,50,40,.5)',foldLight:'rgba(200,255,230,.3)',glow:'210,255,230',collar:['#23503f','#79b898']});
const SKIN=['#ffdcc0','#f8c09d','#e39a7a','#b46450'];
const world=c=>ctx.setTransform(c.z,0,0,c.z,540-c.x*c.z,800-c.y*c.z);
function room(cam){const z=1+(cam.z-1)*.3;ctx.setTransform(z,0,0,z,540-(540+(cam.x-540)*.3)*z,800-(800+(cam.y-800)*.3)*z);put(ROOM)}
/* same head transform as the preset, then head units */
function onHead(t,m,fn){const j=m.jolt||0,br=Math.sin(t*2.4)*5;ctx.save();ctx.translate(540,1150);ctx.rotate(j*.045+(m.tilt||0));ctx.translate(-540,-1150-j*78+br);ctx.translate(540,630);ctx.scale(1.7,1.7);fn();ctx.restore()}
function shadowFill(d,g,a=.45){ctx.save();ctx.shadowColor=`rgba(50,10,12,${a})`;ctx.shadowBlur=22;ctx.shadowOffsetY=8;d();fill(g);ctx.restore()}
function crease(d,w=3){path(d,false);stroke('rgba(146,62,48,.55)',w);ctx.save();ctx.translate(1,3);path(d,false);stroke('rgba(255,228,208,.55)',w*.8);ctx.restore()}
const HANDG=()=>lg(-90,110,170,330,['#fbc7a5','#f1b08e','#dd9172','#b8705a']);
/* tapered finger as a filled form sharing the hand's skin gradient */
function finger(d,hx,hy){const f=()=>path(d);shadowFill(f,HANDG(),.32);ctx.save();f();ctx.clip();soft(hx,hy,34,24,'255,226,206',.75);ctx.restore()}
const FACE=[[0,-228],[-80,-228,-132,-176,-141,-92],[-147,-52,-146,-28,-136,-6],[-134,8,-146,36,-145,62],[-142,112,-116,152,-84,186],[-62,206,-44,212,-24,212],[6,212,32,205,62,186],[104,160,138,116,149,62],[162,0,166,-80,150,-140],[124,-208,70,-228,0,-228]];
/* puffed cheeks (p 0..1) and the red-orange pressure glow */
function cheeks(t,p){if(p<=0)return;const w=1+.06*Math.sin(t*38)*p;
  const g=()=>lg(-150,-120,170,120,['#f6bd9a','#ffd8ba','#f9c4a2','#e69e7e','#b96e58']);
  for(const[side,x0,y0,x1,y1,x2,y2]of[[-1,-139,0,-142,96,-88,184],[1,156,66,146,128,88,178]]){
    const ox=side*56*p*w;
    const d=()=>path([[x0,y0],[x0+ox,y0+20,x1+ox*1.1,y1+34,x2,y2],[x1-side*34,y1+10],[x0-side*12,y0]]);
    ctx.save();ctx.beginPath();ctx.rect(-320,-260,640,560);FACE.forEach((c,i)=>{if(!i)ctx.moveTo(...c);else ctx.bezierCurveTo(...c)});ctx.closePath();ctx.clip('evenodd');d();fill(g());ctx.restore();
    path([[x0,y0],[x0+ox,y0+20,x1+ox*1.1,y1+34,x2,y2]],false);stroke('rgba(160,76,58,.55)',3);
    soft(x1+side*ox*side*.3,y1,34,42,'255,222,198',.65*p);soft(x1+ox*.45,y1,46,50,'236,70,50',.5*p)}
  soft(-28,200,70,30,'236,90,60',.3*p)}
function flush(p){soft(-104,80,62,52,'240,70,44',.5*p);soft(72,86,70,56,'240,70,44',.5*p);soft(-20,-90,150,60,'235,80,50',.22*p)}
function wave(t,p){if(p<=0)return;ctx.save();ctx.globalCompositeOperation='lighter';
  for(const[x,y,s]of[[-118,100,-1],[104,104,1]])for(let i=0;i<3;i++){const k=((t*1.5+i/3)%1);ctx.beginPath();ctx.arc(x,y,30+k*110,s<0?Math.PI*.62:-Math.PI*.38,s<0?Math.PI*1.38:Math.PI*.38);stroke(`rgba(255,${120+i*30},40,${(1-k)*.75*p})`,11*(1-k)+3)}
  soft(-125,100,80,80,'255,110,30',.3*p);soft(112,104,80,80,'255,110,30',.3*p);ctx.restore()}
function squeeze(p){if(p<=0)return;ctx.globalAlpha=p;for(const[x,s]of[[-118,-1],[72,1]]){crease([[x,-14],[x+s*20,-22]]);crease([[x+s*2,0],[x+s*24,1]]);crease([[x,12],[x+s*18,22]])}
  crease([[-40,-52],[-32,-28]],3.5);crease([[-10,-52],[-18,-28]],3.5);ctx.globalAlpha=1}
function redEye(p){if(p<=0)return;ctx.save();E(32,-3,29,13);ctx.clip();soft(54,-2,20,15,'215,20,30',.95*p);soft(11,0,12,10,'215,20,30',.6*p);
  for(let i=0;i<7;i++){const r=rng(50+i);path([[62,-10+r()*16],[52-r()*8,-6+r()*10,44-r()*6,-6+r()*12]],false);stroke(`rgba(190,12,26,${p})`,1.3)}ctx.restore()}

function sleeve(x0,y0){const d=()=>path([[x0-6,y0-30],[x0+66,y0-62],[x0+150,y0+60,x0+240,y0+300,x0+300,y0+640],[x0+110,y0+660],[x0+100,y0+380,x0+50,y0+160,x0-6,y0-30]]);
  shadowFill(d,lg(x0,y0,x0+240,y0+120,SHIRT));}
/* one hand: palm + joined curled fingers over the mouth, thumb and forefinger pinching the nose */
function pinchHand(off){ctx.save();ctx.translate(off*220,off*330);
  finger([[-66,142],[-92,116,-80,94,-54,92],[-32,90,-30,60,-56,59],[-102,56,-128,108,-104,152]],-80,84);
  finger([[132,214],[126,120,88,54,22,58],[-4,60,-6,92,16,94],[54,94,72,124,76,196]],66,88);
  /* one silhouette: wrist, back of the hand and the joined, curled fingers */
  const hand=()=>path([[-92,120],[-60,100,-10,104,40,126],[60,110,92,108,108,138],[140,170,158,220,146,262],[170,300,212,340,210,384],[124,428],[104,378,70,330,30,292],[-14,268,-70,252,-92,226],[-112,212,-106,194,-94,188],[-114,178,-110,158,-95,152],[-112,140,-108,124,-92,120]]);
  shadowFill(hand,HANDG());
  ctx.save();hand();ctx.clip();soft(60,190,85,60,'255,222,200',.75);soft(-20,268,120,34,'130,50,40',.4);soft(150,290,40,90,'130,50,40',.3);ctx.restore();
  crease([[-95,153],[-50,138,10,146,56,170]],2.6);crease([[-94,188],[-48,174,8,182,50,204]],2.6);crease([[-86,222],[-44,212,0,220,36,236]],2.4);
  E(-52,72,9,7,-.1);fill('rgba(255,218,206,.55)');crease([[62,92],[78,108]],2.4);
  sleeve(130,368);
  ctx.restore()}
/* tissue held over nose and mouth; y offset slides it in, puff inflates it */
function tissue(t,off,puff){ctx.save();ctx.translate(off*240,off*340);
  shadowFill(()=>path([[-20,190],[40,150,130,180,148,250],[190,300,205,345,190,372],[108,398],[88,320,10,290,-20,190]]),lg(0,170,190,340,SKIN));
  const s=1+.22*puff;ctx.translate(-24,128);ctx.scale(s,s);ctx.translate(24,-128);
  const d=()=>path([[-122,62],[-86,40],[-58,58],[-24,44],[10,60],[48,38],[82,70],[70,108],[96,142],[66,176],[72,222],[30,210],[-4,238],[-42,212],[-86,226],[-92,184],[-128,160],[-104,122]]);
  shadowFill(d,lg(-120,40,90,230,['#ffffff','#f6f2ee','#ddd5d2','#bdb2b4']),.55);
  ctx.save();d();ctx.clip();blurred(2.5,()=>{for(const p of[[[-86,40],[-40,110,-60,170,-86,226]],[[48,38],[0,110,30,160,72,222]],[[-122,62],[-60,100,30,90,96,142]],[[-4,238],[-20,170,-24,120,-24,44]]]){path(p,false);stroke('rgba(150,132,140,.45)',5);ctx.translate(5,-2);path(p,false);stroke('rgba(255,255,255,.95)',4);ctx.translate(-5,2)}});ctx.restore();
  finger([[130,234],[124,166,80,136,32,136],[6,138,8,166,30,166],[62,166,80,184,86,214]],88,158);
  const grip=()=>path([[-66,192],[-30,178,40,184,88,190],[110,200,130,240,122,262],[60,270,0,258,-44,244],[-62,238,-56,222,-46,218],[-76,214,-80,198,-66,192]]);
  shadowFill(grip,lg(-60,180,130,270,['#fbc7a5','#f1b08e','#dd9172','#b8705a']),.3);crease([[-48,218],[-6,212,40,218,84,232]],2.6);
  ctx.translate(24,-128);ctx.scale(1/s,1/s);ctx.translate(-24,128);sleeve(120,338);
  ctx.restore()}
/* o: puff, strain, hand (0 on face .. 1 gone), tis (0 on face .. 1 gone), burst, eye, waves */
function scene(t,cam,expr,motion,o){room(cam);world(cam);person.draw(t,expr,motion);
  onHead(t,motion,()=>{cheeks(t,o.puff);flush(o.strain);squeeze(o.strain);redEye(o.eye||0);
    wave(t,o.waves||0);
    if((o.hand??1)<1)pinchHand(o.hand);
    if((o.tis??1)<1)tissue(t,o.tis,o.burst||0);
    if(o.spray>0){const r=rng(8);for(let i=0;i<40;i++){const a=Math.PI*(.55+r()*.9),q=60+r()*170*o.spray;blob(-40+Math.cos(a)*q,130+Math.sin(a)*q*.7,(1.5+r()*3)*(1-o.spray*.7),`rgba(235,250,255,${.85*(1-o.spray)})`)}}});
  grade()}

const ins=document.createElement('canvas');ins.width=W;ins.height=H;const ictx=ins.getContext('2d');
function inside(t){const m=ctx;ctx=ictx;ctx.save();renderInside(t);ctx.restore();ctx=m}
/* window that grows out of / shrinks into a point on the character */
const ENTRY=[490,805];
function portal(x,y,r,cx,cy,s,a){if(a<=0||r<=0)return;ctx.setTransform(1,0,0,1,0,0);ctx.save();ctx.globalAlpha=a;E(x,y,r,r*1.15);ctx.save();ctx.clip();ctx.translate(cx,cy);ctx.scale(s,s);ctx.drawImage(ins,-540,-800);ctx.restore();
  E(x,y,r,r*1.15);stroke('rgba(255,214,184,.95)',Math.min(16,r*.08));ctx.restore()}

const IN0=2.5,IN1=3.35,OUT0=15.55,OUT1=16.35,SNEEZE=20.22;
const thump=(t,t0)=>{const u=t-t0;return u<0?0:u<.06?u/.06:Math.exp(-(u-.06)*6)*Math.cos((u-.06)*20)};
function opening(t){
  const dive=seg(t,IN0,IN1),k1=thump(t,.02),k2=thump(t,1.88);
  let z=1.04+.07*ease(seg(t,0,1.7))+.07*spring(t-1.88,9,.7),x=525,y=lerp(830,815,ease(seg(t,0,2.2)));
  if(dive>0){z*=Math.pow(5,ease(dive));const k=ease(seg(t,IN0,IN0+.6));x=lerp(x,ENTRY[0],k);y=lerp(y,ENTRY[1],k)}
  const amp=Math.max(0,1-t/.45)*18+(t>1.88&&t<2.35?(2.35-t)*44:0)+2.5,cam={x:x+Math.sin(t*71)*amp/z*.6,y:y+Math.sin(t*83)*amp/z*.6,z};
  const puff=.66+.2*ease(seg(t,0,1.7))+.14*spring(t-1.88,18,.45)+.04*Math.sin(t*9);
  scene(t,cam,{open:.1,brow:-.55,smile:.75,o:0},{jolt:(k1+k2)*.45,tilt:.02*Math.sin(t*5)+.02*ease(seg(t,0,2))},{puff,strain:.55+.45*ease(seg(t,1.5,2.1)),hand:0,waves:.55+.45*ease(seg(t,1.7,2.1))});
  if(dive>0){inside(t);const q=ease(seg(t,IN0+.05,IN1)),sx=(ENTRY[0]-cam.x)*cam.z+540,sy=(ENTRY[1]-cam.y)*cam.z+800,r=lerp(40,1500,q*q);
    portal(sx,sy,r,lerp(sx,540,q),lerp(sy,800,q),Math.max(lerp(.3,1,q),Math.min(1,r/520)),lerp(0,.7,seg(t,IN0,IN0+.2))+.3*seg(t,IN0+.2,IN0+.5));
    const f=ease(seg(t,IN1-.15,IN1));if(f>0){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=f;ctx.drawImage(ins,0,0);ctx.globalAlpha=1}}
}
function closing(t){
  const u=ease(seg(t,OUT0,OUT1));
  const calm=ease(seg(t,18.4,19.0)),inhale=ease(seg(t,19.55,SNEEZE-.05))*(1-seg(t,SNEEZE-.05,SNEEZE+.06)),k=thump(t,SNEEZE),after=ease(seg(t,20.5,20.95));
  const z=lerp(Math.exp(lerp(Math.log(1.5),Math.log(1.16),u)),1.04,ease(seg(t,18.3,19.2)))+.02*ease(seg(t,19.2,DUR));
  const cam={x:lerp(510,532,u)+Math.sin(t*2.1)*4,y:lerp(720,800,u)+25*calm+(t>SNEEZE&&t<SNEEZE+.35?Math.sin(t*75)*(SNEEZE+.35-t)*40:0),z};
  const sneezing=t>SNEEZE-.08&&t<20.62,puff=.75*(1-ease(seg(t,16.2,18.3)));
  const open=t<18.45?lerp(.55,.95,ease(seg(t,16.3,17.2))):sneezing?.08:t<SNEEZE?lerp(1,.45,inhale):lerp(.08,.85,after);
  scene(t,cam,{open,gx:-2,gy:1,brow:t<18.45?lerp(-.4,.35,ease(seg(t,16.3,17.4))):sneezing?-.3:.5*inhale+.15*after,smile:t<18.45?-.1:lerp(.3,.95,after),o:inhale*.8},
    {jolt:-inhale*.35+(t>SNEEZE?-k*.25:0),tilt:t>SNEEZE?.09*thump(t,SNEEZE):.015*Math.sin(t*3)},
    {puff,strain:.55*(1-ease(seg(t,16.2,18.0))),eye:ease(seg(t,17.2,17.75))*(1-ease(seg(t,18.4,18.75))),hand:ease(seg(t,18.35,18.95)),
     tis:t<18.9?1:1-ease(seg(t,18.9,19.5))+.2*ease(seg(t,20.65,DUR)),burst:k>0?k:0,spray:t>SNEEZE?seg(t,SNEEZE,SNEEZE+.45)%1:0,waves:0});
  if(u<1){inside(Math.min(t,OUT0+.4));const q=ease(seg(t,OUT0,OUT1-.05)),sx=(ENTRY[0]-cam.x)*cam.z+540,sy=(ENTRY[1]-cam.y)*cam.z+800,r=lerp(1500,30,q);
    portal(sx,sy,r,lerp(540,sx,q),lerp(800,sy,q),Math.min(1,r/520),1-seg(t,OUT1-.3,OUT1-.04))}
}
window.render=function(t){
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
  if(t<IN1)opening(t);else if(t<OUT0){inside(t);ctx.drawImage(ins,0,0)}else closing(t);
  ctx.setTransform(1,0,0,1,0,0);captions(t);legal(t);
};
window.setWords=setWords;window.EVENTS=[];
