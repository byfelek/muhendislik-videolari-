"use strict";
/* Inside: A = cut-away of the lower eyelid, B = macro of the nerve-muscle junction. */
const COL={a:['#57050f','#c0162e','#ff8a86'],v:['#08184f','#1c50be','#9ac6ff'],n:['#6d4404','#e4a817','#fff3ae']};
function tube(pts,w,kind){const c=COL[kind];const d=()=>{ctx.beginPath();pts.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0],p[1]))};
  d();stroke('rgba(40,4,6,.35)',w*1.35);d();stroke(c[0],w);d();stroke(c[1],w*.68);ctx.save();ctx.translate(-w*.1,-w*.16);d();stroke(c[2],w*.18);ctx.restore()}
const bz=(a,b,c,d,n=26)=>{const o=[];for(let i=0;i<=n;i++){const u=i/n,m=1-u;o.push([0,1].map(k=>m*m*m*a[k]+3*m*m*u*b[k]+3*m*u*u*c[k]+u*u*u*d[k]))}return o};
const along=(p,u)=>{const f=clamp(u)*(p.length-1),i=Math.min(p.length-2,f|0),k=f-i;return[lerp(p[i][0],p[i+1][0],k),lerp(p[i][1],p[i+1][1],k)]};
function fat(x,y,q){blob(x+3,y+4,q,'rgba(110,50,8,.5)');blob(x,y,q,rad(x-q*.35,y-q*.4,q*.05,q*1.25,['#fff3ae','#f6c94a','#dfa025','#a5660f']))}
function fatField(x0,y0,w,h,n,q,seed){const r=rng(seed);for(let i=0;i<n;i++)fat(x0+r()*w,y0+r()*h,q*(.65+r()*.7))}
function rbc(x,y,a,q){E(x,y,q,q*.72,a);fill(rad(x,y,1,q,['#a81422','#ff5a58','#c21b30']));E(x,y,q*.42,q*.26,a);fill('rgba(100,4,14,.55)')}
function motes(t,seed,n,col){const r=rng(seed);for(let i=0;i<n;i++){const x=-60+r()*1200+Math.sin(t*(.6+r())+i)*26,y=((r()*2100-t*(18+r()*40))%2100+2100)%2100-90,q=1.5+r()*4;blob(x,y,q,`rgba(${col},${.25+r()*.4})`)}}
function flow(p,t,n,q,sp){for(let i=0;i<n;i++){const[x,y]=along(p,(i/n+t*sp)%1);rbc(x,y,t*3+i,q)}}
function spark(x,y,len,a,seed,al,w=7){const r=rng(seed),d=[[x,y]];let px=x,py=y;for(let i=0;i<4;i++){px+=Math.cos(a)*len/4+(r()-.5)*len*.5;py+=Math.sin(a)*len/4+(r()-.5)*len*.5;d.push([px,py])}
  path(d,false);stroke(`rgba(255,180,30,${al*.75})`,w);path(d,false);stroke(`rgba(255,250,210,${al})`,w*.35)}

/* ---------- A: the lower eyelid ---------- */
const CX=540,CY=-120;                       // centre of the eyeball = centre of the muscle ring
const arcPt=(r,th)=>[CX+Math.cos(th)*r*1.06,CY+Math.sin(th)*r];
const BACKA=layer(-150,-200,1380,2350,1.6,()=>{
  ctx.fillStyle=lg(0,0,300,2100,['#7c2a28','#a9443a','#7a2428','#4c1420']);ctx.fillRect(-150,-200,1380,2350);
  fatField(-150,300,1380,1500,520,34,31);
  // orbital rim: warm ivory bone with marrow texture
  const bonePath=()=>{ctx.beginPath();for(let i=0;i<=50;i++){const p=arcPt(1400,lerp(.08,Math.PI-.08,i/50));ctx[i?'lineTo':'moveTo'](...p)}for(let i=50;i>=0;i--)ctx.lineTo(...arcPt(1590,lerp(.08,Math.PI-.08,i/50)));ctx.closePath()};
  ctx.save();ctx.shadowColor='rgba(40,6,6,.7)';ctx.shadowBlur=40;bonePath();fill(rad(CX,CY,1390,1600,['#fff8e0','#f1dfb0','#d3b378','#a07c48']));ctx.restore();
  ctx.save();bonePath();ctx.clip();const r=rng(12);for(let i=0;i<1100;i++){const p=arcPt(1420+r()*160,.1+r()*2.94),q=3+r()*9;E(p[0],p[1],q*1.3,q*.8,r()*3);fill('rgba(146,98,48,.4)');E(p[0]+2,p[1]+3,q,q*.5);fill('rgba(255,249,224,.55)')}
  bonePath();stroke('rgba(255,250,230,.9)',22);ctx.restore();bonePath();stroke('#8a6536',5);
  // deep muscle bed under the ring
  ctx.beginPath();ctx.ellipse(CX,CY,1000*1.06,1000,0,.06,Math.PI-.06);stroke('#5c101c',700);
});
const FRONTA=layer(-150,-200,1380,2350,1.6,()=>{
  // lower skin: cut edge with dermis, fat and epidermis
  const edge=(off)=>{const d=[];for(let x=-150;x<=1230;x+=40)d.push([x,1620+off-((x-540)/90)**2*5+Math.sin(x/140)*14]);return d};
  const out=edge(0);ctx.beginPath();out.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...p));ctx.lineTo(1230,2150);ctx.lineTo(-150,2150);ctx.closePath();
  ctx.save();ctx.shadowColor='rgba(30,2,2,.7)';ctx.shadowBlur=40;fill(lg(0,1620,0,2100,['#f0a88a','#fcc6a4','#e79c7c','#a85a46']));ctx.restore();
  const r=rng(61);for(let i=0;i<190;i++){const x=-150+r()*1380,y=1632-((x-540)/90)**2*5+r()*66;fat(x,y,12+r()*14)}
  path(edge(100),false);stroke('#c9685a',30);path(edge(126),false);stroke('#f3b294',26);path(edge(146),false);stroke('#ffdcc2',12);
  for(let i=0;i<2600;i++){const x=-150+r()*1380,y=1790-((x-540)/90)**2*5+r()*350;E(x,y,1+r()*3,1+r()*2);fill(r()<.5?'rgba(150,64,46,.2)':'rgba(255,226,206,.25)')}
  for(let i=0;i<150;i++){const x=-150+r()*1380,y=1800+r()*330;path([[x,y],[x+30,y+8+r()*10,x+70,y-6+r()*10,x+100+r()*40,y+r()*8]],false);stroke(r()<.5?'rgba(140,58,44,.28)':'rgba(255,224,204,.3)',2+r()*3)}
  for(let i=0;i<14;i++)soft(-100+r()*1300,1800+r()*300,60+r()*120,30+r()*60,i%2?'255,232,212':'150,60,46',.38)
});
/* skin peeled back on both sides: epidermis, dermis and thin yellow fat, seen as cut layers */
const FLAPS=layer(-150,-200,1380,2350,1.6,()=>{
  for(const s of[-1,1]){const X=v=>540+s*v,edge=o=>{const d=[];for(let y=250;y<=1660;y+=35)d.push([X(388+o-Math.sin((y-250)/1410*Math.PI)*45+Math.sin(y/90)*9+Math.max(0,520-y)*.5),y]);return d};
    const line=(o,c,w)=>{path(edge(o),false);stroke(c,w)};
    ctx.save();ctx.shadowColor='rgba(30,2,2,.75)';ctx.shadowBlur=36;path([...edge(30),[X(900),1660],[X(900),250]]);fill(lg(X(390),0,X(640),0,['#e79c7c','#fcc6a4','#c9755c']));ctx.restore();
    const r=rng(71+s);for(let i=0;i<120;i++){const y=270+r()*1380,e=388-Math.sin((y-250)/1410*Math.PI)*45+Math.sin(y/90)*9+Math.max(0,520-y)*.5;fat(X(e+18+r()*30),y,9+r()*11)}
    line(70,'#c9685a',22);line(94,'#f3b294',26);line(116,'#ffdcc2',12);
    for(let i=0;i<420;i++){const y=260+r()*1390,x=X(520+r()*200);E(x,y,1+r()*3,1+r()*3);fill(r()<.5?'rgba(150,64,46,.25)':'rgba(255,228,208,.3)')}}
});
const NERVE=[bz([-180,1560],[40,1470],[130,1330],[270,1240])];
const BR=[bz([270,1240],[330,1100],[250,900],[318,760]),bz([270,1240],[420,1200],[470,1030],[560,900]),bz([270,1240],[450,1300],[690,1240],[800,1000]),
  bz([560,900],[610,840],[640,800],[660,720]),bz([318,760],[300,700],[250,660],[190,640]),bz([800,1000],[860,920],[880,840],[900,740])];
const TERMS=[[190,640],[318,760],[560,900],[660,720],[900,740],[800,1000]];
const AV=[bz([1230,1180],[900,1240],[760,640],[430,720]),bz([430,720],[300,750],[140,560],[-150,600])];
const VV=[bz([1230,1390],[900,1420],[700,1080],[420,1090]),bz([420,1090],[250,1090],[120,900],[-150,960])];
function muscleRing(t,tw){
  const r0=rng(9);
  for(let i=0;i<12;i++){const R=655+i*54+(r0()-.5)*10,ph=r0()*6,pts=[];
    const amp=16*tw*Math.exp(-(((i-2.5)/3)**2));
    for(let j=0;j<=60;j++){const th=lerp(.04,Math.PI-.04,j/60),b=Math.exp(-(((th-1.72)/.34)**2));pts.push(arcPt(R+Math.sin(th*7+ph)*6-amp*b,th))}
    const w=48+(i*7%5)*2+Math.abs(amp)*.8,d=()=>{ctx.beginPath();pts.forEach((p,k)=>ctx[k?'lineTo':'moveTo'](...p))};
    d();stroke('#4a0714',w+8);d();stroke('#a81c2c',w);d();stroke('#d93f45',w*.66);ctx.save();ctx.translate(0,-w*.13);d();stroke('#f4766a',w*.24);ctx.restore();
    ctx.save();ctx.setLineDash([3,17+4*(i%3)]);ctx.lineCap='butt';d();ctx.strokeStyle='rgba(90,6,18,.38)';ctx.lineWidth=w*.86;ctx.stroke();ctx.restore();
    d();stroke('rgba(255,190,170,.3)',3)}
}
function globe(t,tw){
  ctx.save();ctx.shadowColor='rgba(30,2,2,.75)';ctx.shadowBlur=50;E(CX,CY,590,570);fill(rad(CX-90,CY+120,40,650,['#fffaf6','#f1e2dc','#caa49e','#8a5454']));ctx.restore();
  const r=rng(6);for(let i=0;i<60;i++){const th=.25+r()*2.65;let[x,y]=arcPt(550,th);const d=[[x,y]];for(let k=0;k<4;k++){x+=(CX-x)*.07+(r()-.5)*36;y+=(CY+260-y)*.07+(r()-.5)*30;d.push([x,y])}path(d,false);stroke(`rgba(186,40,52,${.25+r()*.3})`,1+r()*2.5)}
  const ix=CX+Math.sin(t*.9)*8,iy=215;blob(ix,iy,175,'#2e150a');blob(ix,iy,166,rad(ix,iy,30,166,['#c99052','#9b6230','#663616','#30170a']));
  for(let i=0;i<230;i++){const a=r()*TAU,a0=60+r()*30,a1=100+r()*62;path([[ix+Math.cos(a)*a0,iy+Math.sin(a)*a0],[ix+Math.cos(a+.04)*a1,iy+Math.sin(a+.04)*a1]],false);stroke(r()<.5?'rgba(255,210,140,.34)':'rgba(40,14,4,.45)',1+r()*3)}
  blob(ix,iy,68,'#0b0402');E(ix-62,iy-52,34,27,-.5);fill('rgba(255,255,255,.93)');blob(ix+64,iy+60,11,'rgba(255,255,255,.7)');
  // lower lid margin with lashes, lifting with the twitch
  const m=[];for(let j=0;j<=60;j++){const th=lerp(-.05,Math.PI+.05,j/60),b=Math.exp(-(((th-1.72)/.34)**2));m.push(arcPt(548-22*tw*b,th))}
  const d=(dy)=>{ctx.beginPath();m.forEach((p,k)=>ctx[k?'lineTo':'moveTo'](p[0],p[1]+dy))};
  ctx.save();ctx.shadowColor='rgba(40,4,4,.6)';ctx.shadowBlur=24;ctx.shadowOffsetY=12;d(40);stroke('#eda386',82);ctx.restore();d(30);stroke('#fbc2a0',46);d(2);stroke('#dc7f76',26);d(-6);stroke('rgba(255,224,218,.95)',8);d(72);stroke('#f2c344',14);
  const a=rng(23);for(let i=2;i<59;i++)for(let k=0;k<2;k++){const[x,y]=m[i],l=46+a()*30,s=(x-540)/600*34;path([[x+k*9,y+16],[x+s*.3+k*9,y+16+l*.65,x+s+k*9+(a()-.5)*10,y+16+l*.8]],false);stroke('rgba(52,20,10,.78)',3+a()*3)}
}
const FIRE_A=[5.35,6.1,6.9,7.7,8.45,8.8,9.15,9.45];
function sceneA(t){
  const tw=twitch(t)*.7+FIRE_A.reduce((s,f)=>s+(t>f+.22?Math.exp(-(t-f-.22)*9)*Math.sin((t-f-.22)*40):0),0)*.9;
  const c=keys([[2.9,540,800,1.12],[4.4,545,760,1.2],[6.3,540,900,1.08],[8.0,470,960,1.3],[9.3,380,900,1.6],[10.2,318,770,2.5]],t);
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#5a1820';ctx.fillRect(0,0,W,H);
  ctx.setTransform(c[2],0,0,c[2],540-c[0]*c[2],880-c[1]*c[2]);
  put(BACKA);muscleRing(t,tw);globe(t,tw);
  for(const p of AV){tube(p,26,'a');flow(p,t,11,11,.16)}for(const p of VV)tube(p,34,'v');put(FLAPS);
  // facial nerve branches (gold) with terminal knobs
  tube(NERVE[0],62,'n');BR.forEach((p,i)=>tube(p,i<3?36:22,'n'));
  for(const[x,y]of TERMS){blob(x,y,25,rad(x-7,y-8,2,30,['#fff7c4','#f0b823','#8a5a06']))}
  put(FRONTA);
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const f of FIRE_A){const p=seg(t,f,f+.28);if(p>0&&p<1){const[x,y]=p<.5?along(NERVE[0],p*2):along(BR[0],(p-.5)*2),[x2,y2]=p<.5?[x,y]:along(BR[1],(p-.5)*2),[x3,y3]=p<.5?[x,y]:along(BR[2],(p-.5)*2);
      for(const[a,b]of[[x,y],[x2,y2],[x3,y3]]){soft(a,b,70,70,'255,214,90',.9);blob(a,b,12,'#fffbe0')}}
    const q=seg(t,f+.26,f+.55);if(q>0&&q<1)TERMS.slice(0,4).forEach(([x,y],i)=>{for(let k=0;k<3;k++)spark(x,y,70,k*2.1+i+f*7,i*9+k+(t*30|0),1-q,8)})}
  ctx.restore();
  motes(t,3,70,'255,214,170');
}

/* ---------- B: nerve-muscle junction ---------- */
const ANG=-.2,FIRE_B=[10.75,11.65,12.75,13.45,14.3,14.72,15.05,15.5,15.8,16.25,17.05,17.65,18.05];
const HIT=.3;                          // signal travel + transmitter crossing, seconds
const contr=(t,lag=0)=>FIRE_B.reduce((m,f)=>{const s=t-f-HIT-lag;return s<0?m:Math.max(m,ease(s/.09)*Math.exp(-Math.max(0,s-.09)*8.5))},0);
const BACKB=layer(-300,-300,1680,2500,1,()=>{
  ctx.fillStyle=lg(0,-300,200,2200,['#8a2c2c','#66141f','#420c18']);ctx.fillRect(-300,-300,1680,2500);
  const r=rng(44);for(let i=0;i<700;i++){const x=-300+r()*1680,y=-300+r()*2500;path([[x,y],[x+60,y-30+r()*50,x+130,y-30+r()*30,x+200,y-44]],false);stroke(r()<.5?'rgba(255,190,160,.22)':'rgba(40,0,6,.35)',2+r()*6)}
  // skin edge and fat above, orbital bone below
  fatField(-300,-40,1680,230,210,30,5);
  path([[-300,-300],[1380,-300],[1380,-60],[900,20,500,-70,-300,40]]);fill(lg(0,-300,0,30,['#a85a46','#fcc6a4','#e79c7c']));
  path([[1380,-50],[900,30,500,-60,-300,50]],false);stroke('#ffdcc2',14);
  ctx.save();ctx.shadowColor='rgba(30,2,2,.7)';ctx.shadowBlur=40;path([[-300,1830],[200,1700,760,1790,1380,1620],[1380,2200],[-300,2200]]);fill(lg(0,1640,0,2150,['#fff8e0','#eed9a8','#c7a468','#8f6c3c']));ctx.restore();
  ctx.save();path([[-300,1830],[200,1700,760,1790,1380,1620],[1380,2200],[-300,2200]]);ctx.clip();for(let i=0;i<500;i++){const x=-300+r()*1680,y=1660+r()*520,q=4+r()*10;E(x,y,q*1.4,q*.8,r()*3);fill('rgba(146,98,48,.38)');E(x+2,y+3,q,q*.5);fill('rgba(255,249,224,.5)')}ctx.restore();
});
function fibre(yc,h,c,x0,seed,t){
  const half=x=>h/2*(1+.34*c*Math.exp(-(((x-x0)/250)**2)));
  const outline=()=>{ctx.beginPath();for(let x=-360;x<=1440;x+=45)ctx[x>-360?'lineTo':'moveTo'](x,yc-half(x)+Math.sin(x/190+seed)*9);for(let x=1440;x>=-360;x-=45)ctx.lineTo(x,yc+half(x)+Math.sin(x/170+seed*2)*9);ctx.closePath()};
  ctx.save();ctx.shadowColor='rgba(30,0,6,.75)';ctx.shadowBlur=30;ctx.shadowOffsetY=16;outline();fill(lg(0,yc-h*.62,0,yc+h*.62,['#8c1224','#e4514c','#ff8474','#cf3340','#8a1024','#53060f']));ctx.restore();
  ctx.save();outline();ctx.clip();
  const warp=x=>x-c*80*Math.tanh((x-x0)/170)*Math.exp(-(((x-x0)/420)**2));
  for(let x=-360;x<1440;x+=34){const X=warp(x);ctx.beginPath();ctx.moveTo(X,yc-h);ctx.quadraticCurveTo(X+30,yc,X,yc+h);stroke('rgba(96,4,18,.4)',10);ctx.beginPath();ctx.moveTo(X+13,yc-h);ctx.quadraticCurveTo(X+43,yc,X+13,yc+h);stroke('rgba(255,168,148,.28)',4)}
  for(let k=-2;k<=2;k++){ctx.beginPath();for(let x=-360;x<=1440;x+=90){const y=yc+k*half(x)*.34+Math.sin(x/130+k+seed)*5;ctx[x>-360?'lineTo':'moveTo'](x,y)}stroke('rgba(80,0,14,.35)',3)}
  ctx.restore()}
const AXON=bz([-260,60],[140,200],[160,520],[470,560],40);
const TB=[bz([470,560],[520,580],[470,700],[420,765]),bz([470,560],[640,560],[700,640],[735,705]),bz([470,560],[560,660],[610,690],[585,745])];
const ENDS=[[420,785],[735,722],[585,765]];
function junction(t){
  const c=contr(t),axonFlash=f=>seg(t,f,f+.18);
  // fibres (drawn in a rotated frame; the middle one carries the three nerve endings)
  ctx.save();ctx.translate(540,900);ctx.rotate(ANG);ctx.translate(-540,-900);
  fibre(370,250,contr(t,.07)*.6,460,1,t);fibre(1215,290,contr(t,.05)*.8,520,3,t);fibre(1545,270,contr(t,.09)*.55,600,4,t);fibre(1850,260,0,600,5,t);
  ctx.restore();
  const lift=c*22;
  ctx.save();ctx.translate(540,900);ctx.rotate(ANG);ctx.translate(-540,-900);fibre(915,340,c,560,2,t);ctx.restore();
  // capillary and vein in the connective tissue
  const av=bz([-200,1180],[200,1240],[700,880],[1300,900],40),vv=bz([-200,1640],[300,1520],[760,1420],[1300,1150],40);
  tube(av,30,'a');flow(av,t,14,13,.14);tube(vv,40,'v');
  // axon with myelin segments
  tube(AXON,54,'n');for(let i=2;i<36;i+=5){const s=AXON.slice(i,i+4);ctx.beginPath();s.forEach((p,k)=>ctx[k?'lineTo':'moveTo'](...p));stroke('#8a5a06',92);stroke('#f3cd5c',80);ctx.save();ctx.translate(-8,-14);ctx.beginPath();s.forEach((p,k)=>ctx[k?'lineTo':'moveTo'](...p));stroke('#fff4b8',24);ctx.restore()}
  TB.forEach(p=>tube(p.map(q=>[q[0],q[1]-lift*(q[1]-560)/200]),32,'n'));
  // terminal boutons with vesicles, and the narrow gap below each of them
  const rv=rng(15);
  ENDS.forEach(([x,y0],i)=>{const y=y0-lift,flash=FIRE_B.reduce((m,f)=>{const s=t-f-.17;return s<0?m:Math.max(m,Math.exp(-s*9))},0);
    E(x,y+56,84,17,ANG);fill('rgba(74,2,16,.75)');for(let k=-3;k<=3;k++){E(x+k*21,y+62-k*4.5,6,15,ANG);fill('#5a0512')}
    ctx.save();ctx.shadowColor='rgba(40,8,0,.65)';ctx.shadowBlur=24;E(x,y,82,54,ANG);fill(rad(x-26,y-24,6,100,['#fff8c8','#f7c93a','#d6940f','#7d5004']));ctx.restore();
    for(let k=0;k<13;k++){const a=rv()*TAU,q=Math.sqrt(rv()),vx=x+Math.cos(a)*q*58+Math.sin(t*3+k)*3,vy=y+Math.sin(a)*q*30+8+flash*10;blob(vx,vy,11,'#a86c06');blob(vx-2,vy-2,8,'#fff2b0')}
    if(flash>.05){ctx.save();ctx.globalCompositeOperation='lighter';soft(x,y,130,100,'255,190,50',flash*.55);ctx.restore()}
    // chemical messenger (acetylcholine) crossing the gap: dots, not a spark
    for(const f of FIRE_B){const s=(t-f-.18)/.16;if(s>0&&s<1.25){const r=rng(i*31+(f*100|0));for(let k=0;k<16;k++){const dx=(r()-.5)*120,u=clamp(s-r()*.25);blob(x+dx*(1+u*.3),y+34+u*(30+r()*16)-dx*.2,5.5,`rgba(255,253,225,${clamp(1.25-s)*.95})`)}}}
  });
  // electric signal along the axon, then the wave it starts on the muscle membrane
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const f of FIRE_B){const p=axonFlash(f);if(p>0&&p<1){const pts=p<.65?[along(AXON,p/.65)]:TB.map(b=>along(b,(p-.65)/.35));for(const[x,y]of pts){soft(x,y,95,95,'255,205,70',.95);blob(x,y,17,'#fffbe6');for(let k=0;k<4;k++)spark(x,y,90,k*1.6+p*9,k+(t*40|0),.85,7)}}
    const q=seg(t,f+HIT-.04,f+HIT+.26);if(q>0&&q<1)ENDS.forEach(([x,y0],i)=>{for(const d of[-1,1]){const o=125+q*290,px=x+d*o,py=y0+92-d*o*.2;for(let k=0;k<3;k++)spark(px,py,55*(1-q*.4),(d<0?Math.PI:0)+ANG+(k-1)*.9,i*17+k+d+(t*45|0),(1-q)*.95,8)}})}
  ctx.restore();
  motes(t,8,90,'255,206,160');
}
function sceneB(t){
  const c=keys([[9.5,540,800,1.5],[10.6,540,760,1.08],[12.4,470,680,1.18],[14.0,560,800,1.5],[15.6,600,780,1.62],[17.0,540,860,1.12],[19.4,540,850,1.2]],t);
  const j=contr(t)*(t>14?7:4);
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#5a101c';ctx.fillRect(0,0,W,H);
  ctx.setTransform(c[2],0,0,c[2],540-c[0]*c[2],880-c[1]*c[2]+Math.sin(t*70)*j);
  put(BACKB);junction(t);
}
