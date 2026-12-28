"use strict";
/* Inside shot: one macro skin cross-section; the camera travels over it. */
const TM=()=>window.T_;
const SURF=760,HEADP=[540,420],ENTRY=[552,SURF];
const vy=x=>1225+26*Math.sin((x-560)/250);

/* ---------- mosquito (head at 0,0; body goes up-left; feet at y=+340) ---------- */
function leg(pts,w){path(pts,false);stroke('#140a08',w+5);path(pts,false);stroke('#4a342a',w);ctx.save();ctx.setLineDash([16,34]);path(pts,false);stroke('#d9cdb8',w*.7);ctx.restore()}
function mosquito(t,o={}){
  const fk=o.tuck?.3:1,fx=a=>a.map(q=>q.map((v,i)=>i%2===0&&v>0?v*fk:v)); // tuck: keep front legs off the eye
  const blood=o.blood||0,flap=o.fly?1:.25,br=Math.sin(t*11)*3;
  ctx.save();ctx.globalAlpha*=.75;
  leg(fx([[-70,-40],[20,-190,90,-160,150,0],[190,120,230,330,270,340]]),9);
  leg([[-150,-40],[-220,-230,-300,-170,-330,30],[-350,180,-390,330,-440,345]],9);
  ctx.restore();
  ctx.save();ctx.translate(-150,-55);ctx.rotate(.22);
  const ry=52+blood*42;ctx.save();ctx.shadowColor='rgba(20,4,4,.5)';ctx.shadowBlur=24;E(-165,8+blood*16,180,ry);fill(rad(-200,-20,10,210,['#8a6c58','#4a3228','#190e0a']));ctx.restore();
  ctx.save();E(-165,8+blood*16,180,ry);ctx.clip();if(blood>0){ctx.save();ctx.globalAlpha*=Math.min(1,blood*1.6);E(-165,26+blood*16,165,ry*.8);fill(rad(-190,0,10,190,['#ff6a55','#c4142a','#5c0612']));ctx.restore()}
  for(let i=0;i<7;i++){ctx.beginPath();ctx.ellipse(-30-i*44,8,22,ry+20,0,-1.5,1.5);stroke(blood>.3?'rgba(60,10,14,.65)':'rgba(230,220,196,.75)',9)}
  soft(-210,-28,110,22,'255,235,215',.55);ctx.restore();ctx.restore();
  E(-95,-62,92,70,-.15);fill(rad(-125,-95,8,110,['#a08066','#54392c','#1c100b']));
  for(const d of[-34,0,34]){path([[-165,-70+d*.5],[-120,-118+d,-70,-112+d,-22,-60+d*.4]],false);stroke('rgba(240,232,208,.7)',5)}
  for(const s of[0,1]){ctx.save();ctx.translate(-105,-118);ctx.rotate(-.32+s*.14+Math.sin(t*(o.fly?97:13)+s)*flap*(o.fly?.5:.12));
    path([[0,0],[-70,-80,-280,-105,-380,-52],[-400,-12,-240,22,0,0]]);fill(lg(0,0,-380,-70,['rgba(220,236,255,.62)','rgba(190,214,240,.22)']));stroke('rgba(255,255,255,.75)',3);
    for(const[a,b]of[[-330,-72],[-372,-44],[-260,-8],[-200,-84]]){path([[0,0],[a*.5,b*.3,a,b]],false);stroke('rgba(60,50,60,.5)',2)}ctx.restore()}
  E(-5,-18+br*.4,52,50);fill(rad(-20,-38,6,64,['#8a6a54','#3c271d','#140b08']));
  E(12,-30+br*.4,30,32);fill(rad(2,-42,3,40,['#8fe0b0','#24584a','#07150f']));
  ctx.save();E(12,-30,30,32);ctx.clip();for(let i=-30;i<50;i+=10)for(let j=-66;j<6;j+=10)blob(i+(j%20?5:0),j,2,'rgba(0,0,0,.35)');ctx.restore();blob(2,-42+br*.4,8,'rgba(255,255,255,.9)');
  for(const s of[0,1]){const e=[120+s*30,-150+s*60+Math.sin(t*5+s)*10];path([[20,-52],[60,-120,100,-150,e[0],e[1]]],false);stroke('#2a1a12',6);
    for(let i=2;i<9;i++){const u=i/10,x=lerp(20,e[0],u),y=lerp(-52,e[1],u)-Math.sin(u*3.14)*34;ctx.beginPath();ctx.moveTo(x-14,y-16);ctx.lineTo(x,y);ctx.lineTo(x+18,y-10);stroke('rgba(60,40,28,.8)',2)}}
  leg(fx([[-50,-20],[70,-110,130,-40,150,80],[160,200,120,320,160,345]]),12);
  leg([[-110,-10],[-130,-130,-210,-90,-210,60],[-210,200,-190,330,-220,348]],12);
  leg([[-160,-30],[-270,-150,-360,-130,-400,-10],[-450,130,-500,300,-560,345]],11);
}

/* proboscis: six stylets go into the skin, the sheath folds back and stays outside */
const tipPos=t=>{const T=TM();return keys([[0,552,765],[T[7],552,775],[T[10],556,880],[T[12],560,965],[T[16]-.1,635,1075],[T[17]+.1,520,1090],[T[20]+.1,566,vy(566)-6],[13.5,566,vy(566)-6],[14.1,553,790],[30,553,790]],t)};
const NEEDLE=['#f4f7ff','#c9d2e4','#ffd9a0','#ffd9a0','#9ff0c8','#ff9a8a'];
function proboscis(t,fan){
  const T=TM(),[tx,ty]=tipPos(t),saw=win(t,T[7],T[20],.15),depth=Math.max(0,ty-SURF);
  const bow=clamp(depth/380)*150;path([HEADP,[HEADP[0]-bow*1.7,HEADP[1]+90,ENTRY[0]-bow*1.6,SURF-90,ENTRY[0]-4,SURF-4]],false);stroke('#1d100b',24);stroke('#6a4a38',15);stroke('rgba(255,226,200,.45)',4);
  NEEDLE.forEach((col,i)=>{const off=(i-2.5),sp=4.5+fan*17,j=i<2?Math.sin(t*46+i*Math.PI)*13*saw:0;
    const end=[tx+off*(3+fan*9),ty+j-Math.abs(off)*fan*7];
    path([[HEADP[0]+off*3,HEADP[1]+20],[ENTRY[0]+off*4,SURF-150,ENTRY[0]+off*4,SURF-60,ENTRY[0]+off*3,SURF],[ENTRY[0]+off*sp*1.7,lerp(SURF,end[1],.4),end[0]+off*sp,lerp(SURF,end[1],.75),end[0],end[1]]],false);
    stroke('rgba(40,10,10,.75)',9+fan*3);stroke(col,4.5+fan*3);
    ctx.beginPath();ctx.moveTo(end[0]-4,end[1]-12);ctx.lineTo(end[0],end[1]+12);ctx.lineTo(end[0]+4,end[1]-12);ctx.closePath();fill(col);
    if(i<2){const s=i?1:-1;for(let n=1;n<7;n++){const y=end[1]-n*13;ctx.beginPath();ctx.moveTo(end[0],y);ctx.lineTo(end[0]+s*9,y+9);ctx.lineTo(end[0],y+8);fill(col)}}});
  if(saw>0){const r=rng(Math.floor(t*20)+5);for(let i=0;i<14;i++){const u=r();blob(tx+(r()-.5)*90*u,Math.max(SURF,ty-20)+(r()-.7)*70*u,2+r()*5,`rgba(255,236,214,${.9*(1-u)*saw})`)}}
}

/* ---------- static tissue ---------- */
const SKY=layer(-500,-500,2100,1400,.5,()=>{
  ctx.fillStyle=lg(0,-500,0,900,['#2c3158','#6a4a6e','#c87860','#f0b27c']);ctx.fillRect(-500,-500,2100,1400);
  const r=rng(52);blurred(10,()=>{for(let i=0;i<70;i++){const q=20+r()*90;blob(-500+r()*2100,-500+r()*1250,q,i%3?'rgba(255,208,150,.2)':'rgba(120,200,150,.18)')}
    E(-60,800,520,260,.2);fill('rgba(206,128,100,.55)');E(1200,830,560,230,-.15);fill('rgba(188,110,92,.6)')});
});
const DEEP=layer(-500,850,2100,2000,.9,()=>{
  const r=rng(61);
  ctx.fillStyle=lg(0,850,0,1450,['#e8847c','#d4646a','#b44a58']);ctx.fillRect(-500,850,2100,620);
  for(let i=0;i<520;i++){const x=-500+r()*2100,y=900+r()*520,a=(r()-.5)*.9,l=70+r()*130;path([[x,y],[x+l*.4,y-26+a*30,x+l*.7,y+28,x+l,y+a*60]],false);stroke(i%3?`rgba(255,196,180,${.18+r()*.3})`:'rgba(130,24,48,.3)',5+r()*9)}
  for(let i=0;i<190;i++){const x=-500+r()*2100,y=920+r()*500;E(x,y,11+r()*7,5+r()*3,r()*3);fill('rgba(110,30,70,.45)')}
  path([[150,820],[190,980,210,1140,250,1290]],false);stroke('#7d2c3c',74);stroke('#f2b09a',52);stroke('#3a1a12',14);E(252,1296,50,58);fill(rad(238,1275,5,64,['#ffc8b0','#c65a62','#6d1f34']));
  for(const[x,y]of[[262,1040],[292,1085],[255,1100]]){E(x,y,38,32);fill(rad(x-10,y-10,3,42,['#fff2bc','#f0c254','#b98322']))}
  ctx.fillStyle=lg(0,1420,0,1740,['#f7d26a','#e2a83a']);path([[-500,1450],[0,1390,500,1470,1000,1410],[1300,1390,1600,1420],[1600,1760],[-500,1760]]);ctx.fill();
  for(let i=0;i<330;i++){const x=-500+r()*2100,y=1470+r()*260,q=26+r()*34;blob(x,y,q,'rgba(160,96,16,.55)');blob(x-3,y-4,q*.88,rad(x-q*.3,y-q*.4,2,q,['#fff6bc','#f6ce5c','#d99a2e']))}
  ctx.fillStyle=lg(0,1710,0,2850,['#c94a3c','#8d2428','#4e1018']);path([[-500,1730],[0,1690,600,1760,1100,1700],[1400,1690,1600,1720],[1600,2850],[-500,2850]]);ctx.fill();
  for(let y=1745;y<2850;y+=30){path([[-500,y],[0,y-42,700,y+46,1600,y-10]],false);stroke('rgba(255,150,125,.42)',9);ctx.translate(0,12);path([[-500,y],[0,y-42,700,y+46,1600,y-10]],false);stroke('rgba(70,8,16,.45)',7);ctx.translate(0,-12)}
  path([[-500,1400],[0,1350,300,1420,700,1385],[1000,1360,1300,1330,1600,1360]],false);stroke('#1f3560',76);stroke('#4a72b8',56);stroke('rgba(190,220,255,.6)',12);
});

/* ---------- living parts ---------- */
const welt=t=>{const T=TM();return ease(seg(t,T[47],T[49]+.4))+.25*ease(seg(t,T[60],T[62]+.3))};
const surfY=(x,t)=>SURF-welt(t)*105*gauss((x-565)/210)+Math.sin(x/47)*5+Math.sin(x/19)*2;
function epidermis(t){
  const top=d=>{ctx.beginPath();ctx.moveTo(-500,940);for(let x=-500;x<=1600;x+=20)ctx.lineTo(x,surfY(x,t)+d);ctx.lineTo(1600,940);ctx.closePath()};
  ctx.save();ctx.shadowColor='rgba(40,8,8,.5)';ctx.shadowBlur=26;ctx.shadowOffsetY=-6;top(0);fill('#e6a488');ctx.restore();
  top(0);fill(lg(0,660,0,920,['#ffd8c0','#f4b49a','#d9846e']));
  top(34);fill(lg(0,690,0,930,['#f2aa90','#d98070','#c05a5e']));
  const r=rng(71);for(let i=0;i<520;i++){const x=-500+r()*2100,d=8+r()*95;E(x,surfY(x,t)+d,13,d<34?4:8);fill(d<34?'rgba(255,240,224,.55)':'rgba(140,46,56,.3)')}
  ctx.beginPath();for(let x=-500;x<=1600;x+=14)ctx.lineTo(x,surfY(x,t)+112+Math.sin(x/26)*17);stroke('#a8444c',14);stroke('rgba(255,206,188,.7)',4);
  for(const x of[-240,30,330,800,1010,1280]){const y=surfY(x,t);path([[x,y+8],[x+8,y-90,x+40,y-150,x+70,y-185]],false);stroke('#4a241a',7)}
  const w=welt(t),sc=win(t,TM()[55],20.9,.3);
  if(w>0)soft(565,surfY(565,t)+40,300,130,'232,40,52',Math.min(.75,w*.5+sc*.25));
}
function vessel(t){
  const T=TM(),dil=ease(seg(t,T[44],T[46]+.3)),R=92*(1+.3*dil);
  const center=()=>{ctx.beginPath();for(let x=-500;x<=1600;x+=40)ctx[x>-500?'lineTo':'moveTo'](x,vy(x))};
  ctx.save();ctx.shadowColor='rgba(40,4,12,.65)';ctx.shadowBlur=30;ctx.shadowOffsetY=14;center();stroke('#7a1226',R*2);ctx.restore();
  center();stroke('#d9414a',R*1.82);center();stroke('#ff8a80',R*1.56);center();stroke('#5c0a1a',R*1.36);center();stroke('#7e1022',R*.9);
  const r=rng(81);
  for(let i=0;i<64;i++){const x=((r()*2100+t*(150+r()*90))%2100)-500,y=vy(x)+(r()-.5)*R*1.05,a=Math.sin(t*3+i)*.5,q=25+r()*8;
    E(x,y,q,q*.66,a);fill(rad(x-8,y-7,3,q*1.1,['#ff7a62','#d41f30','#800a1c']));E(x,y,q*.45,q*.26,a);fill('rgba(100,4,20,.6)')}
  ctx.save();ctx.translate(0,-R*.82);center();stroke(`rgba(255,215,205,${.5+.12*Math.sin(t*7.5)})`,8);ctx.restore();
}
const MAST=[[330,1060],[815,1045],[850,1350]];
function mast(t){
  const T=TM(),on=win(t,T[35],T[43]+1.2,.4),burst=seg(t,T[42],T[43]+.6);
  MAST.forEach(([x,y],i)=>{const q=72*(1+.14*on*Math.abs(Math.sin(t*6+i))),w=Math.sin(t*2+i)*6;
    if(on>0)soft(x,y,150,140,'255,170,230',.65*on);
    E(x+w,y,q,q*.86,i);fill(rad(x+w-22,y-24,6,q*1.3,['#ffd9f0','#d476b8','#7a2c6e']));E(x+w-8,y+4,q*.36,q*.3,i);fill('#5a1c54');
    const r=rng(90+i);for(let n=0;n<26;n++){const a=r()*TAU,d=(.45+r()*.45)*q;blob(x+w+Math.cos(a)*d,y+Math.sin(a)*d*.85,8+r()*4,burst>0&&n%2?'rgba(120,40,110,.4)':'#ffb02e')}
    if(burst>0){const s=rng(120+i);for(let n=0;n<34;n++){const a=s()*TAU,d=ease(clamp(burst*1.4-s()*.4))*(90+s()*240),tx=lerp(x,560,.25*burst),ty=lerp(y,vy(x),.3*burst);
      const px=tx+Math.cos(a)*d+Math.sin(t*4+n)*7,py=ty+Math.sin(a)*d*.8;blob(px,py,13,'rgba(255,150,30,.35)');blob(px,py,7,'#ffd04a');blob(px-2,py-2,2.5,'#fff')}}});
}
function fluids(t){
  const T=TM();
  const s=seg(t,T[27]-.1,T[27]+.3)*(1-seg(t,T[46],T[49]));
  if(s>0){const r=rng(95);for(let i=0;i<60;i++){const u=((r()+t*(.35+r()*.3))%1),a=r()*TAU,d=u*(90+r()*190),x=566+Math.cos(a)*d*1.35,y=vy(x)+Math.sin(a)*d*.4,q=(13-u*7)*s;
    blob(x,y,q*1.9,`rgba(130,255,190,${.25*(1-u)})`);blob(x,y,q,`rgba(186,255,214,${(1-u*.6)*s})`)}}
  const p=win(t,T[30]-.3,T[35],.3);
  if(p>0){const br=ease(seg(t,T[33],T[34]+.4)),r=rng(97);for(let i=0;i<16;i++){const a=r()*TAU,d=30+r()*40+br*(90+r()*120),x=566+Math.cos(a)*d*1.3,y=vy(566)-55+Math.sin(a)*d*.55+Math.sin(t*5+i)*4;
    ctx.save();ctx.globalAlpha=p;ctx.beginPath();for(let k=0;k<12;k++){const an=k/12*TAU+a+t,q=k%2?11:21;ctx[k?'lineTo':'moveTo'](x+Math.cos(an)*q,y+Math.sin(an)*q)}ctx.closePath();fill(rad(x-4,y-4,2,22,['#fff6d0','#e8c470','#a87830']));ctx.restore()}}
  const d=win(t,T[29],13.6,.3);
  if(d>0){const[tx,ty]=tipPos(t);for(let i=0;i<14;i++){const u=((i/14+t*.9)%1),y=lerp(ty,HEADP[1]+30,u),x=y>SURF?lerp(ENTRY[0]+7,tx+14,(y-SURF)/(ty-SURF)):ENTRY[0]+7;blob(x,y,10,`rgba(255,40,50,${d})`);blob(x-3,y-3,3,`rgba(255,200,190,${d})`)}}
  const L=seg(t,T[46]-.2,T[46]+.5);
  if(L>0){const r=rng(99);for(let i=0;i<80;i++){const x0=300+r()*540,u=(r()+t*(.25+r()*.25))%1,y=vy(x0)-110-u*(vy(x0)-890),x=x0+Math.sin(t*2+i)*14+(x0-565)*u*.2,q=(8+r()*13)*L*(1-u*.4);
    blob(x,y,q,`rgba(255,226,140,${.62*(1-u*.5)})`);stroke(`rgba(255,250,215,${.8*(1-u)})`,2.5);blob(x-q*.3,y-q*.3,q*.26,'rgba(255,255,255,.9)')}}
}
const NERVE=[[1180,1620],[980,1540,940,1260,860,1120],[800,1010,720,960,610,930]];
function bez(p,u){const n=p.length-1,i=Math.min(n-1,u*n|0),f=u*n-i,a=p[i].slice(-2),s=p[i+1],m=1-f;return[0,1].map(d=>m*m*m*a[d]+3*m*m*f*s[d]+3*m*f*f*s[2+d]+f*f*f*s[4+d])}
function nerve(t){
  const T=TM(),on=seg(t,T[51]-.1,T[52]+.2);
  path(NERVE,false);stroke('#7a4a06',24);stroke('#eeb82c',15);stroke('rgba(255,248,196,.9)',5);
  for(const u of[.8,.9,1]){const[x,y]=bez(NERVE,Math.min(.999,u));path([[x,y],[x-40,y+6,x-80,y-30+u*30]],false);stroke('#e8aa24',9)}
  for(let i=0;i<5;i++){const u=1-(((i/5+t*(.3+on*1.1))%1)),[x,y]=bez(NERVE,u),a=.25+.75*on;soft(x,y,70,70,'255,214,70',a);blob(x,y,12,`rgba(255,252,220,${a})`)}
  if(on>0&&t<T[55]+1){const r=rng(Math.floor(t*14)+2);for(let i=0;i<7;i++){const[x,y]=bez(NERVE,.6+r()*.39);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(r()-.5)*80,y-r()*70);ctx.lineTo(x+(r()-.5)*150,y-r()*130);stroke(`rgba(255,246,150,${on})`,5)}}
}
/* one fingertip with nail raking over the welt */
function scratch(t){
  const T=TM(),a=seg(t,T[54],T[55]),b=seg(t,20.4,20.8),p=a*(1-b);if(p<=0)return;
  const c=Math.sin((t-T[55])*7.4),x=600+c*190,y=surfY(x,t)-18-(1-a)*420-b*420-Math.max(0,-Math.cos((t-T[55])*7.4))*34;
  ctx.save();ctx.translate(x,y);ctx.rotate(.55-c*.1);
  const f=()=>path([[-78,-70],[-84,-20,-48,4,0,4],[56,2,88,-34,92,-90],[120,-700],[-110,-700]]);
  ctx.save();ctx.shadowColor='rgba(40,8,8,.55)';ctx.shadowBlur=30;f();fill(lg(-100,0,110,0,['#b96e58','#f6bd9a','#ffd8ba','#e69e7e','#984e42']));ctx.restore();
  path([[-64,-58],[-60,-10,-24,14,4,14],[34,14,66,-8,70,-52],[30,-30,-30,-32,-64,-58]]);fill(lg(-60,-50,60,14,['#fff0ea','#f2b8b4','#d98a90']));stroke('rgba(120,50,50,.6)',4);
  for(const k of[-300,-340]){path([[-92,k],[-20,k+30,30,k+28,104,k-6]],false);stroke('rgba(140,58,50,.45)',9)}
  ctx.restore();
  const r=rng(Math.floor(t*18)+3);for(let i=0;i<16;i++){const q=r();blob(x-c*40+(r()-.5)*200,y+10-q*90,3+r()*7,`rgba(255,222,204,${(1-q)*p})`)}
  for(let i=0;i<3;i++){path([[430+i*30,surfY(430+i*30,t)+6+i*10],[560,surfY(560,t)-4+i*14,720-i*30,surfY(720-i*30,t)+8+i*10]],false);stroke(`rgba(190,20,36,${seg(t,T[55]+.3,T[60])*.8})`,6)}
}
const CAM=()=>{const T=TM();return[[2.45,552,720,1.6],[3.3,552,800,2.35],[T[11],552,870,2.1],[T[12]+.3,560,930,2.25],[T[16],575,1030,1.7],[T[20],566,1150,1.9],[T[25],560,1110,1.6],[T[27]+.2,570,1205,2.35],[T[30],566,1200,2.1],[T[33]+.2,430,760,.9],[T[35]+.3,480,900,1.0],[T[36]+.4,560,1150,1.3],[T[42],560,1140,1.55],[T[44]+.2,560,1190,1.7],[T[47],565,1010,1.2],[T[49]+.3,565,960,1.35],[T[52],720,1060,1.35],[T[54],600,840,1.2],[T[55]+.4,580,800,1.45],[T[60],565,830,1.3],[20.35,565,850,1.22],[22,565,860,1.2]]};
function renderInside(t){
  const T=TM();let[x,y,z]=keys(CAM(),t);z*=1+.015*Math.sin(t*2.1);
  const punch=[T[7],T[20],T[42]].reduce((s,a)=>s+(t>a&&t<a+.3?Math.sin(t*80)*(a+.3-t)*30:0),0);
  const zb=1+(z-1)*.35;ctx.setTransform(zb,0,0,zb,540-(560+(x-560)*.35)*zb,860-(800+(y-800)*.35)*zb);put(SKY);
  ctx.setTransform(z,0,0,z,540-x*z+punch+Math.sin(t*1.3)*5,860-y*z+Math.cos(t*1.7)*4);
  put(DEEP);epidermis(t);vessel(t);nerve(t);mast(t);
  const fan=win(t,T[11]-.1,T[20]+.6,.5);
  const off=ease(seg(t,14.0,14.9));
  if(off<1){ctx.save();ctx.translate(HEADP[0]-off*900,HEADP[1]-off*800+Math.sin(t*9)*3);mosquito(t,{blood:ease(seg(t,T[29],12.8)),fly:t>14});ctx.restore()}
  if(t<14.2)proboscis(t,fan);
  fluids(t);
  if(t>14){E(552,surfY(552,t)+4,13,9);fill('#8a1426')}
  scratch(t);
  const r=rng(6);for(let i=0;i<80;i++){const px=-100+r()*1300+Math.sin(t*1.4+i)*18,py=850+r()*1000+Math.cos(t*1.8+i)*16;blob(px,py,2+r()*3,'rgba(255,230,218,.4)')}
  grade();
}
