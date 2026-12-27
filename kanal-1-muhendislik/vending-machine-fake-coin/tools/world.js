"use strict";
/* Tiny painter's-algorithm 3D on the 2D canvas. World: x along the street, y from the curb (0)
   into the road, z up. Metres. */
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],
 dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>mul(a,1/(Math.hypot(...a)||1));
let CAM;
function lookAt(pos,target,f,cx=540,cy=820){const F=unit(sub(target,pos)),R=unit(cross(F,[0,0,1])),U=cross(R,F);CAM={pos,F,R,U,f,cx,cy}}
/* orbit camera: ppm = pixels per metre at the target */
function orbit(tx,ty,tz,az,pitch,ppm,dist=26){const a=az*Math.PI/180,p=pitch*Math.PI/180,t=[tx,ty,tz];
  lookAt(add(t,mul([Math.cos(p)*Math.cos(a),Math.cos(p)*Math.sin(a),Math.sin(p)],dist)),t,ppm*dist)}
const toCam=p=>{const d=sub(p,CAM.pos);return[dot(d,CAM.R),dot(d,CAM.U),dot(d,CAM.F)]};
const scr=c=>[CAM.cx+CAM.f*c[0]/c[2],CAM.cy-CAM.f*c[1]/c[2]];
const P=p=>scr(toCam(p));
const NEAR=.25;
function clip(cs){const o=[];for(let i=0;i<cs.length;i++){const a=cs[i],b=cs[(i+1)%cs.length],ia=a[2]>NEAR,ib=b[2]>NEAR;
    if(ia)o.push(a);if(ia!==ib){const u=(NEAR-a[2])/(b[2]-a[2]);o.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,NEAR])}}return o}
function poly(pts,col,line,lw=1.2){const c=clip(pts.map(toCam));if(c.length<3)return;ctx.beginPath();c.forEach((q,i)=>{const[x,y]=scr(q);ctx[i?'lineTo':'moveTo'](x,y)});ctx.closePath();
  if(col){ctx.fillStyle=col;ctx.fill()}if(line){ctx.strokeStyle=line;ctx.lineWidth=lw;ctx.lineJoin='round';ctx.stroke()}}
function line3(pts,col,w){ctx.beginPath();let pen=false;for(const p of pts){const c=toCam(p);if(c[2]<NEAR){pen=false;continue}const[x,y]=scr(c);ctx[pen?'lineTo':'moveTo'](x,y);pen=true}stroke(col,w)}
const ppmAt=p=>CAM.f/Math.max(NEAR,toCam(p)[2]);
const LIGHT=unit([-.45,.55,.72]);
function shade(rgb,n,gloss=0){const d=dot(n,LIGHT),v=unit(sub(CAM.pos,[0,0,0])),h=unit(add(LIGHT,v)),s=gloss*Math.pow(Math.max(0,dot(n,h)),14);
  const k=.42+.68*Math.max(0,d)+.12*Math.max(0,n[2]);return`rgb(${rgb.map(c=>Math.round(Math.min(255,c*k+255*s))).join(',')})`}
/* faces: {p:[pts], rgb, n, gloss, a} ; drawn far to near */
function drawFaces(faces){for(const f of faces){const m=f.p.reduce((s,q)=>add(s,q),[0,0,0]);f.m=mul(m,1/f.p.length);f.d=toCam(f.m)[2]-(f.bias||0)}
  faces.sort((a,b)=>b.d-a.d);for(const f of faces){if(dot(f.n,sub(CAM.pos,f.m))<=0&&!f.two)continue;const c=f.css||shade(f.rgb,f.n,f.gloss);poly(f.p,c,f.line||c,f.lw||1.3)}}
function normal(p,centre){let n=unit(cross(sub(p[1],p[0]),sub(p[p.length-1],p[0])));const m=mul(p.reduce((s,q)=>add(s,q),[0,0,0]),1/p.length);return dot(n,sub(m,centre))<0?mul(n,-1):n}
function box(x0,x1,y0,y1,z0,z1,rgb,o={}){const v=(x,y,z)=>[x,y,z],c=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2];
  return[[v(x0,y0,z1),v(x1,y0,z1),v(x1,y1,z1),v(x0,y1,z1)],[v(x0,y1,z0),v(x1,y1,z0),v(x1,y1,z1),v(x0,y1,z1)],[v(x0,y0,z0),v(x1,y0,z0),v(x1,y0,z1),v(x0,y0,z1)],
    [v(x0,y0,z0),v(x0,y1,z0),v(x0,y1,z1),v(x0,y0,z1)],[v(x1,y0,z0),v(x1,y1,z0),v(x1,y1,z1),v(x1,y0,z1)]].map(p=>({p,rgb,n:normal(p,c),...o}))}

/* ---------- car ---------- */
/* station: x, half width, bottom, belt (hood/trunk) height, roof height */
const ST=[[-2.35,.70,.46,.86,.86],[-2.25,.86,.34,.96,.96],[-1.95,.94,.28,1.00,1.03],[-1.55,.95,.28,1.00,1.24],[-1.0,.95,.26,.98,1.46],[-.35,.95,.26,.96,1.53],[.35,.95,.26,.95,1.50],[.75,.95,.26,.94,1.32],[1.18,.95,.27,.92,.94],[1.65,.94,.28,.87,.89],[2.05,.90,.32,.79,.79],[2.25,.82,.36,.70,.70],[2.35,.66,.46,.62,.62]];
function carFrame(x,y,h){const c=Math.cos(h),s=Math.sin(h);return{x,y,h,w:(lx,ly,lz)=>[x+lx*c-ly*s,y+lx*s+ly*c,lz]}}
function carBody(F,paint){const faces=[],glass=[52,82,112],trim=[22,26,32];
  const rings=ST.map(([x,w,zb,zt,zr])=>{const half=[[w*.93,zb],[w,zb+.16],[w*1.005,(zb+zt)/2+.06],[w*.97,zt-.07],[w*.86,zt],[w*.66,lerp(zt+.02,zr-.05,zr>zt+.05?1:0)],[w*.5,Math.max(zt+.035,zr)],[0,Math.max(zt+.05,zr+.035)]];
    return[...half.map(([y,z])=>F.w(x,y,z)),...half.slice(0,-1).reverse().map(([y,z])=>F.w(x,-y,z))]});
  for(let i=0;i<ST.length-1;i++){const a=rings[i],b=rings[i+1],xa=ST[i][0],xb=ST[i+1][0],mid=F.w((xa+xb)/2,0,.7);
    const cabin=ST[i][4]>ST[i][3]+.02||ST[i+1][4]>ST[i+1][3]+.02,n=a.length;
    for(let k=0;k<n-1;k++){const p=[a[k],b[k],b[k+1],a[k+1]],j=Math.min(k,n-2-k);let rgb=paint,gloss=.55;
      if(j===0){rgb=trim;gloss=.1}
      if(cabin&&j===4){rgb=glass;gloss=.3}
      if(cabin&&j>=5&&(xa>=.35||xb<=-1.0)){rgb=glass;gloss=.45}
      faces.push({p,rgb,gloss,n:normal(p,mid),glass:rgb===glass})}}
  for(const[r,x]of[[rings[0],-2.6],[rings.at(-1),2.6]])faces.push({p:r,rgb:paint,gloss:.3,n:unit(sub(F.w(x,0,.6),F.w(0,0,.6)))});
  /* lights, pillars, mirrors */
  const lamp=(x,y,z,dx,css)=>{const p=[F.w(x,y-.2,z-.05),F.w(x,y+.2,z-.05),F.w(x,y+.2,z+.06),F.w(x,y-.2,z+.06)];faces.push({p,css,n:unit(sub(F.w(dx,0,0),F.w(0,0,0))),bias:.25,line:css})};
  for(const s of[-1,1]){lamp(2.34,s*.5,.56,1,'#eafcff');lamp(-2.33,s*.52,.76,-1,'#ff3b30')}
  for(const s of[-1,1])faces.push(...box(.82,1.0,s>0?.9:-1.08,s>0?1.08:-.9,.92,1.05,paint,{gloss:.5,two:false}).map(f=>{f.p=f.p.map(q=>F.w(...q));f.n=normal(f.p,F.w(.9,s*.99,.98));return f}));
  return faces}
function wheel(F,lx,side,steer,roll){const faces=[],R=.36,T=.27,c=Math.cos(steer),s=Math.sin(steer),cy=side*.84,
  W=(a,r,o)=>{const px=Math.cos(a)*r,off=o*side;return F.w(lx+px*c-off*s,cy+px*s+off*c,R+Math.sin(a)*r)},n=20,
  out=unit(sub(W(0,0,1),W(0,0,0))),cen=W(0,0,0);
  for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,p=[W(a,R,-T/2),W(b,R,-T/2),W(b,R,T/2),W(a,R,T/2)];faces.push({p,rgb:[28,30,34],n:normal(p,cen)})}
  const cap=(r,o,rgb,g)=>({p:[...Array(n).keys()].map(i=>W(i/n*TAU,r,o)),rgb,gloss:g,n:out,bias:(o-.1)});
  faces.push(cap(R,T/2,[24,26,30],0),cap(R*.68,T/2+.012,[188,198,208],.7),cap(R*.56,T/2+.022,[70,78,90],.3));
  for(let i=0;i<5;i++){const a=roll+i/5*TAU,p=[W(a-.22,.05,T/2+.035),W(a-.09,R*.62,T/2+.035),W(a+.09,R*.62,T/2+.035),W(a+.22,.05,T/2+.035)];faces.push({p,rgb:[214,222,232],gloss:.8,n:out,bias:.3})}
  faces.push(cap(.08,T/2+.05,[230,236,244],.9));faces.at(-1).bias=.4;
  return faces}
function shadow(F,a=.55){const pts=[[-2.45,-.9],[-2.3,-1.08],[2.25,-1.08],[2.45,-.9],[2.45,.9],[2.25,1.08],[-2.3,1.08],[-2.45,.9]];
  for(let i=0;i<4;i++){const k=1.18-i*.07;poly(pts.map(([x,y])=>F.w(x*k,y*k,.002)),`rgba(2,6,14,${a*.3})`)}}
/* whole car; d = {paint, steer, roll, alpha} */
function car(F,d){const toC=sub(CAM.pos,F.w(0,0,.5)),left=dot(toC,unit(sub(F.w(0,1,0),F.w(0,0,0))))>0?1:-1;
  /* from close behind or ahead, the body must cover the wheels */
  const rel=sub(CAM.pos,F.w(0,0,.5)),ax=unit(sub(F.w(1,0,0),F.w(0,0,0))),lx=dot(rel,ax),ly=Math.abs(dot(rel,unit(sub(F.w(0,1,0),F.w(0,0,0)))));
  const front=(x,s)=>s===left&&(Math.hypot(...rel)>12||ly>Math.abs(lx-x)*.6);
  const wh=after=>[-1,1].flatMap(s=>[[-1.45,0],[1.45,d.steer||0]].filter(([x])=>front(x,s)===after).flatMap(([x,st])=>wheel(F,x,s,st,d.roll||0)));
  drawFaces(wh(false));
  const b=carBody(F,d.paint);
  ctx.save();if(d.alpha!==undefined)ctx.globalAlpha=d.alpha;drawFaces(b);ctx.restore();
  drawFaces(wh(true));
  /* wheel arches */
  if(d.alpha===undefined||d.alpha>.6)for(const x of[-1.45,1.45]){const arch=[];for(let i=0;i<=12;i++){const a=i/12*Math.PI;arch.push(F.w(x+Math.cos(a)*.45,left*.99,.36+Math.sin(a)*.45))}line3(arch,'rgba(14,18,24,.9)',.07*ppmAt(F.w(x,left,.6)))}
}
