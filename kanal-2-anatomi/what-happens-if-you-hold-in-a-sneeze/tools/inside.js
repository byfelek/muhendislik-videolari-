"use strict";
/* Inside shots: (A) side section of the head: nose, sinuses, throat, Eustachian tube; (B) middle ear and eardrum. */
const mix=(x,y,r,c,a)=>soft(x,y,r,r,c,a);
function vessel(d,w,kind){const c={a:['#5c0812','#c21b30','#ff7a7a'],v:['#0a1f5c','#1f55c4','#8fc0ff'],n:['#7a4e08','#e0a81c','#fff0a0']}[kind];
  ctx.save();ctx.shadowColor='rgba(30,4,8,.55)';ctx.shadowBlur=8;path(d,false);stroke(c[0],w);ctx.restore();path(d,false);stroke(c[1],w*.72);ctx.save();ctx.translate(-w*.1,-w*.12);path(d,false);stroke(c[2],w*.2);ctx.restore()}
function marrow(x0,y0,w,h,n,seed){const r=rng(seed);for(let i=0;i<n;i++){const x=x0+r()*w,y=y0+r()*h,q=3+r()*9;E(x,y,q*1.4,q,r()*3);fill('rgba(150,100,52,.42)');E(x+1.5,y+2,q*1.1,q*.6,0);fill('rgba(255,248,222,.5)')}}
function bone(d,x0,y0,w,h,n,seed){ctx.save();ctx.shadowColor='rgba(40,8,8,.6)';ctx.shadowBlur=22;ctx.shadowOffsetY=8;d();fill(lg(x0,y0,x0+w*.6,y0+h,['#fff7dc','#efdcae','#cfae74','#a88550']));ctx.restore();
  ctx.save();d();ctx.clip();marrow(x0,y0,w,h,n,seed);d();stroke('rgba(255,250,228,.85)',16);ctx.restore();d();stroke('#8d6a3c',4)}
function striate(d,x0,y0,x1,y1,a,seed,c=['#ef7a66','#c8453c','#8f222a']){ctx.save();ctx.shadowColor='rgba(40,6,10,.55)';ctx.shadowBlur=20;d();fill(lg(x0,y0,x1,y1,c));ctx.restore();
  ctx.save();d();ctx.clip();const r=rng(seed),cx=(x0+x1)/2,cy=(y0+y1)/2,R=Math.hypot(x1-x0,y1-y0);ctx.translate(cx,cy);ctx.rotate(a);
  for(let y=-R;y<R;y+=15){path([[-R,y],[-R/3,y-22+r()*44,R/3,y-22+r()*44,R,y]],false);stroke(r()<.5?'rgba(255,170,146,.42)':'rgba(96,8,20,.4)',5+r()*3)}ctx.restore()}

const profile=()=>path([[1500,-300],[560,-300],[380,-100,250,160,255,400],[260,470,285,510,280,545],[250,620,150,700,118,760],[96,800,130,845,200,838],[232,842,245,860,240,892],[228,915,206,930,215,950],[222,962,240,966,238,972],[216,985,212,1002,240,1018],[262,1040,230,1070,238,1105],[250,1165,330,1185,430,1190],[470,1330,450,1600,380,1850],[330,2050,300,2300,290,2500],[1500,2500]]);
var SINUSES=[
 [[372,470],[400,420,450,440,440,500],[425,550,385,560,370,530]],
 [[655,560],[700,540,745,560,735,610],[710,650,650,640,640,610]],
 [[470,590],[540,575,580,610,560,645],[520,662,420,665,405,645],[405,605,430,592,470,590]]];
const HEADA=layer(-300,-300,1800,2800,1.25,()=>{
  const r=rng(17);
  ctx.fillStyle=lg(-300,0,400,2000,['#8a5a50','#4c2a34','#2c1620']);ctx.fillRect(-300,-300,1800,2800);
  for(let i=0;i<60;i++)soft(-300+r()*700,-300+r()*2800,30+r()*90,30+r()*90,'255,196,150',.2);
  ctx.save();ctx.shadowColor='rgba(20,0,4,.7)';ctx.shadowBlur=60;profile();fill('#b8423a');ctx.restore();
  ctx.save();profile();ctx.clip();
  striate(profile,0,0,1300,2200,1.25,3);
  profile();stroke('#d9a02c',150);
  ctx.restore();
  // fat globules along the outline
  ctx.save();profile();ctx.clip();const edge=[[560,-290],[330,20],[262,260],[258,420],[280,545],[200,680],[120,775],[190,838],[240,890],[216,950],[232,975],[220,1005],[245,1040],[235,1100],[300,1175],[430,1192],[462,1400],[420,1700],[340,2000],[292,2450]];
  for(let i=0;i<edge.length-1;i++){const[a,b]=[edge[i],edge[i+1]],n=Math.hypot(b[0]-a[0],b[1]-a[1])/9|0;for(let k=0;k<=n;k++){const x=lerp(a[0],b[0],k/n)+10+r()*62,y=lerp(a[1],b[1],k/n)+(r()-.5)*30,q=9+r()*11;blob(x,y,q,'rgba(160,100,18,.75)');blob(x-2,y-2,q*.82,'#f4c94e');blob(x-q*.3,y-q*.35,q*.25,'#fff4bc')}}
  profile();stroke('#c9685a',52);profile();stroke('#eda184',36);profile();stroke('#ffd0b2',14);ctx.restore();
  // cranium, brain
  bone(()=>path([[1500,-60],[760,-60],[500,-20,350,180,345,400],[340,500,350,560,390,600],[470,540,520,520,600,500],[700,470,860,460,960,500],[1100,520,1300,540,1500,520]]),340,-60,900,660,900,5);
  const brain=()=>path([[1500,0],[780,0],[560,40,420,200,414,380],[420,450,520,450,620,420],[760,390,940,400,1040,440],[1200,460,1350,480,1500,460]]);
  ctx.save();brain();fill(lg(400,0,1200,480,['#f9c3b8','#e28e8c','#a84e60']));ctx.clip();
  for(let i=0;i<120;i++){const x=420+r()*900,y=r()*470;path([[x,y],[x+20+r()*40,y-40+r()*30,x+50+r()*40,y+20+r()*30,x+80+r()*50,y-10+r()*30]],false);stroke('rgba(122,44,66,.6)',10);ctx.translate(0,-9);path([[x,y],[x+20+r()*40,y-30,x+50,y+20,x+90,y]],false);stroke('rgba(255,214,200,.55)',7);ctx.translate(0,9)}ctx.restore();
  brain();stroke('#f0d9c8',12);
  // facial skeleton: skull base, upper jaw, ear bone, lower jaw
  bone(()=>path([[330,540],[420,500,520,560,640,500],[780,460,900,500,960,540],[1060,520,1200,540,1500,560],[1500,900],[1100,860,940,800,850,700],[780,640,700,640,640,690],[520,650,420,660,330,720],[310,660,300,600,330,540]]),300,460,1100,440,520,9);
  bone(()=>path([[262,842],[330,828,500,836,590,852],[610,880,570,900,520,896],[420,890,330,894,300,930],[268,930,250,880,262,842]]),250,830,360,100,70,11);
  bone(()=>path([[280,1078],[340,1060,400,1090,520,1096],[620,1100,600,1150,520,1155],[420,1165,310,1160,276,1130]]),270,1060,340,100,60,13);
  // neck bones, discs, spinal cord
  for(let i=0;i<11;i++){const y=850+i*132,x=872+Math.sin(i*.55)*22;
    bone(()=>{ctx.beginPath();ctx.roundRect(x,y,128,100,26)},x,y,128,100,22,20+i);ctx.beginPath();ctx.roundRect(x+6,y+103,116,25,11);fill(lg(x,y+100,x,y+128,['#a8dbe2','#558a98']));
    bone(()=>path([[x+210,y+18],[x+270,y+16,x+350,y+60,x+380,y+120],[x+320,y+112,x+260,y+92,x+205,y+78]]),x+200,y,180,120,14,40+i)}
  path([[1040,820],[1052,1200,1060,1500,1030,2400]],false);stroke('#f3e3b8',52);vessel([[1040,820],[1052,1200,1060,1500,1030,2400]],30,'n');
  // tongue, palate muscles, neck muscles
  striate(()=>path([[272,968],[330,920,480,916,570,960],[640,1010,640,1070,590,1100],[480,1090,360,1075,300,1060],[262,1030,252,995,272,968]]),260,920,640,1100,-.35,23);
  striate(()=>path([[780,900],[850,1000,850,1500,830,2400],[860,2400],[872,1400,872,1000,830,860]]),780,860,870,2400,1.5,25);
  striate(()=>path([[350,1190],[470,1200,560,1150,620,1160],[600,1400,590,1900,600,2400],[430,2400],[440,1900,520,1500,350,1190]]),350,1150,620,2400,1.2,27);
  // teeth
  for(const[y,h]of[[910,58],[1024,56]]){ctx.beginPath();ctx.roundRect(264,y,36,h,13);fill(lg(264,y,300,y+h,['#ffffff','#f4ead2','#c8b48c']));stroke('#8d6a3c',2.5)}
  // ear canal + eardrum seen small
  path([[975,625],[1060,650,1100,640,1500,700]],false);stroke('#e8a089',110);stroke('#5a1f2a',66);
  bone(()=>{E(955,632,92,108)},860,520,190,220,30,31);
  // vessels and nerves
  vessel([[790,2400],[775,1800,815,1300,790,980],[780,860,830,760,900,720]],30,'a');vessel([[838,2400],[825,1800,860,1300,842,990],[835,880,900,800,975,740]],36,'v');
  vessel([[790,900],[720,880,660,880,590,915],[500,940,420,920,330,915]],13,'a');vessel([[842,960],[760,930,640,910,520,925]],11,'v');
  vessel([[900,720],[780,640,600,660,450,610],[380,590,320,640,215,750]],12,'a');vessel([[975,740],[900,540,700,530,520,480]],10,'v');
  vessel([[1010,540],[850,540,700,610,620,650],[520,690,420,650,300,690]],11,'n');vessel([[620,650],[610,720,640,810,560,862],[460,880,360,860,290,872]],8,'n');
  vessel([[800,940],[700,1100,640,1110,470,1040],[400,1010,350,1010,300,995]],10,'n');vessel([[828,1100],[770,1350,720,1700,710,2400]],9,'n');
  // sinuses: air pockets with a mucosa lining
  for(const d of SINUSES){ctx.save();ctx.shadowColor='rgba(70,30,10,.55)';ctx.shadowBlur=18;path(d);stroke('#fff3d2',34);ctx.restore();path(d);stroke('#d8737a',20);path(d);fill(lg(d[0][0]-60,d[0][1]-60,d[0][0]+80,d[0][1]+100,['#3a0f1c','#6a2030','#8a3342']))}
});
/* airway: [points, width] - drawn every frame so the pressure can bulge and light it */
const NASAL=[[700,760],[640,700,520,690,430,720],[340,750,260,780,195,808]];
const PHAR=[[700,760],[715,880,700,1000,700,1150],[700,1350,690,1500,690,1700],[690,2000,690,2200,690,2500]];
const MOUTH=[[696,975],[620,915,480,895,315,948]];
const EUST=[[722,748],[790,720,850,675,912,648]];
function bezAt(p,u){const n=p.length-1,i=Math.min(n-1,u*n|0),f=u*n-i,a=p[i].slice(-2),s=p[i+1],m=1-f;
  return[0,1].map(d=>m*m*m*a[d]+3*m*m*f*s[d]+3*m*f*f*s[2+d]+f*f*f*s[4+d])}
function dots(t,p,n,sp,size,jit,seed,lvl=1,from=0,to=1){const r=rng(seed);for(let i=0;i<n;i++){const u=((r()+t*sp)%1+1)%1,v=lerp(from,to,u),[x,y]=bezAt(p,v),j=(r()-.5)*jit,z=size*(.5+r()*.8),k=(r()-.5)*jit*.5,[x0,y0]=bezAt(p,clamp(v-Math.sign(to-from)*.05));
    const jx=x+j+Math.sin(t*23+i)*3,jy=y+k;path([[x0+j,y0+k],[jx,jy]],false);stroke(`rgba(255,150,70,${.4*lvl})`,z*1.3);blob(jx,jy,z,`rgba(255,${170+r()*70|0},${90+r()*60|0},${lvl})`);blob(jx-z*.25,jy-z*.3,z*.4,`rgba(255,255,235,${lvl})`)}}
const pressure=t=>clamp(.3+.25*ease(seg(t,3.3,4.2))+.45*spring(t-4.35,12,.5)+.05*Math.sin(t*11),0,1.15);
function airway(t,path_,w,p,lit){const b=w*(1+.2*p*lit+.03*Math.sin(t*14)*p);
  path(path_,false);stroke('#7a1f30',b+34);path(path_,false);stroke('#e8868a',b+22);path(path_,false);stroke('#3c0e18',b);path(path_,false);stroke('#64202c',b*.6);
  if(lit>0){ctx.save();ctx.shadowColor='rgba(255,110,30,.9)';ctx.shadowBlur=40*lit;path(path_,false);stroke(`rgba(255,86,30,${.55*p*lit})`,b*.82);ctx.restore();path(path_,false);stroke(`rgba(255,190,80,${.3*p*lit})`,b*.34)}}
function sceneA(t){
  const p=pressure(t),eu=ease(seg(t,9.9,10.6)),sin=ease(seg(t,8.9,9.6)),thr=ease(seg(t,13.0,13.5));
  put(HEADA);
  airway(t,PHAR,88+thr*26*(1+.35*Math.sin(t*12)),p,1);
  airway(t,NASAL,108,p,ease(seg(t,3.2,3.7)));airway(t,MOUTH,30,p,.9);
  // turbinates + soft palate, uvula, epiglottis
  for(const[x,y,l]of[[400,700,190],[430,742,220],[470,706,140]]){path([[x,y],[x+l*.3,y-20,x+l*.7,y-12,x+l,y+4],[x+l*.7,y+20,x+l*.3,y+14,x,y]]);fill(lg(x,y-18,x,y+18,['#ffb0a0','#d8606a','#98303e']))}
  striate(()=>path([[548,850],[618,844,690,868,686,928],[682,968,646,964,640,930],[632,896,596,884,548,882]]),570,850,690,960,.6,29);
  path([[628,1098],[668,1100,688,1070,700,1024],[722,1062,700,1124,636,1134]]);fill(lg(630,1020,720,1134,['#ffd9bc','#e9a98c','#b8605a']));stroke('#7a1f30',5);
  // Eustachian tube: normally almost closed, forced open by the pressure
  airway(t,EUST,6+26*eu,p,eu);
  // sinuses light up
  SINUSES.forEach((d,i)=>{const a=sin*p*(.75+.25*Math.sin(t*10+i*2))*spring(t-9.0-i*.22,12,.6);if(a>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.shadowColor='rgba(255,100,30,1)';ctx.shadowBlur=40;path(d);fill(`rgba(255,96,24,${.5*a})`);path(d);stroke(`rgba(255,180,80,${.7*a})`,6);ctx.restore()}});
  // eardrum at the end of the tube
  const bulge=14*spring(t-10.9,14,.4);path([[940,575],[962+bulge*2.4,632,942,698]],false);stroke('#f6dfe0',9);path([[940,575],[962+bulge*2.4,632,942,698]],false);stroke('#c23a48',2.5);
  // air under pressure: up from the chest, blocked at nose and lips, then back
  dots(t,PHAR,70,.55,7.5,60,3,1,.6,0);
  if(t<6.6)dots(t,NASAL,46,.8,7.5,60,4);else{dots(t,NASAL,30,.35,7.5,60,4,1,.55,1);dots(t,NASAL,30,.7,7,60,5,ease(seg(t,6.6,7.2)),1,0)}
  dots(t,MOUTH,16,.6,5,18,6);
  if(eu>0)dots(t,EUST,26,1.3,6,18*eu,7,eu,0,eu);
  if(sin>0)for(const[i,c]of SINUSES.entries()){const r=rng(60+i);for(let k=0;k<10;k++){const u=(r()+t*.9)%1,x=c[0][0]+(r()-.5)*80,y=c[0][1]+30+(r()-.5)*80;blob(x+Math.sin(t*7+k)*9,y+Math.cos(t*6+k)*9,3+r()*4,`rgba(255,${180+r()*60|0},100,${sin*(1-u*.5)})`)}}
  // pressure fronts hitting the dead ends
  for(const[x,y,a0,a1,off]of[[215,800,-.6,.6,0],[320,948,-.7,.7,.33]])for(let i=0;i<3;i++){const k=(t*1.6+i/3+off)%1;ctx.beginPath();ctx.arc(x-10,y,30+k*105,a0,a1);stroke(`rgba(255,200,90,${(1-k)*.85*ease(seg(t,4.3,4.8))})`,10*(1-k)+2)}
  if(t>4.35&&t<5.2){const k=(t-4.35)/.85;E(700,900,40+k*420,40+k*420);stroke(`rgba(255,190,90,${1-k})`,16*(1-k))}
  // fingers pinching the nose from outside (seen in section)
  const f=(a,w)=>{ctx.save();ctx.shadowColor='rgba(30,0,4,.6)';ctx.shadowBlur=26;path(a,false);stroke('#b9705c',w);ctx.restore();path(a,false);stroke('#eaa586',w-10);ctx.translate(-4,-8);path(a,false);stroke('#fbcaa8',w*.55);path(a,false);stroke('rgba(255,232,214,.75)',w*.18);ctx.translate(4,8)};
  f([[-240,1220],[-60,1060,40,930,150,856]],106);f([[-200,1000],[-60,860,30,760,122,715]],94);
  // lips pressed shut
  for(const[y,a]of[[928,-.1],[988,.12]]){E(236,y+ (y<950?8:-8),34,24,a);fill(rad(226,y-6,3,40,['#f29a98','#c85a66','#8e3244']))}
}
/* ---------- B: middle ear ---------- */
const canal=()=>path([[660,470],[800,520,980,610,1500,600],[1500,1060],[1060,1050,900,1150,790,1215],[840,1000,780,700,660,470]]);
const cavity=()=>path([[660,470],[560,380,330,390,250,520],[170,640,230,760,190,880],[170,990,250,1040,230,1120],[300,1200,380,1150,440,1210],[560,1330,720,1300,790,1215],[840,1000,780,700,660,470]]);
const TUBE=[[255,1100],[160,1220,40,1330,-260,1600]];
const EARB=layer(-300,-200,1800,2500,1.2,()=>{
  const r=rng(71);
  bone(()=>{ctx.beginPath();ctx.rect(-300,-200,1800,2500)},-300,-200,1800,2500,2600,72);
  for(let i=0;i<120;i++){const x=-300+r()*1800,y=-200+r()*560+(i%2?1600:0),q=18+r()*34;E(x,y,q*1.3,q,r()*3);fill(rad(x,y,2,q*1.3,['#5a2430','#8a4048','#c98a72']));stroke('#f6e2b4',7)}
  // soft tissue around the ear canal
  striate(()=>path([[900,1240],[1100,1120,1300,1130,1500,1120],[1500,1900],[1050,1800,900,1500,900,1240]]),900,1120,1500,1900,.25,73);
  striate(()=>path([[880,-200],[1500,-200],[1500,520],[1100,540,930,420,880,-200]]),880,-200,1500,540,-.5,74);
  for(const y0 of[560,1100])for(let i=0;i<170;i++){const x=800+r()*700,y=y0+(y0<800?(x-800)*.02:-(x-800)*.05)+r()*60-10,q=10+r()*14;blob(x,y,q,'rgba(160,100,18,.75)');blob(x-2,y-2,q*.82,'#f4c94e');blob(x-q*.3,y-q*.35,q*.25,'#fff4bc')}
  ctx.save();canal();fill(lg(700,800,1500,800,['#7a2e38','#5a1f2a','#2e0e16']));ctx.clip();canal();stroke('#c9685a',84);canal();stroke('#f2ad90',56);canal();stroke('#ffd4b8',16);ctx.restore();
  ctx.save();cavity();fill(lg(200,400,780,1250,['#a84450','#6c2232','#40101e']));ctx.clip();for(let i=0;i<50;i++)soft(180+r()*620,400+r()*850,30+r()*70,30+r()*70,i%2?'255,150,140':'40,0,14',.3);cavity();stroke('#f09a98',46);cavity();stroke('#c8545e',18);ctx.restore();
  vessel([[-300,760],[0,700,100,500,260,420],[420,330,640,370,760,470]],38,'a');vessel([[-300,880],[20,820,90,640,180,520]],46,'v');
  vessel([[180,2300],[300,1700,500,1500,760,1360],[900,1290,1100,1300,1500,1280]],40,'a');vessel([[320,2300],[420,1780,620,1560,900,1420],[1100,1350,1300,1380,1500,1370]],46,'v');
  vessel([[-300,1100],[0,1060,150,980,200,880],[260,800,240,600,330,460]],18,'n');vessel([[-200,2000],[200,1600,420,1420,640,1340]],14,'n');
  for(const[x,y]of[[235,500],[230,960],[520,1270],[700,1290]])vessel([[x,y],[x+50,y+20,x+60,y-30,x+120,y-10]],7,x>400?'v':'a');
});
/* eardrum surface: u top..bottom (-1..1), v across (-1..1); b = outward bulge toward the canal */
const drum=(u,v,b)=>{const w=Math.sqrt(Math.max(0,1-u*u));return[725+u*58+v*92*w+b*Math.max(0,1-u*u)*(1-v*v*.75),843+u*372]};
const CAPS=(()=>{const r=rng(91),out=[];for(let i=0;i<34;i++){let u=-.85+r()*1.7,v=(r()<.5?-1:1)*(.55+r()*.4),pts=[[u,v]];for(let k=0;k<6;k++){u+=(r()-.5)*.17+(i%2?.02:-.02);v-=Math.sign(pts[0][1])*(.07+r()*.11);pts.push([clamp(u,-.95,.95),v])}out.push({pts,w:3+r()*4.5})}return out})();
const bulgeAt=t=>{if(t<11.8)return -34+8*Math.sin(t*5);if(t<12.2)return lerp(-30,-10,seg(t,11.8,12.2));
  return lerp(-10,132,spring(t-12.2,15,.28))+6*Math.sin(t*17)};
function sceneB(t){
  const b=bulgeAt(t),p=clamp((b+34)/166),stretch=clamp(p+.25*ease(seg(t,14.2,15.2)));
  put(EARB);
  airway(t,TUBE,66,.9,ease(seg(t,11.1,11.6)));
  // compressed air filling the middle ear
  ctx.save();cavity();ctx.clip();ctx.globalCompositeOperation='lighter';const a=ease(seg(t,11.3,12.2))*(.8+.2*Math.sin(t*9));soft(470,900,430,520,'255,80,20',.5*a);
  for(let i=0;i<5;i++){const k=(t*1.25+i/5)%1;ctx.beginPath();ctx.ellipse(230,1110,60+k*520,60+k*600,0,-1.35,.35);stroke(`rgba(255,170,70,${(1-k)*.7*ease(seg(t,11.6,12.1))})`,18*(1-k)+3)}ctx.restore();
  dots(t,[[-260,1600],[40,1330,160,1220,255,1100],[360,990,520,800,660,840]],75,.75,8,70,81,ease(seg(t,11.2,11.6)));
  // ossicles (the malleus rides on the drum)
  const[ux,uy]=drum(.08,-.1,b);
  const oss=(d,w)=>{ctx.save();ctx.shadowColor='rgba(30,4,8,.6)';ctx.shadowBlur=16;path(d,false);stroke('#a88550',w);ctx.restore();path(d,false);stroke('#efdcae',w-8);ctx.save();ctx.translate(-4,-5);path(d,false);stroke('#fff8e0',w*.3);ctx.restore()};
  const hx=520+b*.28;
  oss([[360,640],[300,600,285,650,262,700]],18);oss([[360,640],[330,700,300,740,262,712]],18);E(255,712,14,38,.3);fill('#f3e3b8');stroke('#a88550',5);
  oss([[hx-40,560],[440,590,420,650,365,640]],34);blob(hx-55,575,34,rad(hx-68,562,4,40,['#fff8e0','#e4cd96','#a98a55']));
  // drum
  const outline=()=>{ctx.beginPath();for(let i=0;i<=60;i++){const[x,y]=drum(-1+i/30,-1,b);ctx[i?'lineTo':'moveTo'](x,y)}for(let i=60;i>=0;i--)ctx.lineTo(...drum(-1+i/30,1,b));ctx.closePath()};
  ctx.save();ctx.shadowColor=`rgba(255,200,170,${.4+.3*p})`;ctx.shadowBlur=30;outline();fill(lg(640,500,900,1180,['rgba(255,226,222,.93)','rgba(246,190,196,.9)','rgba(214,150,168,.92)']));ctx.restore();
  ctx.save();outline();ctx.clip();const[sx,sy]=drum(-.25,.15,b);soft(sx,sy,60+50*p,190,'255,255,250',.75);soft(...drum(.1,-.95,b),50,340,'130,40,70',.45);
  for(const{pts,w}of CAPS){const q=pts.map(([u,v])=>drum(u,v,b)),d=[q[0]];for(let i=1;i<q.length-1;i++)d.push([...q[i],(q[i][0]+q[i+1][0])/2,(q[i][1]+q[i+1][1])/2]);
    path(d,false);stroke(`rgba(150,6,30,${.7+.3*stretch})`,w*(1+.35*stretch));path(d,false);stroke(`rgba(255,${70+60*stretch|0},80,.95)`,w*.45*(1+.4*stretch));
    const k=(t*1.3+w)%1,i=Math.min(q.length-2,k*(q.length-1)|0),f=k*(q.length-1)-i;blob(lerp(q[i][0],q[i+1][0],f),lerp(q[i][1],q[i+1][1],f),w*.5,'#ffb0a8')}
  const leak=ease(seg(t,14.85,15.45));if(leak>0){const[x,y]=drum(-.22,.25,b);soft(x,y,20+34*leak,20+40*leak,'180,0,24',.95*leak);blob(x,y,7+9*leak,'#a50a20');blob(x-4,y-5,3.5,'#ff8a8a')}
  ctx.restore();outline();stroke('#b85a6c',8);
  // bony ring holding the drum
  for(const s of[-1,1]){const[x,y]=drum(s,0,b);bone(()=>{E(x,y+s*14,54,38)},x-54,y-30,108,90,8,95)}
  oss([[hx-45,575],[(hx+ux)/2,640,ux-30,uy-80,ux,uy]],30);
  // shock ring on impact
  if(t>12.25&&t<13.0){const k=(t-12.25)/.75;for(let i=0;i<2;i++){E(760+b*.5,843,60+k*480+i*50,120+k*560+i*50);stroke(`rgba(255,226,150,${(1-k)*.8})`,12*(1-k)+2)}}
  const r=rng(99);for(let i=0;i<60;i++){const x=200+r()*550+Math.sin(t*2+i)*14,y=460+((r()+t*(.03+r()*.05))%1)*760;blob(x,y,1.5+r()*3,'rgba(255,214,190,.55)')}
}
/* ---------- cameras ---------- */
const CAMA=[[3.35,500,840,1.45],[4.3,500,835,1.64],[5.1,610,890,1.68],[6.6,650,950,1.76],[7.3,330,830,1.92],[8.2,390,820,1.78],[9.3,480,640,1.55],[9.9,560,640,1.5],[10.7,800,700,2.05],[11.35,912,650,3.1],
 [13.0,700,1000,1.9],[13.4,700,1010,2.0],[14.15,690,920,2.3],[16,690,920,2.4]];
const CAMB=[[11.0,430,940,1.05],[11.9,540,890,1.25],[12.5,660,850,1.45],[13.4,700,850,1.55],[14.2,730,830,1.7],[15.6,715,765,2.25],[16,715,765,2.3]];
function view(k,fn,t,shake){const[x,y,z0]=keys(k,t),z=z0*(1+.015*Math.sin(t*1.7));ctx.setTransform(z,0,0,z,540-(x+Math.sin(t*1.3)*6+Math.sin(t*73)*shake)*z,800-(y+Math.cos(t*1.1)*6+Math.sin(t*91)*shake)*z);fn(t)}
const sh=(t,a,m)=>t>a&&t<a+.5?(a+.5-t)*m:0;
const shotA=t=>view(CAMA,sceneA,t,sh(t,4.35,20)+sh(t,8.65,14)),shotB=t=>view(CAMB,sceneB,t,sh(t,12.2,24));
const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;const tctx=tmp.getContext('2d');
/* round window from shot "from" into shot "to", growing from screen point (x,y) */
function iris(t,from,to,q,x,y){from(t);if(q<=0)return;const m=ctx;ctx=tctx;ctx.save();to(t);ctx.restore();ctx=m;
  ctx.setTransform(1,0,0,1,0,0);if(q>=1){ctx.drawImage(tmp,0,0);return}
  const r=lerp(50,1500,q*q),s=Math.max(lerp(.35,1,q),Math.min(1,r/520));ctx.save();ctx.globalAlpha=Math.min(1,q*4);E(x,y,r,r*1.1);ctx.save();ctx.clip();ctx.translate(lerp(x,540,q),lerp(y,800,q));ctx.scale(s,s);ctx.drawImage(tmp,-540,-800);ctx.restore();E(x,y,r,r*1.1);stroke('rgba(255,214,184,.9)',Math.min(14,r*.07));ctx.restore()}
function renderInside(t){
  if(t<10.95)shotA(t);
  else if(t<13.05)iris(t,shotA,shotB,ease(seg(t,10.95,11.5)),560,800);
  else if(t<14.05)iris(t,shotB,shotA,ease(seg(t,13.05,13.45)),420,1000);
  else iris(t,shotA,shotB,ease(seg(t,14.05,14.5)),640,620);
  grade()}
