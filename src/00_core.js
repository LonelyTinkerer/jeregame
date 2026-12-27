"use strict";
const cv=document.getElementById('c'),W=480,H=720;let g=cv.getContext('2d');
function fit(){const s=Math.min(innerWidth/W,innerHeight/H),d=Math.min(devicePixelRatio||1,2);cv.style.width=W*s+'px';cv.style.height=H*s+'px';cv.width=Math.round(W*s*d);cv.height=Math.round(H*s*d);g.setTransform(cv.width/W,0,0,cv.height/H,0,0)}
addEventListener('resize',fit);fit();

/* ---------- storage, sound ---------- */
let save={who:'jeremias',best:{}};
try{Object.assign(save,JSON.parse(localStorage.getItem('jeregame')||'{}'))}catch(e){}
const persist=()=>{try{localStorage.setItem('jeregame',JSON.stringify(save))}catch(e){}};
const bkey=k=>save.who+'_'+k;
function record(k,v,higher){const o=save.best[bkey(k)];if(o===undefined||(higher?v>o:v<o)){save.best[bkey(k)]=v;persist();return true}return false}
let ac;function audio(){ac=ac||new AudioContext();ac.resume();return ac}
function beep(f,d=.08,type='square',when=0,vol=.05){try{audio();const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+when;o.type=type;o.frequency.value=f;v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(v);v.connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}
let noiseBuf=null;
function noise(d=.15,vol=.15,hp=1000,when=0){try{audio();if(!noiseBuf){noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=noiseBuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain(),t=ac.currentTime+when;s.buffer=noiseBuf;f.type='highpass';f.frequency.value=hp;v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(v);v.connect(ac.destination);s.start(t);s.stop(t+d)}catch(e){}}
function thump(f=60,d=.25,vol=.4,when=0){try{audio();const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+when;o.type='sine';o.frequency.setValueAtTime(f*2.5,t);o.frequency.exponentialRampToValueAtTime(f,t+d*.4);v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(v);v.connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}
const fanfare=()=>[523,659,784,1047].forEach((f,i)=>beep(f,.18,'triangle',i*.12));
const sad=()=>{beep(220,.25,'sawtooth');beep(150,.4,'sawtooth',.2)};
const ding=()=>{beep(988,.08,'triangle');beep(1319,.12,'triangle',.07)};

/* ---------- drawing helpers ---------- */
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
function rr(x,y,w,h,r,fill,stroke,lw){g.beginPath();g.roundRect(x,y,w,h,r);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||2;g.stroke()}}
function circ(x,y,r,fill,stroke,lw){g.beginPath();g.arc(x,y,Math.max(0,r),0,7);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||2;g.stroke()}}
function ell(x,y,a,b,fill,stroke,lw,rot){g.beginPath();g.ellipse(x,y,Math.max(0,a),Math.max(0,b),rot||0,0,7);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||2;g.stroke()}}
function poly(pts,fill,stroke,lw){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||2;g.stroke()}}
function line(x1,y1,x2,y2,c,lw){g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=c;g.lineWidth=lw||2;g.lineCap='round';g.stroke()}
function stroke(a,c,w){g.beginPath();a.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke()}
function text(s,x,y,size,col,align,outline){g.font=`900 ${size}px "Trebuchet MS",sans-serif`;g.textAlign=align||'center';g.textBaseline='middle';if(outline){g.lineJoin='round';g.lineWidth=size/5;g.strokeStyle=outline;g.strokeText(s,x,y)}g.fillStyle=col||'#fff';g.fillText(s,x,y)}
function wrap(s,w,size){g.font=`900 ${size}px "Trebuchet MS",sans-serif`;const out=[];let l='';for(const word of s.split(' ')){const n=l?l+' '+word:word;if(l&&g.measureText(n).width>w){out.push(l);l=word}else l=n}out.push(l);return out}
function heart(x,y,s,fill){g.save();g.translate(x,y);g.scale(s,s);g.beginPath();g.moveTo(0,6);g.bezierCurveTo(-14,-4,-8,-14,0,-6);g.bezierCurveTo(8,-14,14,-4,0,6);g.fillStyle=fill||'#e8413c';g.fill();g.strokeStyle=INK;g.lineWidth=1.5;g.stroke();g.restore()}
function hearts(n,max,x,y){for(let i=0;i<max;i++)heart(x+i*24,y,1,i<n?'#e8413c':'rgba(255,255,255,.5)')}

/* ---------- the stars: Jeremias and Louis ---------- */
const INK='#2b1d17',SKIN='#f6cfae';
const WHO={
 jeremias:{name:'Jeremias',hair:'#86653f',hi:'#b0915f',eye:'#7a7a4a',top:'#1f3260',shirt:'#f07a2a',legs:'#3a3f4a'},
 louis:{name:'Louis',hair:'#996c40',hi:'#cda06a',eye:'#6c8fae',top:'#f4c22b',shirt:'#24395f',legs:'#3f6594'}};
const other=k=>k==='jeremias'?'louis':'jeremias';
// head centred at 0,0, radius ~30
function head(k){const c=WHO[k];
 if(k==='louis'){for(let i=0;i<13;i++){const a=Math.PI*.82+i*Math.PI*1.36/12;circ(Math.cos(a)*29,Math.sin(a)*28-2,13,c.hair,INK,3)}circ(0,-6,31,c.hair)}
 else circ(0,-4,32,c.hair,INK,3);
 circ(-28,4,7,SKIN,INK,2.5);circ(28,4,7,SKIN,INK,2.5);
 ell(0,4,27,30,SKIN,INK,2.5);
 if(k==='louis'){[[-22,-17],[-11,-23],[2,-22],[14,-24],[23,-16],[-4,-31],[10,-32],[-18,-28]].forEach(([x,y],i)=>{circ(x,y,9.5,c.hair);g.beginPath();g.arc(x,y,6,i%2?0:2,i%2?4:6);g.strokeStyle=c.hi;g.lineWidth=2.5;g.stroke()})}
 else{ // straight dark-blond hair, side-swept fringe
  g.beginPath();g.moveTo(-29,8);g.quadraticCurveTo(-35,-36,0,-35);g.quadraticCurveTo(35,-36,29,8);g.lineTo(27,-6);
  g.quadraticCurveTo(14,-12,2,-11);g.quadraticCurveTo(-14,-10,-24,-4);g.lineTo(-27,8);g.closePath();g.fillStyle=c.hair;g.fill();g.strokeStyle=INK;g.lineWidth=2.5;g.stroke();
  for(const[x1,y1,x2,y2]of[[-18,-28,-24,-8],[-6,-31,-12,-12],[6,-31,4,-14],[16,-28,18,-12]])stroke([[x1,y1],[(x1+x2)/2+2,(y1+y2)/2],[x2,y2]],c.hi,2);
  stroke([[24,-20],[27,-4]],c.hi,2)}
 for(const s of[-1,1]){ell(s*11,3,6,5,'#fff',INK,1.5);circ(s*11,3.5,3.6,c.eye);circ(s*11,3.5,1.7,INK);circ(s*11+1.3,2,1.1,'#fff');line(s*5,-5,s*17,-6,k==='louis'?'#6b4a2c':'#6e5230',2.5)}
 g.beginPath();g.moveTo(1,7);g.quadraticCurveTo(5,14,-1,14);g.strokeStyle='#b98366';g.lineWidth=2;g.stroke();
 g.beginPath();g.moveTo(-11,19);g.quadraticCurveTo(0,22,11,19);g.quadraticCurveTo(0,33,-11,19);g.closePath();g.fillStyle='#fff';g.fill();g.strokeStyle='#a4524a';g.lineWidth=2.5;g.stroke();
 circ(-18,14,4,'rgba(230,120,110,.3)');circ(18,14,4,'rgba(230,120,110,.3)');
}
// helmet on top of a head (for bike, ski, sledge)
function helmet(col){g.beginPath();g.arc(0,-8,34,Math.PI*1.04,Math.PI*1.96);g.closePath();g.fillStyle=col;g.fill();g.strokeStyle=INK;g.lineWidth=2.5;g.stroke();rr(-30,-14,60,6,3,'rgba(0,0,0,.25)');line(-10,-40,-6,-22,'rgba(255,255,255,.5)',3);line(8,-41,10,-22,'rgba(255,255,255,.5)',3)}
// full figure: feet at x,y; s=1 is about 130px tall
function kid(k,x,y,s,step,opt){const c=WHO[k];opt=opt||{};g.save();g.translate(x,y);g.scale(s,s);
 const sw=Math.sin(step||0)*6;
 line(-8,-30,-10-sw,-3,INK,15);line(8,-30,10+sw,-3,INK,15);line(-8,-30,-10-sw,-3,c.legs,10);line(8,-30,10+sw,-3,c.legs,10);
 rr(-18-sw,-6,16,9,4,'#f4f4f4',INK,2);rr(2+sw,-6,16,9,4,'#f4f4f4',INK,2);
 const ay=opt.armsUp?-1:1;
 line(-17,-58,-26,-58+ay*22+sw/2,INK,13);line(17,-58,26,-58+ay*22-sw/2,INK,13);line(-17,-58,-26,-58+ay*22+sw/2,c.top,8);line(17,-58,26,-58+ay*22-sw/2,c.top,8);
 circ(-27,-58+ay*25+sw/2,5,SKIN,INK,2);circ(27,-58+ay*25-sw/2,5,SKIN,INK,2);
 rr(-18,-66,36,40,10,c.top,INK,2.5);
 if(k==='louis'){poly([[-8,-65],[8,-65],[9,-27],[-9,-27]],c.shirt);line(-9,-63,-10,-28,'#aaa',1.5);line(9,-63,10,-28,'#aaa',1.5)}
 else{line(0,-64,0,-28,'#9aa6c4',2);rr(-4,-62,8,4,2,c.shirt);poly([[6,-44],[16,-48],[14,-34]],c.shirt,INK,1);line(-18,-60,-12,-60,c.shirt,2)}
 if(opt.cape){poly([[-18,-64],[18,-64],[30,-10],[-30,-10]],'#3b1f6e',INK,2);poly([[-18,-64],[18,-64],[22,-50],[-22,-50]],'#e8413c',INK,2)}
 g.translate(0,-92);head(k);if(opt.helmet)helmet(opt.helmet);if(opt.hat){rr(-30,-38,60,8,3,'#222',INK,2);rr(-20,-82,40,46,4,'#222',INK,2);rr(-20,-48,40,7,0,'#e8413c')}g.restore()}
function face(k,x,y,s,opt){g.save();g.translate(x,y);g.scale(s,s);head(k);if(opt&&opt.helmet)helmet(opt.helmet);if(opt&&opt.beanie){g.beginPath();g.arc(0,-8,34,Math.PI*1.02,Math.PI*1.98);g.closePath();g.fillStyle=opt.beanie;g.fill();g.strokeStyle=INK;g.lineWidth=2.5;g.stroke();rr(-34,-14,68,10,5,'#fff',INK,2);circ(0,-46,8,'#fff',INK,2)}g.restore()}

/* ---------- input ---------- */
let btns=[],keys={},held=null,scene,drag=null;
function button(label,x,y,w,h,fn,col,size){btns.push({x,y,w,h,fn});rr(x,y+4,w,h,12,'rgba(0,0,0,.3)');rr(x,y,w,h,12,col||'#e8413c','#fff',3);text(label,x+w/2,y+h/2+1,size||20)}
function hold(label,x,y,w,h,key,col,size){btns.push({x,y,w,h,key});rr(x,y+4,w,h,12,'rgba(0,0,0,.3)');rr(x,y,w,h,12,keys[key]?'#ffd23f':(col||'rgba(20,48,74,.8)'),'#fff',3);text(label,x+w/2,y+h/2+1,size||20)}
function dpad(cx,cy,only){for(const[d,dx,dy,a]of[['ArrowUp',0,-1,'▲'],['ArrowDown',0,1,'▼'],['ArrowLeft',-1,0,'◀'],['ArrowRight',1,0,'▶']]){if(only&&!only.includes(d))continue;const x=cx+dx*62-29,y=cy+dy*(only?0:50)-24;btns.push({x,y,w:58,h:48,key:d});rr(x,y,58,48,12,keys[d]?'#ffd23f':'rgba(20,48,74,.75)','#fff',2);text(a,x+29,y+25,20)}}
const pos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}};
function press(k){if(!keys[k]){keys[k]=true;scene.key&&scene.key(k)}}
cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}try{audio()}catch(_){}
 const p=pos(e);for(let i=btns.length-1;i>=0;i--){const b=btns[i];if(p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h){if(b.key){held=b.key;press(b.key)}else{beep(440,.05);b.fn()}return}}
 if(scene.touch){touchIds.add(e.pointerId);return scene.touch('down',e.pointerId,p)}
 drag={sx:p.x,sy:p.y};scene.down&&scene.down(p)});
// scenes with a touch() handler get every finger separately (for multi-finger gestures)
const touchIds=new Set();
cv.addEventListener('pointermove',e=>{if(touchIds.has(e.pointerId)&&scene.touch)return scene.touch('move',e.pointerId,pos(e));if(drag&&scene.move)scene.move(pos(e))});
function up(e){if(touchIds.has(e.pointerId)){touchIds.delete(e.pointerId);if(scene.touch)scene.touch('up',e.pointerId,pos(e));return}if(held){keys[held]=false;const k=held;held=null;scene.release&&scene.release(k);return}if(drag){const p=pos(e),d=drag;drag=null;scene.up&&scene.up(p,p.x-d.sx,p.y-d.sy)}}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
const KM={w:'ArrowUp',a:'ArrowLeft',s:'ArrowDown',d:'ArrowRight'};
addEventListener('keydown',e=>{if(scene.raw&&!e.repeat)scene.raw(e.key,true);const k=KM[e.key]||e.key;if(k.startsWith('Arrow')||k===' '||k==='Enter'){e.preventDefault();if(!e.repeat)press(k)}else if(!e.repeat&&scene.key)scene.key(k);if(k==='Escape')toMap()});
addEventListener('keyup',e=>{if(scene.raw)scene.raw(e.key,false);const k=KM[e.key]||e.key;keys[k]=false;scene.release&&scene.release(k)});
function go(s){scene=s;keys={};held=null;drag=null;btns=[];touchIds.clear()}

function topbar(title,right){rr(0,0,W,52,0,'#14304a');button('Karte',8,8,70,36,toMap,'#2f7fb5',17);text(title,215,27,20);if(right)text(right,W-10,27,17,'#ffd23f','right')}
function panel(title,lines,buttons,who){rr(40,200,400,330,22,'rgba(255,255,255,.96)','#14304a',4);text(title,240,240,28,'#e8413c');
 kid(who||save.who,100,430,1);lines.forEach((l,i)=>text(l,285,290+i*28,17,'#14304a'));buttons.forEach((b,i)=>button(b[0],70+i*(340/buttons.length+5),455,340/buttons.length-5,50,b[1],i?'#2f7fb5':'#e8413c',18))}
function bubble(str,x,y,w,size,tail){const l=wrap(str,w-24,size),h=l.length*(size+4)+18;rr(x,y,w,h,14,'#fff',INK,2.5);if(tail!=null){poly([[tail-10,y+h-2],[tail+10,y+h-2],[tail,y+h+16]],'#fff',INK,2);g.fillStyle='#fff';g.fillRect(tail-9,y+h-4,18,3)}l.forEach((s,i)=>text(s,x+w/2,y+11+size/2+i*(size+4),size,'#14304a'));return h}

/* a standard game frame: intro card, play, end card (and the two-player result) */
const RAND0=Math.random;
function rng(seed){let s=seed>>>0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shell(o){
 let st='intro',play=null,res=null,t=0,cd=duo.mode==='net'?3.5:0;
 const start=()=>{Math.random=duo.mode?rng(duo.seed):RAND0;duo.inGame=true;
  play=o.make((r)=>{res=r;st='end';if(r.win)fanfare();else sad();if(duo.mode)duoResult(r.score||{v:0,label:'–'})});st='play';t=0};
 const sc={draw(dt){t+=dt;
  if(st==='play'){play.draw(dt);return}
  if(play)play.draw(0);else (o.bg||(()=>{g.fillStyle='#8fd0f2';g.fillRect(0,0,W,H)}))();
  topbar(o.title);
  g.fillStyle='rgba(20,48,74,.35)';g.fillRect(0,52,W,H-52);
  if(st==='intro'){
   if(duo.mode==='net'){cd-=dt;panel(o.title,o.intro,[]);text('Du bist '+WHO[save.who].name+'. Los in '+Math.max(1,Math.ceil(cd))+' …',240,480,20,'#e8413c');if(cd<=0)start()}
   else panel(o.title,o.intro.concat(duo.mode==='local'?['','Jetzt spielt '+WHO[save.who].name+'!']:[]),[['Los!',start]])}
  else if(duo.mode)drawDuo();
  else panel(res.head||(res.win?'Super!':'Schade!'),res.lines.concat(res.rec?['Neuer Rekord! 🏆']:[]),[[res.again||'Nochmal',start],['Karte',toMap]])},
  key(k){if(st==='play'){play.key&&play.key(k);return}if(st==='intro'&&duo.mode!=='net'&&(k==='Enter'||k===' '))start()},
  down(p){st==='play'&&play.down&&play.down(p)},move(p){st==='play'&&play.move&&play.move(p)},up(p,dx,dy){st==='play'&&play.up&&play.up(p,dx,dy)},release(k){st==='play'&&play.release&&play.release(k)},
  get touch(){return st==='play'&&play&&play.touch?(t,id,p)=>play.touch(t,id,p):undefined},
  get raw(){return st==='play'&&play&&play.raw?(k,d)=>play.raw(k,d):undefined}};
 return sc}

/* ---------- scenery ---------- */
function tree(x,y,s){rr(x-3*s,y-10*s,6*s,12*s,1,'#6b4429');circ(x,y-22*s,14*s,'#2f8a4a','#1d5e31',1.5);circ(x-8*s,y-14*s,9*s,'#3a9c55');circ(x+8*s,y-15*s,9*s,'#2f8a4a')}
function pine(x,y,s,snow){rr(x-3*s,y-8*s,6*s,10*s,1,'#6b4429');for(let i=0;i<3;i++){const t=y-8*s-i*10*s;poly([[x-(17-i*3)*s,t],[x+(17-i*3)*s,t],[x,t-18*s]],'#1f6b4a','#134a33',1.5);if(snow)poly([[x-(8-i*2)*s,t-9*s],[x+(8-i*2)*s,t-9*s],[x,t-18*s]],'#fff')}}
function house(x,y,w,h,col,roof){rr(x,y,w,h,2,col||'#e8d5b5',INK,2);poly([[x-6,y+2],[x+w/2,y-h*.45],[x+w+6,y+2]],roof||'#b5523a',INK,2);for(let i=0;i<Math.floor(w/22);i++)for(let j=0;j<Math.floor((h-10)/26);j++)rr(x+8+i*22,y+8+j*26,12,15,1,'#bfe3f5',INK,1.2)}
function car(x,y,w,h,col){const hz=w>h;rr(x+2,y+2,w-4,h-4,10,col,INK,2.5);
 if(hz){rr(x+w*.24,y+7,w*.18,h-14,4,'#bfe3f5',INK,1.5);rr(x+w*.62,y+7,w*.13,h-14,4,'#bfe3f5',INK,1.5)}
 else{rr(x+7,y+h*.22,w-14,h*.18,4,'#bfe3f5',INK,1.5);rr(x+7,y+h*.62,w-14,h*.13,4,'#bfe3f5',INK,1.5)}}
// green Basel tram (BVB "Drämmli") seen from above, horizontal
function tramTop(x,y,w,h){rr(x,y,w,h,10,'#3c9a3c',INK,2.5);rr(x+6,y+5,w-12,h-10,6,'#57b557');for(let i=14;i<w-14;i+=32)line(x+i,y+4,x+i,y+h-4,'#2f7a2f',2);rr(x+w-14,y+6,8,h-12,3,'#bfe3f5',INK,1)}
// side-view bicycle, wheels at y, centre x
function bikeSide(x,y,s,col,rot){g.save();g.translate(x,y);g.rotate(rot||0);g.scale(s,s);
 circ(-22,0,15,null,INK,3.5);circ(22,0,15,null,INK,3.5);circ(-22,0,13,null,'#999',1);circ(22,0,13,null,'#999',1);
 stroke([[-22,0],[-4,-2],[14,-24],[-12,-24],[-4,-2]],col,4.5);stroke([[14,-24],[22,0]],col,4.5);stroke([[-12,-24],[-22,0]],col,4.5);
 line(-14,-30,-8,-30,INK,4);line(-12,-24,-12,-30,INK,3);line(14,-24,16,-34,INK,3);line(12,-34,22,-34,INK,3.5);circ(-4,-2,4,'#666');g.restore()}
