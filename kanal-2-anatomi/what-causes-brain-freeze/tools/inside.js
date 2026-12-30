"use strict";
/* One continuous tall anatomical section: mouth/palate (y 650..1900) -> trigeminal nerve -> inside the skull (y -1900..-200). */
const blobR=(x,y,rx,ry,c,a=0)=>{E(x,y,rx,ry,a);fill(c)};
function bone(top,bot,r){ // ivory bone with porous diploe and cortical plates
  const d=()=>{ctx.beginPath();for(let x=-500;x<=1580;x+=40)ctx[x>-500?'lineTo':'moveTo'](x,top(x));for(let x=1580;x>=-500;x-=40)ctx.lineTo(x,bot(x));ctx.closePath()};
  ctx.save();ctx.shadowColor='rgba(40,8,8,.6)';ctx.shadowBlur=26;d();fill(lg(0,top(540),0,bot(540),['#fff8e2','#f1dfb0','#e2c78e','#f4e3b8','#b9975c']));ctx.restore();
  ctx.save();d();ctx.clip();const h=bot(540)-top(540);
  for(let i=0;i<520;i++){const x=-500+r()*2080,y=top(x)+h*.22+r()*h*.56,q=3+r()*11;blobR(x,y,q*1.4,q,'rgba(150,104,52,.5)',r());blobR(x-2,y-2,q*.8,q*.55,'rgba(120,70,36,.55)',r());blobR(x+q*.4,y+q*.6,q*.5,q*.25,'rgba(255,250,230,.6)')}
  ctx.restore();d();stroke('#8a6a3c',4)}
function muscle(y0,y1,r,tilt=0){const n=Math.ceil((y1-y0)/24);
  ctx.save();ctx.beginPath();ctx.rect(-500,y0,2080,y1-y0);ctx.clip();ctx.fillStyle=lg(0,y0,0,y1,['#d8574a','#b23a34','#8d2428']);ctx.fillRect(-500,y0,2080,y1-y0);
  for(let i=-6;i<n+6;i++){const y=y0+i*24;path([[-500,y],[0,y+30+tilt,500,y-30,900,y+14],[1200,y+40-tilt,1400,y-10,1580,y+8]],false);stroke(i%2?'rgba(255,160,132,.55)':'rgba(84,10,20,.5)',9+r()*5)}
  ctx.restore()}
function fat(y0,y1,r){ctx.fillStyle=lg(0,y0,0,y1,['#eab544','#d9992e']);ctx.fillRect(-500,y0,2080,y1-y0);
  ctx.save();ctx.beginPath();ctx.rect(-500,y0,2080,y1-y0);ctx.clip();const n=(y1-y0)*5;
  for(let i=0;i<n;i++){const x=-500+r()*2080,y=y0+r()*(y1-y0),q=10+r()*17;blobR(x,y,q,q,'rgba(150,90,16,.6)');blobR(x-2,y-3,q*.86,q*.86,'#f6ce5c');blobR(x-q*.3,y-q*.35,q*.28,q*.28,'#fff2b8')}ctx.restore()}
function skin(y0,y1){ctx.fillStyle=lg(0,y0,0,y1,['#f8c9a8','#eaa888','#cf7f68']);ctx.fillRect(-500,y0,2080,y1-y0)}
function tube(d,w,cols){path(d,false);stroke(cols[0],w);path(d,false);stroke(cols[1],w*.74);ctx.save();ctx.translate(-w*.08,-w*.16);path(d,false);stroke(cols[2],w*.16);ctx.restore()}
const ART=['#5e0a16','#c01f34','rgba(255,170,160,.85)'],VEIN=['#14245e','#2f56b8','rgba(175,205,255,.8)'],NRV=['#7a4a06','#eeb82c','rgba(255,248,196,.95)'];

const WORLD=layer(-500,-2100,2080,4300,1.5,()=>{
  const r=rng(17);
  ctx.fillStyle=lg(0,-2100,0,2200,['#7a3a3a','#a2504a','#8a3a40']);ctx.fillRect(-500,-2100,2080,4300);
  /* ---- skull vault ---- */
  skin(-2100,-1850);fat(-1850,-1730,r);muscle(-1730,-1640,r);
  /* ---- brain: folded cortex ---- */
  ctx.fillStyle=lg(0,-1440,0,-200,['#7e2c44','#96394e','#6a2236']);ctx.fillRect(-500,-1440,2080,1260);
  for(let row=0;row<9;row++)for(let col=0;col<10;col++){const x=-440+col*225+(row%2)*112+(r()-.5)*50,y=-1300+row*132+(r()-.5)*40,a=(r()-.5)*1.4;
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.shadowColor='rgba(50,4,18,.7)';ctx.shadowBlur=20;ctx.shadowOffsetY=10;E(0,0,135+r()*25,78+r()*16);fill(rad(-40,-34,8,170,['#ffd0c8','#eb9a9c','#c86478','#8e3450']));ctx.restore();
    ctx.save();ctx.translate(x,y);ctx.rotate(a);for(let k=0;k<2;k++){path([[-92+r()*20,-8+k*30],[-40,-46+k*34,8,34-r()*20,48,-8+k*22],[70,-28+k*20,92,8,100,4+k*14]],false);stroke('rgba(120,30,62,.55)',11);ctx.translate(2,7);path([[-80,-6+k*28],[-34,-40+k*34,10,30,50,-8+k*20]],false);stroke('rgba(255,224,214,.4)',5);ctx.translate(-2,-7)}ctx.restore()}
  // surface vessels
  for(const[d,w,c]of[[[[-500,-700],[-100,-640,200,-820,330,-600],[430,-440,300,-330,380,-210]],40,VEIN],[[[1580,-880],[1200,-760,880,-820,800,-560],[740,-380,900,-300,880,-200]],46,VEIN],[[[1580,-560],[1150,-520,980,-640,760,-430]],26,ART],[[[-500,-430],[-100,-380,60,-560,230,-430]],22,ART]])tube(d,w,c);
  /* ---- skull base ---- */
  bone(x=>-250+Math.sin(x/170)*30,x=>-60+Math.sin(x/130+2)*46,r);
  /* ---- deep face: muscle, fat, vessels ---- */
  muscle(-20,300,r,26);fat(300,420,r);muscle(420,660,r,-30);
  for(const[d,w,c]of[[[[-500,120],[0,40,200,260,460,230],[640,200,560,60,640,-60]],58,ART],[[[-500,230],[0,200,260,420,520,370],[640,340,600,500,720,660]],66,VEIN],[[[1580,60],[1200,120,1100,330,900,420],[760,480,900,600,860,700]],52,ART],[[[1580,240],[1240,260,1190,470,1010,560]],40,VEIN]])tube(d,w,c);
  /* ---- nasal cavity ---- */
  const nas=()=>path([[-500,700],[0,650,400,700,700,672],[950,650,1200,730,1580,690],[1580,860],[1100,880,700,830,300,862],[0,884,-200,850,-500,860]]);
  ctx.save();ctx.shadowColor='rgba(30,0,8,.7)';ctx.shadowBlur=22;nas();fill(lg(0,660,0,870,['#3a0c18','#6a1a2c','#4a101e']));ctx.restore();
  for(const[x,y,a,b]of[[170,735,170,48],[560,752,190,54],[970,744,165,46]]){E(x,y,a,b,.06);fill(rad(x-50,y-20,8,a,['#ffb8ac','#de6c74','#96304a']));E(x-40,y-18,a*.4,8,.06);fill('rgba(255,235,228,.55)')}
  /* ---- hard palate bone ---- */
  bone(x=>862+Math.sin(x/190)*12,x=>992+Math.sin(x/240+1)*9,r);
  /* ---- oral cavity ---- */
  ctx.fillStyle=lg(0,1030,0,1520,['#4e101e','#3a0a16','#5a1624']);ctx.fillRect(-500,1030,2080,520);
  soft(1150,1250,300,330,'200,70,80',.55);soft(560,1190,520,120,'170,60,74',.35);
  for(let i=0;i<5;i++){path([[1010+i*46,1060],[1190+i*40,1150,1190+i*40,1350,1020+i*46,1500]],false);stroke(i%2?'rgba(230,110,110,.28)':'rgba(30,0,6,.45)',26)}
  /* ---- tongue ---- */
  const tg=()=>path([[90,1560],[100,1440,230,1390,420,1402],[700,1420,840,1330,1040,1360],[1200,1390,1330,1500,1580,1440],[1580,1800],[60,1800]]);
  ctx.save();ctx.shadowColor='rgba(30,0,8,.8)';ctx.shadowBlur=34;tg();fill(lg(0,1360,0,1760,['#ff9c9a','#e2606a','#b83a4a','#8a2232']));ctx.restore();
  ctx.save();tg();ctx.clip();for(let i=0;i<900;i++){const x=80+r()*1500,y=1350+r()*120;blobR(x,y,4+r()*6,3+r()*5,i%2?'rgba(255,200,196,.6)':'rgba(150,30,50,.35)')}
  for(let i=0;i<34;i++){const x=40+i*48;path([[x,1800],[x+30,1640,x+90,1560,x+190,1500]],false);stroke(i%2?'rgba(255,160,140,.4)':'rgba(90,10,26,.45)',11)}ctx.restore();
  muscle(1780,1920,r,20);fat(1920,2040,r);skin(2040,2200);
  /* ---- lips and teeth at the front ---- */
  for(const[x,y,s]of[[-10,1075,1],[-30,1470,-1]]){ctx.save();ctx.shadowColor='rgba(30,0,8,.6)';ctx.shadowBlur=24;E(x,y,95,70,s*.3);fill(rad(x-20,y-s*20,8,110,['#ffc0b0','#e07a7a','#a43e50']));ctx.restore()}
  const tooth=(x,y,h,s)=>{const d=()=>path([[x-34,y],[x-36,y+s*h*.7,x-18,y+s*h,x+2,y+s*h],[x+28,y+s*h,x+34,y+s*h*.6,x+32,y]]);ctx.save();ctx.shadowColor='rgba(30,0,8,.6)';ctx.shadowBlur=16;d();fill(lg(x-36,0,x+34,0,['#d9d2c4','#ffffff','#efe9da','#b3a990']));ctx.restore()};
  tooth(112,1055,135,1);tooth(186,1052,112,1);tooth(108,1490,120,-1);tooth(182,1470,96,-1);
});

/* ---------- nerve network ---------- */
const TRUNKN=[[640,940],[660,800,610,640,660,520],[700,440,760,420,720,330],[660,180,760,40,660,-160],[590,-330,720,-420,600,-560]];
const ROOTS=[[[330,1052],[360,990,520,1000,640,940]],[[470,1050],[500,990,600,990,640,940]],[[620,1046],[610,1000,650,980,640,940]],[[800,1048],[780,990,690,990,640,940]],[[940,1042],[900,970,720,1000,640,940]]];
const UPPER=[[[600,-560],[430,-720,160,-760,95,-960],[60,-1110,120,-1250,70,-1400]],[[600,-560],[780,-700,960,-760,1000,-960],[1030,-1150,960,-1260,1010,-1400]]];
function bez(p,u){const n=p.length-1,i=Math.min(n-1,u*n|0),f=u*n-i,a=p[i].slice(-2),s=p[i+1],m=1-f;
  return[0,1].map(d=>m*m*m*a[d]+3*m*m*f*s[d]+3*m*f*f*s[2+d]+f*f*f*s[4+d])}
function pulses(t,p,n,sp,a,size=1){if(a<=0)return;for(let i=0;i<n;i++){const u=((i/n+t*sp)%1+1)%1,[x,y]=bez(p,u);soft(x,y,46*size,46*size,'255,220,90',a);
    const[x0,y0]=bez(p,Math.max(0,u-.05));ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x,y);stroke(`rgba(255,250,215,${a})`,12*size);blob(x,y,9*size,`rgba(255,255,240,${a})`)}}
function nerves(t){
  const fire=seg(t,8.6,9.2)*(1-.75*seg(t,21,22.2)),base=.35*seg(t,4.4,5);
  tube(TRUNKN,36,NRV);for(const p of ROOTS)tube(p,17,NRV);for(const p of UPPER)tube(p,16,NRV);
  E(649,-372,58,76,-.4);fill(rad(630,-400,6,94,['#fff2b0','#f0b830','#9a6408']));for(let i=0;i<9;i++){const a=i*2.4;blob(649+Math.cos(a)*28,-372+Math.sin(a)*44,9,'rgba(150,90,6,.6)')}
  for(const[i,p]of ROOTS.entries()){const[x,y]=p[0];for(const s of[-1,0,1]){path([[x,y],[x+s*12,y+7,x+s*24,y+13]],false);stroke('#e8aa24',6);blob(x+s*24,y+14,7,'#ffd64a')}
    if(t>4.4){soft(x,y+10,70,40,'255,214,70',(.25+.55*fire)*seg(t,4.4,4.8)*(.6+.4*Math.sin(t*14+i*2)))}
    pulses(t+i*.13,p,2,1.3,Math.max(base,fire),.8)}
  pulses(t,TRUNKN,6,.42+.3*fire,fire,1.2);pulses(t,TRUNKN,3,.3,base,.9);
  const up=seg(t,12.4,13.2)*(1-.8*seg(t,21,22.2));for(const p of UPPER)pulses(t,p,3,.55,up);
}

/* ---------- palate mucosa, cold drink ---------- */
const PAL=x=>1050+Math.sin(x/240+1)*9;
function mucosa(t){
  const cold=seg(t,4.1,5.0)*(1-.35*seg(t,12,14)),r=rng(5);
  const d=()=>{ctx.beginPath();for(let x=-60;x<=1580;x+=20)ctx[x>-60?'lineTo':'moveTo'](x,PAL(x)-64);for(let x=1580;x>=-60;x-=20)ctx.lineTo(x,PAL(x)+10+14*Math.abs(Math.sin(x/52))*(x<520?1:.45));ctx.closePath()};
  ctx.save();ctx.shadowColor='rgba(30,0,8,.7)';ctx.shadowBlur=18;ctx.shadowOffsetY=8;d();fill(lg(0,990,0,1070,['#ffc4bc','#f08a92','#cf5668']));ctx.restore();
  ctx.save();d();ctx.clip();for(let i=0;i<260;i++){const x=r()*1500,y=1000+r()*60;blob(x,y,3+r()*5,i%2?'rgba(255,225,218,.45)':'rgba(150,30,60,.25)')}
  for(const[x,rr]of[[380,1],[560,1],[760,.7]]){soft(x,1050,230*seg(t,4.1,6)+1,80,'120,205,255',.75*cold*rr)}ctx.restore();
  if(cold>.3){const q=rng(29);ctx.save();ctx.globalAlpha=seg(cold,.3,1);for(let i=0;i<26;i++){const x=180+q()*700,y=PAL(x)+4+q()*12,s=8+q()*16;for(let k=0;k<3;k++){const a=k*1.047+q();path([[x-Math.cos(a)*s,y-Math.sin(a)*s],[x+Math.cos(a)*s,y+Math.sin(a)*s]],false);stroke('rgba(225,247,255,.95)',2.6)}}ctx.restore()}
}
function ice(x,y,s,a){ctx.save();ctx.translate(x,y);ctx.rotate(a);const d=()=>{ctx.beginPath();ctx.roundRect(-s,-s*.85,s*2,s*1.7,s*.4)};d();fill(lg(-s,-s,s,s,['rgba(255,255,255,.95)','rgba(175,222,248,.75)','rgba(90,165,220,.7)']));stroke('rgba(255,255,255,.9)',4);
  path([[-s*.6,-s*.45],[0,-s*.6,s*.55,-s*.35]],false);stroke('#fff',7);ctx.restore()}
function drink(t){
  if(t<3.2||t>13)return;
  const front=lerp(-120,1150,ease(seg(t,3.4,5.6))),lift=ease(seg(t,3.5,4.4)),second=ease(seg(t,6.7,7.5)),fade=1-seg(t,10.4,12.4);
  const top=x=>lerp(1330,PAL(x)+18,lift*clamp((front-x)/260+.2))+Math.sin(x/70+t*7)*(12+16*second*(1-seg(t,8.4,9.4)));
  const d=()=>{const bed=x=>1418-48*clamp((x-600)/440)+Math.sin(x/90)*7;ctx.beginPath();ctx.moveTo(-200,bed(-200));for(let x=-200;x<=front;x+=20)ctx.lineTo(x,top(x));ctx.quadraticCurveTo(front+90,1290,front,bed(front));for(let x=front;x>=-200;x-=20)ctx.lineTo(x,bed(x));ctx.closePath()};
  ctx.save();ctx.globalAlpha=fade;d();fill(lg(0,1040,0,1400,['rgba(196,240,255,.93)','rgba(96,190,240,.85)','rgba(42,120,200,.8)']));
  ctx.save();d();ctx.clip();const r=rng(12);for(let i=0;i<110;i++){const x=(r()*1500+t*(180+r()*200))%1500-200,y=1060+r()*330+Math.sin(t*4+i)*10;blob(x,y,2+r()*7,'rgba(235,250,255,.75)')}
  for(let i=0;i<7;i++){path([[-200,1120+i*42],[200,1090+i*42+Math.sin(t*5+i)*26,600,1160+i*36,front,1110+i*40]],false);stroke('rgba(230,248,255,.35)',5)}ctx.restore();
  path((()=>{const p=[[-200,top(-200)]];for(let x=-180;x<=front;x+=20)p.push([x,top(x)]);return p})(),false);stroke('#f0fcff',8);
  for(const[i,x0]of[250,520,810].entries()){const x=Math.min(front-70,x0+Math.sin(t*2+i)*30);if(x>0)ice(x,Math.max(top(x)+80,1150+i*30),46-i*5,t*(.8+i*.3)+i)}
  // impact spray on the palate
  for(const t0 of[4.25,7.35]){const u=t-t0;if(u>0&&u<.8){const q=rng(t0*100|0);for(let i=0;i<60;i++){const a=.15+q()*2.85,v=150+q()*520,x=480+Math.cos(a)*v*u,y=PAL(480)+20+Math.sin(a)*v*u*.45+500*u*u;blob(x,y,(2+q()*7)*(1-u),`rgba(215,245,255,${1-u})`)}}}
  ctx.restore();
}

/* ---------- artery and meninges ---------- */
const beat=t=>Math.pow(Math.max(0,Math.sin(t*7.4)),8);
const radius=t=>{const w=ease(seg(t,16.2,17.8))*(1-ease(seg(t,20.9,22.2)));return 74+w*(118+15*beat(t))+4*beat(t)};
const AX=[[-500,-960],[-150,-900,180,-1140,540,-1140],[900,-1140,1230,-940,1580,-1010]];
function artery(t){
  const R=radius(t),grow=(R-74)/130;
  const stroke2=(w,c)=>{path(AX,false);stroke(c,w)};
  // swelling is strongest mid-vessel: draw as discs along the path
  const pts=[];for(let i=0;i<=150;i++){const[x,y]=bez(AX,i/150);pts.push([x,y,74*.85+(R-74*.85)*(.35+.65*gauss((x-540)/430))])}
  const body=(k,dy=0)=>{ctx.beginPath();pts.forEach(([x,y,r],i)=>ctx[i?'lineTo':'moveTo'](x,y-r*k+dy));for(let i=pts.length-1;i>=0;i--){const[x,y,r]=pts[i];ctx.lineTo(x,y+r*k+dy)}ctx.closePath()};
  ctx.save();ctx.shadowColor='rgba(30,0,10,.75)';ctx.shadowBlur=34;ctx.shadowOffsetY=20;body(1);fill(lg(0,-1140-R,0,-1140+R,['#ff7a70','#d22038','#a40e2a','#5a0414']));ctx.restore();
  body(.7);fill(lg(0,-1140-R*.7,0,-1140+R*.7,['#3c0410','#8a0c22','#b81e34','#7a0a1e']));
  ctx.save();body(.68);ctx.clip();const q=rng(44);
  for(let i=0;i<150;i++){const u=(q()+t*(.11+.1*grow+q()*.06))%1,[x,y]=bez(AX,u),rr=74+(R-74)*gauss((x-540)/430),o=(q()-.5)*rr*1.25,s=15+q()*13,a=q()*3+t*2;
    E(x,y+o,s,s*.68,a);fill(rad(x-s*.3,y+o-s*.3,2,s*1.2,['#ff8a78','#e0283a','#8a0a1e']));E(x,y+o,s*.45,s*.24,a);fill('rgba(110,0,18,.65)')}
  ctx.restore();
  for(const k of[1,.7]){ctx.beginPath();pts.forEach(([x,y,r],i)=>ctx[i?'lineTo':'moveTo'](x,y-r*k));stroke('rgba(255,190,180,.8)',k===1?6:4);ctx.beginPath();pts.forEach(([x,y,r],i)=>ctx[i?'lineTo':'moveTo'](x,y+r*k));stroke('rgba(255,130,130,.5)',4)}
  path([...pts.filter((p,i)=>i%3===0).map(p=>[p[0],p[1]-p[2]*.85])],false);stroke('rgba(255,235,228,.55)',10);
  // branches
  tube([[240,-1050],[200,-900,330,-820,290,-640]],30+22*grow,ART);tube([[840,-1060],[900,-900,780,-830,840,-640]],28+20*grow,ART);
}
function meninges(t){
  const R=radius(t),push=Math.max(0,R-100)*1.15;
  const y=(x,y0)=>y0-push*gauss((x-540)/300)*(1+.07*beat(t));
  const curve=(y0,k=1)=>{ctx.beginPath();for(let x=-500;x<=1580;x+=20)ctx[x>-500?'lineTo':'moveTo'](x,y0-push*k*gauss((x-540)/300)*(1+.07*beat(t)))};
  // CSF space, arachnoid strands, dura
  curve(-1300);for(let x=1580;x>=-500;x-=40)ctx.lineTo(x,-1400-push*.6*gauss((x-540)/300));ctx.closePath();fill('rgba(170,215,235,.3)');
  for(let x=-480;x<1580;x+=34){path([[x,y(x,-1300)],[x+14,y(x,-1350),x-4,y(x,-1395)*.999]],false);stroke('rgba(255,236,224,.5)',3)}
  curve(-1300);stroke('#c98a94',22);curve(-1304);stroke('#ffe0dc',8);
  curve(-1418,.6);stroke('#a8707a',52);curve(-1420,.6);stroke('#ecd6cc',38);curve(-1432,.6);stroke('rgba(255,250,240,.85)',7);
  for(let x=-470;x<1580;x+=58){path([[x,-1442-push*.6*gauss((x-540)/300)],[x+40,-1398-push*.6*gauss((x+40-540)/300)]],false);stroke('rgba(150,90,100,.45)',4)}
  // pain fibres in the dura
  const pain=seg(t,18.9,19.6)*(1-ease(seg(t,21,22.2)));
  for(const x0 of[170,380,700,930]){const yy=x=>-1412-push*.6*gauss((x-540)/300);path([[x0-70,yy(x0-70)+4],[x0-20,yy(x0)-20,x0+30,yy(x0)+18,x0+90,yy(x0+90)-6]],false);stroke('#eeb82c',7);
    if(pain>0){const[px,py]=[x0+10,yy(x0+10)];soft(px,py,70,50,'255,190,60',pain*(.5+.5*beat(t+x0)));}}
  if(pain>0){ctx.save();ctx.globalCompositeOperation='lighter';curve(-1418,.6);stroke(`rgba(255,80,30,${pain*(.3+.35*beat(t))})`,80);ctx.restore();
    for(let i=0;i<3;i++){const u=((t*1.5+i/3)%1);ctx.beginPath();ctx.ellipse(540,-1340,180+u*420,70+u*190,0,Math.PI*1.08,Math.PI*1.92);stroke(`rgba(255,${120+60*i},40,${pain*(1-u)})`,10)}}
}
function skull(){ // ivory vault drawn once, above the membranes
  bone(x=>-1650+Math.sin(x/260)*16,x=>-1485+Math.sin(x/210+2)*12,rng(31))}
const VAULT=layer(-500,-1700,2080,260,1.6,skull);

const CCAM=[[2.5,520,1180,1.02],[3.3,510,1170,1.14],[4.4,490,1120,1.32],[6.3,500,1100,1.46],[7.5,470,1075,1.85],[8.7,520,1060,1.98],[9.6,620,960,1.65],[10.9,690,440,1.28],[11.9,690,300,1.4],
  [13.1,610,-330,1.12],[14.2,540,-1010,1.0],[16.0,540,-1110,1.14],[17.6,540,-1150,1.26],[19.6,540,-1225,1.42],[21.1,540,-1190,1.3],[22.7,540,-1130,1.12]];
function renderInside(t){
  let[x,y,z]=keys(CCAM,t);z*=1+.014*Math.sin(t*2.1);x+=Math.sin(t*1.3)*6;y+=Math.cos(t*1.7)*5;
  const sh=t>4.25&&t<4.6?Math.sin(t*80)*(4.6-t)*24:0;
  ctx.setTransform(z,0,0,z,540-x*z+sh,800-y*z);
  put(WORLD);
  if(y<-200){artery(t);meninges(t);put(VAULT)}
  if(y>300)mucosa(t);
  nerves(t);
  if(y>300)drink(t);
  // drifting motes and tissue fluid
  const r=rng(6);for(let i=0;i<150;i++){const px=-100+r()*1280+Math.sin(t*1.4+i)*22,py=y-900+((r()*1900-t*(20+r()*50))%1900+1900)%1900;blob(px,py,1.5+r()*3,'rgba(255,230,218,.4)')}
  grade();
}
