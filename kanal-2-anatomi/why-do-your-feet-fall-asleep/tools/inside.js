"use strict";
/* Inside: (A) outer side of the knee: peroneal nerve pressed onto the fibular head; (B) macro of the nerve fibres. */
function vessel(d,w,kind){const c={a:['#5c0812','#c21b30','#ff7a7a'],v:['#0a1f5c','#1f55c4','#8fc0ff'],n:['#7a4e08','#e0a81c','#fff0a0']}[kind];
  ctx.save();ctx.shadowColor='rgba(30,4,8,.55)';ctx.shadowBlur=8;path(d,false);stroke(c[0],w);ctx.restore();path(d,false);stroke(c[1],w*.72);ctx.save();ctx.translate(-w*.1,-w*.12);path(d,false);stroke(c[2],w*.2);ctx.restore()}
function marrow(x0,y0,w,h,n,seed){const r=rng(seed);for(let i=0;i<n;i++){const x=x0+r()*w,y=y0+r()*h,q=3+r()*9;E(x,y,q*1.4,q,r()*3);fill('rgba(150,100,52,.42)');E(x+1.5,y+2,q*1.1,q*.6);fill('rgba(255,248,222,.5)')}}
function bone(d,x0,y0,w,h,n,seed){ctx.save();ctx.shadowColor='rgba(40,8,8,.65)';ctx.shadowBlur=26;ctx.shadowOffsetY=10;d();fill(lg(x0,y0,x0+w,y0+h*.6,['#fff7dc','#efdcae','#cfae74','#a88550']));ctx.restore();
  ctx.save();d();ctx.clip();marrow(x0,y0,w,h,n,seed);d();stroke('rgba(255,250,228,.85)',18);ctx.restore();d();stroke('#8d6a3c',4)}
function fat(x,y,q){blob(x,y,q,'rgba(160,100,18,.8)');blob(x-2,y-2,q*.86,'#f2c344');blob(x-q*.12,y-q*.14,q*.6,'#f9d466');blob(x-q*.34,y-q*.38,q*.22,'#fff4bc')}
function striae(x0,y0,w,h,n,ang,seed){const r=rng(seed);for(let i=0;i<n;i++){const x=x0+r()*w,y=y0+r()*h,l=80+r()*160,dx=Math.sin(ang)*l,dy=Math.cos(ang)*l;path([[x,y],[x+dx*.3+14,y+dy*.3,x+dx*.7-14,y+dy*.7,x+dx,y+dy]],false);stroke(r()<.5?'rgba(255,170,146,.45)':'rgba(96,8,20,.42)',6+r()*7)}}
function rbc(x,y,a,q){E(x,y,q,q*.72,a);fill(rad(x,y,1,q,['#a81422','#ff5a58','#c21b30']));E(x,y,q*.42,q*.26,a);fill('rgba(100,4,14,.55)')}
function bez(p,u){const n=p.length-1,i=Math.min(n-1,u*n|0),f=u*n-i,a=p[i].slice(-2),s=p[i+1],m=1-f;return[0,1].map(d=>m*m*m*a[d]+3*m*m*f*s[d]+3*m*f*f*s[2+d]+f*f*f*s[4+d])}
function spark(x,y,len,a,seed,col){const r=rng(seed);let px=x,py=y;const d=[[x,y]];for(let i=0;i<4;i++){px+=Math.cos(a)*len/4+(r()-.5)*len*.45;py+=Math.sin(a)*len/4+(r()-.5)*len*.45;d.push([px,py])}
  path(d,false);stroke(col,9);path(d,false);stroke('#ffffff',3)}
/* ---------- A ---------- */
const BACKA=layer(-200,-200,1500,2400,2,()=>{
  ctx.fillStyle=lg(-200,0,1300,2200,['#d9574a','#b83a38','#7c1e28']);ctx.fillRect(-200,-200,1500,2400);striae(-200,-300,1500,2400,520,.12,3);
  vessel([[840,-200],[800,300,740,600,760,900],[780,1200,800,1600,780,2200]],66,'a');vessel([[920,-200],[880,300,830,600,845,900],[865,1200,885,1600,870,2200]],76,'v');
  // femur (thigh bone) with its condyle
  bone(()=>path([[560,-200],[840,-200],[850,120,880,280,990,380],[1090,480,1080,640,950,680],[870,700,830,640,760,640],[700,645,650,710,560,690],[430,660,420,500,500,400],[570,300,580,120,560,-200]]),430,-200,660,900,620,11);
  // joint cartilage, then tibia and fibula
  path([[470,700],[600,745,700,690,770,685],[860,690,930,745,1060,690]],false);stroke('#8fbfc9',34);stroke('#d6f0f2',14);
  bone(()=>path([[660,770],[780,735,960,745,1080,760],[1120,850,1030,930,990,1040],[950,1250,960,1700,970,2200],[780,2200],[790,1700,800,1300,760,1050],[730,940,640,860,660,770]]),640,740,480,1460,520,13);
  bone(()=>path([[545,960],[570,880,690,880,705,965],[715,1035,665,1090,655,1160],[645,1400,660,1800,665,2200],[575,2200],[580,1800,590,1400,580,1160],[565,1090,535,1045,545,960]]),535,880,180,1320,170,15);
  vessel([[760,960],[700,900,720,800,640,740]],18,'a');vessel([[770,1300],[700,1350,680,1500,690,1700]],20,'a');
});
const YC=1000;
const press=t=>clamp(.4*ease(seg(t,3.45,4.4))+.28*ease(seg(t,5.1,6.2))+.34*spring(t-7.55,11,.55),0,1.08);
const G=y=>gauss((y-YC)/190);
const nerveX=(y,p)=>y<640?lerp(440,500,seg(y,-200,640))+0:lerp(y<YC?lerp(500,488,ease(seg(y,640,YC))):lerp(488,500,ease(seg(y,YC,1300))),y<1300?488:470,seg(y,1300,2200));
function sceneA(t){
  const p=press(t),ind=y=>p*150*G(y),xn=y=>nerveX(y,p)+p*34*G(y),wn=y=>92*(1-.55*p*gauss((y-YC)/120))+p*30*(gauss((y-YC-190)/80)+gauss((y-YC+190)/80))*.6;
  put(BACKA);
  const r0=rng(5);
  for(let i=0;i<26;i++){const u=(r0()+t*.22)%1,y=-200+u*2400,x=y<900?lerp(838,760,seg(y,-200,900)):lerp(760,782,seg(y,900,2200));rbc(x+(r0()-.5)*26,y,t*3+i,15)}
  // skin and fat of the outer side, dented where the other knee presses
  const edge=(off)=>{const d=[];for(let y=-200;y<=2200;y+=40)d.push([190+off+ind(y)+Math.sin(y/300)*14,y]);return d};
  const out=edge(0);ctx.beginPath();ctx.moveTo(-300,-200);out.forEach(q=>ctx.lineTo(...q));ctx.lineTo(-300,2200);ctx.closePath();fill(lg(-200,0,300,0,['#2a1620','#5a3038']));
  const fr=rng(31);for(let i=0;i<420;i++){const y=-200+fr()*2400,x=250+fr()*120+ind(y)*(1-fr()*.2)+Math.sin(y/300)*14;fat(x,y,13+fr()*17)}
  path(edge(52),false);stroke('#c9685a',26);path(edge(32),false);stroke('#e99c82',44);path(edge(14),false);stroke('#f8c2a0',32);path(edge(0),false);stroke('#ffdcc2',12);
  // tiny vessels on the nerve: blanch under pressure
  for(const s of[-1,1]){for(const[y0,y1]of[[-200,840],[840,1160],[1160,2200]]){const d=[];for(let y=y0;y<=y1;y+=40)d.push([xn(y)+s*(wn(y)/2+13+Math.sin(y/46)*7),y]);
      const q=y0===840?p:0;path(d,false);stroke(`rgb(${lerp(150,205,q)|0},${lerp(14,150,q)|0},${lerp(30,150,q)|0})`,lerp(13,5,q));path(d,false);stroke(`rgba(255,120,120,${1-q})`,4)}}
  // the peroneal nerve: a bundle of gold fascicles
  const bundle=(off,w,col)=>{ctx.beginPath();for(let y=-200;y<=2200;y+=24){ctx[y>-200?'lineTo':'moveTo'](xn(y)+off*wn(y),y)}ctx.lineWidth=w;ctx.strokeStyle=col;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke()};
  const body=()=>{ctx.beginPath();for(let y=-200;y<=2200;y+=24)ctx[y>-200?'lineTo':'moveTo'](xn(y)-wn(y)/2,y);for(let y=2200;y>=-200;y-=24)ctx.lineTo(xn(y)+wn(y)/2,y);ctx.closePath()};
  ctx.save();ctx.shadowColor='rgba(30,4,4,.7)';ctx.shadowBlur=20;body();fill('#8a5a0c');ctx.restore();body();stroke('#7a4e08',5);
  ctx.save();body();ctx.clip();for(const[o,w]of[[-.32,22],[0,24],[.32,22]]){bundle(o,w,'#e0a81c');bundle(o-.05,w*.35,'#ffe680')}ctx.restore();
  // signals run from the foot up to the brain; they pile up below the pinch
  const block=ease(seg(p,.55,.95));
  for(let i=0;i<22;i++){const u=(i/22+t*.34)%1,y=2200-u*2400,above=y<YC+40,a=above?1-block:1;if(a<=0)continue;let yy=y;if(!above&&y<YC+260)yy=lerp(y,YC+110+(y-YC)*.55,block);
    const x=xn(yy)+((i%3)-1)*wn(yy)*.3,dim=block*gauss((yy-YC-140)/140)*.6;ctx.save();ctx.shadowColor='#7fd0ff';ctx.shadowBlur=26*(1-dim);blob(x,yy,13,`rgba(215,242,255,${a*(1-dim)})`);ctx.restore();path([[x,yy+50],[x,yy+10]],false);stroke(`rgba(120,200,255,${.6*a*(1-dim)})`,12)}
  // the other knee: the leg underneath, pushing in from the side
  const k=lerp(-170,0,clamp(p)),other=()=>path([[-300,520],[-40+k,640,150+k+ind(YC)*.0+38,820,192+k+ind(YC)*.0+150*0,YC],[150+k+38,1180,-40+k,1360,-300,1480]]);
  const push=()=>path([[-320,520],[40+k,620,188+k+150,800,188+k+150,YC],[188+k+150,1200,40+k,1380,-320,1480]]);
  ctx.save();ctx.shadowColor='rgba(10,0,0,.75)';ctx.shadowBlur=40;ctx.shadowOffsetX=10;push();fill(lg(-200+k,800,340+k,1100,['#9a4a40','#c76a54','#f0a888','#ffd2b4']));ctx.restore();
  ctx.save();push();ctx.clip();const pr=rng(41);for(let i=0;i<150;i++)fat(-260+k+pr()*520,700+pr()*640,12+pr()*16);
  bone(()=>{E(40+k,YC,190,230)},-150+k,YC-230,380,460,110,43);ctx.restore();push();stroke('#f8c2a0',40);push();stroke('#ffdcc2',14);
  soft(xn(YC),YC,130,190,'255,50,30',.35*block*(.6+.4*Math.sin(t*9)))
}
/* ---------- B ---------- */
const BACKB=layer(-200,-100,1480,2300,2,()=>{
  ctx.fillStyle=lg(-200,0,1280,2200,['#d9574a','#b02f34','#6e1824']);ctx.fillRect(-200,-100,1480,2300);striae(-200,-200,1480,2300,600,.06,71);
  const r=rng(73);for(let i=0;i<260;i++)fat(-200+r()*330,-100+r()*2300,20+r()*30);
  bone(()=>path([[960,-100],[1300,-100],[1300,2200],[980,2200],[930,1700,900,1300,915,900],[935,600,990,300,960,-100]]),900,-100,400,2300,520,75);
  for(let i=0;i<90;i++)fat(-200+r()*1150,1750+r()*450,22+r()*30);
});
const AX=[250,385,520,655,790];
const relB=t=>spring(t-15.05,8,.65);
function sceneB(t){
  const rel=relB(t),p=clamp(1-rel),wild=ease(seg(t,17.25,18.2))*(1-ease(seg(t,20.3,21.2))),calm=ease(seg(t,20.4,21.1)),flow=ease(seg(t,15.6,16.5)),CY=900;
  const g=y=>gauss((y-CY)/260),ax=(i,y)=>lerp(AX[i],520,.5*p*g(y))+Math.sin(y/230+i*1.7)*22+p*40*g(y),aw=y=>118*(1-.42*p*gauss((y-CY)/190));
  put(BACKB);
  // nerve sheath
  const side=(s,i)=>{const d=[];for(let y=-100;y<=2200;y+=50)d.push([ax(i,y)+s*(aw(y)/2+30),y]);return d};
  const L=side(-1,0),Rr=side(1,4);ctx.beginPath();L.forEach((q,i)=>ctx[i?'lineTo':'moveTo'](...q));[...Rr].reverse().forEach(q=>ctx.lineTo(...q));ctx.closePath();
  ctx.save();ctx.shadowColor='rgba(30,0,6,.7)';ctx.shadowBlur=40;fill(lg(150,0,900,0,['#c98a14','#f2c65a','#e8b23c','#8a5a0c']));ctx.restore();for(const d of[L,Rr]){path(d,false);stroke('#fff0b0',16);path(d,false);stroke('#8a5a0c',5)}
  // axons wrapped in myelin, with nodes between the segments
  for(let i=0;i<5;i++){const off=(i*137)%300;
    const line=(w,c,dx=0)=>{ctx.beginPath();for(let y=-100;y<=2200;y+=30)ctx[y>-100?'lineTo':'moveTo'](ax(i,y)+dx,y);ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()};
    line(34,'#7a3a10');line(20,'#e8893a');
    for(let y0=-300+off;y0<2200;y0+=300){const d=()=>{ctx.beginPath();for(let k=0;k<=10;k++){const y=y0+k*27,q=aw(y)/2*Math.min(1,.45+Math.sin(Math.PI*k/10)*.75);ctx[k?'lineTo':'moveTo'](ax(i,y)-q,y)}for(let k=10;k>=0;k--){const y=y0+k*27,q=aw(y)/2*Math.min(1,.45+Math.sin(Math.PI*k/10)*.75);ctx.lineTo(ax(i,y)+q,y)}ctx.closePath()};
      const x=ax(i,y0+135),w=aw(y0+135)/2;ctx.save();ctx.shadowColor='rgba(60,30,0,.7)';ctx.shadowBlur=14;ctx.shadowOffsetX=6;d();fill(lg(x-w,0,x+w,0,['#b07808','#ffd95a','#fff3b0','#e0a81c','#7a4e08']));ctx.restore();d();stroke('#7a4e08',3)}
    // signals
    const speed=lerp(.14,.36,calm);
    for(let k=0;k<5;k++){const u=(k/5+t*(wild>.3?.13:speed)+(calm>.5?0:i*.21))%1,y=2200-u*2300,blocked=p>.5&&y<CY+150;if(blocked)continue;const a=(1-wild)*(p>.5?.55:1);if(a<=0)continue;
      ctx.save();ctx.globalAlpha=a;ctx.shadowColor='#6fc8ff';ctx.shadowBlur=30;blob(ax(i,y),y,17,'#e6f7ff');path([[ax(i,y+90),y+90],[ax(i,y+20),y+20]],false);stroke('rgba(120,200,255,.75)',18);ctx.restore()}}
  // pins and needles: chaotic bursts at random nodes
  if(wild>0){const f=t*14|0,r=rng(900+f);ctx.save();ctx.globalAlpha=wild;
    for(let n=0;n<13;n++){const i=r()*5|0,y=430+r()*1000,x=ax(i,y),col=n%2?'rgba(255,190,40,.95)':'rgba(70,160,255,.95)';soft(x,y,80,80,n%2?'255,120,20':'40,120,255',.7);const a0=r()*TAU;for(let k=0;k<3;k++)spark(x,y,55+r()*80,a0+k*2.1,f*31+n*5+k,col)}ctx.restore()}
  // the tiny vessel that feeds the nerve: squeezed shut, then rushing back
  const vx=u=>lerp(-200,1280,u),vy=u=>lerp(1280,470,u)+Math.sin(u*7)*60,wv=u=>(56+34*spring(t-15.9,8,.6))*(1-.75*p*gauss((u-.5)/.13));
  const tube=(w,c)=>{for(let k=0;k<40;k++){const u=k/40,v=(k+1.2)/40;path([[vx(u),vy(u)],[vx(v),vy(v)]],false);stroke(c,wv(u)*w)}};
  tube(1.25,'#5c0812');tube(1.02,'#c21b30');tube(.66,'#7a0c18');
  const rr=rng(17);for(let k=0;k<46;k++){const base=rr(),stuck=base<.5?base*.8:base;const u=((flow<.01?stuck*.9:base+(t-15.6)*(.1+.08*rr())*flow*1.6)%1+1)%1;if(p>.5&&u>.38&&u<.62)continue;rbc(vx(u),vy(u)+(rr()-.5)*wv(u)*.45,t*2+k,Math.min(22,wv(u)*.28))}
  // tissue that was pressing from the side, lifting away
  const off=-460*clamp(rel);if(off>-450){const d=()=>path([[-200,450],[60+off,560,390+off,740,390+off,CY],[390+off,1070,60+off,1250,-200,1360]]);
    ctx.save();ctx.shadowColor='rgba(10,0,0,.7)';ctx.shadowBlur=44;ctx.shadowOffsetX=14;d();fill(lg(-100+off,700,400+off,1100,['#8a3c36','#c76a54','#f0a888','#ffd2b4']));ctx.restore();ctx.save();d();ctx.clip();const q=rng(47);for(let i=0;i<110;i++)fat(-200+q()*560+off,520+q()*760,14+q()*18);ctx.restore();d();stroke('#ffdcc2',26)}
  soft(540,CY,420,330,'30,0,30',.4*p);
  if(t>15.05&&t<15.9){const q=(t-15.05)/.85;E(540,CY,80+q*560,80+q*560);stroke(`rgba(255,240,190,${1-q})`,18*(1-q))}
  const pr=rng(99);for(let i=0;i<70;i++){const x=pr()*1080+Math.sin(t*2+i)*16,y=((pr()+t*(.015+pr()*.03))%1)*2000-40;blob(x,y,2+pr()*4,'rgba(255,232,210,.45)')}
}
/* ---------- cameras ---------- */
const CAMA=[[3.35,480,940,1.28],[4.4,440,980,1.42],[5.9,455,1010,1.62],[7.3,450,1010,1.8],[8.3,460,1000,2.2],[9.9,480,1020,2.45]];
const CAMB=[[9.7,540,900,1.12],[11.3,520,1010,1.3],[12.6,540,900,1.45],[14.6,480,900,1.55],[15.9,540,930,1.3],[17.0,540,920,1.45],[18.6,560,880,1.7],[20.1,520,900,1.9],[21.6,540,900,1.3]];
function view(k,fn,t,sh){const[x,y,z0]=keys(k,t),z=z0*(1+.015*Math.sin(t*1.7));ctx.setTransform(z,0,0,z,540-(x+(Math.sin(t*1.3)*6+Math.sin(t*73)*sh)/z)*z,800-(y+(Math.cos(t*1.1)*6+Math.sin(t*91)*sh)/z)*z);fn(t)}
const shk=(t,a,m)=>t>a&&t<a+.5?(a+.5-t)*m:0;
const shotA=t=>view(CAMA,sceneA,t,shk(t,7.6,34)),shotB=t=>view(CAMB,sceneB,t,shk(t,15.05,28)+(t>17.4&&t<20.3?3:0));
const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;const tctx=tmp.getContext('2d');
function renderInside(t){
  const q=ease(seg(t,9.75,10.25));
  if(q<=0)shotA(t);else if(q>=1)shotB(t);else{shotA(t);const m=ctx;ctx=tctx;ctx.save();shotB(t);ctx.restore();ctx=m;ctx.setTransform(1,0,0,1,0,0);
    const r=lerp(50,1500,q*q),s=Math.max(lerp(.35,1,q),Math.min(1,r/520));ctx.save();ctx.globalAlpha=Math.min(1,q*4);E(540,800,r,r*1.1);ctx.save();ctx.clip();ctx.translate(540,800);ctx.scale(s,s);ctx.drawImage(tmp,-540,-800);ctx.restore();E(540,800,r,r*1.1);stroke('rgba(255,214,184,.9)',Math.min(14,r*.07));ctx.restore()}
  grade()}
