"use strict";
/* Inside: (A) side section of the fingertip and nail fold, (B) macro of the torn skin and the immune fight. */
function vessel(d,w,kind){const c={a:['#5c0812','#c21b30','#ff7a7a'],v:['#0a1f5c','#1f55c4','#8fc0ff'],n:['#7a4e08','#e0a81c','#fff0a0']}[kind];
  ctx.save();ctx.shadowColor='rgba(30,4,8,.55)';ctx.shadowBlur=8;path(d,false);stroke(c[0],w);ctx.restore();path(d,false);stroke(c[1],w*.72);ctx.save();ctx.translate(-w*.1,-w*.12);path(d,false);stroke(c[2],w*.2);ctx.restore()}
function marrow(x0,y0,w,h,n,seed){const r=rng(seed);for(let i=0;i<n;i++){const x=x0+r()*w,y=y0+r()*h,q=3+r()*9;E(x,y,q*1.4,q,r()*3);fill('rgba(150,100,52,.42)');E(x+1.5,y+2,q*1.1,q*.6);fill('rgba(255,248,222,.5)')}}
function bone(d,x0,y0,w,h,n,seed){ctx.save();ctx.shadowColor='rgba(40,8,8,.6)';ctx.shadowBlur=22;ctx.shadowOffsetY=8;d();fill(lg(x0,y0,x0+w,y0+h*.6,['#fff7dc','#efdcae','#cfae74','#a88550']));ctx.restore();
  ctx.save();d();ctx.clip();marrow(x0,y0,w,h,n,seed);d();stroke('rgba(255,250,228,.85)',16);ctx.restore();d();stroke('#8d6a3c',4)}
function fat(x,y,q){blob(x,y,q,'rgba(160,100,18,.8)');blob(x-2,y-2,q*.86,'#f2c344');blob(x-q*.12,y-q*.14,q*.6,'#f9d466');blob(x-q*.34,y-q*.38,q*.22,'#fff4bc')}
function germ(x,y,q,a=1){if(q<.5)return;ctx.globalAlpha=a;blob(x,y,q*1.5,'rgba(190,230,40,.28)');blob(x,y,q,'#5d7a10');blob(x-q*.1,y-q*.14,q*.8,'#b6d82c');blob(x-q*.34,y-q*.36,q*.3,'#f3ffb0');ctx.globalAlpha=1}
function cluster(x,y,s,seed,t){const r=rng(seed);for(let i=0;i<4;i++){const a=i*1.7+seed;germ(x+Math.cos(a)*s*.9+Math.sin(t*5+i+seed)*1.5,y+Math.sin(a)*s*.8+Math.cos(t*4+i)*1.5,s*(.55+r()*.35))}}
const heat=(x,y,rx,ry,a)=>{if(a<=0)return;ctx.save();ctx.globalCompositeOperation='multiply';soft(x,y,rx,ry,'235,40,40',a);ctx.restore();ctx.save();ctx.globalCompositeOperation='lighter';soft(x,y,rx*.8,ry*.8,'255,70,20',a*.3);ctx.restore()};
function background(x0,y0,w,h,seed){ctx.fillStyle=lg(x0,y0,x0+w,y0+h,['#8a5a58','#4c2a36','#2a1520']);ctx.fillRect(x0,y0,w,h);const r=rng(seed);for(let i=0;i<70;i++)soft(x0+r()*w,y0+r()*h,30+r()*90,30+r()*90,'255,196,160',.2)}

/* ---------- A: fingertip section ---------- */
const finger_=()=>path([[140,2100],[150,800],[160,450,320,240,520,230],[640,225,700,290,725,335],[810,420,850,520,855,640],[870,780,884,900,884,1040],[900,1080,962,1120,975,1200],[990,1400,980,1700,990,2100]]);
const plate=[[718,338],[800,430,838,520,842,640],[858,850,868,1000,850,1300]];
const HEADA=layer(-100,0,1400,2100,2.6,()=>{
  background(-100,0,1400,2100,7);const r=rng(31);
  ctx.save();ctx.shadowColor='rgba(20,0,4,.75)';ctx.shadowBlur=40;finger_();fill('#c9524a');ctx.restore();
  ctx.save();finger_();ctx.clip();
  for(let i=0;i<260;i++){const x=150+r()*830,y=230+r()*1870;path([[x,y],[x+10+r()*20,y+40,x-20+r()*30,y+80,x+r()*24,y+130]],false);stroke(r()<.5?'rgba(255,176,150,.45)':'rgba(110,12,26,.4)',5+r()*5)}
  finger_();stroke('#e9878a',190);finger_();stroke('rgba(255,190,180,.55)',130);
  for(let i=0;i<120;i++){const x=150+r()*600,y=300+r()*1700;path([[x,y],[x+12,y-14,x+26,y+14,x+42,y]],false);stroke('rgba(255,220,208,.6)',3)}
  for(let i=0;i<520;i++){const y=520+r()*1560,x=240+r()*(190+110*Math.sin((y-520)/500));fat(x,y,10+r()*17)}
  finger_();stroke('#d9887a',92);finger_();stroke('#f4b496',66);finger_();stroke('#ffd9bc',24);
  ctx.setLineDash([3,14]);finger_();stroke('rgba(160,80,60,.55)',52);ctx.setLineDash([]);ctx.restore();
  finger_();stroke('#a95e4e',4);
  bone(()=>path([[520,490],[580,430,690,470,680,560],[660,640,630,700,650,850],[660,1050,700,1250,760,1400],[800,1480,760,1540,680,1520],[600,1490,540,1500,480,1530],[400,1545,400,1440,455,1390],[510,1260,540,1050,545,850],[550,700,470,580,520,490]]),400,450,400,1100,260,41);
  bone(()=>path([[480,1580],[560,1550,660,1550,730,1580],[800,1600,780,1680,730,1720],[690,1850,690,2000,720,2150],[500,2150],[520,2000,520,1850,480,1720],[430,1680,420,1600,480,1580]]),420,1550,380,600,110,43);
  ctx.beginPath();path([[470,1540],[570,1515,660,1515,745,1545],[740,1575],[640,1555,560,1555,478,1575]]);fill(lg(0,1515,0,1575,['#c6e8ee','#6fa0ae']));
  vessel([[720,2100],[760,1800,810,1500,790,1250],[780,1000,790,700,720,480],[690,420,600,380,500,400]],26,'a');vessel([[780,2100],[830,1800,880,1560,860,1400],[840,1200,815,900,780,650]],30,'v');
  vessel([[790,1400],[850,1330,920,1360,925,1240],[928,1180,905,1130,884,1100]],13,'a');vessel([[862,1500],[900,1450,950,1400,940,1290]],14,'v');
  vessel([[792,1050],[815,960,830,900,815,780]],10,'a');vessel([[786,880],[730,800,640,760,500,700],[420,660,330,640,260,560]],9,'a');
  vessel([[680,2100],[700,1700,750,1500,740,1300],[735,1150,780,1100,862,1160]],10,'n');vessel([[745,1420],[700,1200,720,900,660,620],[620,520,520,470,380,430]],9,'n');vessel([[360,2100],[380,1800,330,1500,370,1200],[400,900,300,700,330,500]],11,'n');
  // nail bed, matrix and the plate
  path(plate,false);ctx.save();ctx.translate(-34,0);path(plate,false);stroke('#a8323a',58);stroke('#e0646a',44);ctx.restore();
  ctx.save();ctx.shadowColor='rgba(40,4,8,.6)';ctx.shadowBlur=14;path(plate,false);stroke('#b98f88',44);ctx.restore();path(plate,false);stroke('#f1d3cd',36);ctx.save();ctx.translate(7,-2);path(plate,false);stroke('#fff2ee',10);ctx.restore();ctx.save();ctx.translate(-10,0);path(plate,false);stroke('rgba(210,130,126,.7)',7);ctx.restore();
  path([[716,336],[705,320],[724,324],[722,305],[742,330]],false);stroke('#f1d3cd',8);
  // proximal nail fold: skin that rides over the root of the nail
  const fold=()=>path([[868,1042],[884,1035,900,1080,930,1105],[965,1140,978,1180,980,1250],[985,1400,975,1600,985,1800],[900,1800],[896,1500,872,1300,868,1150]]);
  ctx.save();ctx.shadowColor='rgba(40,4,8,.55)';ctx.shadowBlur=12;ctx.shadowOffsetX=-6;fold();fill(lg(868,0,985,0,['#e9878a','#f3a68e','#f9c3a4','#ffdcc2']));ctx.restore();
  ctx.save();fold();ctx.clip();fold();stroke('#f4b496',26);ctx.setLineDash([3,9]);fold();stroke('rgba(160,80,60,.55)',18);ctx.setLineDash([]);
  for(let i=0;i<60;i++){const x=878+r()*70,y=1080+r()*600;path([[x,y],[x+6,y+10,x-4,y+20,x+3,y+34]],false);stroke('rgba(150,40,50,.3)',3)}
  vessel([[900,1800],[915,1500,925,1240,884,1100]],10,'a');vessel([[935,1800],[950,1500,945,1300,930,1190]],9,'v');ctx.restore();
  path([[868,1042],[884,1035,900,1080,930,1105],[965,1140,978,1180,980,1250]],false);stroke('#a95e4e',4);
});
const WOUND=[905,1150];
function sceneA(t){
  put(HEADA);
  const swell=spring(t-16.3,9,.7),pus=ease(seg(t,16.6,17.8));
  if(t>15){const b=swell*26;path([[872,1040],[905+b,1060,975+b,1110,988+b,1200],[996+b,1280,985,1360,978,1420],[955,1300,960,1150,872,1040]]);fill(lg(890,1100,1010,1250,['#e9787a','#ff9a86','#ffc0a6']));stroke('#b8544a',4)}
  // the torn strip of skin
  const open=t<16?1:1.15;
  path([[982,1126],[958,1122,944,1142,928,1140],[910,1140,888,1146,894,1158],[900,1170,922,1162,936,1174],[952,1188,970,1176,996,1190]]);fill(lg(890,1150,990,1150,['#4a0a12','#8e2430','#d9636a']));stroke('#7a1c24',3);
  path([[950,1130],[972,1118,990,1122,998,1104],[1012,1108,1008,1128,992,1130],[990,1144,976,1142,962,1142]]);fill(lg(950,1140,1018,1070,['#f4b496','#ffe0c6']));stroke('#a95e4e',2.5);
  heat(915,1160,170*open,200*open,(.35+.3*Math.sin(t*10)*.3)*ease(seg(t,3.4,4.5))+.3*swell);
  if(pus>0){const q=pus*(1+.05*Math.sin(t*9));E(928,1228,30*q,52*q,-.15);fill(rad(920,1212,4,58,['#fff6b8','#f0d85a','#c9a21e']));stroke('#b8862a',3);const r=rng(5);for(let i=0;i<14;i++)blob(928+(r()-.5)*38*q,1228+(r()-.5)*76*q,(3+r()*4)*q,'rgba(255,252,220,.85)')}
  // bacteria waiting under the bitten edge, on the fold and slipping in
  const r=rng(61);
  for(let i=0;i<9;i++)cluster(742+r()*60,296+r()*60,9,i+3,t);
  for(let i=0;i<7;i++)cluster(890+r()*20+(i%3)*14,985+r()*70,6,i+20,t);
  for(let i=0;i<22;i++){const a=r()*TAU,d=55+r()*75,sx=WOUND[0]+60+Math.cos(a)*d*.7+40,sy=WOUND[1]+Math.sin(a)*d,k=ease(seg(t,5.7+i*.11,6.7+i*.11));
    const ex=WOUND[0]+6-r()*30,ey=WOUND[1]+18+r()*52,mx=958,my=1158,u=k,x=(1-u)*(1-u)*sx+2*u*(1-u)*mx+u*u*ex,y=(1-u)*(1-u)*sy+2*u*(1-u)*my+u*u*ey;
    germ(x+Math.sin(t*6+i)*3,y+Math.cos(t*5+i)*3,5.5+r()*3.5)}
  // red cells moving along the artery
  const art=[[790,1400],[850,1330,920,1360,925,1240],[928,1180,905,1130,884,1100]];
  for(let i=0;i<9;i++){const u=(i/9+t*.3)%1,n=u*2|0,f=u*2-n,a=art[n].slice(-2),s=art[n+1],m=1-f,[x,y]=[0,1].map(d=>m*m*m*a[d]+3*m*m*f*s[d]+3*m*f*f*s[2+d]+f*f*f*s[4+d]);E(x,y,4.6,3.4,f*2);fill('#ff5a5a')}
}
/* ---------- B: macro of the torn skin ---------- */
const HEADB=layer(-200,-100,1480,2300,2,()=>{
  background(-200,-100,1480,2300,9);const r=rng(71);
  const derm=()=>path([[-200,640],[0,600,100,690,220,640],[330,600,420,720,540,670],[660,620,760,710,870,650],[980,600,1100,690,1280,630],[1280,2200],[-200,2200]]);
  derm();fill(lg(0,600,0,1750,['#f6a7a0','#e4787c','#c65664']));
  ctx.save();derm();ctx.clip();for(let i=0;i<260;i++){const x=-200+r()*1480,y=640+r()*1100;path([[x,y],[x+40,y-30+r()*20,x+90,y+30,x+150+r()*40,y-6]],false);stroke(r()<.6?'rgba(255,214,204,.5)':'rgba(150,32,52,.3)',9+r()*9)}
  for(let i=0;i<40;i++){const x=r()*1080,y=750+r()*650,a=r()*3;E(x,y,30,8,a);fill('rgba(150,52,90,.45)');E(x,y,9,5,a);fill('#7a2c6a')}
  for(let i=0;i<420;i++)fat(-200+r()*1480,1760+r()*440,18+r()*30);ctx.restore();
  bone(()=>path([[760,2200],[800,1980,960,1880,1280,1850],[1280,2200]]),760,1850,520,350,110,73);
  // epidermis: living cells and the dry horny layer
  const epi=()=>path([[-200,420],[1280,420],[1280,630],[1100,690,980,600,870,650],[760,710,660,620,540,670],[420,720,330,600,220,640],[100,690,0,600,-200,640]]);
  ctx.save();ctx.shadowColor='rgba(60,8,20,.6)';ctx.shadowBlur=24;ctx.shadowOffsetY=10;epi();fill(lg(0,420,0,690,['#f7c3a0','#eea287','#c96a68']));ctx.restore();
  ctx.save();epi();ctx.clip();for(let y=500;y<720;y+=44)for(let x=-200+(y%88?28:0);x<1280;x+=58){const jx=x+r()*8,jy=y+r()*8;E(jx,jy,30,22,r()*.4-.2);fill(y>600?'#e88f84':'#f6b497');stroke('rgba(150,62,54,.5)',3);E(jx,jy,10,y>600?11:7);fill('rgba(128,44,92,.7)')}ctx.restore();
  for(let i=0;i<170;i++){const x=-200+r()*1480,y=404+r()*90;E(x,y,34+r()*30,8+r()*5,r()*.16-.08);fill(['#ffe6c8','#f8d0ac','#ffdab8'][i%3]);stroke('rgba(160,100,70,.55)',2)}
  vessel([[-200,1280],[100,1180,200,1330,420,1240],[560,1180,700,1330,1280,1200]],22,'n');vessel([[360,1230],[400,1100,330,980,380,780]],10,'n');vessel([[800,1240],[780,1100,860,980,820,780]],9,'n');
  vessel([[-200,1690],[200,1630,500,1740,800,1660],[950,1630,1100,1660,1280,1640]],96,'v');
});
const wob=(x,y,q,t,seed,n=14)=>{ctx.beginPath();for(let i=0;i<=n*3;i++){const a=i/(n*3)*TAU,k=1+.09*Math.sin(a*3+t*4+seed)+.06*Math.sin(a*5-t*3+seed*2);ctx[i?'lineTo':'moveTo'](x+Math.cos(a)*q*k,y+Math.sin(a)*q*k)}ctx.closePath()};
function neutrophil(x,y,q,t,seed){if(q<2)return;ctx.save();ctx.shadowColor='rgba(60,8,30,.55)';ctx.shadowBlur=18;wob(x,y,q,t,seed);fill(rad(x-q*.3,y-q*.35,q*.1,q*1.2,['#ffffff','#f0eaf8','#bfaed6']));ctx.restore();wob(x,y,q,t,seed);stroke('rgba(120,96,160,.8)',3);
  const L=[[-.34,-.1],[.02,-.3],[.32,.02],[.06,.3]];path(L.map(([a,b])=>[x+a*q,y+b*q]),false);stroke('#6a3a9a',q*.08);for(const[a,b]of L){E(x+a*q,y+b*q,q*.2,q*.17,seed+a);fill('#7b46ac');blob(x+a*q-q*.05,y+b*q-q*.05,q*.07,'#a877d4')}
  const r=rng(seed+3);for(let i=0;i<14;i++)blob(x+(r()-.5)*q*1.3,y+(r()-.5)*q*1.3,2.4,'rgba(190,120,170,.6)')}
function macrophage(x,y,q,t,reach,eat){ctx.save();ctx.shadowColor='rgba(60,8,30,.6)';ctx.shadowBlur=26;
  const d=()=>{ctx.beginPath();for(let i=0;i<=90;i++){const a=i/90*TAU,arm=reach*.55*(gauss((Math.atan2(Math.sin(a+2.1),Math.cos(a+2.1)))/.28)+gauss(Math.atan2(Math.sin(a+.95),Math.cos(a+.95))/.28)),k=1+arm+.1*Math.sin(a*4+t*3)+.05*Math.sin(a*7-t*4);ctx[i?'lineTo':'moveTo'](x+Math.cos(a)*q*k,y+Math.sin(a)*q*k*.86)}ctx.closePath()};
  d();fill(rad(x-q*.3,y-q*.3,q*.1,q*1.5,['#fff6ff','#e6d4f2','#b497d0']));ctx.restore();d();stroke('rgba(112,80,150,.85)',4);
  E(x+q*.25,y+q*.2,q*.42,q*.3,.5);fill(rad(x+q*.15,y+q*.1,4,q*.5,['#b586dc','#6c3898']));
  for(let i=0;i<Math.round(eat*7);i++){const a=i*2.4,px=x+Math.cos(a)*q*.45,py=y-q*.2+Math.sin(a)*q*.3;blob(px,py,19,'rgba(120,84,160,.4)');germ(px,py,9,.8)}}
function rbc(x,y,a,q){E(x,y,q,q*.72,a);fill(rad(x,y,1,q,['#8c0c18','#d8343c','#a81422']));E(x,y,q*.42,q*.26,a);fill('rgba(100,4,14,.55)')}
const GERM0=(()=>{const r=rng(81);return[...Array(17)].map((_,i)=>({x:540+(r()-.5)*250,y:760+r()*300,d:i*.07,q:17+r()*9,eat:14.2+i*.085}))})();
const NEUT=(()=>{const r=rng(83);return[...Array(11)].map((_,i)=>({x0:110+i*92+r()*30,x1:540+(r()-.5)*470,y1:800+r()*360,t0:12.75+i*.14,q:46+r()*18}))})();
function sceneB(t){
  const h=ease(seg(t,19.5,21.3)),wide=spring(t-9.3,7,.7)*(1-.8*h),hot=ease(seg(t,10.2,11.2))*(1-h),beat=Math.max(0,Math.sin((t-11.9)*TAU*1.25))**6*seg(t,11.9,12.3)*(1-h),pus=ease(seg(t,15.5,16.3))*(1-h);
  put(HEADB);
  // arteriole: widens with inflammation
  const Y=1470,R=82+58*wide+9*beat,wall=()=>path([[-200,Y+30],[200,Y-40,600,Y+60,1280,Y]],false),at=x=>{const u=(x+200)/1480;return Y+30*(1-u)**3-40*3*u*(1-u)**2+60*3*u*u*(1-u)};
  ctx.save();ctx.shadowColor='rgba(50,0,10,.6)';ctx.shadowBlur=30;wall();stroke('#6e0a18',R*2+52);ctx.restore();wall();stroke('#c22436',R*2+34);wall();stroke('#f06a72',R*2+10);wall();stroke('#5e0812',R*2-18);wall();stroke('#8a1420',R*1.4);
  const r=rng(91);for(let i=0;i<60;i++){const u=(r()+t*(.16+.1*r()+.08*wide))%1,x=-200+u*1480;rbc(x,at(x)+(r()-.5)*R*1.45,t*2+i,25+r()*8)}
  if(wide>.05)for(let i=0;i<4;i++){const x=140+i*270+t*40%90;neutrophil(x,at(x)-R+46,36,t,i*7)}
  heat(540,900,620,520,.55*hot*(.85+.15*Math.sin(t*8)));
  if(beat>0)for(const x of[380,820]){E(x,800,40+beat*90,40+beat*90);stroke(`rgba(255,220,80,${beat})`,8)}
  // the tear through the epidermis
  const g=1-h,top=150*g+2,depth=420+350*g;
  if(g>.02){path([[540-top,404],[540-top*.55,500,540-top*.5,600,540-top*.1,depth],[540+top*.45,620,540+top*.6,500,540+top,404]]);fill(lg(0,404,0,depth,['#3a0c16','#7a1a28','#b83a46']));stroke('#8e2a32',6);
    for(const s of[-1,1]){path([[540+s*top,412],[540+s*(top+18),360,540+s*(top+80),348,540+s*(top+108),372],[540+s*(top+55),384,540+s*(top+40),404,540+s*(top+34),420]]);fill('#ffdcc0');stroke('#a9684e',3)}}
  else{path([[540,404],[548,480,534,560,540,660]],false);stroke('rgba(255,236,222,.85)',7)}
  // pus pocket under the skin
  if(pus>0){const q=pus*(1+.03*Math.sin(t*7));E(540,900,285*q,215*q);fill(rad(500,840,20,300,['rgba(255,248,190,.93)','rgba(236,212,86,.92)','rgba(190,150,30,.9)']));stroke('#f5e7a0',22*q);E(540,900,297*q,227*q);stroke('#a8741e',6);const p=rng(97);for(let i=0;i<60;i++){const a=p()*TAU,d=p()**.6;blob(540+Math.cos(a)*d*255*q,900+Math.sin(a)*d*185*q,(5+p()*14)*q,p()<.5?'rgba(255,253,224,.85)':'rgba(176,156,70,.55)')}}
  // bacteria pouring in through the tear, then eaten
  GERM0.forEach((b,i)=>{const k=ease(seg(t,8.3+b.d,9.6+b.d)),e=ease(seg(t,b.eat,b.eat+.5));if(e>=1||h>.5)return;
    const x=lerp(lerp(540+(i%5-2)*40,b.x,k),490+(i%4)*26,e),y=lerp(lerp(330,b.y,k),850+(i%3)*30,e);cluster(x,y,b.q*(1-e*.8),i+1,t)});
  // white cells leave the vessel and close in
  NEUT.forEach((n,i)=>{const k=ease(seg(t,n.t0,n.t0+1.5));if(t<n.t0)return;const x=lerp(n.x0,n.x1,k)+Math.sin(k*5+i)*40*(1-k),y=lerp(at(n.x0)-R,n.y1,k),sq=1-.3*Math.sin(Math.PI*clamp(k*3));
    const gone=ease(seg(t,19.7+i*.08,21.1+i*.08));ctx.save();ctx.globalAlpha=1-gone;ctx.translate(x,y);ctx.scale(sq,1/sq);neutrophil(0,0,n.q*seg(t,n.t0,n.t0+.25),t,i*11+2);ctx.restore()});
  const mk=spring(t-13.5,5,.8);if(mk>0){const gone=ease(seg(t,20.4,21.4));ctx.save();ctx.globalAlpha=1-gone;macrophage(lerp(-250,400,mk)-gone*300,lerp(1180,900,mk),150,t,ease(seg(t,14,14.6))*(1-ease(seg(t,15.6,16.2))),seg(t,14.3,15.8));ctx.restore()}
  // warm soak over the healing skin
  const wat=ease(seg(t,19.5,20.3));if(wat>0){const surf=lerp(-160,210,wat);const d=()=>{ctx.beginPath();ctx.moveTo(-200,surf);for(let x=-200;x<=1280;x+=40)ctx.lineTo(x,surf+Math.sin(x/110+t*4)*14);ctx.lineTo(1280,400);ctx.lineTo(-200,400);ctx.closePath()};
    d();fill(lg(0,surf,0,400,['rgba(130,225,255,.8)','rgba(70,175,225,.55)']));d();stroke('rgba(235,252,255,.8)',6);const p=rng(33);for(let i=0;i<30;i++){const x=p()*1080,y=400-((p()+t*(.2+p()*.2))%1)*(400-surf);E(x,y,4+p()*9,4+p()*9);stroke('rgba(255,255,255,.75)',2.5)}
    for(let i=0;i<9;i++){const k=(t*.3+i*.137)%1;soft(80+i*118+Math.sin(t*2+i)*30,surf-k*260,40+k*50,60+k*60,'255,255,255',.28*wat*Math.sin(Math.PI*k))}}
  const p=rng(99);for(let i=0;i<70;i++){const x=p()*1080+Math.sin(t*2+i)*14,y=720+((p()+t*(.02+p()*.04))%1)*620;blob(x,y,2+p()*3.5,'rgba(255,232,210,.55)')}
}
/* ---------- cameras ---------- */
const CAMA=[[3.35,650,880,1.2],[4.2,800,1060,1.85],[5.6,915,1145,2.6],[7.4,918,1160,2.95],[8.9,912,1170,3.3],[16.3,900,1150,2.25],[17.6,915,1190,2.75],[19.4,920,1200,3.05]];
const CAMB=[[8.5,540,720,1.45],[9.4,540,1080,1.2],[10.6,560,1330,1.45],[11.9,540,1150,1.3],[13.0,540,1220,1.4],[14.3,520,900,1.6],[15.6,540,910,1.75],[16.6,540,900,1.85],[19.1,540,820,1.35],[20.4,540,620,1.4],[22,540,600,1.55]];
function view(k,fn,t,sh){const[x,y,z0]=keys(k,t),z=z0*(1+.015*Math.sin(t*1.7));ctx.setTransform(z,0,0,z,540-(x+(Math.sin(t*1.3)*6+Math.sin(t*73)*sh)/z)*z,800-(y+(Math.cos(t*1.1)*6+Math.sin(t*91)*sh)/z)*z);fn(t)}
const shk=(t,a,m)=>t>a&&t<a+.5?(a+.5-t)*m:0;
const shotA=t=>view(CAMA,sceneA,t,shk(t,6.1,14)),shotB=t=>view(CAMB,sceneB,t,shk(t,9.3,30)+shk(t,14.3,26));
const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;const tctx=tmp.getContext('2d');
function iris(t,from,to,q,x,y){from(t);if(q<=0)return;const m=ctx;ctx=tctx;ctx.save();to(t);ctx.restore();ctx=m;
  ctx.setTransform(1,0,0,1,0,0);if(q>=1){ctx.drawImage(tmp,0,0);return}
  const r=lerp(50,1500,q*q),s=Math.max(lerp(.35,1,q),Math.min(1,r/520));ctx.save();ctx.globalAlpha=Math.min(1,q*4);E(x,y,r,r*1.1);ctx.save();ctx.clip();ctx.translate(lerp(x,540,q),lerp(y,800,q));ctx.scale(s,s);ctx.drawImage(tmp,-540,-800);ctx.restore();E(x,y,r,r*1.1);stroke('rgba(255,214,184,.9)',Math.min(14,r*.07));ctx.restore()}
function renderInside(t){
  if(t<8.55)shotA(t);
  else if(t<16.35)iris(t,shotA,shotB,ease(seg(t,8.55,9.1)),540,800);
  else if(t<19.15)iris(t,shotB,shotA,ease(seg(t,16.35,16.85)),540,800);
  else iris(t,shotA,shotB,ease(seg(t,19.15,19.6)),540,800);
  grade()}
