"use strict";
/* Inside shot: one giant hair in a scalp cross-section (skin, follicle, fat, skull, brain). */
const TM=()=>window.T_;
const SKIN=1300,TOP=330,BULB=1900;
const alive=t=>1-ease(seg(t,TM()[28],TM()[31]+.1));           // the "what if" nerve inside the strand
const breeze=t=>{const T=TM();return win(t,T[55],T[63],.5)*(120+60*Math.sin(t*5.5))+win(t,T[25]-.1,T[28],.3)*(130+50*Math.sin(t*9))};
const pull=t=>{const T=TM();return ease(seg(t,T[63]+.15,T[67]+.15))*430};
const hx=(y,t)=>540+Math.sin((y-300)/420)*26+breeze(t)*Math.pow(clamp((SKIN-y)/1000),2);
const ZAPS=()=>{const T=TM();return[3.35,T[12]+.05,T[23],T[27],T[67]]};
const zapAmt=t=>ZAPS().reduce((s,a)=>Math.max(s,t>=a&&t<a+.9?Math.exp(-(t-a)*3.5):0),0);

const SKY=layer(-600,-600,2300,2100,.45,()=>{
  ctx.fillStyle=lg(0,-600,0,1400,['#1f3b46','#3e6a70','#b98a78','#e9ad86']);ctx.fillRect(-600,-600,2300,2100);
  const r=rng(52);blurred(12,()=>{for(let i=0;i<90;i++){blob(-600+r()*2300,-600+r()*1900,20+r()*100,i%3?'rgba(255,220,170,.17)':'rgba(120,220,200,.15)')}});
  blurred(7,()=>{for(let i=0;i<46;i++){const x=-600+r()*2300,h=600+r()*1100,b=(r()-.3)*260,w=16+r()*34;path([[x,1500],[x,1500-h*.4,x+b*.4,1500-h*.8,x+b,1500-h]],false);stroke(i%3?'rgba(52,26,14,.62)':'rgba(140,86,50,.6)',w);ctx.save();ctx.translate(-w*.2,0);path([[x,1500],[x,1500-h*.4,x+b*.4,1500-h*.8,x+b,1500-h]],false);stroke('rgba(255,210,160,.35)',w*.18);ctx.restore()}
    path([[-600,1180],[0,1100,500,1190,900,1120],[1300,1060,1500,1140,1700,1100],[1700,1500],[-600,1500]]);fill(lg(0,1080,0,1500,['#f4b49a','#c9686a']))});
});
const DEEP=layer(-600,1270,2300,2000,.85,()=>{
  const r=rng(61);
  ctx.fillStyle=lg(0,1340,0,2040,['#e8847c','#d4646a','#a94456']);ctx.fillRect(-600,1340,2300,700);
  for(let i=0;i<560;i++){const x=-600+r()*2300,y=1400+r()*600,a=(r()-.5)*.9,l=70+r()*130;path([[x,y],[x+l*.4,y-26+a*30,x+l*.7,y+28,x+l,y+a*60]],false);stroke(i%3?`rgba(255,196,180,${.18+r()*.3})`:'rgba(130,24,48,.3)',5+r()*9)}
  for(const[y,c,w]of[[1980,'#8d1f34',26],[1955,'#2f4f86',18]]){path([[-600,y],[-100,y-60,300,y+40,700,y-10],[1000,y-50,1400,y+20,1700,y-30]],false);stroke(c,w);stroke('rgba(255,220,215,.35)',w*.2)}
  // fat
  ctx.fillStyle='#e2a83a';ctx.fillRect(-600,2030,2300,170);
  for(let i=0;i<260;i++){const x=-600+r()*2300,y=2040+r()*150,q=24+r()*28;blob(x,y,q,'rgba(160,96,16,.55)');blob(x-3,y-4,q*.88,rad(x-q*.3,y-q*.4,2,q,['#fff6bc','#f6ce5c','#d99a2e']))}
  // scalp muscle sheet
  ctx.fillStyle=lg(0,2180,0,2270,['#c94a3c','#8d2428']);ctx.fillRect(-600,2190,2300,80);
  for(let y=2200;y<2270;y+=16){path([[-600,y],[0,y-12,700,y+14,1700,y]],false);stroke('rgba(255,160,135,.55)',5)}
  // skull
  ctx.fillStyle=lg(0,2265,0,2470,['#fff6da','#ecd9a8','#b8975e']);ctx.fillRect(-600,2265,2300,205);
  for(let i=0;i<420;i++){const x=-600+r()*2300,y=2310+r()*110;E(x,y,5+r()*12,3+r()*7,r()*3);fill('rgba(150,100,60,.45)')}
  // brain
  ctx.fillStyle='#8f3a58';ctx.fillRect(-600,2470,2300,800);
  for(let row=0;row<6;row++)for(let col=0;col<16;col++){const x=-560+col*150+(row%2)*75+r()*30,y=2560+row*118+r()*24;
    ctx.save();ctx.shadowColor='rgba(60,8,30,.7)';ctx.shadowBlur=12;E(x,y,92,62,(r()-.5)*.8);fill(rad(x-24,y-24,6,104,['#ffd0d4','#e8899a','#a84a68']));ctx.restore();
    path([[x-55,y+4],[x-20,y-34,x+10,y+30,x+55,y-6]],false);stroke('rgba(130,40,70,.65)',8)}
});

/* ---------- hair ---------- */
function shaftPath(t,w,y0,y1){ctx.beginPath();for(let y=y0;y<=y1;y+=24)ctx[y>y0?'lineTo':'moveTo'](hx(y,t)-w/2,y);ctx.lineTo(hx(y1,t)-w/2,y1);
  for(let y=y1;y>=y0;y-=24)ctx.lineTo(hx(y,t)+w/2,y);ctx.lineTo(hx(y0,t)+w/2,y0);ctx.closePath()}
function scissorsAt(x,y,open,s,ang){ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.scale(s,s);
  for(const k of[-1,1]){ctx.save();ctx.rotate(k*open);
    ctx.save();ctx.shadowColor='rgba(10,10,20,.5)';ctx.shadowBlur=22;path([[-260,0],[-60,-k*4,40,k*2,130,k*14],[132,k*44],[20,k*46,-120,k*30,-260,0]]);fill(lg(0,0,0,k*46,['#ffffff','#cfd8e6','#68748c','#aab4c8']));ctx.restore();
    path([[-230,k*4],[-60,k*2,40,k*10,120,k*22]],false);stroke('rgba(255,255,255,.95)',4);
    path([[110,k*28],[190,k*40,230,k*80,270,k*88]],false);stroke('#5a6478',30);E(322,k*100,66,48,k*.3);stroke('#3a4258',30);E(322,k*100,66,48,k*.3);stroke('#9aa6bc',10);ctx.restore()}
  blob(70,0,20,rad(64,-6,2,24,['#fff','#8a94aa','#3a4256']));ctx.restore()}
function combAt(x,y){ctx.save();ctx.translate(x,y);ctx.rotate(-.08);
  ctx.save();ctx.shadowColor='rgba(10,10,20,.5)';ctx.shadowBlur=26;ctx.beginPath();ctx.roundRect(-60,-260,130,520,44);fill(lg(-60,0,70,0,['#2b6a72','#66c4c0','#2f7c80','#173c44']));ctx.restore();
  for(let i=0;i<9;i++){const yy=-220+i*55;ctx.beginPath();ctx.roundRect(-290,yy,250,22,11);fill(lg(0,yy,0,yy+22,['#8fe0d8','#3a8a8c','#1c4a50']))}
  ctx.restore()}
function tweezers(x,y){for(const k of[-1,1]){path([[x-106,y+k*12],[x+110,y+k*30,x+430,y-90+k*64,x+760,y-190+k*84]],false);ctx.save();ctx.shadowColor='rgba(10,10,20,.5)';ctx.shadowBlur=16;stroke('#56607a',40);ctx.restore();stroke('#cbd4e4',24);ctx.translate(0,-6);stroke('#fff',6);ctx.translate(0,6)}}
function sideHairs(t){const a=alive(t);
  for(const[x,h,w,ph]of[[300,1130,46,5],[790,1040,42,6],[-190,760,62,1],[120,900,74,2],[950,820,68,3],[1240,700,58,4]]){const tip=SKIN-h,b=breeze(t)*.9+Math.sin(t*1.6+ph)*8;
    const p=()=>path([[x,SKIN+260],[x+6,SKIN-h*.3,x+b*.3,SKIN-h*.7,x+b+40,tip]],false);
    p();stroke('#24120c',w);stroke('#5e301e',w*.7);ctx.save();ctx.translate(-w*.14,0);p();stroke('rgba(226,156,102,.55)',w*.12);ctx.restore();
    if(a>0){ctx.save();ctx.globalAlpha=a*.85;p();stroke('#f2b82c',w*.14);ctx.restore()}
    E(x,SKIN+262,w*.8,w);fill(rad(x-10,SKIN+240,4,w,['#c65a62','#6d1f34']))}}
function mainHair(t){
  const a=alive(t),lift=pull(t),cut1=seg(t,TM()[12],TM()[12]+.9),cut2=seg(t,TM()[37]+.15,TM()[37]+1.2);
  const yTop=TOP+(cut2>0?80:0);
  ctx.save();ctx.translate(0,-lift);
  const Y1=BULB-40;
  ctx.save();ctx.shadowColor='rgba(20,6,4,.55)';ctx.shadowBlur=34;shaftPath(t,210,yTop,Y1);fill(lg(435,0,645,0,['#2a1409','#8c5434','#b9774a','#5e301e','#1d0c08']));ctx.restore();
  // cut-away window into the cortex
  ctx.save();shaftPath(t,142,yTop+6,Y1-6);ctx.clip();ctx.fillStyle=lg(470,0,610,0,['#7a4a2c','#e2ac74','#f2c890','#b57848','#6a3a22']);ctx.fillRect(100,yTop,900,Y1-yTop);
  for(let i=0;i<9;i++){ctx.beginPath();for(let y=yTop;y<=Y1;y+=30)ctx.lineTo(hx(y,t)-64+i*16+Math.sin(y/70+i)*4,y);stroke(i%2?'rgba(255,232,190,.7)':'rgba(120,64,30,.6)',i%2?4:6)}
  const r=rng(9);for(let i=0;i<150;i++){const y=yTop+r()*(Y1-yTop),x=hx(y,t)-64+r()*128;E(x,y,3,13);fill('rgba(92,44,20,.45)')}
  if(a>0){ctx.save();ctx.globalAlpha=a;ctx.fillStyle='rgba(90,16,30,.72)';ctx.fillRect(100,yTop,900,Y1-yTop);
    const spine=dx=>{ctx.beginPath();for(let y=yTop+6;y<=Y1;y+=20)ctx.lineTo(hx(y,t)+dx+Math.sin(y/55+dx)*7,y)};
    for(const dx of[-30,30]){spine(dx);stroke('#7a4a06',17);stroke('#eeb82c',11);stroke('rgba(255,248,196,.9)',3)}
    spine(0);stroke('#8a1c2c',20);stroke('#e0485a',12);
    for(let y=yTop+60;y<Y1;y+=110)for(const s of[-1,1]){path([[hx(y,t)+s*30,y],[hx(y,t)+s*52,y-10,hx(y,t)+s*58,y-34,hx(y,t)+s*68,y-44]],false);stroke('#eeb82c',6)}
    const z=zapAmt(t);for(const dx of[-30,30])for(let i=0;i<4;i++){const u=((i/4+t*(.45+z*1.3)+dx*.01)%1),y=yTop+u*(Y1-yTop);soft(hx(y,t)+dx,y,60,80,'255,214,70',.3+.7*z);blob(hx(y,t)+dx,y,9+z*7,'#fffbe0')}
    if(z>.15){const q=rng(Math.floor(t*16));for(let i=0;i<12;i++){const y=yTop+q()*(Y1-yTop)*.8,x=hx(y,t)+(q()-.5)*60;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(q()-.5)*120,y+(q()-.5)*80);ctx.lineTo(x+(q()-.5)*220,y+(q()-.5)*140);stroke(`rgba(255,246,150,${z})`,6)}}
    ctx.restore()}
  if(a<1){ctx.save();ctx.globalAlpha=1-a;ctx.beginPath();for(let y=yTop;y<=Y1;y+=30)ctx.lineTo(hx(y,t),y);ctx.setLineDash([46,18]);stroke('rgba(120,66,34,.85)',26);ctx.setLineDash([]);
    soft(540,yTop+((t*260)%1300),60,190,'255,240,205',.6);ctx.restore()}
  ctx.restore();
  // cuticle scales on the outside
  for(let y=yTop+30;y<Math.min(Y1,SKIN+80);y+=46)for(const s of[-1,1]){const x=hx(y,t)+s*88;path([[x-17,y-24],[x+s*26,y+4,x+17,y+22]],false);stroke('rgba(255,214,170,.6)',5);path([[x-17,y-16],[x+s*22,y+12,x+17,y+28]],false);stroke('rgba(20,8,4,.55)',4)}
  // cut end
  const tx=hx(yTop,t);E(tx,yTop,105,34,-.05);fill(rad(tx-30,yTop-8,4,110,['#f2c890','#c4885a','#6a3a22']));stroke('#3a1a0c',8);E(tx,yTop,44,14);fill(a>.5?'#e0485a':'#8c5434');if(a>.5){blob(tx-28,yTop,9,'#ffd04a');blob(tx+28,yTop,9,'#ffd04a')}
  // root bulb
  const bx=hx(Y1,t);E(bx,BULB-10,128,92);fill(rad(bx-36,BULB-44,8,140,['#d8a078','#8c5434','#3a1a0c']));
  ctx.restore();
  // falling offcuts
  for(const[k,at]of[[cut1,TM()[12]],[cut2,TM()[37]+.15]]){if(k<=0||k>=1)continue;ctx.save();ctx.translate(540+k*330,TOP-60+k*k*900);ctx.rotate(k*2.4);
    ctx.beginPath();ctx.roundRect(-105,-90,210,150,30);fill(lg(-105,0,105,0,['#2a1409','#b9774a','#5e301e','#1d0c08']));E(0,60,105,32);fill('#c4885a');if(at<TM()[30]){E(0,60,40,13);fill('#e0485a')}ctx.restore()}
}
/* follicle, epidermis, gland, erector muscle and the REAL nerve endings around the root */
function follicleBack(t){
  const sheath=()=>path([[395,SKIN+10],[430,1500,360,1720,370,1880],[380,2040,700,2040,710,1880],[720,1720,650,1500,685,SKIN+10]]);
  path([[408,1560],[300,1500,230,1420,190,1345]],false);stroke('#7d2030',48);stroke('#d95a4c',32);stroke('rgba(255,180,160,.7)',7);
  ctx.save();ctx.shadowColor='rgba(40,6,12,.6)';ctx.shadowBlur=28;sheath();fill(lg(370,0,710,0,['#f2b09a','#c0626a','#7d2c3c','#c0626a','#f2b09a']));ctx.restore();
  ctx.save();sheath();stroke('#ffd2c0',7);ctx.restore();
  E(hx(1860,t),2000,44,62);fill(rad(520,1975,4,70,['#ff9a8a','#c4243a','#6a0a1c']));
  for(const[x,y,q]of[[735,1500,52],[780,1550,44],[730,1575,40]]){E(x,y,q,q*.86);fill(rad(x-14,y-14,4,q*1.2,['#fff2bc','#f0c254','#b98322']))}
}
const NERVE=[[1500,1950],[1200,1900,950,1760,720,1740]];
function bez(p,u){const n=p.length-1,i=Math.min(n-1,u*n|0),f=u*n-i,a=p[i].slice(-2),s=p[i+1],m=1-f;return[0,1].map(d=>m*m*m*a[d]+3*m*m*f*s[d]+3*m*f*f*s[2+d]+f*f*f*s[4+d])}
function nerveRing(t){
  const T=TM(),gentle=win(t,T[55],T[63],.5),hard=t>T[67]?1-.3*seg(t,T[67]+.5,T[67]+1.3):win(t,T[63]+.1,T[67],.2)*.6;
  const show=win(t,T[48],T[55],.4),g=Math.max(show,gentle*.6,hard,zapAmt(t)*.7),col=hard>.4?'255,90,60':'255,214,70';
  path(NERVE,false);stroke('#7a4a06',30);stroke('#eeb82c',19);stroke('rgba(255,248,196,.9)',5);
  const ring=()=>{for(const[y,w]of[[1610,148],[1690,162],[1770,172]]){path([[540-w,y],[540-w*.5,y+52,540+w*.5,y+52,540+w,y]],false);stroke('#7a4a06',18);stroke(hard>.4?'#ff6a3c':'#f6c43a',11)}
    for(let i=0;i<9;i++){const x=400+i*35;path([[x,1600+Math.sin(i*1.7)*14],[x+8,1690,x-8,1730,x,1800]],false);stroke('#eeb82c',8)}
    path([[712,1690],[730,1720,730,1750,720,1740]],false);stroke('#eeb82c',20)};
  if(g>0)soft(540,1700,330,260,col,.75*g);ring();
  const speed=.35+1.2*g;for(let i=0;i<5;i++){const u=((i/5+t*speed)%1),[x,y]=bez(NERVE,1-u);soft(x,y,66,66,col,.25+.75*g);blob(x,y,10+6*g,'#fffbe0')}
  if(g>.45){const q=rng(Math.floor(t*15)+4);for(let i=0;i<9;i++){const x=380+q()*320,y=1600+q()*200;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(q()-.5)*90,y+(q()-.5)*90);ctx.lineTo(x+(q()-.5)*180,y+(q()-.5)*180);stroke(`rgba(255,246,170,${g})`,6)}}
}
function epidermis(t){
  const sy=x=>SKIN+Math.sin(x/47)*6+Math.sin(x/19)*3-(x>360&&x<720?0:0)+Math.exp(-Math.pow((x-540)/120,2))*(34-pull(t)*.12);
  const top=d=>{ctx.beginPath();ctx.moveTo(-600,1420);for(let x=-600;x<=1700;x+=20)ctx.lineTo(x,sy(x)+d);ctx.lineTo(1700,1420);ctx.closePath()};
  for(const[d,c]of[[0,['#ffd8c0','#f4b49a','#d9846e']],[34,['#f2aa90','#d98070','#b4545a']]]){
    ctx.save();ctx.beginPath();ctx.rect(-700,0,hx(SKIN,t)-112+700,3000);ctx.rect(hx(SKIN,t)+112,0,1800,3000);ctx.clip();top(d);fill(lg(0,1290,0,1430,c));ctx.restore()}
  const r=rng(71);for(let i=0;i<460;i++){const x=-600+r()*2300,d=8+r()*95;if(Math.abs(x-540)<125)continue;E(x,sy(x)+d,13,d<34?4:8);fill(d<34?'rgba(255,240,224,.55)':'rgba(140,46,56,.3)')}
}
function brainFlash(t){
  const T=TM(),g=win(t,T[18],T[21],.3);if(g<=0)return;
  soft(620,2720,560,330,'255,210,90',g*(.65+.25*Math.sin(t*26)));
  const q=rng(Math.floor(t*14));for(let i=0;i<16;i++){const x=200+q()*800,y=2550+q()*380;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(q()-.5)*130,y+(q()-.5)*110);ctx.lineTo(x+(q()-.5)*250,y+(q()-.5)*200);stroke(`rgba(255,250,190,${g})`,8)}
  for(let i=0;i<7;i++){const u=((t*1.6+i/7)%1),[x,y]=bez(NERVE,1-u);soft(x,y,80,80,'255,90,50',g);blob(x,y,15,`rgba(255,250,220,${g})`)}
}
const CAM=()=>{const T=TM();return[[2.45,540,500,1.6],[3.3,540,540,1.95],[T[11],540,470,1.7],[T[13],540,470,1.55],[T[15]+.2,560,1000,1.25],[T[19],640,2200,.95],[T[21],620,2100,1.0],[T[21]+.55,540,640,1.15],[T[25]+.2,540,760,.9],[T[28],540,760,1.0],[T[30]+.2,540,720,1.9],[T[35],540,640,2.25],[T[37],540,520,1.55],[T[41],540,560,1.45],[T[45],540,1400,1.25],[T[48],540,1720,1.6],[T[52],540,1700,1.95],[T[55]-.1,540,1650,1.7],[T[57]+.2,600,1000,.92],[T[62],560,1050,.98],[T[64],540,1000,1.05],[T[67],540,1250,1.15],[T[67]+.5,540,1620,1.55],[30,540,1640,1.65]]};
function renderInside(t){
  const T=TM();let[x,y,z]=keys(CAM(),t);z*=1+.015*Math.sin(t*2.1);
  const sh=[T[12]+.05,T[23],T[67]].reduce((s,a)=>s+(t>a&&t<a+.35?Math.sin(t*80)*(a+.35-t)*30:0),0);
  const zb=1+(z-1)*.35;ctx.setTransform(zb,0,0,zb,540-(540+(x-540)*.35)*zb,860-(800+(y-800)*.3)*zb);put(SKY);
  ctx.setTransform(z,0,0,z,540-x*z+sh+Math.sin(t*1.3)*5,860-y*z+Math.cos(t*1.7)*4);
  put(DEEP);sideHairs(t);follicleBack(t);mainHair(t);epidermis(t);nerveRing(t);brainFlash(t);
  // scissors: painful cut, then the painless one
  for(const[a,yy]of[[T[12]+.05,TOP+75],[T[37]+.2,TOP+95]]){const p=win(t,a-.65,a+.55,.25);if(p>0){const o=t<a?lerp(.42,.02,ease(seg(t,a-.3,a))):.02+.3*ease(seg(t,a+.2,a+.5));
    scissorsAt(hx(yy,t)+40+(1-p)*700,yy,o,1.25,-.12)}}
  const cb=seg(t,T[21]-.1,T[24]+.3);if(cb>0&&cb<1)combAt(lerp(1350,-150,ease(cb))+300,700+Math.sin(cb*9)*70);
  const w=win(t,T[25]-.15,T[28],.3)+win(t,T[55],T[63],.4)*.7;
  if(w>0){const r=rng(31);for(let i=0;i<22;i++){const yy=100+r()*1100,u=(r()+t*(.6+r()*.5))%1,xx=-700+u*2500;path([[xx,yy],[xx+90,yy-30,xx+170,yy+26,xx+270+r()*120,yy-6]],false);stroke(`rgba(220,246,255,${.6*w*Math.sin(u*3.14)})`,4+r()*6)}}
  const tw=win(t,T[63]-.2,21.6,.25);if(tw>0){const yy=760-pull(t);tweezers(hx(760,t)+(1-ease(seg(t,T[63]-.2,T[63]+.15)))*600,yy)}
  const r=rng(6);for(let i=0;i<90;i++){const px=-100+r()*1300+Math.sin(t*1.4+i)*18,py=300+r()*1900+Math.cos(t*1.8+i)*16;blob(px,py,2+r()*3,'rgba(255,230,218,.4)')}
  grade();
}
