"use strict";
/* Extreme close-up of forearm skin, seen at a grazing angle. u = time relative to the loop point. */
const edgeY=x=>430+((x-540)/560)**2*120;
const depthY=(x,d)=>edgeY(x)+(1990-edgeY(x))*Math.pow(d,1.3);
const depthS=d=>.3+1.05*d;
const SKINTEX=layer(-80,-80,1240,2080,1.25,()=>{
  ctx.fillStyle=lg(-80,-80,300,700,['#5c6478','#8c8088','#b9a49a']);ctx.fillRect(-80,-80,1240,900);
  const r=rng(5);blurred(26,()=>{for(let i=0;i<46;i++)soft(r()*1200-60,r()*520-40,40+r()*110,40+r()*110,r()<.5?'190,214,240':'235,200,170',.35)});
  const skin=()=>{ctx.beginPath();ctx.moveTo(-80,edgeY(-80));for(let x=-80;x<=1160;x+=40)ctx.lineTo(x,edgeY(x));ctx.lineTo(1160,2000);ctx.lineTo(-80,2000);ctx.closePath()};
  ctx.save();ctx.shadowColor='rgba(30,14,20,.55)';ctx.shadowBlur=34;skin();fill(lg(0,420,240,1920,['#c9785c','#eaa585','#fbc5a4','#f4b491','#d68d6e','#a6604c']));ctx.restore();
  ctx.save();skin();ctx.clip();
  soft(430,1080,620,560,'255,224,200',.55);soft(1130,1200,330,900,'120,50,42',.45);soft(-70,1500,260,700,'130,58,46',.35);
  for(let i=0;i<34;i++)soft(r()*1200-60,500+r()*1400,50+r()*140,30+r()*90,i%2?'224,96,84':'255,226,200',.16);
  // crisscross micro-creases and pores, smaller with distance
  for(let i=0;i<2300;i++){const d=Math.sqrt(r()),x=r()*1240-80,y=depthY(x,d)+(r()-.5)*24,s=depthS(d),a=(i%2?.5:-.62)+(r()-.5)*.35,l=(22+r()*34)*s;
    path([[x,y],[x+Math.cos(a)*l*.5,y+Math.sin(a)*l*.5+3*s,x+Math.cos(a)*l,y+Math.sin(a)*l]],false);stroke('rgba(132,60,46,.2)',1.9*s);
    path([[x,y+2.6*s],[x+Math.cos(a)*l*.5,y+Math.sin(a)*l*.5+5.6*s,x+Math.cos(a)*l,y+Math.sin(a)*l+2.6*s]],false);stroke('rgba(255,230,212,.22)',1.5*s)}
  for(let i=0;i<5200;i++){const d=Math.sqrt(r()),x=r()*1240-80,y=depthY(x,d),s=depthS(d);E(x,y,(1+r()*2.6)*s,(.6+r()*1.6)*s);fill(r()<.55?`rgba(140,60,44,${.1+r()*.2})`:`rgba(255,234,218,${.12+r()*.3})`)}
  ctx.restore();
});
const HAIRS=(()=>{const r=rng(91),out=[],rows=[.05,.12,.2,.29,.39,.5,.62,.75,.89,1.01];
  rows.forEach((d0,k)=>{const s0=depthS(d0),gap=225*s0;for(let x=-40+(k%2)*gap*.5;x<1150;x+=gap){const d=d0+(r()-.5)*.045,px=x+(r()-.5)*gap*.38;
    out.push({x:px,y:depthY(px,d),s:depthS(d),t0:-.34+clamp(px/1080)*.82+(r()-.5)*.16,lean:1.2+(r()-.5)*.18,up:(r()-.5)*.3,len:.8+r()*.45,ph:r()*TAU})}});
  return out.sort((a,b)=>a.y-b.y)})();
const riseAt=(u,h)=>u<h.t0?0:spring(u-h.t0,15,.5);
function bump(h,k){if(k<=0)return;const{x,y,s}=h,rx=62*s,ry=43*s,a=clamp(k);
  soft(x+15*s,y+20*s,rx*1.12,ry*.95,'112,40,32',.55*a);
  ctx.save();ctx.globalAlpha=a;const yy=y-10*s*k;
  E(x,yy,rx*(.7+.3*k),ry*(.7+.3*k));fill(rad(x-18*s,yy-16*s,2,rx*1.18,['#ffe3cc','#ffc9a8','#f0a888','rgba(226,146,118,.55)','rgba(214,130,104,0)']));ctx.restore();
  soft(x-17*s,yy-17*s,23*s,14*s,'255,246,232',.8*a);
  path([[x-rx*.72,yy+ry*.34],[x,yy+ry*1.12,x+rx*.86,yy+ry*.16]],false);stroke(`rgba(150,62,48,${.42*a})`,4*s)}
function hair(h,k,u){const{x,y,s}=h,by=y-16*s*clamp(k),ang=lerp(h.lean,h.up*.55,k)+Math.sin(u*9+h.ph)*.025*clamp(k),L=240*s*h.len;
  const tip=[x+Math.sin(ang)*L,by-Math.cos(ang)*L],c=[x+Math.sin(ang-.22)*L*.56,by-Math.cos(ang-.22)*L*.56];
  // follicle opening
  E(x,by+1,11*s,7*s);fill('rgba(134,52,40,.55)');E(x-2*s,by-1,6*s,3.5*s);fill('rgba(92,32,24,.75)');
  // cast shadow of the hair on the skin
  path([[x,by+3],[x+Math.sin(ang)*L*.42+20*s,by+lerp(6,20,clamp(k))*s,x+Math.sin(ang)*L*.72+44*s*clamp(k),by+lerp(8,34,clamp(k))*s]],false);stroke('rgba(110,42,32,.2)',4.5*s);
  const w=10.5*s,nx=Math.cos(ang),ny=Math.sin(ang);
  const blade=()=>path([[x-nx*w*.5,by-ny*w*.5],[c[0]-nx*w*.33,c[1]-ny*w*.33,tip[0],tip[1]],[c[0]+nx*w*.33,c[1]+ny*w*.33,x+nx*w*.5,by+ny*w*.5]]);
  blade();fill(lg(x,by,tip[0],tip[1],['#3a1a0e','#5c3220','#a5714c']));
  path([[x-nx*w*.16,by-ny*w*.16],[c[0]-nx*w*.12,c[1]-ny*w*.12,lerp(c[0],tip[0],.75),lerp(c[1],tip[1],.75)]],false);stroke('rgba(255,224,196,.6)',1.5*s)}
function coldWave(u){
  const front=(u+.34)/.82*1080,a=seg(u,-.9,-.25);if(a<=0)return;
  ctx.save();ctx.globalCompositeOperation='source-atop';ctx.restore();
  ctx.save();const tint=ctx.createLinearGradient(front-700,0,front+120,0);tint.addColorStop(0,`rgba(120,180,255,${.07*a})`);tint.addColorStop(.86,`rgba(150,205,255,${.1*a})`);tint.addColorStop(1,'rgba(150,205,255,0)');ctx.fillStyle=tint;ctx.fillRect(0,0,W,H);
  ctx.globalCompositeOperation='screen';
  for(let i=0;i<7;i++)soft(front-60-Math.sin(i*2.1+u*3)*110,240+i*270,190,170,'150,206,255',.2*a*(1-seg(front,1150,1500)));
  const r=rng(33);
  for(let i=0;i<34;i++){const sp=900+r()*800,x=(((r()*1700+u*sp)%1700)+1700)%1700-330,y=120+r()*1650,l=130+r()*230,al=(.16+r()*.3)*a;
    const g=ctx.createLinearGradient(x,0,x+l,0);g.addColorStop(0,'rgba(190,226,255,0)');g.addColorStop(.75,`rgba(214,238,255,${al})`);g.addColorStop(1,'rgba(214,238,255,0)');
    path([[x,y],[x+l*.33,y-14-r()*16,x+l*.66,y+14,x+l,y-4]],false);ctx.strokeStyle=g;ctx.lineWidth=2+r()*5;ctx.lineCap='round';ctx.stroke()}
  for(let i=0;i<90;i++){const sp=420+r()*620,x=(((r()*1300+u*sp)%1300)+1300)%1300-110,y=((r()*1800+Math.sin(u*3+i)*22)%1800)+60,q=1.6+r()*4.2;blob(x,y,q,`rgba(232,247,255,${(.4+r()*.5)*a})`)}
  ctx.restore()}
/* full macro frame; cam zoom is applied around the middle of the screen */
function macro(u,z){
  ctx.setTransform(z,0,0,z,540-540*z,960-960*z);put(SKINTEX);
  const st=HAIRS.map(h=>riseAt(u,h));
  HAIRS.forEach((h,i)=>bump(h,st[i]));
  HAIRS.forEach((h,i)=>hair(h,st[i],u));
  // depth of field on the far edge
  soft(540,edgeY(540)+30,760,120,'176,160,170',.3);
  ctx.setTransform(1,0,0,1,0,0);coldWave(u)}
