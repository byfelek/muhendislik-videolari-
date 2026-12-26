"use strict";
/* Semi-realistic 2.5D person in three-quarter view (facing left), original character. */
const ROOM=layer(-600,-400,2300,2800,.5,()=>{
  ctx.fillStyle=lg(-600,-400,1700,2400,['#c99274','#8f5a50','#4c2c34']);ctx.fillRect(-600,-400,2300,2800);
  blurred(7,()=>{
    for(let x=-600;x<1700;x+=170){ctx.fillStyle='rgba(60,20,24,.14)';ctx.fillRect(x,-400,60,2800)}
    ctx.fillStyle='#e9cfae';ctx.fillRect(-40,60,400,640);ctx.fillStyle=lg(0,80,0,680,['#9fd4e8','#ffe4b6']);ctx.fillRect(-15,85,350,590);
    for(const[x,y,r]of[[20,640,130],[200,680,170],[320,620,100]])blob(x,y,r,'#4c7648');ctx.fillStyle='#e9cfae';ctx.fillRect(148,85,18,590);ctx.fillRect(-15,370,350,18);
    ctx.fillStyle='#6e3c28';ctx.fillRect(860,560,600,40);ctx.fillStyle='#b9603c';ctx.fillRect(930,460,120,100);
    for(let i=0;i<10;i++){E(990+Math.cos(-1.57+(i-5)*.3)*90,460+Math.sin(-1.57+(i-5)*.3)*90,80,24,-1.57+(i-5)*.3);fill(i%2?'#5f8d4c':'#3c6a40')}
    ctx.fillStyle='#4f2c28';ctx.fillRect(880,100,200,260);ctx.fillStyle='#e0a070';ctx.fillRect(900,120,160,220)});
  const r=rng(9);for(let i=0;i<34;i++)soft(r()*1500-200,r()*1800,30+r()*80,30+r()*80,'255,222,170',.24)});

/* ---- torso ---- */
const TORSO=layer(0,700,1300,1800,1,()=>{
  const sh=()=>path([[560,860],[470,900,330,930,250,1040],[160,1180,150,1500,150,2500],[1200,2500],[1190,1500,1180,1130,1040,990],[940,900,830,880,780,840]]);
  ctx.save();ctx.shadowColor='rgba(30,6,8,.5)';ctx.shadowBlur=50;sh();fill(lg(150,900,1200,1900,['#a8bf8a','#6f8a62','#45603f','#26391f']));ctx.restore();
  ctx.save();sh();ctx.clip();soft(430,1030,260,200,'255,240,200',.45);soft(720,960,210,110,'10,20,5',.6);soft(1100,1500,260,600,'8,16,4',.55);
  for(const p of[[[350,1100],[400,1350,330,1600,370,1900]],[[950,1080],[900,1300,990,1600,930,1950]],[[640,1000],[700,1200,620,1450,690,1700]]]){blurred(9,()=>{path(p,false);stroke('rgba(20,34,14,.55)',34);ctx.translate(24,-6);path(p,false);stroke('rgba(210,232,170,.3)',18)})}
  ctx.restore();
});
const SKINBASE=['#ffd9bc','#f0b08c','#d4866a','#a85a4a','#7c3a34'];
/* ---- neck + head without eyes, brows and mouth ---- */
const HEADBOX=[150,60,1040,1100];
function facePath(){path([[640,155],[520,155,430,215,410,300],[398,345,390,372,402,398],[408,420,428,428,430,448],[428,470,412,488,408,512],[402,548,404,562,420,590],[432,612,428,628,436,648],[438,668,430,686,436,706],[444,738,450,756,470,778],[490,806,520,826,556,826],[600,826,650,800,700,772],[752,742,806,708,830,660],[862,600,890,500,884,400],[874,250,780,155,640,155]])}
const HEAD=layer(HEADBOX[0],HEADBOX[1],HEADBOX[2]-HEADBOX[0],HEADBOX[3]-HEADBOX[1],1.6,()=>{
  // back hair
  path([[640,110],[870,90,980,270,958,450],[950,560,930,640,860,690],[780,600],[820,300],[560,180]]);fill(lg(600,100,960,650,['#5a3020','#2c140e','#170a07']));
  // neck
  const neck=()=>path([[545,760],[566,840,556,920,520,975],[600,1030,730,1010,830,930],[790,850,800,760,815,660]]);
  neck();fill(lg(520,850,840,850,['#e59a7a','#f7bd98','#e79c7b','#b86a55','#8c4640']));
  ctx.save();neck();ctx.clip();
  blurred(22,()=>{path([[520,770],[600,870,720,800,850,640],[860,560],[500,560]]);fill('rgba(105,38,38,.72)')});
  blurred(12,()=>{path([[800,700],[740,800,660,900,585,985]],false);stroke('rgba(255,214,185,.7)',30);path([[835,720],[790,840,700,940,625,1010]],false);stroke('rgba(130,48,44,.5)',26);path([[560,850],[575,900,568,940,545,968]],false);stroke('rgba(140,55,48,.45)',20)});
  ctx.restore();
  // face
  ctx.save();ctx.shadowColor='rgba(70,20,20,.35)';ctx.shadowBlur=26;ctx.shadowOffsetY=10;facePath();fill(lg(400,260,880,740,['#f8c09c','#ffd6b6','#f3b490','#d98c6e','#a75b4b']));ctx.restore();
  ctx.save();facePath();ctx.clip();
  soft(560,285,190,130,'255,236,214',.85);            // forehead light
  soft(470,330,100,50,'150,66,54',.28);                // far brow
  blurred(14,()=>{path([[440,398],[475,372,530,378,552,420],[520,458,465,462,440,440]]);fill('rgba(150,66,56,.42)');path([[585,418],[620,380,710,378,748,412],[730,460,630,470,590,450]]);fill('rgba(150,66,56,.36)')}); // eye sockets
  soft(660,520,110,66,'255,220,192',.9,-.25);          // near cheekbone light
  soft(428,512,34,52,'255,226,200',.8);                // far cheekbone
  blurred(20,()=>{path([[810,470],[760,580,670,620,580,690],[640,690,740,660,830,560]]);fill('rgba(150,62,52,.52)')}); // under cheekbone
  blurred(17,()=>{path([[870,520],[820,670,690,770,560,822],[600,860],[900,700]]);fill('rgba(118,44,44,.66)');path([[850,590],[780,700,660,780,556,812]],false);stroke('rgba(255,206,176,.55)',13)}); // jaw
  soft(540,775,62,44,'255,220,196',.75);               // chin
  soft(525,728,70,22,'140,54,48',.5);                  // under lip
  soft(610,560,95,70,'236,100,88',.3);soft(430,560,30,56,'236,100,88',.3);
  soft(850,360,120,240,'126,52,46',.5);
  ctx.restore();
  // nose: form from light and shadow (bridge, tip, wing, one visible nostril)
  blurred(13,()=>{path([[556,420],[548,480,540,540,566,588],[584,612,560,628,538,626],[512,560,530,480,540,424]]);fill('rgba(162,72,58,.42)')});
  blurred(8,()=>{path([[526,424],[506,480,466,542,446,576]],false);stroke('rgba(255,232,208,.9)',20)});
  blurred(3,()=>{path([[505,478],[484,526,448,562,434,584],[428,602,434,612,448,617]],false);stroke('rgba(160,76,60,.55)',5)});
  blurred(6,()=>{path([[506,572],[534,566,554,590,546,616],[532,636,504,630,492,624],[482,604,486,584,506,572]]);fill('rgba(198,102,82,.5)')});
  soft(458,588,32,28,'255,236,216',.95);
  blurred(2,()=>{path([[504,575],[532,570,552,592,544,615],[536,628,522,630,512,626]],false);stroke('rgba(140,60,48,.5)',4)});
  blurred(1.5,()=>{E(486,620,15,6,.2);fill('rgba(108,38,36,.85)')});
  blurred(9,()=>{path([[440,620],[470,642,520,646,550,624],[540,658,480,664,444,642]]);fill('rgba(130,52,46,.45)')});
  blurred(4,()=>{path([[478,646],[476,660,474,668,474,676]],false);stroke('rgba(140,60,52,.4)',7);path([[500,646],[500,662]],false);stroke('rgba(255,222,200,.65)',7)});
  // ear
  const ear=()=>path([[776,430],[800,388,862,392,866,448],[870,500,846,530,838,560],[828,596,790,604,782,570],[790,540,768,520,766,492],[762,466,764,446,776,430]]);
  soft(860,490,70,120,'100,36,34',.55);
  ear();fill(lg(770,400,870,590,['#ffc9a8','#ec9a7c','#c06c58']));stroke('rgba(130,56,46,.8)',4);
  blurred(3,()=>{path([[786,442],[812,406,852,416,848,460],[844,500,820,512,820,540]],false);stroke('rgba(150,66,54,.85)',9);path([[800,456],[830,450,832,486,812,500],[796,512,802,528,816,528]],false);stroke('rgba(122,46,40,.8)',11);path([[782,438],[808,398,858,400,858,450]],false);stroke('rgba(255,226,204,.85)',6)});
  E(790,504,11,17,.2);fill('rgba(150,66,54,.75)');
  // hair on top, swept toward the face, with sideburn
  const hair=()=>path([[410,305],[392,200,470,100,600,88],[760,62,920,130,945,290],[972,400,940,520,884,590],[890,470,880,420,852,396],[820,376,790,388,768,420],[756,470,748,500,734,508],[724,450,736,390,720,340],[690,262,640,238,566,246],[500,250,442,272,410,305]]);
  ctx.save();ctx.shadowColor='rgba(80,24,16,.55)';ctx.shadowBlur=22;ctx.shadowOffsetY=12;hair();fill(lg(420,90,930,520,['#8a5030','#5c2e1c','#33180f','#1c0c08']));ctx.restore();
  ctx.save();hair();ctx.clip();soft(610,140,230,90,'255,190,130',.45,-.1);const r=rng(4);
  for(let i=0;i<240;i++){const x=380+r()*580,y=90+r()*400;path([[x,y+r()*60],[x+70,y-30,x+130+r()*50,y+10,x+170+r()*60,y+70+r()*60]],false);stroke(i%3?`rgba(224,150,96,${.12+r()*.2})`:'rgba(16,6,3,.4)',1.5+r()*3)}
  ctx.restore();
  for(let i=0;i<26;i++){const x=410+r()*180,y=305-r()*60;path([[x+40,y-40],[x+8,y-22,x-6,y-4,x-4,y+10+r()*16]],false);stroke('rgba(60,28,16,.55)',2)}
  // rim light on the face edge
  blurred(3,()=>{path([[640,157],[520,157,432,217,412,300],[400,345,392,372,404,398]],false);stroke('rgba(255,224,190,.7)',5);path([[432,450],[430,470,414,488,410,512],[404,548,406,562,422,590]],false);stroke('rgba(255,224,190,.7)',4)});
});

/* eyes, brows and lips are live so the face can act */
function eye(cx,cy,w,h,open,gx,gy,sm){
  const L=[cx-w/2,cy+3],R=[cx+w/2,cy-2],top=cy-h*open,bot=cy+h*(.62-.3*sm);
  const shape=()=>path([L,[cx-w*.22,top-h*.18,cx+w*.24,top-h*.1,R[0],R[1]],[cx+w*.22,bot,cx-w*.2,bot+2,L[0],L[1]]]);
  if(open<.2){path([L,[cx,cy+h*.55-sm*h*1.1,R[0],R[1]]],false);stroke('#4c1f18',7);
    path([L,[cx,cy+h*.2-sm*h*1.2,R[0],R[1]]],false);stroke('rgba(150,68,54,.45)',4);return}
  ctx.save();shape();fill(lg(cx,top,cx,bot,['#cbb0ac','#f6ece8','#fdf7f4','#dcc4bd']));ctx.clip();
  const ix=cx+gx,iy=cy+gy,q=h*.66;blob(ix,iy,q,rad(ix,iy+q*.35,1,q,['#c99354','#8a5224','#432210','#22100a']));blob(ix,iy,q*.44,'#120705');
  blob(ix-q*.34,iy-q*.36,q*.2,'rgba(255,255,255,.96)');blob(ix+q*.28,iy+q*.3,q*.09,'rgba(255,255,255,.7)');
  soft(cx,top,w*.6,h*.7,'90,40,36',.55);ctx.restore();
  path([L,[cx-w*.22,top-h*.18,cx+w*.24,top-h*.1,R[0],R[1]]],false);stroke('#3c1812',6.5);           // upper lash line
  path([[L[0],L[1]-h*.55],[cx-w*.18,top-h*.85,cx+w*.24,top-h*.72,R[0]+4,R[1]-h*.45]],false);stroke('rgba(140,62,50,.65)',3.5); // lid crease
  path([R,[cx+w*.22,bot,cx-w*.2,bot+2,L[0],L[1]]],false);stroke('rgba(150,72,60,.6)',3);
}
function brow(x0,y0,xm,ym,x1,y1,th,seed){const r=rng(seed);path([[x0,y0],[xm,ym-th,x1,y1],[xm,ym+th*.4,x0,y0+th*.7]]);fill('rgba(62,28,16,.72)');
  for(let i=0;i<30;i++){const u=i/30,m=1-u,x=m*m*x0+2*m*u*xm+u*u*x1,y=m*m*y0+2*m*u*(ym-th*.3)+u*u*y1;ctx.beginPath();ctx.moveTo(x-6,y+th*.3);ctx.lineTo(x+9,y-th*.35+r()*4);stroke('rgba(52,22,12,.75)',2)}}
function face(o){
  const{open,gx,gy,sm,worry,part}=o,by=-worry*9+sm*-3;
  eye(473,416,60,25,open,gx*.7,gy,sm);eye(658,418,98,31,open,gx,gy,sm);
  brow(422,382+by+worry*4,470,352+by,528,378+by-worry*13,13,3);
  brow(600,376+by-worry*14,668,348+by,762,382+by+worry*3,16,8);
  // lips, far half foreshortened
  const L=[446,694-sm*18],R=[608,690-sm*24],g=part*15+sm*13;
  soft(528,700,130,70,'170,70,62',.18);
  if(g>1){path([L,[478,688,502,690,516,690],[534,686,570,686,R[0],R[1]],[576,698+g*1.6,478,702+g*1.6,L[0],L[1]]]);fill('#57161c');
    ctx.save();ctx.clip();ctx.fillStyle=lg(0,684,0,706,['#d8c8c0','#fdf8f2']);ctx.fillRect(440,678,180,14+sm*9);ctx.restore()}
  path([L,[462,688-sm*6,480,668,500,670],[508,671,512,678,518,678],[526,678,534,668,548,670],[566,674,590,682,R[0],R[1]],[570,686,534,686,516,690],[502,690,478,688,L[0],L[1]]]);
  fill(lg(0,668,0,692,['#c2606a','#a8454f']));
  path([L,[478,690+g*.55,502,692+g*.55,516,692+g*.55],[534,688+g*.55,570,688+g*.55,R[0],R[1]],[590,716+g,540,730+g,510,728+g],[482,726+g,460,712+g,L[0],L[1]]]);
  fill(lg(0,692+g,0,728+g,['#e98a8c','#cf626a','#b4505a']));
  soft(526,708+g,44,10,'255,214,212',.85);
  path([L,[478,690,502,692,516,692],[534,688,570,688,R[0],R[1]]],false);stroke('rgba(110,28,34,.75)',3);
  soft(R[0]+7,R[1]+2,16,14,'130,50,44',.5);
  if(sm>.3){path([[600,628],[636,656,640,690,628,712]],false);stroke(`rgba(150,66,52,${.4*sm})`,5);soft(640,590,80,52,'255,150,130',.35*sm)}
}
function head(t,o){
  ctx.save();ctx.translate(650,960);ctx.rotate(o.tilt+Math.sin(t*1.9)*.006);ctx.translate(-650,-960+Math.sin(t*2.3)*3);
  put(HEAD);face(o);ctx.restore()}

/* ---- tapered, rounded 3-D limb built from stacked translucent passes ---- */
function limb(pts,cols,blurPx=0){ // pts: [x,y,halfWidth]
  const out=(dx,dy,k)=>{const L=[],R=[];pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],tx=b[0]-a[0],ty=b[1]-a[1],m=Math.hypot(tx,ty)||1,nx=-ty/m,ny=tx/m,w=p[2]*k;
      L.push([p[0]+nx*w+dx,p[1]+ny*w+dy]);R.push([p[0]-nx*w+dx,p[1]-ny*w+dy])});
    ctx.beginPath();const spline=(q,first)=>{q.forEach((p,i)=>{if(!i)ctx[first?'moveTo':'lineTo'](p[0],p[1]);else{const m=q[i-1];ctx.quadraticCurveTo(m[0],m[1],(m[0]+p[0])/2,(m[1]+p[1])/2)}});ctx.lineTo(...q.at(-1))};
    spline(L,true);const e=pts.at(-1),n=R.length-1,u=pts.at(-2),ang=Math.atan2(e[1]-u[1],e[0]-u[0]);
    ctx.arc(e[0]+dx,e[1]+dy,e[2]*k,ang+Math.PI/2,ang-Math.PI/2,true);spline([...R].reverse(),false);
    const s=pts[0],v=pts[1],a0=Math.atan2(s[1]-v[1],s[0]-v[0]);ctx.arc(s[0]+dx,s[1]+dy,s[2]*k,a0+Math.PI/2,a0-Math.PI/2,true);ctx.closePath()};
  const wm=Math.max(...pts.map(p=>p[2]));
  ctx.save();ctx.shadowColor='rgba(40,8,8,.45)';ctx.shadowBlur=30;ctx.shadowOffsetY=18;out(0,0,1);fill(cols[0]);ctx.restore();
  ctx.save();out(0,0,1);ctx.clip();
  blurred(wm*.22,()=>{out(-wm*.08,-wm*.2,.82);fill(cols[1])});
  blurred(wm*.18,()=>{out(-wm*.14,-wm*.38,.5);fill(cols[2])});
  blurred(wm*.12,()=>{out(-wm*.2,-wm*.52,.17);fill(cols[3])});
  ctx.restore();
}
const SC=['#8e443a','#d98c70','#f6bb98','#ffe2c8'];

/* ---- left forearm, palm down, across the lower frame ---- */
const ARM=layer(-500,850,1800,900,1.4,()=>{
  limb([[1260,1530,128],[1040,1330,148],[880,1215,142],[640,1170,128],[420,1150,108],[250,1145,80],[150,1150,70]],SC);
  // hand hanging relaxed past the wrist, fingers curled downward
  for(const p of[[[120,1190,30],[62,1228,27],[58,1290,20]],[[160,1205,31],[112,1258,28],[118,1322,21]],[[205,1212,30],[172,1266,27],[186,1322,20]]])limb(p,SC);
  limb([[215,1148,72],[140,1165,90],[105,1195,64]],SC);
  limb([[200,1110,36],[128,1104,30],[82,1128,21]],SC);
  // short sleeve
  limb([[1330,1600,168],[1140,1420,170],[1000,1300,160]],['#26391f','#5d7a50','#8aa870','#c3d9a2']);
  ctx.save();const r=rng(8);for(let i=0;i<900;i++){const x=200+r()*780,u=(x-200)/780,y=lerp(1145,1200,u)+(r()-.5)*lerp(150,250,u);blob(x,y,1+r()*1.7,i%3?'rgba(150,70,52,.20)':'rgba(255,224,200,.28)')}
  for(let i=0;i<150;i++){const x=260+r()*680,y=1085+r()*90+Math.max(0,x-700)*.12;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+9,y-12,x+22+r()*8,y-15);stroke('rgba(95,48,30,.30)',1.4)}
  blurred(7,()=>{path([[260,1195],[450,1235,640,1262,860,1300]],false);stroke('rgba(120,50,44,.28)',16)});ctx.restore();
});
const BITE=[500,1088];

/* ---- right hand with fine-tipped tweezers; origin = tweezer tips ---- */
const TWZ=layer(-640,-560,900,900,1.6,()=>{
  // forearm and palm, upper left
  limb([[-640,-200,120],[-470,-290,96],[-380,-300,80],[-300,-280,86],[-250,-240,62]],SC);
  for(const p of[[[-330,-240,46],[-262,-170,38],[-226,-132,28]],[[-372,-226,46],[-322,-140,36],[-286,-100,27]],[[-410,-226,42],[-378,-140,32],[-348,-100,25]]])limb(p,SC);
  limb([[-460,-292,88],[-370,-278,108],[-300,-240,82]],SC);
  for(const k of[0,1,2]){path([[-318+k*-40,-214-k*6],[-300+k*-40,-200-k*6,-282+k*-40,-204-k*6]],false);stroke('rgba(140,66,52,.45)',4)}
  const metal=p=>{path(p);fill(lg(-200,-250,-60,-40,['#5a626e','#aeb8c4','#f6fbff','#8b96a4','#3e4550']));stroke('#333a44',3)};
  metal([[-7,-3],[-92,-118],[-190,-268],[-214,-250],[-112,-96],[-16,6]]);
  limb([[-330,-312,42],[-262,-314,32],[-196,-252,24],[-164,-218,18]],SC);   // index over the far blade
  metal([[9,-8],[-34,-130],[-82,-300],[-110,-294],[-66,-118],[1,0]]);
  path([[2,-10],[-40,-130,-70,-240,-88,-292]],false);stroke('rgba(255,255,255,.85)',4);
  limb([[-306,-258,50],[-226,-228,38],[-150,-166,28],[-108,-132,19]],SC);    // thumb in front
  E(-108,-138,17,11,.65);fill('rgba(255,222,214,.75)');
});

/* ---- tick: body hangs from its head; drawn with mouth at origin ---- */
function tick(t,withHead){
  const wig=Math.sin(t*23)*.12;
  for(const s of[-1,1])for(let i=0;i<4;i++){const x=10+i*22,y=-62-i*7;
    const kx=x+(i-1.6)*26+s*8,ky=y-18+s*44+Math.sin(t*19+i*2+s)*7,fx=kx+(i-1.6)*24,fy=ky+22*s+12;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(kx,ky);ctx.lineTo(fx,fy);stroke('#1f0d08',11);stroke('#6a2f1a',5)}
  ctx.save();ctx.translate(48,-78);ctx.rotate(-.55+wig*.4);soft(8,16,92,62,'40,6,6',.5);
  E(0,0,72,52);fill(rad(-24,-20,4,90,['#e8a078','#a84a2c','#6a2416','#300e08']));stroke('#250b06',4);
  E(-26,0,34,36);fill(rad(-36,-12,2,44,['#a85430','#571f10','#2a0c06']));
  for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(4+i*11,-40+i*4);ctx.quadraticCurveTo(14+i*11,0,4+i*11,40-i*4);stroke('rgba(40,8,2,.4)',3)}
  E(-22,-24,17,8,-.4);fill('rgba(255,226,200,.75)');ctx.restore();
  if(withHead){path([[24,-54],[12,-34],[2,-4],[-4,-2]],false);stroke('#2a0f06',20);stroke('#7a3a1a',11)}
  else{path([[26,-56],[20,-42],[14,-52],[10,-40]],false);stroke('#2a0f06',8)}
}
/* the barbed piece left in the skin, seen from outside */
function stump(){path([[-9,-9],[-3,-20],[1,-7],[8,-18],[9,-2],[3,10],[-5,4]]);fill('#3a170a');stroke('#c47a38',3)}

function room(t,cam,day){
  const z=1+(cam.z-1)*.3;ctx.setTransform(z,0,0,z,540-(540+(cam.x-540)*.3)*z,800-(800+(cam.y-800)*.3)*z);put(ROOM);
  if(day>0){const night=Math.pow(Math.sin(day*Math.PI),2);ctx.save();ctx.beginPath();ctx.rect(-15,85,350,590);ctx.clip();
    ctx.globalAlpha=night;ctx.fillStyle=lg(0,85,0,675,['#161d48','#4a3a70']);ctx.fillRect(-15,85,350,590);const r=rng(5);for(let i=0;i<40;i++)blob(-10+r()*340,90+r()*420,2+r()*3,'#fff6d8');blob(250,210,42,'#fdf3cf');ctx.restore();
    ctx.fillStyle='#e9cfae';ctx.fillRect(148,85,18,590);ctx.fillRect(-15,370,350,18)}
  const r=rng(12);for(let i=0;i<12;i++)soft(r()*1100+Math.sin(t*.6+i)*30,r()*1500+Math.cos(t*.8+i)*24,20+r()*40,20+r()*40,'255,230,185',.2)}

const PULL=[[0,0],[.45,0],[1.38,70],[1.5,200],[2.3,330],[3.3,340]];
/* opening (healed=false) and closing (healed=true) character shot */
function person(t,cam,healed){
  room(t,cam,healed?seg(t,19.9,21.2):0);
  ctx.setTransform(cam.z,0,0,cam.z,540-cam.x*cam.z,800-cam.y*cam.z);
  put(TORSO);
  const snapped=t>1.4&&!healed;
  head(t,healed?{open:t<20.75?.85:.06,gx:-4,gy:2,sm:.35+.65*seg(t,20.4,20.9),worry:0,part:.2,tilt:.025*ease(seg(t,20.5,21.3))}
    :{open:snapped?1.05:.62,gx:-15,gy:11,sm:0,worry:snapped?1:.45+.2*seg(t,.4,1.3),part:snapped?.75*spring(t-1.4,18,.55):.12,tilt:-.035-.02*seg(t,.3,1.4)});
  put(ARM);
  const[bx,by]=BITE;
  if(healed){soft(bx,by,100,54,'255,238,214',.55+.2*Math.sin(t*5));
    const s=seg(t,20.5,20.9);for(const[dx,dy,q]of[[-70,-58,20],[64,-46,15],[18,-94,12]]){const k=q*s*(.75+.25*Math.sin(t*9+dx));ctx.beginPath();ctx.moveTo(bx+dx,by+dy-k*1.6);ctx.quadraticCurveTo(bx+dx,by+dy,bx+dx+k*1.6,by+dy);ctx.quadraticCurveTo(bx+dx,by+dy,bx+dx,by+dy+k*1.6);ctx.quadraticCurveTo(bx+dx,by+dy,bx+dx-k*1.6,by+dy);ctx.quadraticCurveTo(bx+dx,by+dy,bx+dx,by+dy-k*1.6);fill('#fffbe6')}return}
  const red=.35+.4*seg(t,1.4,2.4);
  soft(bx,by+4,84,42,'214,30,40',red);
  const lift=t<1.38?ease(seg(t,.45,1.38))*34:0;                       // skin tents as the tick is pulled
  if(lift>0){path([[bx-58,by+6],[bx-18,by,bx-10,by-lift,bx,by-lift],[bx+10,by-lift,bx+18,by,bx+58,by+6]]);fill(lg(bx-30,by-lift,bx+30,by,['#ffd2b4','#e8947a']))}
  if(snapped){E(bx,by+2,17,9);fill('#7c1e22');ctx.save();ctx.translate(bx,by);stump();ctx.restore();
    const a=t-1.4;if(a<.35){for(let i=0;i<12;i++){const an=Math.PI*(1+i/11),d=26+a*260;ctx.beginPath();ctx.moveTo(bx+Math.cos(an)*d,by+Math.sin(an)*d);ctx.lineTo(bx+Math.cos(an)*(d+26),by+Math.sin(an)*(d+26));stroke(`rgba(255,246,220,${1-a/.35})`,7)}}}
  const pull=keys(PULL,t)[0],jit=t>.45&&t<1.38?Math.sin(t*60)*2.5:0;
  const gx=bx-pull*.95+jit,gy=by-(snapped?pull+30:lift);
  // tweezers approach, grip the head close to the skin, pull straight up
  const grip=ease(seg(t,0,.32)),tx=gx+14-(1-grip)*70,ty=gy-22-(1-grip)*90;
  ctx.save();ctx.translate(gx,gy);ctx.rotate(snapped?-.12*seg(t,1.4,2):0);tick(t,!snapped);ctx.restore();
  ctx.save();ctx.translate(tx,ty);put(TWZ);ctx.restore();
}

/* ---------- composition ---------- */
const ins=document.createElement('canvas');ins.width=W;ins.height=H;const ictx=ins.getContext('2d');
function inside(t){const m=ctx;ctx=ictx;ctx.save();renderInside(t);ctx.restore();ctx=m}
/* circular window into the body */
function portal(x,y,r,cx,cy,s,a){if(a<=0||r<=0)return;ctx.setTransform(1,0,0,1,0,0);ctx.save();ctx.globalAlpha=a;E(x,y,r,r);ctx.save();ctx.clip();ctx.translate(cx,cy);ctx.scale(s,s);ctx.drawImage(ins,-540,-800);ctx.restore();
  E(x,y,r,r);stroke('rgba(255,206,176,.95)',Math.min(16,r*.08));ctx.restore()}
const OCAM=[[0,505,850,1.2],[.45,505,860,1.26],[1.35,495,900,1.38],[1.75,455,940,1.75],[2.5,500,1078,3.6]];

window.render=function(t){
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
  if(t<3.3){
    let[x,y,z]=keys(OCAM,Math.min(t,2.5));
    const d=seg(t,2.5,3.3);if(d>0){z*=Math.pow(5.5,ease(d));x=BITE[0];y=lerp(1078,BITE[1],ease(seg(t,2.5,2.9)))}
    const cam={x:x+Math.sin(t*2.2)*4,y,z};if(d>0)cam.x=x;
    person(t,cam,false);grade();
    if(d>0){inside(t);const q=ease(seg(t,2.5,3.2)),sx=(BITE[0]-cam.x)*cam.z+540,sy=(BITE[1]-cam.y)*cam.z+800,r=lerp(40,1500,q*q);
      portal(sx,sy,r,lerp(sx,540,q),lerp(sy,800,q),Math.max(lerp(.25,1,q),Math.min(1,r/480)),seg(t,2.5,2.68));
      const f=ease(seg(t,3.08,3.3));if(f>0){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=f;ctx.drawImage(ins,0,0);ctx.globalAlpha=1}}
  }else if(t<19.6){inside(t);ctx.drawImage(ins,0,0)}
  else{inside(t);
    const u=ease(seg(t,19.6,20.5)),push=ease(seg(t,20.5,21.73));
    const z=Math.exp(lerp(Math.log(6),Math.log(1.17),u))*(1+.05*push),cam={x:lerp(BITE[0],515,u),y:lerp(BITE[1],840,u)+10*push,z};
    person(t,cam,true);grade();
    const q=ease(seg(t,19.6,20.35)),sx=(BITE[0]-cam.x)*cam.z+540,sy=(BITE[1]-cam.y)*cam.z+800,r=lerp(1500,30,q);
    portal(sx,sy,r,lerp(540,sx,q),lerp(800,sy,q),Math.min(1,r/480),1-seg(t,20.15,20.4))}
  ctx.setTransform(1,0,0,1,0,0);captions(t);legal(t);
};
window.EVENTS=[
 {t:0.0,type:'whoosh',dur:0.45,g:-13},{t:0.3,type:'puncture',dur:0.25,g:-6},{t:0.5,type:'suction',dur:0.85,g:-13},{t:1.38,type:'crack',dur:0.35,g:-7},
 {t:1.55,type:'whoosh',dur:0.7,g:-12},{t:2.5,type:'whoosh',dur:0.9,g:-7},{t:3.3,type:'impact',dur:0.4,g:-12},
 {t:3.65,type:'metal_scrape',dur:0.35,g:-18},{t:4.3,type:'metal_scrape',dur:0.35,g:-18},
 ...[5.0,5.87,6.74,7.61,8.48].map(t=>({t,type:'thump',dur:0.5,g:-12})),
 {t:5.0,type:'liquid',dur:4.2,g:-16},{t:9.5,type:'whoosh',dur:0.9,g:-10},{t:10.4,type:'suction',dur:1.3,g:-12},{t:11.2,type:'liquid',dur:3.0,g:-14},
 {t:14.5,type:'suction',dur:1.4,g:-13},{t:16.3,type:'rumble',dur:3.0,g:-13},{t:19.15,type:'click',dur:0.25,g:-5},{t:19.6,type:'whoosh',dur:1.0,g:-8},{t:20.6,type:'click',dur:0.25,g:-10}];
window.setWords=setWords;
