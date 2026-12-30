"use strict";
/* Vertical section through one finger joint. Joint line y=900; top bone head is convex, bottom bone base is cupped. */
const POP=14.86,COL=18.45;
const blobR=(x,y,rx,ry,c,a=0)=>{E(x,y,rx,ry,a);fill(c)};
function tube(d,w,cols){path(d,false);stroke(cols[0],w);path(d,false);stroke(cols[1],w*.72);ctx.save();ctx.translate(-w*.1,-w*.12);path(d,false);stroke(cols[2],w*.16);ctx.restore()}
const ART=['#5e0a16','#c01f34','rgba(255,170,160,.85)'];
/* static soft tissue: skin, fat globules, muscle and tendon fibres, capillaries */
const BG=layer(-500,-500,2080,2900,1.5,()=>{
  const r=rng(17);
  ctx.fillStyle=lg(0,-500,0,2400,['#8a3a40','#6a2430','#8a3a40']);ctx.fillRect(-500,-500,2080,2900);
  for(const s of[-1,1]){ctx.save();if(s>0){ctx.translate(1080,0);ctx.scale(-1,1)}
    // skin: epidermis + dermis
    ctx.fillStyle=lg(-500,0,95,0,['#c9765f','#e8a084','#f8c9a8']);ctx.fillRect(-500,-500,595,2900);
    for(let i=0;i<260;i++)blobR(-200+r()*280,-500+r()*2900,3+r()*6,3+r()*6,'rgba(160,80,60,.28)');
    path([[-40,-500],[-10,0,-55,500,-25,900],[5,1300,-50,1900,-20,2400]],false);stroke('#ffdcc0',34);stroke('#c97a64',8);
    // fat
    ctx.fillStyle='#d9992e';ctx.fillRect(95,-500,105,2900);
    for(let i=0;i<330;i++){const x=88+r()*122,y=-500+r()*2900,q=12+r()*18;blob(x,y,q,'rgba(150,90,16,.65)');blob(x-2,y-3,q*.86,'#f6ce5c');blob(x-q*.3,y-q*.35,q*.26,'#fff2b8')}
    // muscle and tendon fibres
    ctx.fillStyle=lg(195,0,330,0,['#d8574a','#b23a34','#8d2428']);ctx.fillRect(195,-500,120,2900);
    for(let i=0;i<9;i++){const x=200+i*13;path([[x,-500],[x+26,100,x-18,500,x+8,900],[x+34,1300,x-16,1900,x+10,2400]],false);stroke(i%2?'rgba(255,170,140,.6)':'rgba(84,10,20,.55)',6+r()*4)}
    path([[212,-500],[205,200,150,600,162,900],[150,1200,205,1600,212,2400]],false);stroke('#a8584c',44);stroke('#f2b7a0',30);stroke('#ffe6da',7);
    tube([[120,-500],[190,0,90,300,150,560],[200,760,80,1000,130,1250],[180,1500,100,1900,150,2400]],22,ART);
    tube([[150,560],[220,540,250,470,300,420]],13,ART);tube([[130,1250],[210,1290,250,1340,305,1390]],13,ART);
    ctx.restore()}
  // connective tissue behind the joint
  ctx.fillStyle=lg(300,0,780,0,['#7a2a34','#a04048','#7a2a34']);ctx.fillRect(312,-500,456,2900);
  for(let i=0;i<200;i++){const x=320+r()*440,y=-500+r()*2900;path([[x,y],[x+20,y+40,x-10,y+90,x+6,y+140]],false);stroke('rgba(255,160,150,.18)',5)}
});
/* bones: ivory cortex, porous interior, glassy cartilage cap */
const headPath=()=>path([[410,-500],[410,200,420,520,340,660],[268,770,300,872,410,884],[470,893,500,896,540,896],[580,896,610,893,670,884],[780,872,812,770,740,660],[660,520,670,200,670,-500]]);
const basePath=()=>path([[410,2400],[410,1700,420,1330,330,1150],[268,1030,282,928,350,916],[420,912,470,952,540,952],[610,952,660,912,730,916],[798,928,812,1030,750,1150],[660,1330,670,1700,670,2400]]);
function boneArt(d,r,sy){ctx.save();ctx.shadowColor='rgba(40,8,8,.65)';ctx.shadowBlur=34;d();fill(lg(270,0,810,0,['#b08c54','#e8cf98','#fff8e2','#f1dfb0','#a98752']));ctx.restore();
  ctx.save();d();ctx.clip();for(let i=0;i<360;i++){const x=540+(r()-.5)*(250+170*r()),y=sy+(r()-.5)*640,q=3+r()*9;blobR(x,y,q,q*1.3,'rgba(160,116,62,.26)',r());blobR(x-2,y-2,q*.6,q*.8,'rgba(135,84,44,.3)',r());blobR(x+q*.5,y+q*.7,q*.5,q*.28,'rgba(255,250,230,.65)')}ctx.restore();d();stroke('#8a6a3c',5)}
const TOP=layer(220,-500,640,1440,2,()=>{boneArt(headPath,rng(31),560);
  ctx.save();headPath();ctx.clip();path([[280,800],[300,872,410,884,410,884],[470,893,500,896,540,896],[580,896,610,893,670,884],[740,875,780,840,800,800]],false);stroke('#b8d8e2',62);stroke('#e4f6fa',40);ctx.translate(0,-9);stroke('#ffffff',7);ctx.restore()});
const BOT=layer(220,860,640,1560,2,()=>{boneArt(basePath,rng(32),1240);
  ctx.save();basePath();ctx.clip();path([[285,1000],[290,935,320,920,350,916],[420,912,470,952,540,952],[610,952,660,912,730,916],[760,920,790,935,795,1000]],false);stroke('#b8d8e2',62);stroke('#e4f6fa',40);ctx.translate(0,8);stroke('#ffffff',7);ctx.restore()});

/* joint state */
const gapAt=t=>{let g=24+40*ease(seg(t,4.6,7.6))+62*ease(seg(t,8.2,12.6))+16*ease(seg(t,12.6,14.8));
  if(t>POP)g=142+100*spring(t-POP,16,.45);g-=16*ease(seg(t,COL,COL+.25));return lerp(g,28,ease(seg(t,20.2,23.4)))};
const radiusAt=t=>{if(t<POP)return 0;let R=126*spring(t-POP,20,.4);R*=1-.42*ease(seg(t,COL,COL+.16));return R*(1-ease(seg(t,19.6,22.6)))};
const pressure=t=>ease(seg(t,9.6,12.4))*(1-ease(seg(t,POP,POP+.6)));

function renderInside(t){
  const CAM=[[2.5,540,900,1.0],[3.3,540,900,1.06],[5.2,540,900,1.2],[7.8,540,905,1.14],[9.6,540,905,1.32],[12.6,540,905,1.72],[14.7,540,905,1.95],[15.1,540,905,1.5],[16.8,540,905,1.66],[18.3,540,905,1.92],[18.8,540,905,1.7],[20.4,540,905,1.5],[22.3,540,900,1.06],[25,540,900,1.0]];
  let[x,y,z]=keys(CAM,t);z*=1+.014*Math.sin(t*2.1);x+=Math.sin(t*1.3)*5;y+=Math.cos(t*1.7)*5;
  const kick=(s,a)=>t>s&&t<s+.45?Math.sin((t-s)*85)*(s+.45-t)*a:0,tr=Math.sin(t*63)*3.2*seg(t,11,14.6)*(t<POP?1:0);
  const sh=kick(POP,70)+kick(COL,40)+tr;
  ctx.setTransform(z,0,0,z,540-x*z+sh,800-y*z+sh*.5);
  put(BG);
  const g=gapAt(t),up=(g-56)*.55,dn=(g-56)*.45,P=pressure(t),R=radiusAt(t);
  // synovial fluid inside the capsule; walls are drawn inward as pressure drops
  const pinch=P*62-(t>POP?26*Math.exp(-(t-POP)*3)*Math.cos((t-POP)*18):0);
  const cap=()=>path([[398,470-up],[300,600-up,216+pinch*1.6,760,230+pinch,900],[216+pinch*1.6,1040,300,1200+dn,398,1330+dn],[682,1330+dn],[780,1200+dn,864-pinch*1.6,1040,850-pinch,900],[864-pinch*1.6,760,780,600-up,682,470-up]]);
  ctx.save();cap();fill(rad(540,900,40,420,['#f6d77e','#e0a84c','#b86a40']));ctx.clip();
  if(P>0){ctx.fillStyle=`rgba(60,110,190,${P*.34})`;ctx.fillRect(100,300,900,1200)}
  const r=rng(12);for(let i=0;i<130;i++){const px=240+r()*600+Math.sin(t*1.6+i)*14,py=480+((r()*850-t*(14+r()*30))%850+850)%850;blob(px,py,2+r()*4,'rgba(255,250,225,.55)')}
  for(let i=0;i<5;i++){path([[240,620+i*150],[400,590+i*150+Math.sin(t*2+i)*30,660,660+i*150,850,615+i*150]],false);stroke('rgba(255,244,200,.22)',9)}
  ctx.restore();
  // membrane: fibrous outer layer and pink synovial lining, drawn once per side
  for(const s of[0,1]){ctx.save();if(s){ctx.translate(1080,0);ctx.scale(-1,1)}
    const w=()=>path([[398,470-up],[300,600-up,216+pinch*1.6,760,230+pinch,900],[216+pinch*1.6,1040,300,1200+dn,398,1330+dn]],false);
    ctx.save();ctx.shadowColor='rgba(40,4,12,.55)';ctx.shadowBlur=20;w();stroke('rgba(214,226,246,.62)',52);ctx.restore();w();stroke('rgba(150,170,214,.5)',34);
    ctx.translate(17,0);w();stroke('#e8808c',15);ctx.translate(3,0);w();stroke('#ffc6c8',4);ctx.translate(-36,0);w();stroke('rgba(255,255,255,.85)',5);ctx.restore()}
  // dissolved gas: scattered, then drawn into the joint space, later diffusing back
  const q=rng(44),pull=ease(seg(t,10.9,POP)),back=seg(t,19.6,22.6);
  for(let i=0;i<120;i++){const a=q()*TAU,rr=90+q()*190,s=3+q()*7,ph=q();
    let px,py,al;
    if(t<POP){const k=ease(clamp((pull-ph*.45)/.55));px=540+Math.cos(a)*rr*(1-k*.92)+Math.sin(t*2+i)*9;py=900+Math.sin(a)*rr*(1-k)*.8+Math.cos(t*2.3+i)*9*(1-k)+(q()-.5)*g*.5*k;al=seg(t,7.4,9)*.95}
    else{const k=clamp((back-ph*.5)/.5);if(k<=0)continue;px=540+Math.cos(a)*lerp(R*.9,rr+40,ease(k));py=900+Math.sin(a)*lerp(R*.6,rr*.8,ease(k));al=1-k*.55}
    if(al<=0)continue;blob(px,py,s,`rgba(225,246,255,${al*.8})`);blob(px-s*.3,py-s*.3,s*.35,`rgba(255,255,255,${al})`)}
  if(t>12.6&&t<POP)for(let i=0;i<9;i++){const u=ease(seg(t,12.6+i*.18,13.8+i*.12)),a=i*2.4;const rr=(1-u)*150+30,bx=540+Math.cos(a+t)*rr,by=900+Math.sin(a+t)*rr*.35,bs=8+9*u;E(bx,by,bs,bs);fill('rgba(190,230,255,.6)');stroke('rgba(255,255,255,.95)',2.5);blob(bx-bs*.3,by-bs*.3,bs*.25,'#fff')}
  ctx.save();ctx.translate(0,-up);put(TOP);ctx.restore();ctx.save();ctx.translate(0,dn);put(BOT);ctx.restore();
  // the gas cavity
  if(R>3){const cy=900+(dn-up)*.5+4,ry=Math.min(R,Math.max(18,(g+30)*.5)),wob=Math.sin(t*11)*(t<19.6?3:1)+(t>COL?Math.sin(t*46)*9*Math.exp(-(t-COL)*5):0);
    soft(540,cy,R*1.5,ry*1.7,'190,235,255',.45);
    E(540,cy,R+wob,ry-wob);fill(rad(540-R*.3,cy-ry*.35,4,R*1.25,['rgba(255,255,255,.95)','rgba(196,232,252,.82)','rgba(78,128,180,.86)','rgba(225,248,255,.98)']));stroke('#f2fdff',6);
    E(540-R*.42,cy-ry*.42,R*.2,ry*.13,-.4);fill('rgba(255,255,255,.95)');E(540,cy,R*.82,ry*.78);stroke('rgba(255,255,255,.35)',3)}
  // sound waves: the pop, then the smaller collapse
  for(const[s,a,n]of[[POP,1,4],[COL,.75,3]]){const u=t-s;if(u<0||u>1.1)continue;
    if(u<.16)soft(540,900,520,400,'255,250,225',.8*a*(1-u/.16));
    for(let i=0;i<n;i++){const k=(u-i*.09)/.75;if(k<=0||k>=1)continue;E(540,900,60+k*520,40+k*440);stroke(`rgba(255,246,214,${a*(1-k)})`,20*(1-k)+3);E(540,900,44+k*505,26+k*425);stroke(`rgba(120,215,255,${a*(1-k)*.8})`,8*(1-k)+1)}}
  // smooth, undamaged cartilage: a light sweep along both surfaces
  const sw=seg(t,20.9,22.3);if(sw>0&&sw<1){const px=300+sw*480;soft(px,890-up,90,36,'255,255,255',.9*win(t,20.9,22.3,.3));soft(px,940+dn,90,36,'255,255,255',.9*win(t,20.9,22.3,.3))}
  grade();
}
