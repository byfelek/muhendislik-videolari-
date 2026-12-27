"use strict";
/* STANDARD CHARACTER PRESET (from kanal-2-anatomi/what-causes-hiccups). Load after common.js.
   Gentle 3/4 view, medium shot, warm multi-stop skin, no hands.
   Head units: hairline -150, brow -30, nose base 90, chin 210 (equal thirds). Do NOT edit the geometry.

   const person = characterPreset({clothes:[...4 stops], hair:[...4 stops]});  // colours only
   person.draw(t, expr, motion);   // call with the world camera transform already set (head centre 540,630)
   expr   = {open:1, gx:0, gy:0, brow:0, smile:.18, o:0}   open: lids 0..1.2, brow: raise 0..1, o: round mouth 0..1
   motion = {jolt:0, tilt:0}                                jolt: upward jerk -1..1, tilt: extra head roll (rad) */
const CHARACTER_COLOURS={
  clothes:['#e9b355','#cc8434','#8f4a22','#5c2c18'], fold:'rgba(100,44,12,.5)', foldLight:'rgba(255,220,150,.35)', glow:'255,232,170',
  collar:['#9c561f','#d99a44'],
  hair:['#8c5434','#5e301e','#35190f','#1d0c08'], hairBack:['#4a2a1c','#24120c','#140906'], hairShine:'255,196,138', strand:'226,156,102', brow:'rgba(74,36,20,.82)'};
function characterPreset(colours={}){
  const C={...CHARACTER_COLOURS,...colours},HS=1.7,HX=540,HY=630;
  const TORSO=layer(-100,900,1300,1500,1,()=>{
    const sh=()=>path([[430,1040],[330,1100,150,1130,80,1270],[-20,1450,-40,1900,-40,2400],[1150,2400],[1150,1850,1120,1430,1010,1260],[920,1130,760,1100,660,1040]]);
    ctx.save();ctx.shadowColor='rgba(30,6,8,.5)';ctx.shadowBlur=50;sh();fill(lg(80,1100,1100,2000,C.clothes));ctx.restore();
    ctx.save();sh();ctx.clip();soft(300,1230,300,210,C.glow,.6);soft(1010,1650,280,600,'60,20,6',.55);soft(560,1110,230,120,'80,30,8',.5);
    blurred(10,()=>{for(const p of[[[270,1300],[330,1500,270,1700,300,2000]],[[830,1290],[780,1520,860,1750,830,2050]]]){path(p,false);stroke(C.fold,34);ctx.translate(22,-4);path(p,false);stroke(C.foldLight,16);ctx.translate(-22,4)}});ctx.restore();
  });
  const hf=(fn)=>{ctx.save();ctx.translate(HX,HY);ctx.scale(HS,HS);fn();ctx.restore()};
  const neckPath=()=>path([[-78,130],[-72,200,-74,250,-92,292],[-40,338,70,338,128,286],[104,240,102,180,116,100]]);
  const facePath=()=>path([[0,-228],[-80,-228,-132,-176,-141,-92],[-147,-52,-146,-28,-136,-6],[-134,8,-146,36,-145,62],[-142,112,-116,152,-84,186],[-62,206,-44,212,-24,212],[6,212,32,205,62,186],[104,160,138,116,149,62],[162,0,166,-80,150,-140],[124,-208,70,-228,0,-228]]);
  const HEAD=layer(230,100,700,1100,1.5,()=>hf(()=>{
    // back of the hair
    path([[0,-262],[140,-268,212,-150,200,-30],[196,40,178,90,140,120],[120,60],[40,-180]]);fill(lg(-50,-260,200,100,C.hairBack));
    // neck
    neckPath();fill(lg(-90,0,130,0,['#e09a7e','#f8c2a0','#eca684','#c07058','#984e42']));
    ctx.save();neckPath();ctx.clip();blurred(14,()=>{path([[-110,110],[-70,235,40,250,150,110],[150,80],[-110,80]]);fill('rgba(112,42,38,.62)')});
    blurred(9,()=>{path([[108,150],[70,215,20,260,-8,310]],false);stroke('rgba(255,216,188,.55)',18);path([[122,170],[100,240,62,285,26,325]],false);stroke('rgba(130,50,44,.35)',14)});ctx.restore();
    // face
    ctx.save();ctx.shadowColor='rgba(70,20,20,.32)';ctx.shadowBlur=30;ctx.shadowOffsetY=12;facePath();fill(lg(-150,-120,170,120,['#f6bd9a','#ffd8ba','#f9c4a2','#e69e7e','#b96e58']));ctx.restore();
    ctx.save();facePath();ctx.clip();
    soft(-35,-120,110,70,'255,238,218',.8);soft(62,48,62,44,'255,224,198',.8);soft(-108,46,30,42,'255,228,204',.7);
    blurred(9,()=>{E(-85,-8,44,24);fill('rgba(160,74,60,.22)');E(32,-8,48,25);fill('rgba(160,74,60,.2)')});
    blurred(13,()=>{path([[152,20],[140,110,80,180,0,215],[20,240],[180,200]]);fill('rgba(128,50,46,.55)');path([[-150,70],[-130,150,-90,195,-50,212],[-120,230],[-180,100]]);fill('rgba(140,58,50,.35)')});
    soft(62,78,62,40,'236,104,90',.3);soft(-105,72,34,38,'236,104,90',.3);soft(-28,180,44,24,'255,222,198',.75);soft(-27,164,36,11,'140,56,48',.38);
    soft(130,-60,55,130,'136,58,48',.36);ctx.restore();
    // short soft nose: tip, nostril accent, faint side shade; no bridge line
    blurred(9,()=>{path([[-14,-2],[-10,30,2,62,-4,84],[-18,90,-24,70,-22,44]]);fill('rgba(176,88,68,.24)')});
    soft(-33,66,21,18,'255,236,216',.95);soft(-31,93,32,9,'140,54,46',.5);soft(-4,78,15,15,'190,94,74',.42);
    blurred(1.2,()=>{E(-14,86,8,4,.25);fill('rgba(120,46,42,.75)');E(-47,87,5,3.4,-.3);fill('rgba(120,46,42,.55)')});
    blurred(1.6,()=>{path([[-8,72],[5,80,0,92,-12,90]],false);stroke('rgba(160,76,62,.45)',2.6)});
    // ear, between brow and nose-base lines
    soft(170,40,40,60,'110,42,38',.45);
    const ear=()=>path([[138,-8],[152,-34,186,-30,188,4],[190,32,176,46,172,62],[166,84,144,88,138,72],[134,52,134,16,138,-8]]);
    ear();fill(lg(140,-30,190,85,['#ffcbab','#eb9c7e','#c26e58']));
    blurred(1.6,()=>{path([[148,-10],[162,-26,180,-16,177,6],[174,24,164,28,165,42]],false);stroke('rgba(150,68,56,.7)',5);E(155,34,8,13,.2);fill('rgba(140,60,50,.65)')});
    // hair: hairline exactly at -150 in the middle of the forehead
    const hair=()=>path([[-138,-84],[-164,-190,-90,-272,8,-270],[130,-274,208,-188,200,-80],[198,-40,190,-14,172,6],[168,-30,158,-40,140,-30],[140,-6,134,8,124,14],[118,-22,130,-60,118,-96],[84,-148,30,-156,-26,-150],[-76,-144,-122,-122,-138,-84]]);
    ctx.save();ctx.shadowColor='rgba(80,26,18,.5)';ctx.shadowBlur=20;ctx.shadowOffsetY=10;hair();fill(lg(-140,-270,200,0,C.hair));ctx.restore();
    ctx.save();hair();ctx.clip();soft(-10,-228,110,38,C.hairShine,.45);const r=rng(4);
    for(let i=0;i<190;i++){const x=-175+r()*350,y=-268+r()*190;path([[x,y+r()*26],[x+26,y-16,x+58,y-6,x+80+r()*30,y+26+r()*30]],false);stroke(i%3?`rgba(${C.strand},${.1+r()*.18})`:'rgba(18,7,3,.35)',.8+r()*1.6)}
    ctx.restore();
  }));

  function eye(cx,w,open,gx,gy,smile){
    const h=w*.27*open,y=-4,L=cx-w/2,R=cx+w/2,low=y+w*.19-smile*7;
    if(open<.18){path([[L,y+2],[cx,y+13-smile*24,R,y]],false);stroke('#4f2218',5);path([[L+5,y-9],[cx,y-18,R-5,y-11]],false);stroke('rgba(150,72,56,.35)',2.5);return}
    const shape=()=>path([[L,y+2],[cx-w*.22,y-h*1.25,cx+w*.24,y-h*1.2,R,y],[cx+w*.22,low,cx-w*.22,low+1,L,y+2]]);
    ctx.save();shape();fill(lg(cx,y-h,cx,low,['#cfb6b0','#f8efec','#fffaf6','#e2ccc4']));ctx.clip();
    const q=w*.215,ix=cx+gx,iy=y+gy;blob(ix,iy,q,rad(ix,iy+q*.4,1,q,['#b98550','#80502a','#40200f','#1e0e08']));blob(ix,iy,q*.45,'#100604');
    blob(ix-q*.34,iy-q*.36,q*.24,'rgba(255,255,255,.96)');soft(cx,y-h,w*.6,w*.22,'96,44,36',.42);ctx.restore();
    path([[L,y+2],[cx-w*.22,y-h*1.25,cx+w*.24,y-h*1.2,R,y]],false);stroke('#421b14',3.6);
    path([[L+3,y-9-h*.55],[cx,y-h*1.35-11,R-2,y-10-h*.45]],false);stroke('rgba(146,68,54,.5)',2.2);
    path([[R,y],[cx+w*.22,low,cx-w*.22,low+1,L,y+2]],false);stroke('rgba(150,76,62,.35)',1.8);
  }
  function face(o){
    const{open,gx,gy,brow,smile,o:round}=o,lift=brow*16;
    eye(-85,54,open,gx*.85,gy,smile);eye(32,60,open,gx,gy,smile);
    for(const[x0,x1,y0,y1,th]of[[-116,-56,-26,-34,8],[0,70,-36,-25,10]]){
      path([[x0,y0-lift],[(x0+x1)/2,(y0+y1)/2-12-lift*1.15,x1,y1-lift],[(x0+x1)/2,(y0+y1)/2-12+th-lift*1.15,x0,y0+th*.7-lift]]);fill(C.brow)}
    // mouth
    const mx=-26,my=134,w=lerp(46,20,round),lip=smile*9,gap=round*30+smile*9;
    soft(mx,my+4,w+26,30,'176,72,62',.16);
    if(gap>2){path([[mx-w,my-lip],[mx,my-6,mx+w,my-lip],[mx+w*.5,my+gap+4,mx-w*.5,my+gap+4,mx-w,my-lip]]);fill('#561820');
      if(smile>.4){ctx.save();ctx.clip();ctx.fillStyle='#f6eee8';ctx.fillRect(mx-w,my-10,w*2,12);ctx.restore()}}
    path([[mx-w,my-lip],[mx-w*.55,my-10-lip*.3,mx-w*.22,my-13,mx-w*.1,my-9],[mx,my-6,mx+2,my-6,mx+w*.14,my-10],[mx+w*.42,my-14,mx+w*.66,my-10-lip*.4,mx+w,my-lip],[mx+w*.4,my-2,mx-w*.4,my-1,mx-w,my-lip]]);fill(lg(mx,my-13,mx,my,['#c66a70','#a94a52']));
    path([[mx-w,my-lip],[mx-w*.5,my+gap,mx+w*.5,my+gap,mx+w,my-lip],[mx+w*.55,my+gap+19,mx-w*.55,my+gap+20,mx-w,my-lip]]);fill(lg(mx,my+gap,mx,my+gap+18,['#e88e8e','#cc666c','#b45660']));
    soft(mx,my+gap+6,w*.55,6,'255,220,216',.85);
    path([[mx-w,my-lip],[mx-w*.4,my+gap*.0-1,mx+w*.4,my-2,mx+w,my-lip]],false);stroke('rgba(116,32,38,.6)',1.8);
  }

  return{draw(t,expr={},motion={}){
    const o={open:1,gx:0,gy:0,brow:0,smile:.18,o:0,...expr},j=motion.jolt||0,br=Math.sin(t*2.4)*5;
    ctx.save();ctx.translate(0,-j*42+br*.6);put(TORSO);ctx.restore();
    ctx.save();ctx.translate(540,1150);ctx.rotate(j*.045+(motion.tilt||0));ctx.translate(-540,-1150-j*78+br);
    put(HEAD);hf(()=>face(o));ctx.restore();
    ctx.save();ctx.translate(0,-j*42+br*.6);path([[430,1096],[500,1180,660,1176,716,1092]],false);stroke(C.collar[0],34);stroke(C.collar[1],16);ctx.restore();
  }};
}
