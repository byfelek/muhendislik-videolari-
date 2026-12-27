"use strict";
/* Inside shots: (1) side section of neck + trunk, (2) view down the throat onto the vocal cords. */
const SNAP=13.55,SLAM=16.1;
/* diaphragm contraction 0..1: sudden drop, slow return */
const SPASM=[[2.62,1],[3.42,1],[9.95,.9]];
const contraction=t=>{let c=.05+.05*Math.sin(t*2.2);for(const[s,a]of SPASM){const u=t-s;if(u>0)c=Math.max(c,a*(u<.12?ease(u/.12):Math.exp(-(u-.12)*2.6)))}
  return c};

/* ---------- static trunk ---------- */
const TRUNK=layer(-300,-200,1680,2500,1.15,()=>{
  const r=rng(17);
  ctx.fillStyle=lg(-300,0,1380,0,['#7a3f3a','#a85a4a','#8a4540']);ctx.fillRect(-300,-200,1680,2500);
  blurred(16,()=>{for(let i=0;i<60;i++)blob(-300+r()*1680,-200+r()*900,30+r()*90,i%2?'rgba(255,214,170,.18)':'rgba(70,20,30,.22)')});
  // body silhouette: neck into trunk, front = left
  const body=(d)=>path([[250+d,-200],[250+d,120,290+d,240,250+d,400],[190+d,520,40+d,640,45+d,900],[50+d,1200,90+d,1500,70+d,2300],
    [1070-d,2300],[1100-d,1500,1110-d,900,1010-d,640],[930-d,500,880-d,380,890-d,240],[900-d,60,930-d,-60,940-d,-200]]);
  const band=(d,a,b,c)=>{body(d);fill(lg(d,0,1150-d,0,[a,b,c,b,a]))};
  ctx.save();ctx.shadowColor='rgba(30,4,8,.6)';ctx.shadowBlur=60;body(0);fill('#d9987a');ctx.restore();
  band(0,'#f7c4a2','#eaa888','#d48a70');band(24,'#e9957c','#d87864','#c25f52');
  band(36,'#f7d26a','#eab544','#d99a2e');
  ctx.save();body(36);ctx.clip();for(let i=0;i<900;i++){const x=40+r()*1070,y=-200+r()*2500,q=10+r()*16;blob(x,y,q,'rgba(150,90,16,.55)');blob(x-2,y-3,q*.85,'#f6ce5c');blob(x-q*.3,y-q*.35,q*.25,'#fff2b8')}ctx.restore();
  band(84,'#c94a3c','#a93430','#8d2428');
  ctx.save();body(84);ctx.clip();for(let x=40;x<1140;x+=17){path([[x,-200],[x+50,500,x-40,1300,x+20,2300]],false);stroke(x%3?'rgba(255,150,125,.35)':'rgba(70,8,16,.35)',6)}ctx.restore();
  body(150);fill(lg(0,0,0,2300,['#8c3a42','#7b2e38','#5d2430']));
  // throat: mouth floor, pharynx, oesophagus behind the windpipe
  path([[360,-200],[380,20,470,100,540,190],[600,300,590,520,610,800],[630,1000,640,1180,690,1320]],false);stroke('#7c2a38',86);stroke('#c9606a',66);stroke('#8a2f3e',30);
  path([[150,-60],[260,0,370,30,460,140]],false);stroke('#c9606a',70);stroke('#571721',34);
  // vertebrae + discs + spinal cord
  path([[850,-200],[870,100,830,330,860,520],[900,760,930,900,920,1150],[910,1500,850,1800,860,2300]],false);stroke('#f3e2b8',46);stroke('#f7c65a',20);
  for(let y=-160;y<2250;y+=112){const x=y<520?770+Math.sin(y/260)*14:770+68*Math.sin(clamp((y-520)/900)*Math.PI*.9)+(y>1420?-20:0);
    ctx.save();ctx.shadowColor='rgba(40,8,8,.6)';ctx.shadowBlur=14;ctx.beginPath();ctx.roundRect(x-56,y,104,86,24);fill(lg(x-56,y,x+48,y+86,['#fff6da','#ecd9a8','#b8975e']));ctx.restore();
    for(let i=0;i<14;i++)blob(x-44+r()*80,y+10+r()*66,2+r()*4,'rgba(150,108,56,.35)');
    ctx.beginPath();ctx.roundRect(x-50,y+88,92,22,10);fill(lg(x,y+88,x,y+110,['#9fd0d8','#5d8f9c']));
    ctx.beginPath();ctx.moveTo(x+66,y+22);ctx.quadraticCurveTo(x+150,y+40,x+170,y+92);stroke('#e6d09a',26)}
  // hyoid + jaw bone
  for(const[x,y,a,b,an]of[[240,-10,70,28,.35],[372,205,44,17,.2]]){E(x,y,a,b,an);fill(rad(x-12,y-8,3,a,['#fff6da','#e4cd96','#a98a55']))}
});
/* ---------- living parts ---------- */
const DIA=c=>[[215,1430],[260,1200+250*c,420,1085+235*c,560,1100+232*c],[700,1115+230*c,790,1310+120*c,815,1540]];
function lungPath(c){const d=DIA(c),w=c*26;path([[520,515],[420,520,310-w,720,250-w,960],[205-w,1140,210-w,1290,225,1400],d[1],d[2],[840,1200,800,860,720,690],[660,560,590,515,520,515]])}
const BRON=[[[512,890],[470,950,400,960,330,1010]],[[512,890],[560,960,640,960,720,1040]],[[470,940],[440,1010,440,1060,400,1110]],[[560,950],[560,1030,610,1060,620,1130]],[[380,975],[350,900,320,880,300,830]],[[660,975],[690,900,720,870,730,800]],[[500,905],[500,1000,490,1030,500,1090]]];
const WIND=[[420,335],[440,520,500,700,512,890]];
const NERVE=[[800,235],[640,330,700,520,690,700],[680,880,640,960,600,1010],[570,1060,560,1100,556,1140]];
function bezAt(p,u){const n=p.length-1,i=Math.min(n-1,u*n|0),f=u*n-i,a=p[i].slice(-2),s=p[i+1],m=1-f;
  return[0,1].map(d=>m*m*m*a[d]+3*m*m*f*s[d]+3*m*f*f*s[2+d]+f*f*f*s[4+d])}
function airDots(t,p,n,sp,col,q,jit,seed){const r=rng(seed);for(let i=0;i<n;i++){const u=((r()+t*sp)%1+1)%1,[x,y]=bezAt(p,u),j=(r()-.5)*jit,z=q*(.5+r()*.7);
    blob(x+j+Math.sin(t*9+i)*3,y+(r()-.5)*jit*.4,z,col);blob(x+j-z*.3,y-z*.3,z*.35,'rgba(255,255,255,.95)')}}
function stomach(t){
  const fill_=seg(t,6.5,7.2),fizz=seg(t,8.0,8.6)*(1-.7*seg(t,18,19.3)),sw=1+.12*ease(seg(t,6.6,9.6))*(1-seg(t,18,19.3));
  ctx.save();ctx.translate(545,1600);ctx.scale(sw,sw);ctx.translate(-545,-1600);
  const st=()=>path([[640,1330],[720,1330,790,1420,770,1560],[750,1720,600,1800,470,1760],[390,1730,390,1640,460,1630],[560,1620,600,1560,590,1470],[585,1390,590,1335,640,1330]]);
  ctx.save();ctx.shadowColor='rgba(30,4,8,.6)';ctx.shadowBlur=30;st();fill(lg(440,1330,780,1780,['#ffb0a0','#e0707a','#a83a52']));ctx.restore();
  ctx.save();st();ctx.clip();E(600,1620,170,150);fill('rgba(110,20,44,.75)');
  ctx.fillStyle='rgba(214,170,60,.9)';ctx.fillRect(400,1640-fill_*60+Math.sin(t*5)*6,420,200);
  const r=rng(33);for(let i=0;i<46;i++){const x=450+r()*300,y=1780-((r()+t*(.35+r()*.4))%1)*320,q=(4+r()*13)*fizz;if(q>1){E(x+Math.sin(t*4+i)*8,y,q,q);fill('rgba(255,250,220,.28)');stroke('#fff6d0',2.5);blob(x-q*.3,y-q*.3,q*.25,'#fff')}}
  // food swallowed too fast
  for(let i=0;i<5;i++){const u=ease(seg(t,6.45+i*.16,7.0+i*.16));if(u<=0)continue;const x=lerp(640,520+i*45,u),y=lerp(1300,1690-(i%2)*36,u);ctx.beginPath();ctx.ellipse(x,y,30,23,i+t,0,TAU);fill(rad(x-8,y-7,2,34,['#ffe0a0','#d08a3a','#7a4518']));stroke('#5a3010',3)}
  ctx.restore();st();stroke('#7d2038',10);ctx.restore();
}
function liver(c){const y=235*c*.7;path([[235,1440+y*.4],[280,1270+y,450,1170+y,560,1190+y],[600,1260+y,590,1380+y*.5,500,1480],[400,1580,270,1600,235,1520]]);
  fill(lg(250,1200,520,1560,['#c4604c','#8d2f30','#561820']));stroke('#d98270',5)}
function ribsFront(c){for(let i=0;i<8;i++){const y=610+i*112-c*16,x=198+Math.sin((i+.5)/8*Math.PI)*-55-c*18+(i<1?70:0);
    ctx.save();ctx.shadowColor='rgba(40,8,8,.6)';ctx.shadowBlur=14;E(x,y,30,42,-.25);fill(rad(x-9,y-13,3,46,['#fffbe6','#ecd7a0','#a5844e']));ctx.restore();
    E(x,y,14,21,-.25);fill('rgba(176,120,70,.45)')}}

function trunk(t,c,calm){
  put(TRUNK);
  // intestines below
  for(let i=0;i<9;i++){const x=230+(i%3)*250+(i%2)*60,y=1840+Math.floor(i/3)*150+Math.sin(t*2+i)*8;E(x,y,135,72,(i%2?.5:-.4));fill(rad(x-40,y-28,8,150,['#ffc0a8','#e07470','#8d3044']));stroke('#6d1f30',8)}
  liver(c);stomach(t);
  // lungs
  ctx.save();ctx.shadowColor='rgba(30,4,8,.55)';ctx.shadowBlur=34;lungPath(c);fill(lg(220,560,840,1400,['#ffc2b4','#f28a86','#d4606e','#a93e58']));ctx.restore();
  ctx.save();lungPath(c);ctx.clip();const r=rng(8);
  for(let i=0;i<620;i++){const x=200+r()*640,y=520+r()*1100,q=7+r()*11;E(x,y,q,q);fill(i%2?'rgba(150,30,60,.16)':'rgba(255,225,214,.22)')}
  for(const b of BRON){path(b,false);stroke('#8d2c46',30);stroke('#ffd0c0',20);stroke('#a8445c',9)}
  soft(350,760,180,300,'255,235,225',.35);ctx.restore();
  lungPath(c);stroke('#ffd2c4',6);
  // diaphragm: thick striated dome
  const d=DIA(c),flash=Math.max(0,c-.15);
  path(d,false);stroke('#6d121c',86);stroke('#c73a34',72);
  ctx.save();ctx.translate(0,-14);path(d,false);stroke('#e8604c',34);ctx.translate(0,-10);path(d,false);stroke('rgba(255,180,150,.85)',9);ctx.restore();
  for(let i=1;i<40;i++){const[x,y]=bezAt(d,i/40),[x2,y2]=bezAt(d,Math.min(1,i/40+.01)),a=Math.atan2(y2-y,x2-x)+1.25;ctx.beginPath();ctx.moveTo(x-Math.cos(a)*30,y-Math.sin(a)*30);ctx.lineTo(x+Math.cos(a)*30,y+Math.sin(a)*30);stroke('rgba(110,14,26,.6)',5)}
  if(flash>0){ctx.save();ctx.globalCompositeOperation='lighter';path(d,false);stroke(`rgba(255,120,60,${flash*.55})`,110);ctx.restore();
    for(let i=0;i<5;i++){const[x,y]=bezAt(d,.14+i*.18);ctx.beginPath();ctx.moveTo(x,y+66);ctx.lineTo(x,y+66+90*flash);ctx.moveTo(x-20,y+44+90*flash);ctx.lineTo(x,y+70+90*flash);ctx.lineTo(x+20,y+44+90*flash);stroke(`rgba(255,240,200,${flash})`,12)}}
  ribsFront(c);
  // windpipe with cartilage rings and the voice box
  path(WIND,false);stroke('#7d2838',96);stroke('#f2a494',78);stroke('#4c1420',46);
  for(let i=1;i<15;i++){const u=i/15,[x,y]=bezAt(WIND,u),[x2,y2]=bezAt(WIND,u+.01),a=Math.atan2(y2-y,x2-x)+Math.PI/2;
    for(const s of[-1,1]){const px=x+Math.cos(a)*s*34,py=y+Math.sin(a)*s*34;E(px,py,15,11,a);fill(rad(px-4,py-4,1,16,['#fffbe6','#e6d2a0','#9d8050']))}}
  path([[360,215],[440,190,510,250,490,350],[470,400,390,400,370,340],[350,300,340,250,360,215]]);fill(lg(350,200,500,380,['#fff0d4','#e2c490','#a87f52']));stroke('#7d5c34',5);
  E(428,305,34,48,-.25);fill('#7c2436');for(const s of[-1,1]){path([[412,276+s*3],[428,305,446,336+s*3]],false);ctx.save();ctx.translate(s*(5+10*(1-seg(t,17.9,19.2)*.3)),0);stroke('#ffd9d0',9);ctx.restore()}
  // air rushing down
  const rush=Math.min(1,c*1.3)+.12;
  ctx.save();ctx.globalAlpha=rush;airDots(t,WIND,46,.75,'rgba(180,232,255,.9)',9,34,3);
  airDots(t,[[150,-60],[260,0,370,40,420,335]],26,.75,'rgba(180,232,255,.85)',9,30,4);
  BRON.forEach((b,i)=>airDots(t,b,9,.6,'rgba(190,236,255,.85)',7,16,20+i));ctx.restore();
  // phrenic nerve with travelling signals
  const irritate=Math.max(win(t,5.4,10.6,.4),c*.9)*(1-calm);
  path(NERVE,false);stroke('#7a4a06',20);stroke('#eeb82c',13);stroke('rgba(255,248,196,.9)',4);
  for(const u of[.7,.85,1]){const[x,y]=bezAt(NERVE,Math.min(.999,u));ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-40,y+10,x-62,y+46*u);stroke('#e8aa24',8)}
  const speed=lerp(.55+1.1*irritate,.16,calm);
  for(let i=0;i<4;i++){const u=((i/4+t*speed)%1+1)%1,[x,y]=bezAt(NERVE,u),a=(.35+.65*irritate)*(1-.6*calm);soft(x,y,58,58,'255,214,70',a);blob(x,y,11,`rgba(255,252,220,${a+.2})`)}
  if(irritate>.3){const r2=rng(Math.floor(t*14)+1);for(let i=0;i<5;i++){const[x,y]=bezAt(NERVE,.55+r2()*.44);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(r2()-.5)*60,y+(r2()-.5)*60);ctx.lineTo(x+(r2()-.5)*110,y+(r2()-.5)*110);stroke(`rgba(255,244,160,${irritate})`,4)}}
  const s=rng(6);for(let i=0;i<70;i++){const x=200+s()*700+Math.sin(t*1.4+i)*18,y=300+s()*1500+Math.cos(t*1.8+i)*16;blob(x,y,2+s()*3,'rgba(255,226,214,.45)')}
}
const CCAM=[[2.5,500,760,1.02],[2.7,500,1080,1.12],[3.3,490,1100,1.16],[4.2,500,900,1.2],[5.3,500,980,1.05],[6.3,620,760,1.6],[7.0,590,1500,1.55],[8.0,590,1560,1.7],[9.1,610,900,1.35],[9.9,540,1180,1.3],[10.4,470,520,1.5],[11.0,428,305,5],
  [17.6,428,305,5],[18.4,500,1040,1.08],[19.3,500,1060,1.14]];
function chest(t){
  let[x,y,z]=keys(CCAM,t);z*=1+.015*Math.sin(t*2);
  const c=contraction(t),calm=ease(seg(t,18,19.3));
  const sh=c>.6&&t<10.3?Math.sin(t*75)*(c-.6)*14:0;
  ctx.setTransform(z,0,0,z,540-x*z+sh,820-y*z);
  trunk(t,c,calm);
  return{x,y,z};
}

/* ---------- vocal cords seen from above ---------- */
const openness=t=>{if(t<SNAP-.09)return .72+.28*ease(seg(t,11,12.4));if(t<SNAP)return lerp(1,0,seg(t,SNAP-.09,SNAP));
  if(t<15.55)return 0;if(t<SLAM-.09)return .75*ease(seg(t,15.55,15.95));if(t<SLAM)return lerp(.75,0,seg(t,SLAM-.09,SLAM));
  return .42*ease(seg(t,17.1,17.9))};
const GL=layer(-300,-200,1680,2400,1,()=>{
  const r=rng(23),ring=(rx,ry,c)=>{E(540,900,rx,ry);fill(c)};
  ctx.fillStyle=lg(0,-200,0,2200,['#8a2c34','#a63a38','#5a1a26']);ctx.fillRect(-300,-200,1680,2400);
  for(let i=0;i<260;i++){const a=r()*TAU,q=650+r()*420;path([[540+Math.cos(a)*q,900+Math.sin(a)*q*1.4],[540+Math.cos(a+.2)*(q+20),900+Math.sin(a+.2)*(q+20)*1.4]],false);stroke(i%2?'rgba(255,150,125,.35)':'rgba(70,8,16,.4)',16)}
  ring(640,870,'#f4c85a');for(let i=0;i<300;i++){const a=r()*TAU,q=.9+r()*.12,x=540+Math.cos(a)*610*q,y=900+Math.sin(a)*830*q;blob(x,y,12+r()*14,'#d89c2c');blob(x-3,y-4,9+r()*8,'#ffe08a')}
  ring(580,790,rad(540,700,200,900,['#fff4da','#e8d3a2','#a5844e']));ring(525,735,'#8d2430');
  ring(490,700,rad(540,840,120,760,['#f9b0a4','#e27c7c','#a8404e']));ring(385,585,rad(540,900,60,600,['#c45662','#8a2c3c','#5a1a28']));
  for(let i=0;i<520;i++){const a=r()*TAU,q=.66+r()*.34,x=540+Math.cos(a)*480*q,y=900+Math.sin(a)*690*q;blob(x,y,3+r()*9,i%2?'rgba(255,220,208,.28)':'rgba(120,24,44,.28)')}
  // epiglottis
  ctx.save();ctx.shadowColor='rgba(30,4,8,.7)';ctx.shadowBlur=36;ctx.shadowOffsetY=22;path([[280,340],[330,160,750,160,800,340],[760,440,640,420,540,470],[440,420,320,440,280,340]]);fill(lg(300,180,760,460,['#ffd6c6','#ee9a92','#b85260']));ctx.restore();
  path([[350,310],[460,220,620,220,730,310]],false);stroke('rgba(255,240,230,.75)',14);
});
function glottis(t){
  const o=openness(t),shake=t>SNAP&&t<SNAP+.35?Math.sin(t*90)*(SNAP+.35-t)*40:t>SLAM&&t<SLAM+.25?Math.sin(t*90)*(SLAM+.25-t)*26:0;
  const z=keys([[11,1.0],[12.6,1.08],[13.4,1.2],[13.7,1.34],[15.4,1.18],[16.0,1.3],[17.9,1.12]],t)[0]*(1+.012*Math.sin(t*2.3));
  ctx.setTransform(z,0,0,z,540-540*z+shake+Math.sin(t*1.3)*6,840-900*z+Math.cos(t*1.7)*5);
  put(GL);
  const top=[540,520],gap=195*o,hole=()=>path([top,[540-gap*.45,800,540-gap,1000,540-gap*1.08,1200],[540-gap*.4,1262,540+gap*.4,1262,540+gap*1.08,1200],[540+gap,1000,540+gap*.45,800,top[0],top[1]]]);
  // windpipe in depth
  if(o>.02){hole();fill('#22060c');ctx.save();hole();ctx.clip();for(let i=0;i<6;i++){const k=((i/6+t*.5)%1);E(540,930+60*(1-k),230*(1-k*.8),360*(1-k*.8));stroke(`rgba(236,170,150,${.55*(1-k)})`,16*(1-k*.6))}ctx.restore()}
  // the two vocal folds
  for(const s of[-1,1]){
    const fold=()=>path([top,[540+s*gap*.45,800,540+s*gap,1000,540+s*gap*1.08,1200],[540+s*(gap+40),1300,540+s*(gap+150),1290,540+s*(gap+165),1190],[540+s*(gap+210),900,540+s*190,640,top[0],top[1]]]);
    ctx.save();ctx.shadowColor='rgba(30,0,8,.7)';ctx.shadowBlur=40;fold();fill(lg(540+s*gap*.5,0,540+s*(gap+200),0,['#fffaf0','#ffe6dc','#f0a8a0','#c45a66']));ctx.restore();
    ctx.save();fold();ctx.clip();for(let i=0;i<4;i++){path([top,[540+s*(gap*.45+28+i*34),800,540+s*(gap+28+i*34),1000,540+s*(gap*1.08+26+i*36),1200]],false);stroke(i%2?'rgba(180,80,90,.28)':'rgba(255,255,255,.6)',i%2?10:6)}ctx.restore();
    // arytenoid mound
    const ax=540+s*(gap*1.08+62),ay=1268;ctx.save();ctx.shadowColor='rgba(30,0,8,.6)';ctx.shadowBlur=24;E(ax,ay,72,84,s*.3);fill(rad(ax-22,ay-28,6,100,['#ffd8cc','#ea8a86','#9c3c4c']));ctx.restore();
    E(ax-20,ay-30,18,11,-.5);fill('rgba(255,245,238,.85)')}
  if(o<.04){path([top,[540,760,540,1000,540,1215]],false);stroke('rgba(150,40,55,.85)',8)}
  // air: falling from above into the windpipe, stopped dead by the shut cords
  const r=rng(41),flow=win(t,11.05,19,.3);
  for(let i=0;i<120;i++){const ph=r(),a=r()*TAU,q=5+r()*10,rx=r(),ry=r();
    const shutAt=t>=SNAP&&t<15.55?SNAP:t>=SLAM&&t<17.1?SLAM:0;
    const u=((ph+(shutAt||t)*.95)%1+1)%1,R=640*(1-u)+30;let x=540+Math.cos(a)*R*(.55+.45*rx),y=880+Math.sin(a)*R*1.25,size=q*(1.25-u*.85);
    if(shutAt){const back=spring(t-shutAt,11,.35);if(u>.55){x=lerp(x,540+(rx-.5)*420,back);y=lerp(y,880+(ry-.5)*640,back);size=q*.85}x+=Math.sin(t*17+i)*4;y+=Math.cos(t*19+i)*4}
    ctx.globalAlpha=flow*(shutAt?.9:Math.min(1,u*5)*(o*.7+.3));
    if(!shutAt){const R2=R+70,x2=540+Math.cos(a)*R2*(.55+.45*rx),y2=880+Math.sin(a)*R2*1.25;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);stroke('rgba(170,226,255,.45)',size)}
    blob(x,y,size,'#bfe8ff');blob(x-size*.3,y-size*.3,size*.35,'#fff')}
  ctx.globalAlpha=1;
  // the hiccup sound: rings bursting from the slammed cords
  for(const[s,a]of[[SNAP,1],[SNAP+.14,.8],[SNAP+.28,.6],[SLAM,.7],[18.3-.9,0],[17.7,.55],[17.86,.4]]){const u=t-s;if(a>0&&u>0&&u<.8){ctx.save();ctx.globalAlpha=a*(1-u/.8);E(540,880,80+u*760,120+u*900);stroke('#fff3c4',22*(1-u/.9));E(540,880,60+u*760,96+u*900);stroke('#ffb45c',8);ctx.restore()}}
  const f=t-SNAP;if(f>0&&f<.3){soft(540,880,420,560,'255,246,200',.75*(1-f/.3));for(let i=0;i<14;i++){const an=i/14*TAU;ctx.beginPath();ctx.moveTo(540+Math.cos(an)*(150+f*600),880+Math.sin(an)*(380+f*600));ctx.lineTo(540+Math.cos(an)*(240+f*800),880+Math.sin(an)*(480+f*800));stroke(`rgba(255,250,224,${1-f/.3})`,10)}}
}

/* chest <-> voice box are joined by a window that grows from / shrinks to the larynx */
const gl=document.createElement('canvas');gl.width=W;gl.height=H;const gctx=gl.getContext('2d');
function renderInside(t){
  const k=ease(seg(t,10.45,11.1))*(1-ease(seg(t,17.7,18.4)));
  if(k<1){const cam=chest(t);
    if(k>0){const m=ctx;ctx=gctx;ctx.save();glottis(t);ctx.restore();ctx=m;
      const sx=(428-cam.x)*cam.z+540,sy=(305-cam.y)*cam.z+820,r=lerp(46*cam.z*.6,1350,k*k),px=lerp(sx,540,k),py=lerp(sy,840,k);
      ctx.setTransform(1,0,0,1,0,0);ctx.save();ctx.globalAlpha=Math.min(1,k*4);E(px,py,r,r*1.2);ctx.save();ctx.clip();ctx.translate(px,py);const s=Math.max(lerp(.2,1,k),Math.min(1,r/520));ctx.scale(s,s);ctx.drawImage(gl,-540,-840);ctx.restore();
      E(px,py,r,r*1.2);stroke('#ffd2b8',14);ctx.restore()}
  }else glottis(t);
  grade();
}
