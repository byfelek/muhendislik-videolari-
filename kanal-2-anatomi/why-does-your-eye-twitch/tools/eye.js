"use strict";
/* Detailed vector close-up of the template character's right eye (screen left), drawn in HEAD UNITS so it
   registers exactly with characterPreset (eye centre -85,-4, width 54). Plus the myokymia of the lower lid. */
const EX=-85,EY=-4,EW=54,EH=EW*.27,EL=EX-EW/2,ER=EX+EW/2,ELOW=5;

/* periodic-safe twitch: u is time relative to the loop point (negative before it) */
function twitch(u){const p=((u%.82)+.82)%.82,env=ease(seg(p,0,.07))*(1-ease(seg(p,.62,.8)))*.85+.15;
  return env*(.62*Math.sin(TAU*8.2*u)+.38*Math.sin(TAU*13.1*u+1.3))}

const EYESKIN=(()=>{const L=layer(-195,-187,220,380,12,()=>{
  ctx.fillStyle=lg(-175,-100,10,110,['#f3b593','#ffd3b4','#f9c2a0','#eba484','#cc8066']);ctx.fillRect(-195,-187,220,380);
  soft(-92,-70,70,34,'255,236,214',.75);                      // forehead / brow bone light
  soft(-85,-14,52,24,'168,78,62',.42);soft(-56,-12,20,26,'140,56,46',.4);  // socket
  soft(-96,44,40,27,'255,226,204',.8);soft(-108,62,44,34,'236,102,88',.28);// cheek
  soft(-38,24,17,70,'150,62,50',.34);soft(-24,30,13,66,'255,222,196',.65);   // side of the nose
  soft(-85,17,34,7,'150,70,62',.24);soft(-84,26,30,6,'255,222,200',.5);
  soft(-150,0,30,130,'150,66,52',.4);soft(-85,110,90,40,'160,72,56',.25);
  const r=rng(77);
  for(let i=0;i<9000;i++){const x=-190+r()*210,y=-150+r()*300;E(x,y,.18+r()*.38,.18+r()*.3);fill(r()<.55?`rgba(160,70,52,${.08+r()*.18})`:`rgba(255,232,214,${.1+r()*.22})`)}
  for(let i=0;i<500;i++){const x=-180+r()*190,y=8+r()*110;path([[x,y],[x+1+r(),y+1,x+1+r()*3,y+3+r()*2]],false);stroke('rgba(255,236,220,.22)',.16)}
  // eyebrow: individual hairs along the template brow
  blurred(14,()=>{path([[-117,-27],[-90,-43,-56,-35],[-57,-28],[-88,-33,-116,-23]]);fill('rgba(110,56,34,.55)')});
  for(let i=0;i<620;i++){const u=r(),x=-117+u*61,y=(1-u)*(1-u)*-25+2*u*(1-u)*-40+u*u*-33+(r()-.5)*7.5*(1-u*.4);
    path([[x,y+1.2],[x+2.5,y-2,x+5.5+r()*3,y-2.2-r()*2.5+u*3]],false);stroke(r()<.25?'rgba(150,88,54,.75)':'rgba(66,30,16,.85)',.28+r()*.34)}
  // upper lid crease
  blurred(6,()=>{path([[EL+1,-14],[EX-10,-27,EX+14,-27,ER,-14]],false);stroke('rgba(150,68,52,.55)',2.6)});
  path([[EL+3,-13],[EX-9,-25,EX+13,-25,ER-1,-13]],false);stroke('rgba(134,56,44,.5)',.7);
});
  const g=L.c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-in';
  const w=L.c.width,h=L.c.height;g.translate((EX+195)*12,(EY+187)*12);g.scale(110*12,190*12);
  const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'#000');q.addColorStop(.72,'#000');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(-3,-3,6,6);
  return L})();

/* lower-lid displacement in head units (positive = lifted) */
const lidLift=(x,tw)=>3.4*tw*Math.exp(-(((x-(EX-3))/17)**2))+.5*tw*Math.sin(x*.55);
const lowPt=(u,tw)=>{ // point on the lower lid edge, u 0 (inner, right) .. 1 (outer, left)
  const p=[[ER,EY],[EX+EW*.22,ELOW],[EX-EW*.22,ELOW+1],[EL,EY+2]],m=1-u;
  const x=m*m*m*p[0][0]+3*m*m*u*p[1][0]+3*m*u*u*p[2][0]+u*u*u*p[3][0],y=m*m*m*p[0][1]+3*m*m*u*p[1][1]+3*m*u*u*p[2][1]+u*u*u*p[3][1];
  return[x,y-lidLift(x,tw)]};

function eyeClose(u,tw,alpha,gx=0,gy=0){
  if(alpha<=0)return;ctx.save();ctx.globalAlpha*=alpha;put(EYESKIN);
  const low=[];for(let i=0;i<=30;i++)low.push(lowPt(i/30,tw));
  const shape=()=>{ctx.beginPath();ctx.moveTo(EL,EY+2);ctx.bezierCurveTo(EX-EW*.22,EY-EH*1.25,EX+EW*.24,EY-EH*1.2,ER,EY);for(const p of low)ctx.lineTo(...p);ctx.closePath()};
  ctx.save();shape();ctx.fillStyle=lg(0,EY-EH,0,ELOW,['#c7aaa6','#f3e9e6','#fffaf7','#ead6ce']);ctx.fill();ctx.clip();
  soft(EL+5,EY+1,16,12,'190,110,104',.5);soft(ER-4,EY,14,11,'200,100,96',.55);
  const r=rng(8);for(let i=0;i<26;i++){const s=i%2,x0=s?ER-1:EL+1,y0=EY-3+r()*7,d=s?-1:1;path([[x0,y0],[x0+d*4,y0+(r()-.5)*3,x0+d*7,y0+(r()-.5)*5,x0+d*(8+r()*8),y0+(r()-.5)*7]],false);stroke(`rgba(190,60,56,${.12+r()*.18})`,.16+r()*.18)}
  const ix=EX+gx,iy=EY+gy,q=EW*.215;
  blob(ix,iy,q*1.06,'#34190c');blob(ix,iy,q,rad(ix,iy,q*.2,q,['#c58c4c','#9a6230','#6b3a18','#351a0b']));
  for(let i=0;i<170;i++){const a=r()*TAU,a0=q*(.4+r()*.15),a1=q*(.65+r()*.33);path([[ix+Math.cos(a)*a0,iy+Math.sin(a)*a0],[ix+Math.cos(a+.05)*a1,iy+Math.sin(a+.05)*a1]],false);stroke(r()<.5?'rgba(255,208,140,.4)':'rgba(40,16,4,.45)',.14+r()*.22)}
  soft(ix,iy+q*.5,q*.7,q*.4,'255,190,110',.5);blob(ix,iy,q*.44,'#0b0402');
  soft(EX,EY-EH,EW*.62,EW*.2,'80,32,28',.62);
  E(ix-q*.38,iy-q*.38,q*.22,q*.18,-.5);fill('rgba(255,255,255,.96)');blob(ix+q*.42,iy+q*.34,q*.08,'rgba(255,255,255,.75)');ctx.restore();
  // caruncle at the inner corner
  E(ER-2.4,EY+.6,2.8,2,-.25);fill(rad(ER-3,EY,.2,3,['#f3a9a0','#d9726c','#b85a54']));blob(ER-3,EY,.45,'rgba(255,230,224,.9)');
  // upper lid margin and lashes
  const up=v=>{const m=1-v,p=[[EL,EY+2],[EX-EW*.22,EY-EH*1.25],[EX+EW*.24,EY-EH*1.2],[ER,EY]];return[0,1].map(d=>m*m*m*p[0][d]+3*m*m*v*p[1][d]+3*m*v*v*p[2][d]+v*v*v*p[3][d])};
  path([[EL,EY+2],[EX-EW*.22,EY-EH*1.25,EX+EW*.24,EY-EH*1.2,ER,EY]],false);stroke('#c47a66',3);
  path([[EL,EY+2],[EX-EW*.22,EY-EH*1.25,EX+EW*.24,EY-EH*1.2,ER,EY]],false);stroke('#3a150e',1.5);
  const a=rng(21);for(let i=0;i<50;i++){const v=.03+i/53,[x,y]=up(v),out=(.55-v)*10+(a()-.5)*2,len=3.4+4.6*Math.sin(Math.PI*clamp(v*.9+.03))+a()*1.6;
    path([[x,y],[x-out*.15,y-len*.75,x-out*1.25+(a()-.5)*2.6,y-len*(.7+a()*.25)]],false);stroke('rgba(40,15,8,.92)',.3+a()*.34)}
  // lower lid: wet waterline, pink margin, short lashes and skin folds that move with the twitch
  const line=(dy,c,w)=>{ctx.beginPath();low.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0],p[1]+dy));stroke(c,w)};
  line(1.3,'#d98a7c',2.6);line(.5,'rgba(255,220,214,.95)',.8);line(2.5,'rgba(126,50,40,.75)',.6);
  for(let i=0;i<40;i++){const v=.06+i/45,[x,y]=lowPt(v,tw);path([[x,y+2.1],[x-(v-.4)*2,y+4,x-(v-.4)*4.4+(a()-.5),y+4.6+a()*1.8]],false);stroke('rgba(58,24,12,.75)',.22+a()*.16)}
  for(const[off,al,w]of[[7,.5,.9],[12.5,.34,.8],[18,.2,.9]]){ctx.beginPath();for(let i=0;i<=30;i++){const v=.08+i/36,[x]=lowPt(v,0),y=lowPt(v,0)[1]+off+off*.12*Math.sin(v*3)-lidLift(x,tw)*(1-off/26);ctx[i?'lineTo':'moveTo'](x,y)}stroke(`rgba(146,62,48,${al})`,w)}
  const m=lidLift(EX-3,tw);soft(EX-3,ELOW+6-m*.8,21,5+Math.abs(m)*.5,'255,234,216',.25+.16*Math.abs(m));soft(EX-3,ELOW+12-m*.5,20,4,'150,62,50',.14+.08*Math.abs(m));
  ctx.restore()}

/* golden micro-electric rings over the twitching lid */
function rings(u,alpha,k=1){if(alpha<=0)return;ctx.save();ctx.globalCompositeOperation='lighter';
  const cx=EX-4,cy=ELOW+13;
  for(let i=0;i<3;i++){const p=(((u*1.25+i/3)%1)+1)%1,a=Math.sin(Math.PI*p)*alpha,rx=(4+p*19)*k,ry=rx*.36;
    const R=rng(40+i+Math.floor(u*24));ctx.beginPath();for(let j=0;j<=64;j++){const t=j/64*TAU,n=1+(R()-.5)*.13;ctx[j?'lineTo':'moveTo'](cx+Math.cos(t)*rx*n,cy+Math.sin(t)*ry*n)}
    stroke(`rgba(255,176,30,${a*.42})`,1.1*k);stroke(`rgba(255,226,110,${a*.75})`,.28*k)}
  const R=rng(Math.floor(u*18)+900);for(let i=0;i<4;i++){const x=cx-18+R()*36,y=cy-4+R()*9;path([[x,y],[x+(R()-.5)*5,y+(R()-.5)*4],[x+(R()-.5)*8,y+(R()-.5)*6]],false);stroke(`rgba(255,226,120,${alpha*(.35+R()*.6)})`,.5*k)}
  ctx.restore()}

/* small lid movement on top of the template eye (medium shot) */
function lidPatch(tw,alpha){if(alpha<=0)return;ctx.save();ctx.globalAlpha*=alpha;const lift=lidLift(EX-3,tw);
  ctx.beginPath();for(let i=0;i<=20;i++){const p=lowPt(i/20,0);ctx[i?'lineTo':'moveTo'](p[0],p[1]+1.4)}for(let i=20;i>=0;i--)ctx.lineTo(...lowPt(i/20,tw));ctx.closePath();fill('#efb092');
  ctx.beginPath();for(let i=1;i<=19;i++){const p=lowPt(i/20,tw);ctx[i>1?'lineTo':'moveTo'](...p)}stroke('rgba(140,62,50,.75)',1.6+Math.abs(lift)*.15);ctx.restore()}
