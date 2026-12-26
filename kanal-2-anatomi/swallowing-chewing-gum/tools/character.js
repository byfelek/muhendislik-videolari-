"use strict";
/* Opening and closing shots: an original stylised character. World space = 1080x1920 at zoom 1. */
const ins=document.createElement('canvas');ins.width=W;ins.height=H;const ictx=ins.getContext('2d');
function inside(t){const m=ctx;ctx=ictx;ctx.save();renderInside(t);ctx.restore();ctx=m}
const E=(x,y,rx,ry,a=0)=>{ctx.beginPath();ctx.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),a,0,TAU)};
const fill=c=>{ctx.fillStyle=c;ctx.fill()};
const stroke=(c,w)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke()};
const lg=(x0,y0,x1,y1,st)=>{const g=ctx.createLinearGradient(x0,y0,x1,y1);st.forEach((c,i)=>g.addColorStop(i/(st.length-1),c));return g};
function soft(x,y,r,col){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.replace(/[\d.]+\)$/,'0)'));ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
function path(d){ctx.beginPath();for(const c of d){if(c.length===2)ctx.lineTo(c[0],c[1]);else if(c.length===4)ctx.quadraticCurveTo(...c);else if(c.length===6)ctx.bezierCurveTo(...c)}ctx.closePath()}

/* warm room: wall, window (sky can cycle through days), shelf, plant, bokeh */
function room(t,cam,day){
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=lg(0,0,W,H,['#c9805a','#a65a48','#6b3340']);ctx.fillRect(0,0,W,H);
  const z=1+(cam.z-1)*.35;ctx.setTransform(z,0,0,z,540-(540+(cam.x-540)*.35)*z,800-(800+(cam.y-800)*.35)*z);
  for(let x=-700;x<1800;x+=150){ctx.fillStyle=lg(x,0,x+150,0,['rgba(255,210,170,.10)','rgba(60,10,20,.12)']);ctx.fillRect(x,-900,150,3900)}
  // window
  const night=day<0?0:Math.pow(Math.sin(day*Math.PI),2);
  ctx.save();ctx.beginPath();ctx.roundRect(-60,40,420,620,30);ctx.fillStyle='#f4ddc0';ctx.shadowColor='rgba(40,5,10,.5)';ctx.shadowBlur=40;ctx.fill();ctx.restore();
  ctx.save();ctx.beginPath();ctx.roundRect(-35,65,370,570,18);ctx.clip();
  ctx.fillStyle=lg(0,65,0,635,['#8fd0e8','#ffe2b0']);ctx.fillRect(-40,60,380,580);
  if(day>=0){ctx.globalAlpha=night;ctx.fillStyle=lg(0,65,0,635,['#141b45','#4a3a70']);ctx.fillRect(-40,60,380,580);
    const r=rng(5);for(let i=0;i<40;i++){E(-30+r()*360,70+r()*400,2+r()*3,2+r()*3);fill('#fff6d8')}
    E(230,190,44,44);fill('#fdf3cf');ctx.globalAlpha=1;
    const a=Math.PI*(1+((day+.5)%1));E(150+Math.cos(a)*170,470+Math.sin(a)*330,52,52);ctx.globalAlpha=1-night;fill('#ffd24a');ctx.globalAlpha=1}
  else{soft(250,170,190,'rgba(255,240,190,.9)')}
  for(const[x,y,r]of[[20,640,150],[190,660,190],[330,610,120]]){E(x,y,r,r*.8);fill(lg(x,y-r,x,y+r,['#6f9a58','#2e5238']))}
  ctx.restore();ctx.fillStyle='#e9cda9';ctx.fillRect(140,65,18,570);ctx.fillRect(-35,335,370,18);
  // shelf + plant + frames
  ctx.fillStyle=lg(0,520,0,565,['#d79a64','#6e3c28']);ctx.fillRect(820,520,520,44);
  path([[905,520],[880,420],[1000,420],[975,520]]);fill(lg(880,0,1000,0,['#f0a070','#a8482e']));
  for(let i=0;i<11;i++){const a=-Math.PI/2+(i-5)*.27+Math.sin(t*1.4+i)*.03,l=150+(i%3)*45;E(940+Math.cos(a)*l*.6,420+Math.sin(a)*l*.6,l*.55,30,a);fill(lg(940,200,1000,420,['#8cc46a','#2f6a3c']))}
  for(const[x,y,w,h]of[[850,100,180,230],[1060,170,150,190]]){ctx.fillStyle='#5a2a26';ctx.fillRect(x,y,w,h);ctx.fillStyle=lg(x,y,x+w,y+h,['#ffd9a0','#d9705e']);ctx.fillRect(x+16,y+16,w-32,h-32)}
  const r=rng(9);for(let i=0;i<26;i++){const x=r()*1500-200,y=r()*1900+Math.sin(t*.8+i)*18;soft(x+Math.sin(t*.5+i*2)*20,y,26+r()*60,'rgba(255,225,170,.20)')}
}

const SKIN=['#ffd7b5','#f2ae86','#d07c62'];
function eye(x,y,open,look,surprise){
  const rx=66+surprise*8,ry=(50+surprise*18)*open;
  soft(x,y+4,120,'rgba(170,80,60,.30)');
  if(open<.12){ctx.beginPath();ctx.moveTo(x-rx,y);ctx.quadraticCurveTo(x,y+28,x+rx,y);stroke('#4a2018',13);return}
  ctx.save();E(x,y,rx,ry);fill(lg(x,y-ry,x,y+ry,['#d9c4c0','#fffaf5','#fff']));ctx.clip();
  const ix=x+look[0],iy=y+look[1],ir=36-surprise*4;E(ix,iy,ir,ir);fill(rad(ix,iy+10,4,ir,['#c98a3e','#8a4a1e','#3c1c0c']));
  E(ix,iy,ir*.5,ir*.5);fill('#120804');E(ix-ir*.35,iy-ir*.38,ir*.28,ir*.28);fill('#fff');E(ix+ir*.3,iy+ir*.34,ir*.12,ir*.12);fill('rgba(255,255,255,.85)');
  ctx.fillStyle='rgba(120,50,40,.18)';ctx.fillRect(x-rx,y-ry,rx*2,ry*.38);ctx.restore();
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,Math.PI*1.04,Math.PI*1.96);stroke('#3a1610',14);
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,.25,Math.PI-.25);stroke('rgba(150,70,55,.55)',5);
}
function gumBlob(x,y,r,t){ctx.beginPath();for(let i=0;i<=20;i++){const a=i/20*TAU,m=1+.1*Math.sin(a*3+t*9);ctx[i?'lineTo':'moveTo'](x+Math.cos(a)*r*m,y+Math.sin(a)*r*.75*m)}
  ctx.closePath();fill(rad(x-r*.35,y-r*.35,2,r*1.4,['#ffd8ea','#ff74b2','#a81f62']));stroke('#7a1448',4);E(x-r*.35,y-r*.3,r*.22,r*.13,-.6);fill('#fff')}

/* mouth geometry, shared with the dive portal */
function mouthState(t){
  if(t<.95){const c=Math.cos(t*TAU*2.4);return{open:.42+.14*c,w:172,smile:.35,chew:c}}
  if(t<1.5){const k=ease(seg(t,.95,1.15));return{open:lerp(.4,.78,k),w:lerp(172,108,k),smile:0,chew:0}}
  if(t<2.05){const k=ease(seg(t,1.45,1.6));return{open:lerp(.78,.04,k),w:lerp(108,140,k),smile:-.1,chew:0}}
  const k=ease(seg(t,2.05,2.5));return{open:lerp(.04,1,k),w:lerp(140,160,k),smile:0,chew:0};
}
const MOUTH=[540,1010];

function character(t,o){
  const{m,surprise,blink,happy,tilt,thumb,belly}=o,br=Math.sin(t*2.4)*5,jaw=m.open*70;
  ctx.save();ctx.translate(540,1250);ctx.rotate(tilt);ctx.translate(-540,-1250+br*.4);
  // torso + shirt
  path([[120,3200],[60,1880],[50,1560,190,1360,400,1320],[540,1400],[680,1320],[890,1360,1030,1560,1020,1880],[960,3200]]);
  fill(lg(120,1300,980,2600,['#f6c35a','#e0902f','#9c4f20']));stroke('#8a431c',5);
  soft(330,1620,330,'rgba(255,235,170,.45)');
  for(const[a,b,c,d]of[[230,1600,300,2300],[850,1620,790,2350],[420,2480,660,2460]]){ctx.beginPath();ctx.moveTo(a,b);ctx.quadraticCurveTo((a+c)/2+50,(b+d)/2,c,d);stroke('rgba(130,60,20,.35)',16)}
  if(belly)belly();
  // neck
  path([[430,1060],[425,1330],[540,1430,655,1330],[650,1060]]);fill(lg(425,0,655,0,[SKIN[1],SKIN[0],SKIN[2]]));
  soft(540,1215,190,'rgba(150,60,45,.55)');
  ctx.beginPath();ctx.moveTo(410,1325);ctx.quadraticCurveTo(540,1455,670,1325);stroke('#b96a22',30);
  // swallow: a bulge travelling down the throat
  const g=seg(t,1.55,2.2);if(g>0&&g<1){const y=1200+g*160;E(540,y,52,44);fill(rad(525,y-18,4,60,['#ffe2c6','#efab84','rgba(208,124,98,0)']));ctx.beginPath();ctx.arc(540,y,52,.3,Math.PI-.3);stroke('rgba(150,60,45,.6)',8)}
  // hair behind, ears
  path([[540,120],[150,120,130,520,190,860],[210,980,290,960],[800,960],[890,980,890,860],[950,520,930,120,540,120]]);fill(lg(150,150,900,900,['#7a4028','#3d1b14','#24100d']));
  for(const sx of[-1,1]){const x=540+sx*335;E(x,720,62,98,sx*.12);fill(lg(x-60,620,x+60,820,[SKIN[0],SKIN[1],SKIN[2]]));stroke('#a95b45',5);
    ctx.beginPath();ctx.ellipse(x+sx*6,722,28,56,sx*.12,sx>0?-1.8:-1.35,sx>0?1.9:4.5);stroke('rgba(160,75,55,.6)',11)}
  // face
  const face=[[540,290],[780,290,880,450,870,700],[862,900,800,1040,700,1125+jaw*.6],[620,1200+jaw,460,1200+jaw,380,1125+jaw*.6],[280,1040,218,900,210,700],[200,450,300,290,540,290]];
  ctx.save();ctx.shadowColor='rgba(50,10,10,.45)';ctx.shadowBlur=50;ctx.shadowOffsetY=20;path(face);fill(rad(430,560,40,700,[SKIN[0],'#f7bb92',SKIN[1],SKIN[2]],540,740));ctx.restore();
  ctx.save();path(face);ctx.clip();soft(860,780,330,'rgba(150,55,45,.42)');soft(230,860,240,'rgba(150,55,45,.28)');soft(420,480,260,'rgba(255,240,215,.55)');
  const pink=.34+happy*.22,puff=m.chew>0?m.chew*16:0;
  soft(330-puff,880,150+puff,`rgba(235,95,90,${pink})`);soft(750+puff,880,150+puff,`rgba(235,95,90,${pink})`);ctx.restore();
  // front hair
  path([[200,720],[150,330,330,130,600,160],[880,170,960,420,885,720],[860,560,830,470,780,430],[700,520,520,540,430,470],[520,480,590,440,620,380],[500,480,330,500,270,470],[230,540,215,620,200,720]]);
  fill(lg(250,150,800,560,['#9a5634','#5a2a1a','#2c130e']));
  const r=rng(4);for(let i=0;i<34;i++){const x=280+r()*520,y=190+r()*150;ctx.beginPath();ctx.moveTo(x+60,y);ctx.quadraticCurveTo(x-20,y+40+r()*60,x-100-r()*60,y+150+r()*80);stroke(i%3?'rgba(214,140,90,.30)':'rgba(30,10,6,.35)',3+r()*5)}
  // brows + eyes
  for(const sx of[-1,1]){const x=540+sx*168,by=575-surprise*52-happy*8;ctx.beginPath();ctx.moveTo(x-82,by+18+(sx<0?0:-surprise*8));ctx.quadraticCurveTo(x,by-24-surprise*14,x+82,by+18);stroke('#4a2116',26)}
  if(happy>.6){for(const sx of[-1,1]){const x=540+sx*168;soft(x,705,110,'rgba(170,80,60,.25)');ctx.beginPath();ctx.moveTo(x-64,718);ctx.quadraticCurveTo(x,652,x+64,718);stroke('#3a1610',17)}}
  else{const look=surprise>.3?[Math.sin(t*9)*3,12]:[Math.sin(t*1.7)*7,0];eye(372,700,blink,look,surprise);eye(708,700,blink,look,surprise)}
  // nose
  soft(590,830,95,'rgba(165,70,50,.42)');soft(522,815,62,'rgba(255,238,215,.75)');
  ctx.beginPath();ctx.moveTo(575,735);ctx.quadraticCurveTo(585,800,602,842);ctx.quadraticCurveTo(605,880,560,884);stroke('rgba(160,75,55,.65)',8);
  ctx.beginPath();ctx.moveTo(478,864);ctx.quadraticCurveTo(500,902,540,890);ctx.quadraticCurveTo(562,902,590,878);stroke('rgba(150,65,48,.6)',8);
  mouth(t,m);
  if(surprise>.4){const y=520+((t*170)%90);ctx.beginPath();ctx.moveTo(842,y-40);ctx.bezierCurveTo(880,y+6,868,y+34,842,y+34);ctx.bezierCurveTo(816,y+34,804,y+6,842,y-40);fill(lg(815,y-40,865,y+34,['#f4fdff','#8fd2ee']))}
  ctx.restore();
  if(thumb>0)thumbUp(t,thumb);
}
function mouthPath(m){const[x,y]=MOUTH,w=m.w,h=m.open*190,c=m.smile*55;
  ctx.beginPath();ctx.moveTo(x-w,y-c);ctx.bezierCurveTo(x-w*.45,y-h*.22-6,x+w*.45,y-h*.22-6,x+w,y-c);ctx.bezierCurveTo(x+w*.6,y+h+Math.max(0,c)+8,x-w*.6,y+h+Math.max(0,c)+8,x-w,y-c);ctx.closePath()}
function mouth(t,m){
  const[x,y]=MOUTH,h=m.open*190;
  mouthPath(m);fill(rad(x,y+h*.5,6,170,['#2a070a','#5c141c','#7c2230']));
  ctx.save();mouthPath(m);ctx.clip();
  if(h>24){ctx.fillStyle=lg(0,y-30,0,y+22,['#d9cfc4','#fffdf6']);ctx.beginPath();ctx.roundRect(x-m.w*.72,y-h*.2-20,m.w*1.44,26+h*.2,18);ctx.fill();
    for(let i=-3;i<=3;i++){ctx.beginPath();ctx.moveTo(x+i*30,y-40);ctx.lineTo(x+i*30,y+8);stroke('rgba(150,120,110,.35)',3)}
    E(x,y+h*.92,m.w*.66,h*.36);fill(rad(x,y+h*.75,6,m.w*.7,['#ff9a96','#d64c60','#8c2234']))}
  if(t<1.55){const fly=seg(t,1.05,1.5);
    if(t<1.0)gumBlob(x+Math.sin(t*TAU*1.2)*46*(1-seg(t,.3,.5)),y+h*.5,(70+m.chew*8)*(1-seg(t,.42,.7)*.65),t);
    else gumBlob(x,lerp(y+h*.55,y+h*.2,fly),lerp(48,10,ease(fly)),t)}
  ctx.restore();
  mouthPath(m);stroke('#d9606a',24);mouthPath(m);stroke('rgba(255,190,185,.55)',6);
  // bubble that pops and sends the gum down the wrong way
  if(t>.42&&t<.95){const b=30+108*ease(seg(t,.42,.93))+Math.sin(t*30)*3;E(x,y+h*.5+30,b,b*.96);fill(rad(x-b*.35,y+h*.5,6,b*1.3,['rgba(255,235,246,.96)','rgba(255,140,196,.90)','rgba(212,52,128,.94)']));stroke('#a82366',5);
    E(x-b*.4,y+h*.5+30-b*.45,b*.24,b*.13,-.7);fill('rgba(255,255,255,.95)')}
  const p=t-.93;if(p>0&&p<.35){ctx.globalAlpha=1-p/.35;const r=rng(21);for(let i=0;i<18;i++){const a=i/18*TAU+r()*.3,d=110+p*700*(.7+r()*.6);ctx.beginPath();ctx.moveTo(x+Math.cos(a)*d,y+60+Math.sin(a)*d);ctx.lineTo(x+Math.cos(a)*(d+55),y+60+Math.sin(a)*(d+55));stroke('#ff7ab8',16)}ctx.globalAlpha=1}
}
function thumbUp(t,k){
  const x=872,y=lerp(1950,1290,spring(k*.9,11,.6))+Math.sin(t*3)*5,cap=(x0,y0,x1,y1,w)=>{ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);stroke('#a95b45',w+10);stroke(lg(x0-w,y0-w,x1+w,y1+w,[SKIN[0],SKIN[1],SKIN[2]]),w);ctx.beginPath();ctx.moveTo(x0-w*.2,y0-w*.2);ctx.lineTo(x1-w*.2,y1-w*.2);stroke('rgba(255,240,220,.35)',w*.2)};
  cap(x+40,y+150,x+150,y+600,150);ctx.beginPath();ctx.moveTo(x+90,y+350);ctx.lineTo(x+180,y+720);stroke('#d98a2c',210);
  ctx.beginPath();ctx.roundRect(x-105,y-25,215,205,70);fill(lg(x-105,y-25,x+110,y+180,[SKIN[0],SKIN[1],SKIN[2]]));stroke('#a95b45',6);
  cap(x-35,y+5,x-55,y-135,82);E(x-57,y-140,22,30,-.14);fill('rgba(255,225,215,.9)');
  for(let i=0;i<4;i++)cap(x-48,y+32+i*44,x+78,y+38+i*44,42);
}
function grade(){ctx.setTransform(1,0,0,1,0,0);const v=ctx.createRadialGradient(540,780,430,540,900,1300);v.addColorStop(0,'rgba(20,0,0,0)');v.addColorStop(1,'rgba(30,4,8,.55)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H)}
const world=c=>ctx.setTransform(c.z,0,0,c.z,540-c.x*c.z,800-c.y*c.z);

/* 0 - 3.3 s : chew, bubble pops, gulp, then the camera dives into the open mouth */
function intro(t){
  const m=mouthState(t),dive=seg(t,2.5,3.3),u=ease(dive);
  const base=lerp(1.12,1.17,ease(seg(t,0,1)))+.07*spring(t-1.1,14,.5)-.03*ease(seg(t,1.9,2.5));
  const cam={x:540+Math.sin(t*2.2)*6,y:lerp(800,830,ease(seg(t,.8,1.6))),z:base};
  if(dive>0){cam.z=base*Math.pow(19,u*u*.35+u*.65);const k=ease(seg(t,2.5,3.0));cam.x=lerp(cam.x,MOUTH[0],k);cam.y=lerp(cam.y,MOUTH[1]+90-90/cam.z,k)}
  const surprise=spring(t-1.0,16,.5)*(1-.4*seg(t,2.1,2.5));
  const blink=t<1?1-gauss((t-.55)/.05):t>1.55&&t<1.8?1-.9*win(t,1.55,1.8,.08):1;
  const o={m,surprise,blink,happy:0,tilt:Math.sin(t*5.5)*.012*(1-seg(t,.9,1.2))-.03*win(t,1.45,2.3,.3)*(1-dive),thumb:0};
  room(t,cam,-1);world(cam);character(t,o);grade();
  if(dive>0){ // the throat opens: its inside is the next scene
    inside(t);
    world(cam);ctx.save();mouthPath(m);ctx.clip();ctx.setTransform(1,0,0,1,0,0);
    const sx=(MOUTH[0]-cam.x)*cam.z+540,sy=(MOUTH[1]+90-cam.y)*cam.z+800,q=ease(seg(t,2.5,3.2)),s=Math.max(lerp(.3,1,q),Math.min(1,2.1*m.w*cam.z/W));
    ctx.globalAlpha=seg(t,2.52,2.8);ctx.translate(lerp(sx,540,q),lerp(sy,820,q));ctx.scale(s,s);ctx.drawImage(ins,-540,-820);
    ctx.restore();ctx.globalAlpha=1;
    const f=ease(seg(t,3.05,3.3));if(f>0){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=f;ctx.drawImage(ins,0,0);ctx.globalAlpha=1}
  }
}
/* 19.6 s - end : back out through the belly to the same character, healthy, a few days later */
const BELLY=[540,2050];
function outro(t){
  const u=ease(seg(t,19.6,20.65));
  const z=Math.exp(lerp(Math.log(4.6),Math.log(1.02),u))*(1+.04*ease(seg(t,20.65,22.07)));
  const k=ease(seg(t,19.85,20.65)),cam={x:540,y:lerp(BELLY[1],840,k),z};
  const day=seg(t,20.1,21.55)*2;
  const happy=seg(t,20.0,20.3);
  const o={m:{open:.3+.04*Math.sin(t*4),w:165,smile:1,chew:0},surprise:0,blink:1,happy,tilt:.035*ease(seg(t,20.5,21.2)),thumb:Math.max(0,t-20.45)};
  inside(t);
  room(t,cam,day%1);world(cam);character(t,o);
  // one continuous pull-out: the gut view starts full screen, shrinks into the belly, the shirt closes over it
  const q=ease(seg(t,19.6,20.55)),a=1-ease(seg(t,20.3,20.65));
  if(a>0){const r=lerp(1400,165,q),x=(BELLY[0]-cam.x)*cam.z+540,y=(BELLY[1]-cam.y)*cam.z+800,sc=Math.min(1,r/520);
    ctx.setTransform(1,0,0,1,0,0);ctx.save();ctx.globalAlpha=a;E(x,y,r,r*1.1);ctx.save();ctx.clip();ctx.translate(x,lerp(y,y+(820-800),1-q));ctx.scale(sc,sc);ctx.drawImage(ins,-540,-820);ctx.restore();
    E(x,y,r,r*1.1);stroke('#ffd9b8',14);ctx.restore()}
  grade();
}
window.render=function(t){
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
  if(t<3.3)intro(t);else if(t<19.6){inside(t);ctx.drawImage(ins,0,0)}else outro(t);
  ctx.setTransform(1,0,0,1,0,0);captions(t);legal(t);
};
