"use strict";
/* ---------- the manoeuvre (bicycle model, rear-axle reference, reversing on two arcs) ---------- */
const RAD=3.8,TH=Math.PI/4,ARC=RAD*TH,XE=-2.25,X0=XE+2*RAD*Math.sin(TH),Y0=1.15+2*RAD*(1-Math.cos(TH)),FWD=.6;
function rear(d){if(d<=ARC){const a=d/RAD;return[X0-RAD*Math.sin(a),Y0-RAD*(1-Math.cos(a)),a]}
  if(d<=2*ARC){const b=(2*ARC-d)/RAD;return[XE+RAD*Math.sin(b),1.15+RAD*(1-Math.cos(b)),b]}
  return[XE+Math.min(FWD,d-2*ARC),1.15,0]}
const END=2*ARC+FWD;
function ego(d){const[x,y,h]=rear(d);return carFrame(x+1.45*Math.cos(h),y+1.45*Math.sin(h),h)}
const PARKED=[{F:carFrame(5.65,1.12,0),paint:[62,92,128],x0:3.3,x1:8.0},{F:carFrame(-5.65,1.12,0),paint:[92,96,108],x0:-8.0,x1:-3.3},{F:carFrame(11.9,1.12,0),paint:[70,74,84]},{F:carFrame(-12.1,1.12,0),paint:[52,108,104]},{F:carFrame(-6.2,9.6,Math.PI),paint:[190,150,70]},{F:carFrame(1.4,9.6,Math.PI),paint:[84,88,100]},{F:carFrame(8.6,9.6,Math.PI),paint:[58,100,142]}];
/* distance travelled, time keyed to the voice */
const DKEY=[[0,2.2],[2.4,3.35],[5.3,4.5],[8.4,4.65],[15.2,4.85],[19,5.35],[22.1,5.97],[23.35,END]];
function dist(t){let i=0;while(i<DKEY.length-2&&t>=DKEY[i+1][0])i++;const[a,x]=DKEY[i],[b,y]=DKEY[i+1],u=clamp((t-a)/(b-a));return lerp(x,y,lerp(u,u*u*(3-2*u),.6))}
function steerAt(d){const m=37.4*Math.PI/180;return d<ARC?lerp(-m,m,ease(seg(d,ARC-.2,ARC+.2))):m*(1-ease(seg(d,2*ARC-.25,2*ARC+.05)))}

/* ---------- static street ---------- */
const specks=(()=>{const r=rng(5);return[...Array(2600).keys()].map(()=>[-18+r()*38,.05+r()*11,r()])})();
function ground(t){
  ctx.fillStyle=lg(0,0,0,H,['#1b2b45','#24344c','#101a2a']);ctx.fillRect(0,0,W,H);
  poly([[-60,-30,0],[60,-30,0],[60,40,0],[-60,40,0]],'#2b3442');
  for(const[x,y,v]of specks){const p=[x,y,.001],c=toCam(p);if(c[2]<1)continue;const[sx,sy]=scr(c);if(sx<-20||sx>W+20||sy<-20||sy>H+20)continue;const q=CAM.f/c[2]*(.012+v*.022);blob(sx,sy,q,v>.55?'rgba(150,168,190,.28)':'rgba(4,8,14,.4)')}
  /* wet reflections of street light */
  for(const x of[-9,1,11]){const c=toCam([x,3.5,0]);if(c[2]>1){const[sx,sy]=scr(c);soft(sx,sy,ppmAt([x,3.5,0])*3.4,ppmAt([x,3.5,0])*2.1,'255,196,120',.2)}}
  /* lane lines */
  for(let x=-30;x<34;x+=3.2)poly([[x,5.55,.003],[x+1.8,5.55,.003],[x+1.8,5.69,.003],[x,5.69,.003]],'rgba(236,240,248,.75)');
  for(const x of[-8.6,-3.15,3.05,8.6])poly([[x,.05,.003],[x+.11,.05,.003],[x+.11,2.3,.003],[x,2.3,.003]],'rgba(236,240,248,.6)');
  /* manholes, cracks, fallen leaves */
  for(const[mx,my]of[[-4.6,4.3],[3.9,7.3],[9.8,4.0]]){const ring=r=>[...Array(20).keys()].map(i=>[mx+Math.cos(i/20*TAU)*r,my+Math.sin(i/20*TAU)*r,.004]);
    poly(ring(.46),'#1d2430','rgba(150,166,190,.55)',3);poly(ring(.3),'#333d4c');for(let k=-2;k<=2;k++)line3([[mx-.3,my+k*.11,.006],[mx+.3,my+k*.11,.006]],'rgba(10,14,20,.8)',2.5)}
  const lr=rng(44);for(let i=0;i<14;i++){let x=-12+lr()*24,y=2.5+lr()*8;const pts=[[x,y,.004]];for(let k=0;k<5;k++){x+=(lr()-.4)*.8;y+=(lr()-.5)*.5;pts.push([x,y,.004])}line3(pts,'rgba(8,12,18,.55)',2.2)}
  for(let i=0;i<150;i++){const x=-14+lr()*28,y=.1+Math.pow(lr(),2)*9,a=lr()*TAU,q=.07+lr()*.07;poly([[x+Math.cos(a)*q,y+Math.sin(a)*q,.006],[x-Math.sin(a)*q*.5,y+Math.cos(a)*q*.5,.006],[x-Math.cos(a)*q,y-Math.sin(a)*q,.006],[x+Math.sin(a)*q*.5,y-Math.cos(a)*q*.5,.006]],['#a8702c','#8c4a24','#b89a3e'][i%3])}
  /* opposite kerb */
  poly([[-60,10.6,.14],[60,10.6,.14],[60,16,.14],[-60,16,.14]],'#5d6675');
  /* sidewalk and kerb */
  poly([[-60,-4.4,.16],[60,-4.4,.16],[60,-.05,.16],[-60,-.05,.16]],'#77808e');
  for(let x=-30;x<34;x+=1.1)line3([[x,-4.4,.161],[x,-.3,.161]],'rgba(40,46,58,.55)',1.6);
  for(const y of[-3.2,-2.1,-1.1])line3([[-32,y,.161],[0,y,.161],[34,y,.161]],'rgba(40,46,58,.5)',1.6);
  poly([[-60,0,0],[60,0,0],[60,0,.16],[-60,0,.16]],'#596272');
  poly([[-60,-.28,.162],[60,-.28,.162],[60,0,.162],[-60,0,.162]],'#c3cad6');
}
function buildings(){
  const r=rng(12);let x=-26;const list=[];while(x<28){const w=3.6+r()*3;list.push([x,w,5+r()*5,[[132,84,72],[92,106,128],[150,128,104],[78,88,104]][r()*4|0],r()]);x+=w}
  list.sort((a,b)=>toCam([b[0]+b[1]/2,-5.6,2])[2]-toCam([a[0]+a[1]/2,-5.6,2])[2]);
  for(const[x,w,h,rgb,s]of list){drawFaces(box(x,x+w-.08,-8,-4.4,0,h,rgb));
    const r2=rng(Math.floor(s*1e6));for(let z=2.3;z<h-.9;z+=1.45)for(let u=x+.4;u<x+w-1;u+=1.15){const lit=r2()>.55;poly([[u,-4.38,z],[u+.7,-4.38,z],[u+.7,-4.38,z+.9],[u,-4.38,z+.9]],lit?'#ffd58a':'#27384f','rgba(20,24,34,.8)',2)}
    poly([[x+.35,-4.38,.2],[x+w-.45,-4.38,.2],[x+w-.45,-4.38,1.75],[x+.35,-4.38,1.75]],'#1f3350','#0f1826',3);
    for(let u=x+.5;u<x+w-.9;u+=.9)poly([[u,-4.37,.3],[u+.75,-4.37,.3],[u+.75,-4.37,1.6],[u,-4.37,1.6]],'rgba(255,200,120,.45)');
    poly([[x+.2,-4.4,2.0],[x+w-.3,-4.4,2.0],[x+w-.3,-3.6,1.85],[x+.2,-3.6,1.85]],s>.5?'#b4453c':'#2f7d74','rgba(0,0,0,.4)',2)}
}
const PROPS=[[-9.5,-1.4,'tree'],[-2.6,-.75,'lamp'],[4.2,-1.5,'tree'],[9.5,-.75,'lamp'],[14,-1.4,'tree'],[-15,-.75,'lamp']];
function prop([x,y,k],t){
  if(k==='tree'){drawFaces(box(x-.11,x+.11,y-.11,y+.11,.16,1.9,[96,68,48]));const r=rng(x*97|0);
    const bl=[...Array(34).keys()].map(()=>[x+(r()-.5)*2,y+(r()-.5)*1.6,2.2+r()*1.4,.32+r()*.3,r()]);bl.sort((a,b)=>toCam(b.slice(0,3))[2]-toCam(a.slice(0,3))[2]);
    for(const[a,b,c,q,s]of bl){const p=[a+Math.sin(t*1.2+s*9)*.03,b,c],cc=toCam(p);if(cc[2]<1)continue;const[sx,sy]=scr(cc),R=CAM.f/cc[2]*q;blob(sx,sy,R,rad(sx-R*.3,sy-R*.4,R*.1,R,['#7fc07a','#3f8254','#1f4a3a']))}}
  else{line3([[x,y,.16],[x,y,3.6],[x,y+.8,3.8]],'#18202e',.11*ppmAt([x,y,2]));line3([[x,y,.16],[x,y,3.6]],'rgba(160,180,210,.5)',.025*ppmAt([x,y,2]));
    const c=toCam([x,y+.85,3.75]);if(c[2]>1){const[sx,sy]=scr(c),R=CAM.f/c[2];soft(sx,sy,R*1.1,R*1.1,'255,214,140',.55);blob(sx,sy,R*.13,'#fff2cc')}}
}
function rain(t){const r=rng(9);ctx.save();for(let i=0;i<90;i++){const x=(r()*1200-60+t*14)%1200-40,y=((r()*2100+t*(160+r()*220))%2100)-90,z=1+r()*2.4;blob(x,y,z,`rgba(210,228,255,${.1+r()*.22})`)}ctx.restore()}

/* ---------- sensors, waves, point cloud, internals ---------- */
const SENS=[...[-.72,-.42,-.14,.14,.42,.72].map(y=>[2.36-Math.abs(y)*.12,y,.55,Math.atan2(y*.7,1)]),...[-.72,-.42,-.14,.14,.42,.72].map(y=>[-2.36+Math.abs(y)*.12,y,.6,Math.PI-Math.atan2(y*.7,1)])];
/* first hit of a ground-plane ray against neighbour cars or the kerb */
function cast(o,dx,dy){let best=4;if(dy<-1e-4){const k=-o[1]/dy;if(k>0&&k<best)best=k}
  for(const c of PARKED.slice(0,2)){let a=0,b=best;for(const[p,d,lo,hi]of[[o[0],dx,c.x0,c.x1],[o[1],dy,.2,2.04]]){if(Math.abs(d)<1e-5){if(p<lo||p>hi)a=1e9;continue}let u=(lo-p)/d,v=(hi-p)/d;if(u>v)[u,v]=[v,u];a=Math.max(a,u);b=Math.min(b,v)}if(a<=b&&a<best)best=a}
  return best}
function waves(t,F,a){if(a<=0)return;
  SENS.forEach(([lx,ly,lz,dir],i)=>{const o=F.w(lx,ly,lz),h=F.h+dir,hit=cast(o,Math.cos(h),Math.sin(h));
    for(let k=0;k<2;k++){const u=((t*1.35+k*.5+(i%3)*.07)%1),out=u<.55,q=out?u/.55*hit:hit-(u-.55)/.45*hit;
      const pts=[];for(let j=-5;j<=5;j++){const an=(out?h:h)+j*.052,rr=Math.max(.02,q);pts.push([o[0]+Math.cos(an)*rr,o[1]+Math.sin(an)*rr,lz])}
      if(hit<3.9||out){line3(pts,out?`rgba(80,226,255,${a*(1-u*.6)*.3})`:`rgba(255,196,80,${a*.28})`,17);line3(pts,out?`rgba(160,242,255,${a*(1-u*.5)})`:`rgba(255,214,120,${a*.95})`,out?6:5)}
      if(out&&u>.45&&hit<3.9){const[sx,sy]=P([o[0]+Math.cos(h)*hit,o[1]+Math.sin(h)*hit,lz]);soft(sx,sy,26,26,'255,214,120',a*.8)}}})}
function cones(t,F,a){if(a<=0)return;
  for(const[lx,ly,dir]of[[2.3,0,0],[-2.3,0,Math.PI],[.9,1.08,Math.PI/2],[.9,-1.08,-Math.PI/2]]){const o=F.w(lx,ly,0),h=F.h+dir,arc=[[o[0],o[1],.02]];
    for(let j=-6;j<=6;j++){const an=h+j*.09,d=Math.min(3.4,cast([o[0],o[1]],Math.cos(an),Math.sin(an)));arc.push([o[0]+Math.cos(an)*d,o[1]+Math.sin(an)*d,.02])}
    poly(arc,`rgba(150,120,255,${a*.17})`,`rgba(196,176,255,${a*.55})`,2)
    const s=(t*.8+lx)%1;line3(arc.slice(1).map(q=>[lerp(o[0],q[0],s),lerp(o[1],q[1],s),.03]),`rgba(216,200,255,${a*.6*(1-s)})`,3)}}
const CLOUD=(()=>{const r=rng(31),pts=[];for(const c of PARKED.slice(0,2)){const front=c.x0>0;for(let i=0;i<520;i++){const face=r()<.45;let x,y,z=.3+r()*1.0;
      if(face){x=front?c.x0+.05:c.x1-.05;y=.22+r()*1.8}else{x=front?c.x0+r()*3.4:c.x1-r()*3.4;y=2.07}pts.push([x,y,z,r()])}}
  for(let i=0;i<420;i++)pts.push([-3.6+r()*7.2,0.01,r()*.17,r()]);return pts})();
function cloud(t,a){const grow=seg(t,9.3,19.5);if(a<=0||grow<=0)return;
  for(const[x,y,z,s]of CLOUD){const age=grow-s*.9;if(age<0)continue;const c=toCam([x,y,z]);if(c[2]<1)continue;const[sx,sy]=scr(c),R=CAM.f/c[2]*.022*(1+1.6*Math.max(0,1-age*14))*(1+.25*Math.sin(t*6+s*40));
    ctx.fillStyle=`rgba(${Math.round(60+z*150)},${Math.round(255-z*70)},${Math.round(170+z*70)},${a})`;ctx.fillRect(sx-R,sy-R,R*2,R*2)}}
const COMP=[.1,0,.55];
const CABLES={steer:[COMP,[.9,0,.45],[1.45,0,.42]],fl:[COMP,[.9,.6,.4],[1.45,.7,.36]],fr:[COMP,[.9,-.6,.4],[1.45,-.7,.36]],rl:[COMP,[-.9,.6,.4],[-1.45,.7,.36]],rr:[COMP,[-.9,-.6,.4],[-1.45,-.7,.36]],
  sf:[[2.28,0,.55],[1.6,.3,.5],COMP],sr:[[-2.28,0,.6],[-1.6,-.3,.5],COMP]};
function along(p,u){const n=p.length-1,i=Math.min(n-1,u*n|0),f=u*n-i;return add(p[i],mul(sub(p[i+1],p[i]),f))}
function internals(t,F,a){if(a<=0)return;ctx.save();ctx.globalAlpha=a;
  const W3=p=>F.w(...p),lbox=(x0,x1,y0,y1,z0,z1,rgb)=>box(x0,x1,y0,y1,z0,z1,rgb,{gloss:.5,line:'rgba(190,230,255,.55)'}).map(f=>{f.p=f.p.map(W3);f.n=normal(f.p,F.w((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));return f});
  const faces=[];for(let i=0;i<6;i++)faces.push(...lbox(-1.02+i*.34,-1.02+i*.34+.3,-.66,.66,.25,.37,[40,120,150]));
  drawFaces(faces);
  /* steering rack, tie rods, electric motor */
  const px=ppmAt(F.w(1.45,0,.4));line3([W3([1.45,-.72,.42]),W3([1.45,.72,.42])],'#8a97a8',.1*px);line3([W3([1.45,-.72,.45]),W3([1.45,.72,.45])],'#eef4ff',.025*px);
  drawFaces(lbox(1.34,1.62,.1,.42,.36,.62,[240,150,50]));
  const spin=dist(t)*30;for(let i=0;i<8;i++){const q=spin+i/8*TAU;line3([W3([1.48,.26,.63]),W3([1.48+Math.cos(q)*.14,.26+Math.sin(q)*.14,.63])],'#fff0d0',3)}
  line3([W3([1.48,.26,.6]),W3([1.0,.3,.8]),W3([.45,.38,1.0])],'#c9d3e0',.05*px);
  /* steering wheel inside the cabin */
  const sw=-steerAt(dist(t))*13,ring=[];for(let i=0;i<=28;i++){const q=i/28*TAU;ring.push(W3([.45-Math.sin(q)*.07,.38+Math.cos(q)*.2,1.0+Math.sin(q)*.18]))}line3(ring,'#10161f',.075*px);line3(ring,'#8fd8ff',.02*px);
  for(const k of[0,TAU/3,2*TAU/3])line3([W3([.45,.38,1.0]),W3([.45-Math.sin(k+sw)*.07,.38+Math.cos(k+sw)*.2,1.0+Math.sin(k+sw)*.18])],'#cfeeff',.03*px);
  /* brakes */
  const braking=win(t,22.2,24.4,.2)+.6*win(t,4.6,5.6,.2);
  for(const x of[-1.45,1.45])for(const s of[-.76,.76]){const c=P(F.w(x,s,.36)),q=ppmAt(F.w(x,s,.36));blob(c[0],c[1],q*.17,rad(c[0]-q*.05,c[1]-q*.05,1,q*.17,['#f4f8ff','#7d8a9c','#323b4a']));
    blob(c[0]+q*.09,c[1]-q*.06,q*.075,braking>0?'#ff6a3d':'#c2483a');if(braking>0)soft(c[0],c[1],q*.55,q*.55,'255,110,60',braking*.8)}
  /* cables and data */
  for(const[k,p]of Object.entries(CABLES)){const pts=p.map(W3),inward=k[0]==='s'&&k!=='steer',active=inward?seg(t,9.6,10.2):seg(t,20.4,21.0);
    line3(pts,'rgba(20,30,50,.9)',.055*px);line3(pts,inward?'#48d8ff':'#ffc44d',.022*px);
    if(active>0)for(let i=0;i<3;i++){const c=P(along(pts,(t*1.5+i/3)%1));soft(c[0],c[1],24,24,inward?'120,230,255':'255,214,100',active);blob(c[0],c[1],6,'#fff')}}
  /* computer */
  drawFaces(lbox(-.14,.36,-.26,.26,.45,.66,[50,90,200]));
  const cc=P(F.w(.1,0,.68)),beat=.55+.45*Math.sin(t*9)*seg(t,15.3,16);soft(cc[0],cc[1],px*.7,px*.7,'90,200,255',.5*beat);
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){const c=P(F.w(-.09+i*.1,-.2+j*.1,.665));blob(c[0],c[1],px*.022,Math.sin(t*13+i*3+j*7)>.2?'#dff6ff':'#2a5ab0')}
  /* sensors on the bumpers, cameras */
  for(const[lx,ly,lz]of SENS){const c=P(F.w(lx,ly,lz)),q=ppmAt(F.w(lx,ly,lz));blob(c[0],c[1],q*.075,'#0c1420');blob(c[0],c[1],q*.05,'#6fe8ff');soft(c[0],c[1],q*.2,q*.2,'110,232,255',.6+.4*Math.sin(t*14+ly*9))}
  for(const l of[[2.3,0,.75],[-2.3,0,.92],[.9,1.08,1.04],[.9,-1.08,1.04]]){const c=P(F.w(...l)),q=ppmAt(F.w(...l));blob(c[0],c[1],q*.085,'#171026');blob(c[0],c[1],q*.055,'#b49bff');blob(c[0]-q*.02,c[1]-q*.02,q*.018,'#fff')}
  ctx.restore()}
/* glowing clearance between bumpers */
function gaps(t,F){const a=Math.max(win(t,3.5,8.0,.3),seg(t,22.6,23.2)*(1-seg(t,23.9,24.1)));if(a<=0)return;
  const corner=(lx,ly)=>F.w(lx,ly,.5);
  for(const[lx,px]of[[2.3,3.32],[-2.3,-3.32]]){const c=[corner(lx,-.8),corner(lx,.8)].reduce((b,q)=>Math.abs(q[0]-px)<Math.abs(b[0]-px)?q:b);
    const to=[px,clamp(c[1],.35,1.95),.5],d=Math.hypot(c[0]-to[0],c[1]-to[1]);if(d>2.2)continue;const col=d<.55?'255,176,60':'92,255,160';
    line3([c,to],`rgba(${col},${a*.35})`,22);line3([c,to],`rgba(${col},${a})`,7);
    for(const q of[c,to]){const s=P(q);soft(s[0],s[1],40,40,col,a);blob(s[0],s[1],9,`rgba(255,255,255,${a})`)}}}

/* ---------- exterior frame ---------- */
/* camera keys: t, tx, ty, az, pitch, px-per-metre */
const CKEY=[[1.7,1.6,2.0,160,30,235],[3.0,.4,1.8,146,46,150],[4.2,1.9,1.7,138,52,178],[5.8,2.2,1.6,122,56,215],[6.8,-2.1,1.6,152,58,205],[8.1,-1.0,1.7,140,50,200],
  [9.3,-.1,1.8,128,52,158],[11.0,-1.7,1.4,142,54,168],[12.6,.4,1.7,115,60,135],[14.6,1.0,1.5,132,55,158],[16.2,0,1.8,138,60,240],[18.2,-.2,1.6,148,62,185],[19.8,-.3,1.3,128,56,138],
  [20.8,1.0,1.3,120,52,228],[22.2,-.9,1.2,140,54,200],[23.4,0,1.2,118,48,150],[24.5,.2,1.2,112,46,162]];
function exterior(t){
  const k=keys(CKEY,t),F=ego(dist(t)),follow=1-seg(t,19,20);
  const dr=Math.sin(t*1.3)*.06;orbit(lerp(k[0],F.x+k[0]*.25,follow*.5),lerp(k[1],F.y,follow*.35),.55,k[2]+Math.sin(t*.7)*2,k[3],k[4]*(1+.015*Math.sin(t*2.1)));
  const x=ease(seg(t,8.15,8.9))*(1-ease(seg(t,22.3,22.9))),alpha=1-.84*x;
  ground(t);buildings();
  cloud(t,x*.95+(1-x)*.0);cones(t,F,x*win(t,12.3,22.6,.5));
  const actors=[...PARKED.map(c=>({d:toCam(c.F.w(0,0,.7))[2],f:()=>{shadow(c.F);car(c.F,{paint:c.paint})}})),
    ...PROPS.map(p=>({d:toCam([p[0],p[1],1.2])[2],f:()=>prop(p,t)}))];
  const egoItem={d:toCam(F.w(0,0,.7))[2],f:()=>{shadow(F);const d=dist(t),st=steerAt(d);
      if(x>.01){internals(t,F,x);car(F,{paint:[214,48,56],steer:st,roll:-d/.36,alpha});
        ctx.save();ctx.globalAlpha=x;for(const[a,b]of[[0,1],[-2,-2]]){}
        for(const s of[-.95,.95])line3(ST.map(q=>F.w(q[0],Math.sign(s)*q[1],q[3])),'rgba(150,230,255,.85)',2.5);
        line3(ST.map(q=>F.w(q[0],0,Math.max(q[3],q[4])+.04)),'rgba(150,230,255,.7)',2.5);ctx.restore();internals(t,F,x*.55)}
      else car(F,{paint:[214,48,56],steer:st,roll:-d/.36})}};
  actors.push(egoItem);actors.sort((a,b)=>b.d-a.d);for(const a of actors)a.f();
  cloud(t,x*.45);waves(t,F,x*seg(t,9.2,9.8));gaps(t,F);rain(t);
}

/* ---------- cockpit (first and last moments) ---------- */
function wheelAngle(t){return keys([[0,2.6],[.55,-1.0],[1.15,-5.4],[1.8,-7.6],[2.6,-8.2]],t)[0]}
function hand(x,y,s,ang){ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.scale(s,1);
  path([[-70,330],[-66,120],[66,120],[96,330]]);fill(lg(-70,0,96,0,['#1f3150','#3c5a86','#1a2942']));
  path([[-60,130],[-74,50,-70,-20,-48,-70],[-34,-112,30,-118,52,-78],[70,-40,70,0,64,40],[92,20,128,36,112,66],[96,96,70,104,60,132]]);
  ctx.save();ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=30;fill(lg(-70,-100,100,130,['#ffd9ba','#f2b492','#c97d62','#8e4c3c']));ctx.restore();
  for(const u of[-22,6,32]){path([[u,-104+Math.abs(u)*.3],[u+3,-70,u+4,-44,u+4,-22]],false);stroke('rgba(130,62,48,.5)',5)}
  soft(-30,-30,44,60,'255,232,214',.55);ctx.restore()}
function cockpit(t){
  const F=ego(5.55),eye=F.w(-.05,.36,1.36),tg=F.w(3.6,-.35,.62);
  lookAt(eye,tg,1250,540,600);ctx.setTransform(1,0,0,1,0,0);
  ground(t);buildings();const actors=[...PARKED.map(c=>({d:toCam(c.F.w(0,0,.7))[2],f:()=>{shadow(c.F);car(c.F,{paint:c.paint})}})),...PROPS.map(p=>({d:toCam([p[0],p[1],1.2])[2],f:()=>prop(p,t)}))];
  actors.filter(a=>a.d>1).sort((a,b)=>b.d-a.d).forEach(a=>a.f());rain(t);
  /* own bonnet */
  path([[-40,1000],[220,880,800,860,1120,960],[1120,1120],[-40,1120]]);fill(lg(0,880,0,1100,['#ff7a70','#d63038','#6e121c']));
  path([[60,985],[320,905,700,890,1040,960]],false);stroke('rgba(255,224,220,.6)',9);
  /* roof, pillars */
  path([[-40,-40],[1120,-40],[1120,250],[860,150,260,150,-40,250]]);fill(lg(0,-40,0,250,['#0b0f16','#1b2331']));
  for(const[a,b]of[[-40,1],[1120,-1]]){path([[a,-40],[a+b*190,170],[a+b*70,1060],[a,1080]]);fill(lg(a,0,a+b*200,0,['#080b11','#2b3547','#10151f']));path([[a+b*186,180],[a+b*72,1040]],false);stroke('rgba(150,176,214,.4)',6)}
  path([[380,120],[700,120],[680,215,400,215,380,120]]);fill(lg(0,120,0,210,['#05080d','#232d40']));
  /* dashboard */
  path([[-40,1050],[240,975,860,975,1120,1050],[1120,1960],[-40,1960]]);fill(lg(0,975,0,1900,['#465470','#222b3d','#10151f','#090c12']));
  path([[-40,1056],[240,981,860,981,1120,1056]],false);stroke('rgba(178,204,242,.65)',9);
  for(let i=0;i<9;i++){path([[-40,1095+i*9],[240,1022+i*9,860,1022+i*9,1120,1095+i*9]],false);stroke('rgba(160,184,224,.07)',3)}
  /* centre display: live parking-sensor picture */
  ctx.save();ctx.translate(880,1250);ctx.shadowColor='rgba(80,200,255,.5)';ctx.shadowBlur=40;ctx.beginPath();ctx.roundRect(-170,-190,340,410,34);fill(lg(0,-190,0,220,['#14263f','#081220']));ctx.shadowBlur=0;stroke('#55657f',8);
  ctx.beginPath();ctx.roundRect(-48,-96,96,200,38);fill(lg(-48,0,48,0,['#8c1a24','#ff5a5f','#8c1a24']));ctx.beginPath();ctx.roundRect(-34,-44,68,92,18);fill('#22344f');
  const beat=(t*5)%1;for(const s of[-1,1])for(let i=0;i<3;i++){ctx.beginPath();const cy=s*108,rr=28+i*27,a0=s>0?.2*Math.PI:1.2*Math.PI;ctx.arc(0,cy,rr,a0,a0+.6*Math.PI);stroke(['#ff5a46','#ffb53d','#5cf08c'][i].concat(beat<.5||i>0?'':'55'),13)}ctx.restore();
  /* steering wheel */
  const cx=425,cy=1420,R=405,ky=.86,ang=wheelAngle(t),spinning=clamp(Math.abs(wheelAngle(t+.02)-wheelAngle(t-.02))*6);
  ctx.save();ctx.translate(cx,cy);ctx.scale(1,ky);
  ctx.shadowColor='rgba(0,0,0,.7)';ctx.shadowBlur=60;ctx.shadowOffsetY=45;E(0,0,R,R);stroke('#10141c',96);ctx.shadowColor='transparent';
  E(0,0,R,R);stroke(lg(-R,-R,R,R,['#8f9fbd','#333d52','#151a25','#46526b']),88);E(0,0,R+22,R+22);stroke('rgba(200,220,255,.35)',9);E(0,0,R-34,R-34);stroke('rgba(0,0,0,.45)',8);
  ctx.rotate(ang);
  ctx.beginPath();ctx.arc(0,0,R,-Math.PI/2-.13,-Math.PI/2+.13);stroke('#38BDF8',92);
  for(const a of[0,Math.PI,Math.PI/2]){ctx.save();ctx.rotate(a);path([[80,-56],[R-30,-36],[R-30,36],[80,62]]);fill(lg(0,-56,0,62,['#aab8d2','#4b566e','#222938']));ctx.restore()}
  E(0,0,128,128);fill(rad(-40,-50,8,150,['#93a2c0','#39445b','#151b27']));E(0,0,128,128);stroke('rgba(190,214,255,.5)',6);E(0,0,42,42);stroke('#dbe7fb',11);
  if(spinning>.1){for(let i=0;i<6;i++){ctx.beginPath();ctx.arc(0,0,R+78+(i%2)*24,i*TAU/6,i*TAU/6+.6*spinning);stroke(`rgba(120,220,255,${spinning*.8})`,9)}}
  ctx.restore();
  /* hands lifted clear of the rim */
  const lift=Math.sin(t*3)*8;hand(120,1790+lift,1,.35);hand(880,1800-lift,-1,-.35);
}

/* ---------- compose ---------- */
const off=document.createElement('canvas');off.width=W;off.height=H;
function inOff(fn){const m=ctx;ctx=off.getContext('2d');ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;fn();ctx=m}
function zoomCockpit(t,u,a){inOff(()=>cockpit(t));const s=1+1.3*u;ctx.save();ctx.globalAlpha=a;ctx.translate(540,520);ctx.scale(s,s);ctx.translate(-540,-520);ctx.drawImage(off,0,0);ctx.restore()}
window.render=function(t){
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
  if(t<1.75){const k=1.025+.02*Math.sin(t*2)+.03*seg(t,0,1.75);ctx.save();ctx.translate(540,900);ctx.scale(k,k);ctx.translate(-540,-900);cockpit(t);ctx.restore()}
  else{exterior(t);
    if(t<2.6){const u=ease(seg(t,1.75,2.6));zoomCockpit(t,u,1-u)}
    const back=ease(seg(t,DUR-.45,DUR));if(back>0)zoomCockpit(0,1-back,back)}
  ctx.setTransform(1,0,0,1,0,0);
  const v=ctx.createRadialGradient(540,860,500,540,960,1350);v.addColorStop(0,'rgba(0,6,20,0)');v.addColorStop(1,'rgba(0,6,20,.55)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
  captions(t);
};
window.EVENTS=(()=>{const e=[{t:0,type:'servo',dur:2.3,g:-18}];
  for(const[a,b,step]of[[0.05,2.4,.42],[2.6,4.3,.34],[4.35,5.6,.17],[5.65,7.9,.34]])for(let t=a;t<b;t+=step)e.push({t:+t.toFixed(3),type:'beep',dur:.09,g:-22});
  e.push({t:1.75,type:'whoosh',dur:.85,g:-12},{t:3.0,type:'motor',dur:4.8,g:-18},{t:4.9,type:'click',dur:.25,g:-12},{t:8.15,type:'whoosh',dur:.9,g:-9});
  for(let t=9.35;t<15;t+=.74)e.push({t:+t.toFixed(3),type:'ping',dur:.5,g:-12});
  e.push({t:12.45,type:'chime',dur:.6,g:-16},{t:15.3,type:'chime',dur:.6,g:-13},{t:15.6,type:'motor',dur:7,g:-17},{t:20.55,type:'servo',dur:2.0,g:-11},{t:22.3,type:'whoosh',dur:.7,g:-12},
    {t:22.45,type:'click',dur:.25,g:-9},{t:23.3,type:'click',dur:.3,g:-9},{t:23.35,type:'chime',dur:.8,g:-10},{t:23.95,type:'servo',dur:.45,g:-13});
  return e.sort((a,b)=>a.t-b.t)})();
window.setWords=setWords;
