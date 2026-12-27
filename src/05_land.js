/* ---------- badminton in Binningen (rules and physics in 05b_badsim.js) ---------- */
function racket(x,y,ang){g.save();g.translate(x,y);g.rotate(ang);line(0,0,0,-26,'#555',3);ell(0,-38,10,13,'rgba(255,255,255,.4)',INK,2);g.restore()}
addGame({id:'badminton',name:'Badminton',place:'Binningen',where:'In der Turnhalle in Binningen',icon:'🏸',x:66,y:618,rec:v=>v+' Siege',
 make:()=>shell({id:'badminton',title:'Badminton Binningen',bg:()=>{g.fillStyle='#e9d6b0';g.fillRect(0,52,W,H)},
 intro:['Finger ziehen = laufen. Nach oben','wischen = Schlag: genau im richtigen','Moment = flach und schnell. SMASH:','stehen, halten, loslassen. 7 Punkte!'],
 make(done){const opp=other(save.who),B=BAD;let S=null,lvl=duo.mode==='net'?'amateur':duo.mode==='local'&&duo.res[duo.p1]&&save.badLvl?save.badLvl:null,t=0,tx=null,swipe=false,labels=[],swP=0,swO=0,jumpP=0,jumpO=0,msg='',msgT=0,shake=0,sent=false;
  const fingers=new Map();let dragId=null,dragPx=0,dragX=0;
  const start=k=>{lvl=k;save.badLvl=k;persist();badLevel(k);S=badNew()};
  if(lvl)start(lvl);
  const label=(txt,col,x,y,size)=>labels.push({txt,col,x,y,size:size||22,t:0});
  const precision=ev=>{const x=ev.side==='p'?S.px+10:S.ox-10,y=GYb-200,sz=ev.side==='p'?26:18;
   if(ev.fault){label((ev.e<0?'−'+(-ev.e):'+'+ev.e)+' Netz!','#2f9e4a',x,y,sz);return}
   if(ev.perfect){label('★',  '#ffd23f',x,y,sz+10);return}
   label(ev.e<0?'−'+(-ev.e):'+'+ev.e,ev.e<0?'#2f9e4a':'#e8413c',x,y,sz)};
  const GYb=B.GY;
  return{draw(dt){
   if(!S){// level choice
    g.fillStyle='#e9d6b0';g.fillRect(0,52,W,H);topbar('Badminton','');text('Wie stark spielt '+WHO[opp].name+'?',240,110,22,'#14304a','center','#fff');
    [['junioren','Junioren','Gemütlich, viel Zeit','#3f9a55'],['amateur','Amateur','Ein richtiges Spiel','#e8a020'],['pro','Pro','Schnell und genau','#e8413c']].forEach(([k,n,d,c],i)=>{
     button('',70,150+i*130,340,108,()=>start(k),c,20);text(n,240,190+i*130,32,'#fff');text(d,240,228+i*130,16,'rgba(255,255,255,.9)');if(save.badLvl===k)text('zuletzt',372,166+i*130,12,'#fff')});
    face(save.who,120,620,.9);face(opp,360,620,.9);text('gegen',240,620,20,'#14304a');return}
   t+=dt;msgT-=dt;swP-=dt;swO-=dt;jumpP-=dt;jumpO-=dt;shake-=dt;
   // input
   const smashHeld=!!(keys.Smash||keys.ArrowDown);let ttx=tx;if(keys.ArrowLeft)ttx=S.px-60;if(keys.ArrowRight)ttx=S.px+60;
   const inp={tx:ttx,swipe:swipe||false,smash:smashHeld};if(swipe)swP=.22;swipe=false;
   const wasCharge=S.charge!=null;const n0=S.ev.length;badStep(S,Math.min(dt,.05),inp);
   if(wasCharge&&S.charge==null&&!smashHeld)swP=.3;
   for(const ev of S.ev.slice(n0)){
    if(ev.k==='hit'){if(ev.side==='p'){swP=.25;if(ev.smash)jumpP=.35}else{swO=.25;if(ev.smash)jumpO=.35}precision(ev);
     if(ev.smash&&!ev.fault){thump(90,.18,.35);noise(.12,.3,1800);shake=.25}else{noise(.05,.2,3000);beep(ev.perfect?880:500,.05,'triangle')}}
    if(ev.k==='whiff'&&ev.side==='p'){label(ev.far?'zu weit weg':ev.e!=null?'+'+ev.e+' zu spät':'verpasst','#e8413c',S.px+10,GYb-200,18)}
    if(ev.k==='point'){msg=ev.w==='p'?'Punkt für dich!':'Punkt für '+WHO[opp].name;msgT=1.2;if(ev.w==='p')ding();else beep(250,.15,'sawtooth')}}
   S.ev.length=0;
   if(S.over&&!sent){sent=true;const win=S.ps>S.os;done({score:{v:S.ps-S.os,label:S.ps+' : '+S.os},win,head:win?'Gewonnen!':'Verloren!',lines:['Du '+S.ps+' : '+S.os+' '+WHO[opp].name,'Stilpunkte: Du '+S.sp+' · '+WHO[opp].name+' '+S.so,'Level: '+BAD_LEVELS[lvl].name],rec:win?record('badminton',(save.best[bkey('badminton')]||0)+1,true):false})}
   // hall
   g.save();if(shake>0)g.translate(rnd(-4,4)*shake*4,rnd(-4,4)*shake*4);
   g.fillStyle='#e9d6b0';g.fillRect(0,52,W,H);for(let i=0;i<W;i+=48)line(i,GYb,i,H,'#d8c093',2);g.fillStyle='#c9e0f2';g.fillRect(0,52,W,330);for(let i=0;i<6;i++)rr(20+i*80,80,60,90,3,'#fff',INK,1.5);
   text('Turnhalle Binningen',240,200,18,'#14304a');g.fillStyle='#2f9e6a';g.fillRect(0,GYb,W,10);line(10,GYb+2,W-10,GYb+2,'#fff',3);
   const jy=k=>k>0?-Math.sin(k/.35*Math.PI)*40:0,charging=S.charge!=null;
   kid(save.who,S.px,GYb+jy(jumpP),.95,S.moving?t*10:0);racket(charging?S.px+6:S.px+24,GYb-(charging?96:72)+jy(jumpP),charging?-.9:swP>0?-1.2:.5);
   if(charging){const p=clamp((S.t-S.charge)/B.CHARGE,0,1);rr(S.px-30,GYb-170,60,10,4,'rgba(0,0,0,.25)');rr(S.px-30,GYb-170,60*p,10,4,p>=1?'#e8413c':'#ffd23f')}
   kid(opp,S.ox,GYb+jy(jumpO),.95,0);racket(S.ox-24,GYb-72+jy(jumpO),swO>0?1.2:-.5);
   line(B.NET,GYb,B.NET,B.NT,'#555',4);for(let y=B.NT;y<B.NT+50;y+=8)line(B.NET-4,y,B.NET+4,y,'#fff',1);rr(B.NET-5,B.NT-4,10,8,2,'#fff',INK,1);
   const sh=S.sh;if(sh){if(sh.trail){sh.trail.push([sh.x,sh.y]);if(sh.trail.length>9)sh.trail.shift();sh.trail.forEach((q,i)=>circ(q[0],q[1],2+i*.6,'rgba(255,140,40,'+(i/12)+')'))}
    g.save();g.translate(sh.x,sh.y);g.rotate(Math.atan2(sh.vy,sh.vx)+Math.PI/2);poly([[-6,-12],[6,-12],[2,0],[-2,0]],'#fff',INK,1.5);circ(0,2,4,'#e8413c',INK,1.5);g.restore()}
   for(const l of labels){l.t+=dt;g.globalAlpha=clamp(1.6-l.t,0,1);text(l.txt,clamp(l.x,40,W-40),l.y-l.t*30,l.size,l.col,'center','#fff');g.globalAlpha=1}labels=labels.filter(l=>l.t<1.6);
   g.restore();
   topbar('Badminton · '+BAD_LEVELS[lvl].name,S.ps+' : '+S.os);
   rr(0,52,W,26,0,'rgba(20,48,74,.55)');text('Stil ★  Du '+S.sp+'   ·   '+WHO[opp].name+' '+S.so,240,65,14,'#fff');
   if(msgT>0)text(msg,240,250,26,'#e8413c','center','#fff');
   // controls: drag and flick on the court, SMASH is held down and let go
   if(!S.over){rr(10,632,300,74,16,'rgba(20,48,74,.75)','#fff',2);text('↔ ziehen = laufen',160,654,15);text('↑ wischen = Schlag',160,684,15);
    const can=!S.moving||charging;hold(charging?'loslassen!':'SMASH',320,632,150,74,'Smash',charging?'#e8413c':can?'#c2571a':'rgba(120,110,100,.8)',charging?20:24);
    if(!can&&smashHeld)text('erst stehen bleiben',395,622,12,'#e8413c','center','#fff')}},
  key(k){if(!S)return;if(k===' '||k==='ArrowUp')swipe=true},
  touch(type,id,p){const now=performance.now();if(!S)return;
   if(type==='down'){fingers.set(id,{x:p.x,y:p.y,hist:[[now,p.y]],done:false});if(dragId===null){dragId=id;dragPx=S.px;dragX=p.x;tx=S.px}return}
   const f=fingers.get(id);if(!f)return;
   if(type==='move'){f.x=p.x;if(id===dragId)tx=clamp(dragPx+(p.x-dragX)*1.4,30,200);
    f.hist.push([now,p.y]);while(f.hist.length&&now-f.hist[0][0]>220)f.hist.shift();
    if(!f.done&&f.hist[0][1]-p.y>50){f.done=true;swipe=true}return}
   if(type==='up'){fingers.delete(id);if(id===dragId){dragId=null;tx=null;const n=fingers.entries().next();if(!n.done){dragId=n.value[0];dragPx=S.px;dragX=n.value[1].x;tx=S.px}}}}}}})});

/* ---------- mountain bike in the forest ---------- */
const gy=x=>575+28*Math.sin(x/190)+12*Math.sin(x/71);
addGame({id:'mtb',name:'Mountainbike',place:'Bruderholz-Wald',where:'Mit dem Mountainbike durch den Wald',icon:'🚵',x:240,y:640,rec:v=>v+' m',
 make:()=>shell({id:'mtb',title:'Mountainbike',bg:()=>{g.fillStyle='#bfe3c8';g.fillRect(0,52,W,H)},
 intro:['Tipp zum Springen!','Lang drücken = höher.','Spring über Wurzeln, Steine,','Baumstämme. Sammle Pilze 🍄'],
 make(done){let dist=0,v=230,by=0,vy=0,ground=true,holdJ=false,hp=3,inv=0,t=0,over=false,obj=[],nx=600,shrooms=0;
  const spawn=()=>{while(nx<dist+900){const r=Math.random();if(r<.3)obj.push({k:'root',x:nx,h:14,w:40});else if(r<.55)obj.push({k:'rock',x:nx,h:26,w:34});else if(r<.75)obj.push({k:'log',x:nx,h:34,w:46});
   else{const hh=rnd(40,130);for(let i=0;i<3;i++)obj.push({k:'shroom',x:nx+i*36,h:hh})}nx+=rnd(240,420)-Math.min(120,dist/60)}};
  by=gy(120);
  let coyote=0,want=0,held=false;
  const doJump=()=>{vy=-520;ground=false;coyote=0;want=0;holdJ=held;beep(400,.08,'triangle')};
  // a tap counts if it comes a little early (before landing) or a little late (just after leaving a bump)
  const jump=()=>{if(over)return;held=true;if(ground||coyote>0)doJump();else want=.18};
  return{draw(dt){if(!over){t+=dt;v=Math.min(420,v+6*dt);dist+=v*dt;inv-=dt;spawn();
    const wx=dist+120,G=ground?0:(holdJ&&vy<0?1100:2000);vy+=G*dt;by+=vy*dt;const gyy=gy(wx),wasG=ground;
    // stick to the trail going downhill instead of floating off every little dip
    if(by>=gyy||(wasG&&vy>=0&&gyy-by<14)){by=gyy;vy=0;ground=true}else ground=false;
    if(ground)coyote=.12;else coyote-=dt;want-=dt;if(ground&&want>0)doJump();
    for(const o of obj){if(o.gone)continue;const ox=o.x;if(Math.abs(ox-wx)>(o.w||20)/2+18)continue;
     if(o.k==='shroom'){if(Math.abs(by-30-(gy(ox)-o.h))<34){o.gone=true;shrooms++;beep(1200,.06,'triangle')}}
     else if(by>gy(ox)-o.h+4&&inv<=0){hp--;inv=1.3;v=Math.max(200,v-80);thump(70,.3,.4);noise(.2,.15,900);o.gone=true;if(hp<=0){over=true;const m=Math.round(dist/10);done({score:{v:m,label:m+' m'},win:m>150,head:'Gestürzt!',lines:[m+' Meter gefahren','und '+shrooms+' Pilze gesammelt.'],rec:record('mtb',m,true)})}}}
    obj=obj.filter(o=>o.x>dist-100)}
   // forest
   g.fillStyle='#cfe8d0';g.fillRect(0,52,W,H);
   for(let i=-1;i<8;i++){const x=i*80-(dist*.2)%80;rr(x+30,120,16,420,2,'#8aa88a')}
   for(let i=-1;i<6;i++){const x=i*110-(dist*.5)%110;rr(x+40,90,22,470,2,'#6b4f35');circ(x+51,110,48,'#2f7a4a');circ(x+30,150,36,'#3a8a55')}
   g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=8)g.lineTo(x,gy(dist+x));g.lineTo(W,H);g.fillStyle='#7a5a3a';g.fill();g.strokeStyle='#4f8a3a';g.lineWidth=8;g.stroke();
   for(const o of obj){if(o.gone)continue;const sx=o.x-dist,y=gy(o.x);if(sx<-60||sx>W+60)continue;
    if(o.k==='root')stroke([[sx-20,y+2],[sx-8,y-12],[sx+6,y-8],[sx+20,y+2]],'#5a3a22',7);
    else if(o.k==='rock'){ell(sx,y-10,18,16,'#8a8f98',INK,2);ell(sx-5,y-16,6,4,'#b0b5bd')}
    else if(o.k==='log'){rr(sx-23,y-34,46,34,14,'#8a5a32',INK,2);circ(sx+16,y-17,12,'#c8955a',INK,2);circ(sx+16,y-17,5,null,'#8a5a32',1.5)}
    else{const yy=gy(o.x)-o.h;rr(sx-3,yy,6,10,2,'#f4ead8',INK,1);ell(sx,yy,11,8,'#e8413c',INK,1.5);circ(sx-4,yy-2,2,'#fff');circ(sx+4,yy-3,1.6,'#fff')}}
   const ang=Math.atan2(gy(dist+130)-gy(dist+110),20)+(ground?0:clamp(vy/1500,-.3,.3));
   if(!(inv>0&&Math.floor(t*10)%2)){g.save();g.translate(120,by-15);g.rotate(ang);bikeSide(0,0,1.1,'#2f9e6a',0);g.save();g.translate(-2,-30);g.scale(.62,.62);
    const c=WHO[save.who],cr=[-3,45],pa=dist*.045;
    // legs bend at the knee and stay on the pedals, which turn with the wheels
    const leg=(ph,col)=>{const hx=-8,hy=-26,px=cr[0]+Math.cos(pa+ph)*14,py=cr[1]+Math.sin(pa+ph)*14,dx=px-hx,dy=py-hy,d=Math.min(Math.hypot(dx,dy),88),L=45,h=Math.sqrt(Math.max(0,L*L-d*d/4)),mx=hx+dx/2,my=hy+dy/2,n=Math.hypot(dx,dy)||1,k1=[mx-dy/n*h,my+dx/n*h],k2=[mx+dy/n*h,my-dx/n*h];
     const knee=k1[0]>k2[0]?k1:k2;stroke([[hx,hy],knee,[px,py]],INK,14);stroke([[hx,hy],knee,[px,py]],col,9);rr(px-9,py-4,18,8,3,'#2b2b2b')};
    leg(Math.PI,'#2a2f38');line(cr[0]+Math.cos(pa)*14,cr[1]+Math.sin(pa)*14,cr[0]-Math.cos(pa)*14,cr[1]-Math.sin(pa)*14,'#555',4);
    rr(-18,-74,32,52,10,c.top,INK,2);leg(0,c.legs);
    stroke([[8,-64],[22,-36],[28,-8]],INK,10);stroke([[8,-64],[22,-36],[28,-8]],c.top,6);circ(28,-8,5,SKIN,INK,1.5);g.translate(4,-100);head(save.who);helmet('#e8413c');g.restore();g.restore()}
   topbar('Im Wald',Math.round(dist/10)+' m');hearts(hp,3,100,72);text('🍄 '+shrooms,W-50,74,18,'#14304a','center','#fff');
   if(!over){rr(60,650,360,56,16,'rgba(20,48,74,.6)','#fff',2);text('Tippen = Springen',240,679,20)}},
  down(p){if(p.y>52)jump()},up(){holdJ=false;held=false},key(k){if(k===' '||k==='ArrowUp')jump()},release(k){if(k===' '||k==='ArrowUp'){holdJ=false;held=false}}}}})});

/* ---------- the magic show: cups and ball ---------- */
function stage(){g.fillStyle='#2a1a3a';g.fillRect(0,52,W,H);for(let i=0;i<10;i++){rr(i*48,52,48,420,0,i%2?'#8a1c2a':'#a3243a')}
 g.fillStyle='rgba(255,240,180,.12)';g.beginPath();g.moveTo(240,52);g.lineTo(60,560);g.lineTo(420,560);g.fill();
 rr(0,470,W,250,0,'#5a3a22');for(let i=0;i<W;i+=40)line(i,470,i,H,'#4a2e1a',2)}
function cup(x,y,lift){g.save();g.translate(x,y-lift);poly([[-30,0],[30,0],[20,-62],[-20,-62]],'#e8413c',INK,3);rr(-31,-8,62,8,3,'#c2201c',INK,2);for(let i=0;i<3;i++)circ(-10+i*10,-36,3,'#ffd23f');rr(-21,-66,42,6,3,'#c2201c',INK,2);g.restore()}
addGame({id:'zauber',name:'Zaubershow',place:'Barfi-Bühne',where:'Zaubershow auf dem Barfüsserplatz',icon:'🎩',x:180,y:318,rec:v=>v+' Runden',
 make:()=>shell({id:'zauber',title:'Zaubershow',bg:stage,
 intro:['Der Becher-Trick!','Merk dir, unter welchem Becher','die Zauberkugel liegt.','Hokuspokus … wo ist sie?'],
 make(done){const TY=500;let round=1,n=3,cups=[],ball=0,ph='show',pt=0,swaps=[],sw=null,lift=0,t=0,over=false,picked=-1,cheer=0;
  const setup=()=>{n=round>=7?5:round>=4?4:3;cups=[];for(let i=0;i<n;i++)cups.push({slot:i});ball=Math.random()*n|0;ph='show';pt=0;picked=-1;
   swaps=[];const ns=3+round*2;for(let i=0;i<ns;i++){let a=Math.random()*n|0,b=(a+1+(Math.random()*(n-1)|0))%n;swaps.push([a,b])}};
  const slotX=s=>240+(s-(n-1)/2)*(n>4?86:100);
  setup();
  return{draw(dt){t+=dt;pt+=dt;cheer-=dt;const dur=Math.max(.22,.6-round*.04);
   if(ph==='show'){lift=pt<.4?pt/.4*60:pt<1.4?60:Math.max(0,60-(pt-1.4)/.4*60);if(pt>1.9){ph='mix';pt=0;sw=null}}
   if(ph==='mix'){if(!sw||pt>=dur){if(sw){const[a,b]=sw;const ca=cups.find(c=>c.slot===a),cb=cups.find(c=>c.slot===b);ca.slot=b;cb.slot=a}sw=swaps.shift();pt=0;if(sw)beep(300+Math.random()*200,.05,'triangle');else{ph='pick';pt=0}}}
   if(ph==='reveal'){lift=Math.min(60,pt/.3*60);if(pt>1.6&&!over){const cupAt=cups[ball].slot===picked;if(cupAt){round++;setup()}else{over=true;done({score:{v:round-1,label:(round-1)+' Runden'},win:round>1,head:round>1?'Bravo!':'Hoppla!',lines:['Die Kugel war woanders!',(round-1)+' Runden richtig.'],rec:record('zauber',round-1,true)})}}}
   stage();
   kid(save.who,240,300,1,0,{cape:true,hat:true,armsUp:ph==='mix'||cheer>0});
   kid(other(save.who),60,700,.8,0,{armsUp:cheer>0});text('Hokuspokus!',240,92,22,'#ffd23f','center','#2a1a3a');
   rr(40,TY-4,400,20,6,'#3b1f6e',INK,2);rr(40,TY+16,400,60,0,'#4a2a7e');for(let i=0;i<8;i++)text('★',60+i*52,TY+46,18,'#ffd23f');
   const bx=slotX(cups[ball].slot);if(ph==='show'||ph==='reveal')circ(ph==='reveal'?slotX(cups[ball].slot):bx,TY-12,12,'#ffd23f',INK,2);
   cups.forEach((c,i)=>{let x=slotX(c.slot),y=TY;if(ph==='mix'&&sw){const p=Math.min(1,pt/dur),e=p*p*(3-2*p);if(c.slot===sw[0]){x=slotX(sw[0])+(slotX(sw[1])-slotX(sw[0]))*e;y=TY-Math.sin(p*Math.PI)*24}else if(c.slot===sw[1]){x=slotX(sw[1])+(slotX(sw[0])-slotX(sw[1]))*e;y=TY+Math.sin(p*Math.PI)*10}}
    const l=(ph==='show'&&i===ball)?lift:(ph==='reveal'&&(c.slot===picked||i===ball))?lift:0;cup(x,y,l);
    if(ph==='pick')btns.push({x:x-34,y:TY-70,w:68,h:76,fn(){picked=c.slot;ph='reveal';pt=0;if(cups[ball].slot===picked){fanfare();cheer=1.5}else sad()}})});
   topbar('Zaubershow','Runde '+round);
   rr(90,600,300,44,14,'rgba(255,255,255,.9)','#ffd23f',3);text(ph==='show'?'Schau gut hin!':ph==='mix'?'Hokuspokus …':ph==='pick'?'Wo ist die Kugel? Tipp!':cups[ball].slot===picked?'Richtig! ✨':'Leider nicht!',240,622,19,'#3b1f6e')},
  key(k){if(ph==='pick'){const s=+k-1;if(s>=0&&s<n){const c=cups.find(c=>c.slot===s);picked=s;ph='reveal';pt=0;if(cups[ball].slot===picked){fanfare();cheer=1.5}else sad()}}}}}})});
