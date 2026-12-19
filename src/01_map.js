/* ---------- Basel: title and map ---------- */
const riverY=x=>150+x*.18;
function munster(x,y,s){g.save();g.translate(x,y);g.scale(s,s);
 rr(-34,-40,68,40,2,'#c0553f',INK,2);poly([[-38,-38],[0,-62],[38,-38]],'#d9a441',INK,2);for(let i=-30;i<30;i+=10)for(let j=-56;j<-40;j+=6)if(Math.abs(i)<(j+62)*1.4)rr(i,j,6,3,1,(i/10+j/6)%2?'#2f6e4f':'#c9a23a');
 for(const sx of[-28,16]){rr(sx,-86,14,86,1,'#b54a35',INK,2);poly([[sx-2,-86],[sx+7,-112],[sx+16,-86]],'#8a3a2a',INK,2);rr(sx+4,-74,6,10,3,'#5a2a20')}
 g.beginPath();g.arc(0,-22,10,Math.PI,0);g.fillStyle='#5a2a20';g.fill();g.restore()}
function bgBasel(t){g.fillStyle='#8fd0f2';g.fillRect(0,0,W,H);
 // hills of the Black Forest far away
 g.beginPath();g.moveTo(0,300);g.bezierCurveTo(120,230,260,260,480,220);g.lineTo(480,330);g.lineTo(0,330);g.fillStyle='#7aa6c2';g.fill();
 for(let i=0;i<12;i++)house(i*42-6,300+(i%3)*8,34,30,['#e8d5b5','#f1c8a0','#dfe4ea'][i%3],'#b5523a');
 munster(330,346,1.1);
 g.fillStyle='#4fb0d6';g.fillRect(0,350,W,90);for(let i=0;i<9;i++){const x=(i*60+t*25)%520-20;stroke([[x,370+i%3*22],[x+22,368+i%3*22]],'rgba(255,255,255,.7)',3)}
 // Mittlere Brücke
 rr(-10,352,W+20,14,0,'#c9b79a',INK,2);for(let i=0;i<6;i++){g.beginPath();g.arc(30+i*90,380,26,Math.PI,0);g.fillStyle='#4fb0d6';g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke()}
 g.fillStyle='#9fd37a';g.fillRect(0,440,W,H)}
function titleScene(){let t=0;return{draw(dt){t+=dt;bgBasel(t);
 text('JEREMIAS & LOUIS',240,60,40,'#ffd23f','center','#14304a');text('in Basel',240,106,30,'#fff','center','#14304a');
 text('Wer spielt heute?',240,170,22,'#14304a','center','#fff');
 ['jeremias','louis'].forEach((k,i)=>{const x=130+i*220,sel=save.who===k;rr(x-95,200,190,320,20,sel?'#fff7d1':'rgba(255,255,255,.75)',sel?'#e8413c':'#fff',sel?6:3);
  kid(k,x,465,1.6,sel?t*7:0);text(WHO[k].name,x,495,26,'#14304a');
  btns.push({x:x-95,y:200,w:190,h:320,fn(){save.who=k;persist()}})});
 const solo=()=>{duo.mode=null;leave();go(mapScene())};
 button('Alleine',40,560,190,70,solo,'#e8413c',26);button('Zu zweit',250,560,190,70,()=>go(modeScene()),'#2f7fb5',26);
 text('Zu zweit: am gleichen Gerät oder mit zwei Handys',240,660,14,'#fff','center','#14304a')},
 key(k){if(k==='ArrowLeft')save.who='jeremias';if(k==='ArrowRight')save.who='louis';if(k==='Enter'||k===' '){duo.mode=null;leave();go(mapScene())}}}}


/* ---------- the comic map of Basel ---------- */
const GAMES=[];
function addGame(o){GAMES.push(o)}
function medal(gm){const v=save.best[bkey(gm.id)];return v===undefined?'Noch nicht gespielt':'Rekord: '+gm.rec(v)}
// The Rhine comes in from the east (right), bends at the Münster and flows north (top) towards Germany.
// Kleinbasel lies on the outside of the bend (top right), Grossbasel inside it (left and below).
const RIV=(()=>{const P=[[530,262],[420,250],[318,228],[250,186],[214,124],[196,40]],out=[];
 for(let i=0;i<P.length-1;i++){const a=i?[(P[i-1][0]+P[i][0])/2,(P[i-1][1]+P[i][1])/2]:P[0],b=P[i],c=i<P.length-2?[(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2]:P[i+1];
  for(let k=0;k<12;k++){const u=k/12;out.push([(1-u)*(1-u)*a[0]+2*u*(1-u)*b[0]+u*u*c[0],(1-u)*(1-u)*a[1]+2*u*(1-u)*b[1]+u*u*c[1]])}}
 out.push(P[P.length-1]);return out})();
const RW=28;
function rivPt(f){// f from 0 (east) to 1 (north): point and flow direction
 const n=RIV.length-1,i=Math.min(n-1,Math.max(0,Math.floor(f*n))),u=f*n-i,a=RIV[i],b=RIV[i+1];return{x:a[0]+(b[0]-a[0])*u,y:a[1]+(b[1]-a[1])*u,ang:Math.atan2(b[1]-a[1],b[0]-a[0])}}
const nearRiver=(x,y,m)=>RIV.some(p=>Math.hypot(p[0]-x,p[1]-y)<RW+m);
const PIN={kajak:[206,96],surf:[440,252],frosch:[372,158],zauber:[128,262],drums:[262,436],trampolin:[372,458],velo:[176,506],ski:[66,476],badminton:[64,632],mtb:[246,640],schlitten:[420,652]};
let mapPos={x:186,y:446};
let mapLayer=null;
function mapPin(gm){const p=PIN[gm.id];if(p){gm.x=p[0];gm.y=p[1]}return gm}
function srand(s){return()=>(s=(s*16807)%2147483647)/2147483647}
function shade(f){g.save();g.translate(4,5);g.globalAlpha=.18;f('#000');g.restore();f()}
function ribbon(s,x,y,size){g.font=`900 ${size}px "Trebuchet MS",sans-serif`;const w=g.measureText(s).width+18,h=size+10;
 for(const d of[-1,1])poly([[x+d*(w/2+10),y+4],[x+d*w/2,y-h/2+4],[x+d*w/2,y+h/2+4]],'#b23a2e',INK,2);
 rr(x-w/2,y-h/2,w,h,4,'#e8413c',INK,2.5);text(s,x,y+1,size,'#fff')}
function hut(x,y,w,h,wall,roof){// a simple comic house standing on (x,y)
 rr(x-w/2+3,y-h+4,w,h,2,'rgba(0,0,0,.16)');rr(x-w/2,y-h,w,h,2,wall,INK,2);poly([[x-w/2-4,y-h+1],[x,y-h-h*.62],[x+w/2+4,y-h+1]],roof,INK,2);
 rr(x-w/4-3,y-h+5,6,6,1,'#9fd3f0',INK,1);rr(x+w/4-3,y-h+5,6,6,1,'#9fd3f0',INK,1);rr(x-3,y-8,6,8,1,'#7a4a2a',INK,1)}
const WALLS=['#f6e3c3','#f4c9a3','#e9edf0','#f7e6a6','#f2d0c4'],ROOFS=['#d4553a','#b9472f','#c86a3c'];
function bush(x,y,r){circ(x+2,y+3,r,'rgba(0,0,0,.15)');circ(x,y,r,'#5fae4e',INK,2);circ(x-r*.3,y-r*.3,r*.35,'#7cc463')}
function fir(x,y,s,snow){poly([[x-14*s,y],[x,y-34*s],[x+14*s,y]],snow?'#2f7a5a':'#2f8a55',INK,2);if(snow)poly([[x-6*s,y-20*s],[x,y-34*s],[x+6*s,y-20*s]],'#fff',INK,1.2);rr(x-2.5*s,y,5*s,6*s,1,'#6b4429')}
function segDist(px,py,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1,u=clamp(((px-a[0])*dx+(py-a[1])*dy)/l,0,1);return Math.hypot(px-a[0]-u*dx,py-a[1]-u*dy)}
function bridgeEnds(f){const p=rivPt(f),nx=-Math.sin(p.ang),ny=Math.cos(p.ang),d=RW+14,e1=[p.x+nx*d,p.y+ny*d],e2=[p.x-nx*d,p.y-ny*d];return e1[1]>e2[1]?{s:e1,n:e2}:{s:e2,n:e1}}
const BR1=.62,BR2=.27;
function mapRoads(){const m=bridgeEnds(BR1),w=bridgeEnds(BR2);
 return[
  {w:10,p:[m.s,[205,300],[232,352]]},// Mittlere Brücke south to the station
  {w:9,p:[m.n,[300,146],[372,170]]},// Mittlere Brücke north to Wettsteinplatz
  {w:10,p:[w.n,[372,170],[372,52]]},// Wettsteinbrücke to Wettsteinplatz and on north
  {w:9,p:[w.s,[w.s[0]-6,322]]},// Wettsteinbrücke south to the cross street
  {w:9,p:[[0,300],[205,300],[480,330]]},// cross street in Grossbasel
  {w:10,p:[[150,416],[W,416]]},{w:12,p:[[150,506],[W,506]]},
  {w:9,p:[[216,398],[216,566]]},
  {w:9,p:[[318,398],[318,566],[340,610],[372,660],[384,724]]}]}// through Gundeli and out to Nuglar
function drawMapLayer(){const R=srand(11),roads=mapRoads(),S=[];
 const sprite=(y,f)=>S.push({y,f});
 // ground
 g.fillStyle='#a9d98b';g.fillRect(0,0,W,H);
 shade(c=>rr(-10,52,W+20,516,0,c||'#f1e4cc',c?null:INK,2.5));
 g.fillStyle='#ece0c6';g.fillRect(0,398,W,168);
 shade(c=>ell(70,140,46,30,c||'#9fd37f',c?null:INK,2));
 shade(c=>ell(338,300,62,20,c||'#c9e7a8',c?null:INK,2));
 shade(c=>rr(98,240,62,46,8,c||'#e4d6ba',c?null:INK,2));
 shade(c=>rr(340,440,66,46,6,c||'#93cf72',c?null:INK,2));ell(372,472,16,9,'#2b2b3b',INK,2);
 // snow field towards Nuglar
 shade(c=>{g.beginPath();g.moveTo(392,724);g.bezierCurveTo(400,640,440,600,490,596);g.lineTo(490,724);g.closePath();g.fillStyle=c||'#f4f8ff';g.fill();if(!c){g.strokeStyle=INK;g.lineWidth=2.5;g.stroke()}});
 // the Rhine (water lies at ground level; bridges are drawn over it later)
 const rp=()=>{g.beginPath();RIV.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]))};
 g.lineCap='round';g.lineJoin='round';rp();g.strokeStyle=INK;g.lineWidth=RW*2+6;g.stroke();rp();g.strokeStyle='#4aa8d8';g.lineWidth=RW*2;g.stroke();rp();g.strokeStyle='#62bde6';g.lineWidth=RW;g.stroke();
 // railway
 rr(-4,352,W+8,46,0,'#bdb3a2',INK,2);for(let i=0;i<6;i++)line(0,358+i*7,W,358+i*7,'#7d746a',2);
 // roads: all edges first, then all surfaces, so crossings join cleanly
 for(const r of roads)stroke(r.p,INK,r.w+5);for(const r of roads)stroke(r.p,'#fffaf0',r.w);
 for(const r of roads)if(r.w>=12)for(let k=0;k<r.p.length-1;k++){const a=r.p[k],b=r.p[k+1],n=Math.hypot(b[0]-a[0],b[1]-a[1])/18|0;for(let j=1;j<n;j+=2)line(a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n,a[0]+(b[0]-a[0])*(j+.5)/n,a[1]+(b[1]-a[1])*(j+.5)/n,'#e0d4b8',2)}
 // Margarethenhügel rises over the end of the streets
 shade(c=>{g.beginPath();g.moveTo(-10,568);g.bezierCurveTo(-4,452,50,404,100,406);g.bezierCurveTo(150,408,188,470,196,568);g.closePath();g.fillStyle=c||'#93cf72';g.fill();if(!c){g.strokeStyle=INK;g.lineWidth=2.5;g.stroke()}});
 for(const[a,b]of[[30,540],[64,548],[120,546],[160,538]])stroke([[a,b],[a+8,b-26]],'rgba(255,255,255,.55)',4);
 // where houses may stand: not on water, roads, rails, pins, landmarks or the hill
 const keep=[[338,290,64],[80,196,56],[360,80,58],[420,410,44],[70,140,56],[129,262,46],[300,100,30],[454,120,40],[262,470,40],[373,462,44]];
 const free=(x,y)=>!nearRiver(x,y-10,20)&&!roads.some(r=>r.p.some((a,k)=>k<r.p.length-1&&segDist(x,y-10,a,r.p[k+1])<r.w/2+18))&&y<344||y>420&&y<566&&x>200;
 const ok=(x,y)=>free(x,y)&&!Object.values(PIN).some(p=>Math.hypot(p[0]-x,p[1]-y)<38)&&!keep.some(k=>Math.hypot(k[0]-x,k[1]-y)<k[2]);
 const okG=(x,y)=>!roads.some(r=>r.p.some((a,k)=>k<r.p.length-1&&segDist(x,y-10,a,r.p[k+1])<r.w/2+16))&&ok(x,y);
 for(let y=92;y<=340;y+=38)for(let x=24;x<W;x+=42){const xx=x+(y/38%2)*18;if(ok(xx,y)&&okG(xx,y)&&R()<.85){const wa=WALLS[R()*5|0],ro=ROOFS[R()*3|0];sprite(y,()=>hut(xx,y,26,18,wa,ro))}}
 for(const y of[456,500,556])for(let x=212;x<W;x+=30)if(okG(x,y)){const wa=WALLS[(x/30|0)%5],ro=ROOFS[(x/30|0)%3];sprite(y,()=>hut(x,y,24,18,wa,ro))}
 // landmarks
 sprite(120,()=>{shade(c=>rr(288,58,26,62,3,c||'#7fa6c4',c?null:INK,2.5));for(let k=66;k<114;k+=9)line(292,k,310,k,'#5b84a5',2)});
 sprite(158,()=>{shade(c=>poly([[436,158],[436,70],[446,70],[446,84],[456,84],[456,100],[464,100],[464,118],[472,118],[472,158]],c||'#f7f9fb',c?null:INK,2.5));for(let k=80;k<156;k+=8)line(439,k,469,k,'rgba(90,120,150,.3)',1.5)});
 sprite(304,()=>munster(338,304,.66));
 sprite(392,()=>{shade(c=>{g.beginPath();g.moveTo(170,372);g.lineTo(170,350);g.quadraticCurveTo(232,300,294,350);g.lineTo(294,372);g.closePath();g.fillStyle=c||'#a9c6d8';g.fill();if(!c){g.strokeStyle=INK;g.lineWidth=2.5;g.stroke()}});
  for(let k=1;k<6;k++)line(170+k*20.7,372,170+k*20.7,336-Math.sin(k/6*Math.PI)*14,'#7c9db2',2);
  shade(c=>rr(160,366,144,24,4,c||'#efe6d4',c?null:INK,2.5));circ(232,348,10,'#fff',INK,2.5);line(232,348,232,341,INK,2);line(232,348,238,348,INK,2);rr(170,371,34,14,3,'#e8413c',INK,1.5);text('SBB',187,378,10,'#fff')});
 sprite(420,()=>{hut(112,420,22,18,'#f6efe0','#8c3a2a');rr(124,394,9,26,1,'#f6efe0',INK,2);poly([[122,395],[128.5,380],[135,395]],'#8c3a2a',INK,2)});
 sprite(500,()=>{shade(c=>rr(240,464,44,36,3,c||'#ffd98a',c?null:INK,2.5));poly([[234,466],[262,444],[290,466]],'#c84a35',INK,2.5);for(let i=0;i<3;i++)rr(246+i*12,472,7,8,1,'#9fd3f0',INK,1);rr(256,486,10,14,2,'#7a4a2a',INK,1.5);circ(262,456,7,'#fff',INK,2);text('33',262,457,8,INK)});
 // the south
 for(const[x,y]of[[20,610],[110,612],[26,676],[100,682],[150,700]])sprite(y,()=>hut(x,y,26,20,WALLS[(x/10|0)%5],ROOFS[(x/10|0)%3]));
 sprite(606,()=>{rr(126,580,26,26,2,'#f4ead6',INK,2);poly([[123,582],[139,562],[155,582]],'#7a3a2a',INK,2)});
 for(let i=0;i<14;i++){const x=184+(i%5)*24+(i/5|0)*10,y=604+(i/5|0)*26,s=.8+R()*.25;sprite(y,()=>fir(x,y,s))}
 sprite(638,()=>{shade(c=>rr(296,598,16,40,3,c||'#ddd5c6',c?null:INK,2));shade(c=>ell(304,598,16,7,c||'#a2988a',c?null:INK,2))});
 for(const[x,y]of[[470,640],[466,712]])sprite(y,()=>fir(x,y,.8,true));
 sprite(690,()=>hut(452,690,22,16,'#f6efe0','#8c3a2a'));
 // draw back to front
 S.sort((a,b)=>a.y-b.y).forEach(s=>s.f());
 // region names
 ribbon('Kleinbasel',360,80,13);ribbon('Grossbasel',80,196,13);ribbon('Gundeli',420,410,12)}

function mapFerry(x,y){ell(x+2,y+4,14,6,'rgba(0,0,0,.2)');poly([[x-15,y],[x-9,y-7],[x+9,y-7],[x+15,y],[x+9,y+7],[x-9,y+7]],'#9a6a3e',INK,2);rr(x-5,y-5,10,10,2,'#f6efe0',INK,1.5)}
function bridgeAt(f,name){const p=rivPt(f);g.save();g.translate(p.x,p.y);g.rotate(p.ang);
 rr(-9,-RW-14,22,RW*2+28,3,'rgba(0,0,0,.2)');rr(-11,-RW-16,22,RW*2+28,3,'#e3d2ac',INK,2.5);
 for(const s of[-1,1])line(-11+(s>0?22:0),-RW-12,-11+(s>0?22:0),RW+8,'#b49a6c',3);g.restore()}
function mapScene(){let target=null,t=0,me=mapPos,card=null,sendT=0;GAMES.forEach(mapPin);
 if(!mapLayer){mapLayer=document.createElement('canvas');mapLayer.width=W*2;mapLayer.height=H*2;const keep=g;g=mapLayer.getContext('2d');g.setTransform(2,0,0,2,0,0);try{drawMapLayer()}finally{g=keep}}
 const pick=gm=>{target=gm;card=null};
 return{draw(dt){t+=dt;
  g.drawImage(mapLayer,0,0,W,H);
  // ripples flow downstream; everything on the water is drawn before the bridges
  for(let i=0;i<16;i++){const f=((i/16)+t*.02)%1,p=rivPt(f),o=((i*7)%3-1)*12;const x=p.x-Math.sin(p.ang)*o,y=p.y+Math.cos(p.ang)*o;g.save();g.translate(x,y);g.rotate(p.ang);stroke([[-8,0],[0,-2],[8,0]],'rgba(255,255,255,.8)',2.5);g.restore()}
  {const p=rivPt(.45),k=Math.sin(t*.6)*(RW-10);line(p.x-Math.sin(p.ang)*(RW+4),p.y+Math.cos(p.ang)*(RW+4),p.x+Math.sin(p.ang)*(RW+4),p.y-Math.cos(p.ang)*(RW+4),'rgba(43,29,23,.5)',1.2);mapFerry(p.x-Math.sin(p.ang)*k,p.y+Math.cos(p.ang)*k)}
  bridgeAt(BR1);bridgeAt(BR2);
  // a green tram from the Mittlere Brücke to the station and back
  {const u=(Math.sin(t*.35)+1)/2,a=bridgeEnds(BR1).s,b=[205,300],x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u;g.save();g.translate(x,y);g.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));rr(-16,-6,32,12,5,'#3c9a3c',INK,2);rr(-10,-3,20,6,2,'#bfe3f5');g.restore()}
  // pins
  for(const gm of GAMES){const sel=card===gm,b=sel?Math.sin(t*6)*3:0,px=gm.x,py=gm.y-14+b;
   ell(px,gm.y+8,11,4,'rgba(0,0,0,.3)');poly([[px-8,py+12],[px+8,py+12],[px,gm.y+6]],sel?'#ffd23f':'#e8413c',INK,2);
   circ(px,py,19,sel?'#ffd23f':'#fff',INK,2.5);text(gm.icon,px,py+1,19,INK);
   if(save.best[bkey(gm.id)]!==undefined)circ(px+14,py-14,6,'#ffd23f',INK,1.5);
   g.font='900 11px "Trebuchet MS",sans-serif';const lw=g.measureText(gm.place).width+12;rr(px-lw/2,gm.y+10,lw,17,6,sel?'#e8413c':'#14304a','#fff',1.5);text(gm.place,px,gm.y+19,11,'#fff');
   btns.push({x:px-30,y:py-24,w:60,h:68,fn(){pick(gm)}})}
  // the partner on the other phone
  if(duo.mode==='net'&&net.pos){kid(other(save.who),net.pos.x,net.pos.y+14,.32,0);rr(net.pos.x-26,net.pos.y-46,52,14,5,'rgba(255,255,255,.9)',INK,1);text(WHO[other(save.who)].name,net.pos.x,net.pos.y-39,9,INK)}
  // the walker
  if(target){const off=Math.max(40,target.place.length*3.6+14),sx=target.x+off>470?-off:off,dx=target.x+sx-me.x,dy=target.y-4-me.y,d=Math.hypot(dx,dy),sp=320*dt;if(d<sp){me.x=target.x+sx;me.y=target.y-4;card=target;target=null;ding()}else{me.x+=dx/d*sp;me.y+=dy/d*sp}}
  ell(me.x,me.y+14,11,4,'rgba(0,0,0,.3)');kid(save.who,me.x,me.y+14,.34,target?t*12:0);
  if(duo.mode==='net'&&(sendT-=dt)<0){sendT=.25;send('where',{x:me.x|0,y:me.y|0})}
  // top bar
  rr(0,0,W,52,0,'#14304a');button(duo.mode?'Ende':'Wechseln',8,8,96,36,()=>{if(duo.mode){leave();duo.mode=null}go(titleScene())},'#2f7fb5',16);
  if(duo.mode==='local')text('Zu zweit · Jeremias '+(net.score.jeremias||0)+' : '+(net.score.louis||0)+' Louis',282,27,15);
  else if(duo.mode==='net')text('Zwei Handys · Du '+(net.score[meKey()]||0)+' : '+(net.score[themKey()]||0),282,27,16);
  else text('Basel',240,27,24);face(save.who,W-28,26,.5);
  if(card){rr(20,582,440,126,18,'rgba(43,29,23,.3)');rr(16,576,440,126,18,'#fff7df',INK,3);text(card.icon+' '+card.name,236,602,22,'#e8413c','center');text(card.where,236,628,14,INK);text(duo.mode?'Wer ist besser? Gleiche Strecke für beide.':medal(card),236,650,13,'#c2571a');
   button('Spielen ▶',116,660,240,36,()=>launch(card.id),'#e8413c',20)}
  else if(!target){rr(70,684,340,28,12,'rgba(20,48,74,.85)','#fff',1.5);text('Tipp auf einen Ort!',240,698,15)}},
 key(k){if(k==='Enter'&&card)return launch(card.id);const i=card?GAMES.indexOf(card):-1;if(k==='ArrowRight'||k==='ArrowDown')pick(GAMES[(i+1)%GAMES.length]);if(k==='ArrowLeft'||k==='ArrowUp')pick(GAMES[(i-1+GAMES.length)%GAMES.length])}}}
