"use strict";
/* Units: cm. Mechanism coordinates: X screen-right, z up, y towards the viewer. */
const V=(X,z,y=0)=>[-X,y,z];
const RC=1.3, GOLD={rim:[196,150,52],face:[238,196,92],mark:[255,228,150]}, FAKE={rim:[104,108,112],face:[150,154,152],mark:[186,190,186]}, REAL={rim:[150,160,172],face:[214,222,232],mark:[255,255,255]};
const trackZ=X=>17-(X+5)*.35;                       // sloped track: (-5,17) -> (5,13.5)
const onTrack=X=>trackZ(X)+RC+.12;
/* fake coin: [t, X, z, y] */
const PATH=[[0,-4.2,22.75,4.6],[.9,-4.2,22.45,4.6],[2.1,-4.2,21.3,4.6],[2.55,-4.2,21,1],[3.5,-4.2,onTrack(-4.2),1],[4.1,-3.8,onTrack(-3.8),1],[5.3,-2.9,onTrack(-2.9),1],[7.6,-1.9,onTrack(-1.9),1],
  [9.6,-.6,onTrack(-.6),1],[11.9,.3,onTrack(.3),1],[13.4,2.2,onTrack(2.2),1],[15.6,3.2,onTrack(3.2),1],[17.55,4.7,onTrack(4.7),1],
  [17.95,5.25,13.4,1],[18.25,4.4,11.2,1],[18.9,1.4,8.4,1],[19.5,-2.2,4.6,1],[19.8,-2.6,2.75,1],[19.98,-2.5,3.5,1.6],[20.2,-2.4,2.7,2],[30,-2.4,2.7,2]];
function sample(P,t){let i=0;while(i<P.length-2&&t>=P[i+1][0])i++;const[a,...p]=P[i],[b,...q]=P[i+1];let u=clamp((t-a)/(b-a));
  const fall=(i===3)||(i>=13&&i<=17);u=fall?u*u*.5+u*.5:u*u*(3-2*u)*.45+u*.55;return p.map((v,j)=>lerp(v,q[j],u))}
/* real coin after "Match" */
const RPATH=[[20.1,-4.2,21,1],[20.55,-4.2,onTrack(-4.2),1],[21.55,4.7,onTrack(4.7),1],[21.95,6.2,12.6,1],[22.5,6.7,7,1],[22.85,6.8,4.1,1],[23.0,6.75,4.6,1],[23.15,6.8,4.05,1],[30,6.8,4.05,1]];

function coin(X,z,y,pal,roll,fake,a=1){const n=34,T=.34,faces=[],W3=(an,r,d)=>V(X+Math.cos(an)*r,z+Math.sin(an)*r,y+d),c=V(X,z,y);
  for(let i=0;i<n;i++){const a0=i/n*TAU,a1=(i+1)/n*TAU,p=[W3(a0,RC,-T/2),W3(a1,RC,-T/2),W3(a1,RC,T/2),W3(a0,RC,T/2)];faces.push({p,rgb:i%2?pal.rim:pal.rim.map(v=>v*.75),gloss:.8,n:normal(p,c)})}
  ctx.save();ctx.globalAlpha=a;drawFaces(faces);
  const disc=(r,d,rgb,g)=>drawFaces([{p:[...Array(n).keys()].map(i=>W3(i/n*TAU,r,d)),rgb,gloss:g,n:[0,1,0]}]);
  disc(RC,T/2+.01,pal.face,.45);disc(RC*.8,T/2+.02,pal.rim,.2);disc(RC*.74,T/2+.03,pal.face,.6);
  const d=T/2+.05;
  if(fake){ /* a plain slug: dull, scratched, with a hole-like dimple */
    disc(RC*.2,d,pal.rim,0);const r=rng(5);for(let i=0;i<22;i++){const an=r()*TAU+roll,q=r()*.85,an2=r()*TAU;line3([W3(an,q,d),W3(an+.12,q+Math.cos(an2)*.18,d)],'rgba(60,62,66,.7)',.035*ppmAt(c))}}
  else{const star=[...Array(10).keys()].map(i=>W3(roll+i/10*TAU,i%2?RC*.24:RC*.55,d));poly(star,shade(pal.mark,[0,1,0],.6));
    for(let i=0;i<24;i++){const q=roll+i/24*TAU,s=P(W3(q,RC*.66,d));blob(s[0],s[1],ppmAt(c)*.045,shade(pal.mark,[0,1,0],.8))}}
  /* travelling glint */
  const g=P(W3(2.2+Math.sin(roll)*.3,RC*.55,d+.02));soft(g[0],g[1],ppmAt(c)*.5,ppmAt(c)*.3,'255,255,255',.5);
  ctx.restore()}
const rbox=(X0,X1,z0,z1,y0,y1,rgb,o={})=>box(-X1,-X0,y0,y1,z0,z1,rgb,{gloss:.35,...o});
/* quad in the X/z plane at depth y */
const flat=(pts,y,col,line,lw)=>poly(pts.map(([X,z])=>V(X,z,y)),col,line,lw);
const circ=(X,z,y,r,col,line,lw,n=20)=>poly([...Array(n).keys()].map(i=>V(X+Math.cos(i/n*TAU)*r,z+Math.sin(i/n*TAU)*r,y)),col,line,lw);
const lin=(pts,y,col,w)=>{line3(pts.map(([X,z])=>V(X,z,y)),col,w*ppmAt(V(pts[0][0],pts[0][1],y)))};

/* ---------- inside of the machine ---------- */
function interior(t){
  ctx.fillStyle=lg(0,0,0,H,['#141c2b','#1d2738','#0b111c']);ctx.fillRect(0,0,W,H);
  flat([[-40,-30],[40,-30],[40,55],[-40,55]],-5,'#222d40');
  for(let X=-30;X<31;X+=3.4){flat([[X,-30],[X+1.5,-30],[X+1.5,55],[X,55]],-4.95,'#2a374d');lin([[X+1.5,-30],[X+1.5,55]],-4.9,'rgba(130,155,190,.3)',.07);lin([[X,-30],[X,55]],-4.9,'rgba(0,0,0,.45)',.1)}
  const r=rng(8);for(let i=0;i<260;i++){const X=-22+r()*44,z=-8+r()*44,c=P(V(X,z,-4.9)),q=ppmAt(V(X,z,-4.9))*(.05+r()*.1);blob(c[0],c[1],q,r()>.5?'rgba(150,175,210,.3)':'rgba(0,0,0,.35)')}
  /* drink shelves on the left and right */
  for(const[x0,x1]of[[-19,-9],[10.5,20]])for(let z=1;z<36;z+=8.6){drawFaces(rbox(x0,x1,z-.6,z,-4.9,-2.2,[128,140,160]));
    for(let X=x0+1.3;X<x1-.8;X+=2.6){const hue=[[210,52,60],[40,128,200],[240,160,40],[60,160,90]][Math.abs(Math.round(X*3+z))%4];
      lin([[X,z+1],[X,z+4.6]],-3.3,shade(hue,[0,1,0],.2),2.1);lin([[X-.55,z+1.2],[X-.55,z+4.4]],-3.2,'rgba(255,255,255,.45)',.3);lin([[X,z+5.4],[X,z+6.1]],-3.3,shade(hue,[0,1,0],.4),.85);lin([[X,z+2.2],[X,z+3.4]],-3.2,'rgba(245,245,250,.85)',2.1)}}
  /* control board */
  drawFaces(rbox(1.5,8.6,18.6,25.4,-4.9,-4.3,[24,110,82]));
  for(let i=0;i<9;i++){const z=19.1+i*.7;lin([[1.8,z],[3.6+(i%3),z],[4.2+(i%3),z+.5],[8.3,z+.5]],-4.25,'rgba(150,255,200,.45)',.08)}
  const think=win(t,14.6,19.6,.3);
  drawFaces(rbox(3.7,6.4,20.7,23.3,-4.3,-3.7,[28,34,44]));
  for(let i=0;i<6;i++)for(const s of[-1,1]){lin([[4+i*.42,s>0?23.3:20.7],[4+i*.42,s>0?23.75:20.25]],-3.9,'#d9e2ee',.13)}
  for(let i=0;i<5;i++){const c=P(V(2.3+i*.55,24.6,-4.2)),on=think>0?Math.sin(t*14+i*2)>0:i===0;blob(c[0],c[1],ppmAt(V(2.3,24,-4.2))*.17,on?(think?'#7ef7ff':'#6dff8a'):'#14402c');if(on)soft(c[0],c[1],ppmAt(V(2,24,-4))*.6,ppmAt(V(2,24,-4))*.6,'110,240,255',.6)}
  if(think>0){const c=P(V(5,22,-3.6)),q=ppmAt(V(5,22,-3.6));soft(c[0],c[1],q*3,q*3,'90,210,255',think*.55*(.8+.2*Math.sin(t*9)))}
  /* wires: coils -> chip, chip -> gate */
  const w1=[[-.5,18.2],[-.3,22],[1.4,22.6],[3.7,22]],w2=[[6.4,21.4],[8.8,20],[9,14.5],[6.5,13.6]];
  for(const[w,a]of[[w1,win(t,9,16,.3)],[w2,win(t,17.3,23.5,.3)]]){lin(w,-2.6,'#0a0f18',.34);lin(w,-2.55,w===w1?'#2aa7c9':'#c9912a',.15);
    if(a>0)for(let k=0;k<4;k++){const u=(t*1.3+k/4)%1*(w.length-1),i=Math.min(w.length-2,u|0),f=u-i,c=P(V(lerp(w[i][0],w[i+1][0],f),lerp(w[i][1],w[i+1][1],f),-2.5)),q=ppmAt(V(0,18,-2.5));soft(c[0],c[1],q*.7,q*.7,w===w1?'120,240,255':'255,200,90',a);blob(c[0],c[1],q*.14,'#fff')}}
  /* drop guide from the slot */
  drawFaces(rbox(-6,-5.75,18.9,21.6,.2,1.8,[150,164,186]));drawFaces(rbox(-2.65,-2.4,19.2,21.6,.2,1.8,[150,164,186]));
  /* cash box */
  drawFaces(rbox(4.6,9.8,2,2.7,-1.5,3,[96,108,128]));drawFaces(rbox(4.6,5,2.7,8,-1.5,.2,[118,130,152]));drawFaces(rbox(9.4,9.8,2.7,8,-1.5,.2,[118,130,152]));
  for(let i=0;i<16;i++){const r2=rng(60+i);coin(5.9+r2()*2.6,3.0+r2()*.7+(i%3)*.2,-.6+r2()*.5,i%3?GOLD:REAL,r2()*6,false,.95)}
  /* return chute and tray */
  lin([[5.6,11],[2.4,7.6],[-.8,5]],-.4,'#3d4a62',1.1);lin([[5.6,11.5],[2.4,8.1],[-.8,5.5]],-.35,'#9db0cc',.16);lin([[1.2,11.2],[-1.6,8],[-4,4.8]],-.4,'#3d4a62',1.1);
  drawFaces(rbox(-5.4,.6,.5,1.35,-.5,3.6,[120,132,152]));drawFaces(rbox(-5.4,-4.9,1.35,3.1,-.5,3.6,[150,162,182]));drawFaces(rbox(.1,.6,1.35,3.1,-.5,3.6,[150,162,182]));
}
/* ---------- coin path hardware ---------- */
function coil(X,y,t,a){const z=onTrack(X);
  for(let k=0;k<9;k++){const yy=y+(k-4)*.1;circ(X,z,yy,1.55,null,k%2?'#e08a3a':'#8c4a16',.17*ppmAt(V(X,z,y)),28)}
  circ(X,z,y+.5,.62,'#232c3c','#8894aa',2,20);circ(X,z,y+.52,1.57,null,'rgba(255,214,160,.9)',2.5,28);
  if(a>0){const c=P(V(X,z,y)),q=ppmAt(V(X,z,y));soft(c[0],c[1],q*2.4,q*2.4,'80,220,255',a*.5)}}
function field(t,a,cx,cz){if(a<=0)return;const X=-.5,z=onTrack(X),near=Math.max(0,1-Math.abs(cx-X)/2.2);
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(let i=0;i<9;i++){const off=(i-4)*.36,pts=[];for(let k=0;k<=20;k++){const u=k/20,y=-1.3+u*4.6,m=Math.sin(u*Math.PI),bend=near*Math.exp(-Math.pow((y-1)/.8,2))*Math.sin(off*2.2+t*9)*.55;pts.push(V(X+off*m*1.5+bend,z+off*.45*m+bend*.7+Math.sin(off)*.2,y))}
    line3(pts,`rgba(70,200,255,${a*.35})`,.16*ppmAt(V(X,z,1)));line3(pts,`rgba(180,245,255,${a*.9})`,2.5);
    for(let k=0;k<2;k++){const u=(t*1.1+i*.13+k*.5)%1,s=P(pts[Math.floor(u*20)]);blob(s[0],s[1],ppmAt(V(X,z,1))*.07,`rgba(230,255,255,${a})`)}}
  ctx.restore();
  if(near>.3){const s=P(V(X,z,1.6)),q=ppmAt(V(X,z,1.6));for(let k=0;k<3;k++){const u=(t*1.6+k/3)%1;ctx.beginPath();ctx.ellipse(s[0],s[1],q*(1.3+u*1.6),q*(1.3+u*1.6),0,0,TAU);stroke(`rgba(150,235,255,${a*near*(1-u)*.7})`,5)}}}
function beams(t,cx,a){[1.7,2.2,2.7].forEach((X,i)=>{const z0=trackZ(X)-.1,z1=trackZ(X)+3.9,hit=Math.abs(cx-X)<RC,zz=onTrack(X)-RC+.1;
  drawFaces(rbox(X-.18,X+.18,z1,z1+.55,.5,1.5,[60,70,92]));
  const end=hit&&a>0?onTrack(X)+Math.sqrt(Math.max(0,RC*RC-(cx-X)**2)):z0;
  lin([[X,z1],[X,end]],1.25,`rgba(255,70,90,${.25+.35*a})`,.28);lin([[X,z1],[X,end]],1.27,`rgba(255,190,200,${.5+.5*a})`,.07);
  if(a>0){const s=P(V(X,end,1.3)),q=ppmAt(V(X,end,1.3));soft(s[0],s[1],q*.7,q*.7,'255,90,110',a*(hit?1:.5))}})}
function mechanism(t,cx,cz,cy){
  /* back plate of the validator */
  ctx.save();ctx.globalAlpha=.93;flat([[-7,11.2],[-6.6,19.6],[6.2,17.6],[6.4,10.4]],-1.4,'#5a6b87','#a9bcda',3);ctx.restore();
  flat([[-6.4,11.8],[-6.1,19],[5.7,17.1],[5.9,11]],-1.38,'#34425c');
  for(const[X,z]of[[-5.8,12.4],[-5.6,18.3],[5.2,16.5],[5.3,11.6],[0,11.8]]){circ(X,z,-1.3,.34,'#b8c6de','#2a3346',2);lin([[X-.2,z],[X+.2,z]],-1.28,'#3a455c',.09)}
  coil(-.5,-.7,t,win(t,7.8,13,.4));
  /* track */
  drawFaces([{p:[V(-5.2,trackZ(-5.2),0),V(5,trackZ(5),0),V(5,trackZ(5),2.1),V(-5.2,trackZ(-5.2),2.1)],rgb:[186,200,222],gloss:.6,n:[0,0,1]},
    {p:[V(-5.2,trackZ(-5.2),2.1),V(5,trackZ(5),2.1),V(5,trackZ(5)-.6,2.1),V(-5.2,trackZ(-5.2)-.6,2.1)],rgb:[120,134,160],gloss:.5,n:[0,1,0]}]);
  for(let X=-4.6;X<5;X+=.6)lin([[X,trackZ(X)-.3],[X+.25,trackZ(X+.25)-.3]],2.15,'rgba(20,28,44,.6)',.14);
  /* size gauge: a light arch the coin must pass under */
  const gz=onTrack(-2.6)+RC+.12,pass=win(t,4.0,5.9,.2);
  lin([[-2.95,gz+.25],[-2.25,gz]],1,pass>0?'#7dffa6':'#c6d4ea',.34);if(pass>0){const s=P(V(-2.6,gz,1)),q=ppmAt(V(-2.6,gz,1));soft(s[0],s[1],q*1.2,q*1.2,'90,255,150',pass)}
  /* gate flap after the track end: closed = sends coins to the return */
  const open=ease(seg(t,20.6,21.15)),gX=5.1,gz0=13.2,ang=lerp(2.35,1.72,open)-(t>17.95&&t<18.4?Math.sin((t-17.95)/.45*Math.PI)*.16:0);
  drawFaces(rbox(6.5,8.1,12.6,14.2,0,1.8,[46,56,78]));for(let k=0;k<6;k++)lin([[6.6+k*.26,12.7],[6.6+k*.26,14.1]],1.85,'#d98a3c',.13);
  lin([[gX+1.4,13.3],[gX+Math.cos(ang)*.5+.7,gz0]],1.9,'#cfd9ea',.22);
  const tip=[gX+.9+Math.cos(ang)*2.1,gz0-1.3+Math.sin(ang)*2.1];lin([[gX+.9,gz0-1.3],tip],1.9,open>.5?'#4dff91':'#ff5d62',.45);circ(gX+.9,gz0-1.3,1.95,.32,'#e8eef8','#333c52',2);
  const lamp=P(V(7.3,14.8,1.8)),q=ppmAt(V(7.3,14.8,1.8)),la=Math.max(win(t,17.7,19.8,.15),win(t,20.6,23.4,.2));
  if(la>0){const green=t>20;soft(lamp[0],lamp[1],q*1.6,q*1.6,green?'80,255,140':'255,70,80',la);blob(lamp[0],lamp[1],q*.26,green?'#c9ffdc':'#ffd0d0')}
  const front=win(t,7.8,13,.4);field(t,front,cx,cz);
  beams(t,cx,win(t,12.3,14.9,.3));
}
/* ---------- front of the machine ---------- */
function front(t,a){
  if(a<=.01)return;ctx.save();ctx.globalAlpha=a;const Y=3.6;
  flat([[-30,-20],[30,-20],[30,45],[-30,45]],Y,'#a5222e');
  const g=[P(V(-12,45,Y)),P(V(12,-20,Y))];ctx.fillStyle=lg(g[0][0],g[0][1],g[1][0],g[1][1],['rgba(255,190,180,.28)','rgba(255,120,120,0)','rgba(20,0,6,.4)']);ctx.fillRect(0,0,W,H);
  for(const X of[-13,11.5]){lin([[X,-20],[X,45]],Y+.05,'rgba(255,205,200,.4)',.25);lin([[X+.6,-20],[X+.6,45]],Y+.05,'rgba(60,0,10,.5)',.35)}
  /* drinks window */
  flat([[-22,6],[-8.2,6],[-8.2,36],[-22,36]],Y+.06,'#cfeaff','#e8eef8',.5*ppmAt(V(-10,20,Y)));
  for(let z=8;z<34;z+=7){lin([[-22,z-.3],[-8.4,z-.3]],Y+.1,'#7c8ca6',.6);for(let X=-20.6;X<-9;X+=2.5){const hue=[[220,56,62],[36,130,206],[244,164,40],[58,164,92]][Math.abs(Math.round(X*2+z))%4];
      lin([[X+.45,z+.55],[X+.5,z+.62]],Y+.1,'rgba(30,50,80,.3)',2.2);lin([[X,z+1],[X,z+4]],Y+.12,shade(hue.map(v=>v*.55),[0,1,0],0),1.9);lin([[X-.12,z+1.05],[X-.12,z+3.95]],Y+.125,shade(hue,[0,1,0],.15),1.45);lin([[X-.3,z+1.15],[X-.3,z+3.9]],Y+.13,shade(hue,[0,1,0],.55),.75);lin([[X-.52,z+1.2],[X-.52,z+3.8]],Y+.14,'rgba(255,255,255,.8)',.18);lin([[X,z+4.8],[X,z+5.3]],Y+.12,shade(hue,[0,1,0],.4),.75);lin([[X,z+2],[X,z+3]],Y+.14,'rgba(190,196,214,.95)',1.9);lin([[X-.2,z+2],[X-.2,z+3]],Y+.15,'rgba(250,251,255,.95)',1.3);lin([[X-.52,z+1.9],[X-.52,z+3.1]],Y+.16,'#fff',.2)}}
  flat([[-20,6],[-18,6],[-12,36],[-14,36]],Y+.16,'rgba(255,255,255,.14)');
  /* coin panel */
  drawFaces(rbox(-7.6,-.6,15.4,27,Y,Y+.35,[196,206,222],{gloss:.6}));
  for(const[X,z]of[[-7,16],[-1.2,16],[-7,26.4],[-1.2,26.4]]){circ(X,z,Y+.4,.28,'#eef3fb','#5a667e',2);lin([[X-.17,z-.1],[X+.17,z+.1]],Y+.42,'#4a556c',.08)}
  drawFaces(rbox(-6.2,-2.2,20.3,21.5,Y+.35,Y+1.5,[92,102,122],{gloss:.7}));
  flat([[-5.75,21.51],[-2.65,21.51],[-2.65,21.53],[-5.75,21.53]],Y+1,'#05070c');lin([[-5.7,21.5],[-2.7,21.5]],Y+1,'#03040a',.34);lin([[-5.9,21.72],[-2.5,21.72]],Y+1.5,'rgba(255,230,150,.9)',.09);
  const blink=.6+.4*Math.sin(t*9),arrow=[[-4.9,26],[-3.5,26],[-4.2,25]];flat(arrow,Y+.45,`rgba(255,190,40,${blink})`);
  circ(-2.0,19,Y+.45,.75,'#c8323c','#6a1018',4);circ(-6.3,19,Y+.45,.55,'#3c4a66','#131b2c',3);
  /* coin return */
  flat([[-5.4,1.2],[.6,1.2],[.6,5],[-5.4,5]],Y+.1,'#0b0e16','#cfd8e8',.45*ppmAt(V(-2,3,Y)));
  /* push buttons + bill slot */
  for(let i=0;i<4;i++)drawFaces(rbox(1.6,8.8,15+i*2.6,16.8+i*2.6,Y,Y+.45,[232,238,248]));
  for(let i=0;i<4;i++){lin([[2.3,15.9+i*2.6],[6,15.9+i*2.6]],Y+.5,'#55637e',.3);const s=P(V(7.9,15.9+i*2.6,Y+.5));blob(s[0],s[1],ppmAt(V(8,16,Y))*.34,'#45e27a')}
  drawFaces(rbox(2.4,8,9,11.6,Y,Y+.4,[50,60,84]));lin([[3.2,10.3],[7.2,10.3]],Y+.45,'#05070c',.45);
  ctx.restore()}
/* coin seen on/above the slot: clip away the part already inside */
function slotCoin(X,z,y,pal,roll,fake){const a=P(V(-12,21.5,4.6)),b=P(V(4,21.5,4.6));ctx.save();ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(W+400,-400);ctx.lineTo(-400,-400);ctx.closePath();ctx.clip();coin(X,z,y,pal,roll,fake);ctx.restore()}

/* camera keys: t, X, z, az, pitch, px/cm */
const CK=[[0,-5.4,21.4,70,10,94],[1.3,-4.6,21.4,74,9,122],[2.4,-4.0,20.3,75,9,120],[3.6,-3.6,17.6,72,13,142],[5.3,-2.8,17.1,82,10,160],[6.6,-2.2,16.6,66,15,132],[8.2,-.9,16.6,70,12,142],[10.2,-.5,16.5,104,11,160],[12,.1,16.3,92,12,125],
  [13.3,2.0,16.2,74,10,152],[14.7,2.8,17.4,68,13,108],[16.6,4.2,17.6,72,11,100],[17.9,4.6,14.6,66,14,148],[19.0,1.0,9.6,72,13,104],[20.0,-2.2,5.4,70,22,140],[20.55,-1.6,13,76,12,86],[21.6,4.8,13.6,70,13,128],[22.6,5.4,8.6,68,18,108],[23.2,-1.5,16,72,10,80],[23.72,-5.4,21.4,70,10,94]];
window.render=function(t){
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
  const k=keys(CK,t),drift=1+.018*Math.sin(t*2.1);
  orbit(-k[0],0,k[1],k[2]+Math.sin(t*.9)*2.2,k[3]+Math.sin(t*1.3),k[4]*drift,80);CAM.cy=790;
  const xray=ease(seg(t,2.1,3.0))*(1-ease(seg(t,22.7,23.45)));
  const[X,z,y]=sample(PATH,t),roll=-(X+4.2)/RC-(t>17.9?(t-17.9)*5*(1-seg(t,19.6,20.2)):0);
  if(xray>.001){interior(t);mechanism(t,X,z,y);
    if(t<23.0){if(t>=2.3)coin(X,z,y,FAKE,roll,true);
      if(t>=20.1){const[a,b,c]=sample(RPATH,t);coin(a,b,c,GOLD,-(a+4.2)/RC,false)}}
    if(t>19.75&&t<20.6){const s=P(V(-2.5,1.9,2)),q=ppmAt(V(-2.5,2,2)),u=(t-19.8)/.8;ctx.beginPath();ctx.arc(s[0],s[1],q*(1+u*3),0,TAU);stroke(`rgba(255,200,120,${1-clamp(u)})`,6)}}
  /* glass-like front panel */
  if(xray<1){front(t,1-xray)}
  if(xray>.5){ctx.save();ctx.globalAlpha=(xray-.5)*.5;flat([[-6.2,20.3],[-2.2,20.3],[-2.2,21.5],[-6.2,21.5]],5,null,'#bfe6ff',3);flat([[-7.6,15.4],[-.6,15.4],[-.6,27],[-7.6,27]],4,null,'#bfe6ff',3);ctx.restore()}
  if(t<2.3)slotCoin(X,z,y,FAKE,0,true);
  if(t>=23.0){const u=seg(t,23.0,DUR);slotCoin(-4.2,lerp(26.2,22.75,u*u*(3-2*u)),4.6,FAKE,0,true)}
  /* dust */
  const r=rng(9);for(let i=0;i<70;i++){const x=(r()*1200+t*(8+r()*26))%1200-60,yy=((r()*2000-t*(10+r()*34))%2000+2000)%2000-40,q=1+r()*2.6;blob(x+Math.sin(t+i)*9,yy,q,`rgba(255,236,200,${.1+r()*.25})`)}
  ctx.setTransform(1,0,0,1,0,0);
  const v=ctx.createRadialGradient(540,820,480,540,960,1350);v.addColorStop(0,'rgba(0,4,16,0)');v.addColorStop(1,'rgba(0,4,16,.6)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
  captions(t);
};
window.EVENTS=[{t:.05,type:'metal_scrape',dur:.5,g:-20},{t:2.1,type:'whoosh',dur:.9,g:-11},{t:2.45,type:'clink',dur:.3,g:-16},{t:3.5,type:'clink',dur:.45,g:-12},{t:3.6,type:'roll',dur:3.9,g:-20},
  {t:4.35,type:'beep',dur:.1,g:-20},{t:5.7,type:'click',dur:.2,g:-16},{t:7.9,type:'hum',dur:4.8,g:-19},{t:9.4,type:'ping',dur:.5,g:-18},{t:10.6,type:'ping',dur:.5,g:-18},{t:12.6,type:'beep',dur:.08,g:-21},{t:13.1,type:'beep',dur:.08,g:-21},{t:13.6,type:'beep',dur:.08,g:-21},
  {t:13.5,type:'roll',dur:4,g:-22},{t:14.75,type:'chime',dur:.5,g:-20},{t:17.5,type:'buzz',dur:.3,g:-24},{t:17.95,type:'clink',dur:.35,g:-19},{t:18.3,type:'roll',dur:1.4,g:-15},{t:19.8,type:'clink',dur:.5,g:-9},{t:20.2,type:'clink',dur:.3,g:-17},
  {t:20.55,type:'roll',dur:1.1,g:-18},{t:20.65,type:'servo',dur:.55,g:-16},{t:20.7,type:'chime',dur:.6,g:-16},{t:22.82,type:'clink',dur:.6,g:-10},{t:23.0,type:'whoosh',dur:.7,g:-14}];
window.setWords=setWords;
