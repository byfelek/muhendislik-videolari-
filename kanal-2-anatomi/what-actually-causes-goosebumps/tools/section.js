"use strict";
/* Full-screen skin cross-section: hair follicle + arrector pili (smooth muscle) + sympathetic nerve. */
const TC={};    // word times, filled once the captions are known
const COL={a:['#57050f','#c0162e','#ff8a86'],v:['#08184f','#1c50be','#9ac6ff'],n:['#6d4404','#e4a817','#fff3ae']};
const dline=p=>{ctx.beginPath();p.forEach((q,i)=>ctx[i?'lineTo':'moveTo'](q[0],q[1]))};
function tube(p,w,kind){const c=COL[kind];dline(p);stroke('rgba(40,4,6,.34)',w*1.34);dline(p);stroke(c[0],w);dline(p);stroke(c[1],w*.68);ctx.save();ctx.translate(-w*.1,-w*.16);dline(p);stroke(c[2],w*.18);ctx.restore()}
const bz=(a,b,c,d,n=30)=>{const o=[];for(let i=0;i<=n;i++){const u=i/n,m=1-u;o.push([0,1].map(k=>m*m*m*a[k]+3*m*m*u*b[k]+3*m*u*u*c[k]+u*u*u*d[k]))}return o};
const along=(p,u)=>{const f=clamp(u)*(p.length-1),i=Math.min(p.length-2,f|0),k=f-i;return[lerp(p[i][0],p[i+1][0],k),lerp(p[i][1],p[i+1][1],k)]};
function fat(x,y,q){blob(x+3,y+5,q,'rgba(110,50,8,.55)');blob(x,y,q,rad(x-q*.35,y-q*.4,q*.05,q*1.28,['#fff4b4','#f7cb4e','#dea028','#a2630f']))}
function rbc(x,y,a,q){E(x,y,q,q*.72,a);fill(rad(x,y,1,q,['#a81422','#ff5a58','#c21b30']));E(x,y,q*.42,q*.26,a);fill('rgba(100,4,14,.55)')}
function flow(p,t,n,q,sp){for(let i=0;i<n;i++){const[x,y]=along(p,(((i/n+t*sp)%1)+1)%1);rbc(x,y,t*3+i,q)}}
function zap(x,y,len,a,seed,al,w=7){const r=rng(seed),d=[[x,y]];let px=x,py=y;for(let i=0;i<4;i++){px+=Math.cos(a)*len/4+(r()-.5)*len*.5;py+=Math.sin(a)*len/4+(r()-.5)*len*.5;d.push([px,py])}
  dline(d);stroke(`rgba(255,180,30,${al*.75})`,w);dline(d);stroke(`rgba(255,250,210,${al})`,w*.35)}

const SY=640,PX=500;                                   // skin surface, follicle opening
const surfY=(x,c)=>SY+Math.sin(x/97)*7+Math.sin(x/41)*3-78*c*gauss((x-PX)/150)+36*c*gauss((x-835)/85);
const SURF=(c,off=0)=>{const p=[];for(let x=-260;x<=1340;x+=16)p.push([x,surfY(x,c)+off]);return p};
const below=(c,off,y1=2300)=>{dline(SURF(c,off));ctx.lineTo(1340,y1);ctx.lineTo(-260,y1);ctx.closePath()};
const AIR=layer(-260,-160,1600,1000,1,()=>{
  ctx.fillStyle=lg(0,-160,0,700,['#3c4560','#6d6e86','#b29aa0']);ctx.fillRect(-260,-160,1600,1000);
  const r=rng(17);blurred(22,()=>{for(let i=0;i<50;i++)soft(r()*1600-260,r()*800-160,40+r()*120,30+r()*90,r()<.6?'180,212,245':'245,205,175',.3)})});
const DEEP=layer(-260,640,1600,1660,1.6,()=>{
  ctx.fillStyle=lg(0,640,0,1700,['#f6ac9c','#e8877f','#cd5f62','#a8404a']);ctx.fillRect(-260,640,1600,1660);
  const r=rng(23);
  for(let i=0;i<900;i++){const x=-280+r()*1640,y=760+r()*800,l=70+r()*190,a=(r()-.5)*.9;
    path([[x,y],[x+l*.3,y-22+a*30,x+l*.66,y+24+a*60,x+l,y+a*90]],false);stroke(r()<.55?`rgba(255,206,196,${.2+r()*.3})`:`rgba(126,24,40,${.14+r()*.2})`,3+r()*9)}
  for(let i=0;i<420;i++){const x=-260+r()*1600,y=720+r()*760;E(x,y,7+r()*9,3+r()*3,r()*3);fill('rgba(120,40,84,.32)')}
  // subcutaneous fat
  const top=x=>1490+Math.sin(x/130)*34;
  ctx.beginPath();ctx.moveTo(-260,top(-260));for(let x=-260;x<=1340;x+=40)ctx.lineTo(x,top(x));ctx.lineTo(1340,2300);ctx.lineTo(-260,2300);ctx.closePath();fill(lg(0,1470,0,2100,['#b86a2a','#8f4718','#5a2414']));
  for(let y=1500;y<2280;y+=58)for(let x=-250;x<1340;x+=62){const px=x+(r()-.5)*44,py=y+(r()-.5)*40+Math.sin(px/130)*34;fat(px,py,28+r()*20)}
  for(let i=0;i<22;i++){const x=-260+r()*1600;path([[x,1480+r()*80],[x+60,1650,x-50,1850,x+30+r()*80,2200]],false);stroke('rgba(255,214,190,.4)',4+r()*6)}
});
const V_A=bz([-260,1430],[200,1330],[700,1520],[1340,1370],50),V_V=bz([-260,1500],[260,1440],[760,1610],[1340,1450],50);
const LOOPS=[[70,0],[200,1],[700,2],[940,3],[1060,4]];
const NERVE=bz([1340,1900],[1120,1700],[1010,1420],[800,1190],46);
const SENSE=bz([1360,1330],[1150,1150],[920,960],[985,735],40);  // separate sensory fibre, leaves towards the spinal cord
function epidermis(c){
  const b=[];for(let x=-260;x<=1340;x+=8)b.push([x,surfY(x,c)+118+Math.abs(Math.sin(x/43))*30]);
  ctx.save();dline(SURF(c,0));for(let i=b.length-1;i>=0;i--)ctx.lineTo(...b[i]);ctx.closePath();ctx.clip();
  below(c,0);fill(lg(0,560,0,800,['#ffd9bd','#f8bd9c','#e9967c','#cf7a6c']));
  const r=rng(41);
  for(let i=0;i<520;i++){const x=-260+r()*1600,d=20+r()*92,y=surfY(x,c)+d;E(x,y,8+r()*10,5+r()*5,(r()-.5)*.4);fill(d<44?'rgba(255,226,204,.6)':'rgba(190,96,84,.3)');blob(x,y,2+r()*2,'rgba(140,56,80,.45)')}
  ctx.restore();
  // basal layer with dermal papillae
  dline(b);stroke('#a84a58',14);dline(b);stroke('rgba(255,196,180,.75)',5);
  // flaky horny layer
  dline(SURF(c,0));stroke('#b86a54',20);dline(SURF(c,-3));stroke('#ffd8bc',12);
  for(let i=0;i<120;i++){const x=-240+r()*1560,y=surfY(x,c)-5;path([[x,y],[x+16,y-9-r()*8,x+34+r()*18,y-1]],false);stroke('rgba(255,234,214,.85)',3+r()*3)}}
function sideFollicle(px,len,c,t){const a=lerp(.74,.3,c),py=surfY(px,c),B=[px-Math.sin(a)*len,py+Math.cos(a)*len];
  ctx.save();below(c,6);ctx.clip();const p=bz([px,py+4],[px-Math.sin(a)*len*.33,py+Math.cos(a)*len*.33],[px-Math.sin(a)*len*.66,py+Math.cos(a)*len*.66],B);
  dline(p);stroke('#7c2630',82);dline(p);stroke('#d77a72',62);dline(p);stroke('#8d3c40',30);dline(p);stroke('#3c170c',14);
  E(B[0],B[1],55,66,a);fill(rad(B[0]-12,B[1]-16,4,72,['#f4a08c','#b84a50','#6a1c28']));E(B[0],B[1]+22,18,28,a);fill('#c0162e');ctx.restore();E(px,py+1,30,12);fill('#8a3a38');E(px,py-1,19,7);fill('#4a1610');
  shaft([px,py+4],a,330,11)}
function shaft(P,a,L,w){const tip=[P[0]+Math.sin(a)*L,P[1]-Math.cos(a)*L],m=[P[0]+Math.sin(a-.16)*L*.55,P[1]-Math.cos(a-.16)*L*.55],nx=Math.cos(a),ny=Math.sin(a);
  const d=()=>path([[P[0]-nx*w,P[1]-ny*w],[m[0]-nx*w*.75,m[1]-ny*w*.75,tip[0],tip[1]],[m[0]+nx*w*.75,m[1]+ny*w*.75,P[0]+nx*w,P[1]+ny*w]]);
  ctx.save();ctx.shadowColor='rgba(20,6,6,.5)';ctx.shadowBlur=12;d();fill(lg(P[0]-nx*w,P[1]-ny*w,P[0]+nx*w,P[1]+ny*w,['#6a3a22','#3c1a0c','#1c0a04']));ctx.restore();
  path([[P[0]-nx*w*.4,P[1]-ny*w*.4],[m[0]-nx*w*.3,m[1]-ny*w*.3,lerp(m[0],tip[0],.8),lerp(m[1],tip[1],.8)]],false);stroke('rgba(255,214,180,.55)',w*.28)}
/* main follicle geometry for a contraction c 0..1 */
function geo(c){const a=lerp(.72,.13,c),len=720,P=[PX,surfY(PX,c)+4],dir=[-Math.sin(a),Math.cos(a)],side=[Math.cos(a),Math.sin(a)];
  const at=(u,off=0)=>[P[0]+dir[0]*len*u+side[0]*off,P[1]+dir[1]*len*u+side[1]*off];
  return{a,P,at,B:at(1),A:at(.6,40),Q:[846,surfY(846,c)+112]}}
function follicle(g,c){
  ctx.save();below(c,6);ctx.clip();
  const p=[];for(let i=0;i<=24;i++)p.push(g.at(i/24));
  ctx.save();ctx.shadowColor='rgba(40,4,10,.6)';ctx.shadowBlur=30;dline(p);stroke('#7a2430',150);ctx.restore();
  dline(p);stroke('#c9605e',132);dline(p);stroke('#f09a8a',104);dline(p);stroke('#b25058',74);dline(p);stroke('#e8b49a',46);dline(p);stroke('#3c170c',28);
  ctx.save();ctx.translate(-8,-8);dline(p);stroke('rgba(255,222,206,.4)',9);ctx.restore();
  ctx.save();ctx.setLineDash([2,20]);dline(p);ctx.strokeStyle='rgba(110,24,50,.5)';ctx.lineWidth=96;ctx.lineCap='butt';ctx.stroke();ctx.restore();
  dline(p);stroke('#3c170c',24);ctx.save();ctx.translate(-5,-4);dline(p);stroke('rgba(190,130,96,.75)',6);ctx.restore();
  // bulb and dermal papilla
  const[bx,by]=g.B;ctx.save();ctx.shadowColor='rgba(40,4,10,.65)';ctx.shadowBlur=26;E(bx,by,94,112,g.a);fill(rad(bx-28,by-34,6,126,['#ffb7a0','#d96a68','#94303e','#5c1424']));ctx.restore();
  E(bx,by,60,74,g.a);fill(rad(bx-12,by-20,4,80,['#7a3a24','#40180c','#240c06']));
  const q=g.at(1.06);E(q[0],q[1],27,45,g.a);fill(rad(q[0]-8,q[1]-12,2,48,['#ff9a90','#d02438','#7c0a1a']));
  tube(bz(g.at(1.34,-14),g.at(1.25,-26),g.at(1.17,-6),g.at(1.08,-6),12),12,'a');tube(bz(g.at(1.34,28),g.at(1.24,34),g.at(1.16,14),g.at(1.08,10),12),14,'v');
  ctx.restore();
  // opening and shaft
  E(g.P[0],g.P[1]-2,42,17);fill('#8a3a38');E(g.P[0],g.P[1]-5,27,9);fill('#4a1610');
  shaft([g.P[0],g.P[1]-4],g.a,450,16)}
function gland(g){const r=rng(3);for(let i=0;i<16;i++){const u=.2+r()*.17,off=88+r()*66*Math.sin((u-.18)*14),[x,y]=g.at(u,off);const q=27+r()*13;
    blob(x+3,y+5,q,'rgba(90,30,10,.5)');blob(x,y,q,rad(x-q*.35,y-q*.4,2,q*1.2,['#fff2cc','#f6cf86','#d79a58','#a2643a']));blob(x+q*.15,y+q*.1,q*.22,'rgba(150,80,60,.5)')}
  const a=g.at(.24,70),b=g.at(.17,34);path([a,[b[0],b[1]]],false);stroke('#d79a58',26)}
/* arrector pili: a band of smooth muscle, spindle cells with elongated nuclei */
function musclePath(g,c){const{A,Q}=g,mx=(A[0]+Q[0])/2+lerp(38,10,c),my=(A[1]+Q[1])/2+lerp(44,16,c);return bz(A,[lerp(A[0],mx,.7),lerp(A[1],my,.7)],[lerp(Q[0],mx,.7),lerp(Q[1],my,.7)],Q,40)}
function muscle(g,c){
  const p=musclePath(g,c),L=[],R=[],N=p.length-1;const nr=i=>{const a=p[Math.max(0,i-1)],b=p[Math.min(N,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[-dy/l,dx/l]};
  const W_=u=>(20+lerp(64,104,c)*Math.pow(Math.sin(Math.PI*clamp(u*.9+.05)),.8));
  p.forEach((q,i)=>{const n=nr(i),w=W_(i/N)/2;L.push([q[0]+n[0]*w,q[1]+n[1]*w]);R.push([q[0]-n[0]*w,q[1]-n[1]*w])});
  const sh=()=>{dline(L);for(let i=N;i>=0;i--)ctx.lineTo(...R[i]);ctx.closePath()};
  ctx.save();ctx.shadowColor='rgba(60,0,14,.7)';ctx.shadowBlur=28;ctx.shadowOffsetY=10;sh();fill('#b81f30');ctx.restore();
  ctx.save();sh();ctx.clip();
  const strand=k=>p.map((q,i)=>{const n=nr(i),o=k*W_(i/N)*.5;return[q[0]+n[0]*o,q[1]+n[1]*o]});
  for(let j=-4;j<=4;j++){const s=strand(j*.22);dline(s);stroke('#8c0f22',19);dline(s);stroke(j<0?'#ee5a54':'#d93a42',12);ctx.save();ctx.translate(-2,-3);dline(s);stroke('rgba(255,170,150,.6)',3);ctx.restore()}
  const r=rng(8);for(let i=0;i<46;i++){const k=(r()-.5)*1.7,u=r()*.94,s=strand(k*.5),a=along(s,u),b=along(s,u+.03);E(a[0],a[1],13-3*c,4.5+c*1.5,Math.atan2(b[1]-a[1],b[0]-a[0]));fill('rgba(92,16,70,.6)')}
  ctx.restore();dline(L);stroke('rgba(255,150,130,.6)',4);
  for(const e of[g.A,g.Q]){blob(e[0],e[1],17,rad(e[0]-5,e[1]-6,2,19,['#fff0dc','#e8b898','#b87060']))}
  return p}
/* signals: [start, travel seconds] */
function pulseOn(path_,t,t0,dur,size=1){const p=(t-t0)/dur;if(p<=0||p>=1)return;const[x,y]=along(path_,p);soft(x,y,90*size,90*size,'255,205,70',.95);blob(x,y,15*size,'#fffbe6');for(let k=0;k<4;k++)zap(x,y,80*size,k*1.6+p*9,k+(t*40|0),.85,6)}
const contractionAt=t=>clamp(.18*spring(t-TC.sig-1.25,11,.55)+.82*spring(t-TC.con,9,.62),0,1.06);
function section(t){
  const c=contractionAt(t),g=geo(c);
  put(AIR);
  // cold air rolling over the surface
  {const r=rng(61),a=1-.45*seg(t,TC.con,TC.con+1.5);for(let i=0;i<40;i++){const x=(((r()*1700+t*(240+r()*360))%1700)+1700)%1700-320,y=40+r()*500,l=80+r()*190;
    path([[x,y],[x+l*.33,y-12,x+l*.66,y+12,x+l,y-3]],false);stroke(`rgba(206,234,255,${(.12+r()*.3)*a})`,2+r()*5)}
   for(let i=0;i<70;i++){const x=(((r()*1600+t*(150+r()*300))%1600)+1600)%1600-260,y=20+r()*560+Math.sin(t*2+i)*14;blob(x,y,1.6+r()*4,`rgba(232,247,255,${(.35+r()*.45)*a})`)}}
  ctx.save();below(c,60);ctx.clip();put(DEEP);ctx.restore();
  for(const p of[V_A])tube(p,44,'a');tube(V_V,58,'v');flow(V_A,t,19,16,.07);
  for(const[x,s]of LOOPS){const top=surfY(x,c)+150;const up=bz([x-34,1420],[x-110,1190],[x+50,960],[x,top],30),dn=bz([x,top],[x+100,940],[x-50,1180],[x+36,1450],30);tube(up,12,'a');tube(dn,14,'v');flow(up,t+s*.13,5,8,.16)}
  sideFollicle(-30,600,c*.9,t);sideFollicle(1215,430,c*.9,t);
  epidermis(c);
  // gold sympathetic and sensory nerves
  tube(NERVE,40,'n');tube(SENSE,18,'n');
  for(const[dx,dy]of[[-52,-34],[6,-52],[52,-26]]){const e=[985+dx,735+dy*.9];tube(bz([985,735],[985+dx*.3,735],[e[0],e[1]+18],e,10),9,'n');blob(e[0],e[1],9,'#ffe58a')}
  gland(g);follicle(g,c);const mp=muscle(g,c);
  // sympathetic endings resting on the muscle
  const hub=[800,1190],ends=[.28,.52,.76].map((u,i)=>{const m=along(mp,u),b=bz(hub,[hub[0]-40-i*10,hub[1]-40],[m[0]+60,m[1]+150],[m[0]+6,m[1]+40],26);tube(b,16,'n');
    for(const k of[.7,.84]){const q=along(b,k);blob(q[0],q[1],13,rad(q[0]-4,q[1]-4,1,15,['#fff6c0','#f0b823','#8a5a06']))}const e=along(b,1);blob(e[0],e[1],19,rad(e[0]-6,e[1]-7,2,22,['#fff8c8','#f3bd27','#8a5a06']));return{b,e,m}});
  ctx.save();ctx.globalCompositeOperation='lighter';
  // 1) cold sensed at the surface  2) message in along the sensory fibre  3) reflex out along the sympathetic fibre
  {const s=t-TC.cold;if(s>0&&s<1.4)for(let i=0;i<3;i++){const k=s*1.5-i*.3;if(k>0&&k<1){E(985,705,30+k*110,22+k*80);stroke(`rgba(150,210,255,${(1-k)*.9})`,9*(1-k)+2)}}}
  const SENSE_IN=[...SENSE].reverse();
  pulseOn(SENSE_IN,t,TC.cold+.15,.7,.8);pulseOn(SENSE_IN,t,TC.cold+.55,.7,.8);
  pulseOn(NERVE,t,TC.sig,.75,1.15);
  for(const f of[TC.sig,TC.con-.75,TC.con-.15,TC.con+.75]){if(f!==TC.sig)pulseOn(NERVE,t,f,.6,1.05);const s=f===TC.sig?f+.75:f+.6;
    ends.forEach(({b,e,m},i)=>{pulseOn(b,t,s,.38,.6);const q=(t-s-.34)/.3;if(q>0&&q<1){const r=rng(i*17+(f*10|0));for(let k=0;k<12;k++){const v=clamp(q*1.4-r()*.4);blob(lerp(e[0],m[0],v)+(r()-.5)*56,lerp(e[1],m[1],v)+(r()-.5)*22,5,`rgba(255,252,214,${1-q})`)}soft(m[0],m[1],70,60,'255,190,80',.55*Math.sin(Math.PI*q))}})}
  ctx.restore();
  // motes in the tissue
  {const r=rng(77);for(let i=0;i<70;i++){const x=-100+r()*1280+Math.sin(t*(.6+r())+i)*22,y=780+((r()*1200-t*(14+r()*30))%1200+1200)%1200;blob(x,y,1.5+r()*3.5,`rgba(255,226,196,${.22+r()*.4})`)}}
}
function sectionCam(t){
  const k=keys([[2.6,PX,660,1.55],[3.9,540,900,1.0],[TC.arr-1.4,540,900,1.04],[TC.arr+.5,600,900,1.38],[TC.cold-.2,620,870,1.3],[TC.cold+.5,760,770,1.6],[TC.sig-.2,720,900,1.28],[TC.sig+.8,640,1030,1.38],[TC.con-.5,560,920,1.45],[TC.con+.5,510,870,1.5],[TC.con+2.1,530,760,1.12],[TC.out+1,535,750,1.16]],t);
  return{x:k[0],y:k[1],z:k[2]}}
function drawSection(t){const m=sectionCam(t);ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#7a2a30';ctx.fillRect(0,0,W,H);
  ctx.setTransform(m.z,0,0,m.z,540-m.x*m.z,880-m.y*m.z);section(t);ctx.setTransform(1,0,0,1,0,0)}
