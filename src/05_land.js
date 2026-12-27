/* ---------- badminton in Binningen ---------- */
function racket(x,y,ang){g.save();g.translate(x,y);g.rotate(ang);line(0,0,0,-26,'#555',3);ell(0,-38,10,13,'rgba(255,255,255,.4)',INK,2);g.restore()}
addGame({id:'badminton',name:'Badminton',place:'Binningen',where:'In der Turnhalle in Binningen',icon:'🏸',x:66,y:618,rec:v=>v+' Siege',
 make:()=>shell({id:'badminton',title:'Badminton Binningen',bg:()=>{g.fillStyle='#e9d6b0';g.fillRect(0,52,W,H)},
 intro:['Finger ziehen = laufen. Nach oben','wischen = Schlag. 2 Finger = SMASH:','bei GRÜN früh schlagen, solange','der Ball hoch ist, sonst Netz!'],
 make(done){const GY=590,NET=240,NT=500,GR=650;const opp=other(save.who);let px=110,ox=370,t=0,ps=0,os=0,over=false,sh=null,serveT=1,server='p',smashT=0,swingP=0,swingO=0,last='',tx=null,msg='',msgT=0,miss=false;
  const reachY=GY-112;
  // you swing yourself: the racket is ready for a short moment, so timing matters
  let hitT=0,hitS=false;const swing=sm=>{if(over||hitT>0||swingP>-.1)return;hitT=.45;hitS=sm;swingP=.22;beep(180,.04,'triangle')};
  // touch: drag one finger sideways to run, flick up to hit, flick up with two fingers to smash
  const fingers=new Map();let lastFlick=0,dragId=null,dragPx=0,dragX=0;
  const inReach=()=>sh&&last==='o'&&sh.x<NET&&Math.abs(sh.x-(px+22))<62&&Math.abs(sh.y-reachY)<72;
  // the opponent mixes shots: a high short lob is the only good ball to smash; clears, drops and drives make a smash risky
  const pickKind=()=>{const r=Math.random();return r<.3?'lob':r<.55?'clear':r<.75?'drop':'drive'};
  const launch=(fromLeft,smash,kind)=>{const x=sh.x,y=sh.y;kind=kind||(fromLeft?'norm':pickKind());if(smash)kind='smash';
   let tgt,T;if(kind==='smash'){tgt=fromLeft?rnd(290,420):rnd(40,200);T=.55}else if(kind==='norm'){tgt=rnd(290,415);T=rnd(1.0,1.3)}
   else if(kind==='lob'){tgt=rnd(120,200);T=rnd(1.45,1.65)}else if(kind==='clear'){tgt=rnd(55,95);T=rnd(1.2,1.4)}else if(kind==='drop'){tgt=rnd(170,215);T=.85}else{tgt=rnd(60,200);T=rnd(.72,.88)}
   // aim away from where the player stands, so every rally means running
   if(!fromLeft&&kind!=='smash'){for(let k=0;k<6&&Math.abs(tgt-(px+22))<60;k++)tgt=kind==='lob'?rnd(100,205):kind==='clear'?rnd(55,95):kind==='drop'?rnd(165,215):rnd(40,210)}
   // a smash flies fast and steeply down into the court; from too low it cannot clear the net and goes into it
   let b0=kind==='smash'?smashShot(fromLeft):null;if(kind==='smash'&&!b0&&!fromLeft){kind='drive';smash=false;tgt=rnd(60,200);T=.6}
   if(kind==='smash'){const b=b0;if(b){sh.vx=b.vx;sh.vy=b.vy}else{sh.vx=(NET-x)/.3;sh.vy=(NT+30-y)/.3;kind='fault'}sh.trail=[];sh.smash=true;sh.kind=kind;last=fromLeft?'p':'o';miss=false;
    thump(90,.18,.35);noise(.12,.3,1800);shake=.25;return}
   for(let k=0;k<20;k++){const vx=(tgt-x)/T,vy=(reachY+30-y-.5*GR*T*T)/T;const tn=(NET-x)/vx,yn=y+vy*tn+.5*GR*tn*tn;if(yn<NT-14){sh.vx=vx;sh.vy=vy;break}T+=.1;sh.vx=vx;sh.vy=vy}
   sh.smash=smash;sh.kind=kind;last=fromLeft?'p':'o';miss=false;noise(.05,.2,3000);beep(smash?300:500,.05,'triangle')};
  const smashShot=fromLeft=>{const x0=sh.x,y0=sh.y,spots=fromLeft?[340,370,310,400,430,285]:[140,110,170,80,200,55];
   for(let T=.28;T<=.5;T+=.02)for(const tg of spots){const vx=(tg-x0)/T,vy=(GY-y0-.5*GR*T*T)/T,tn=(NET-x0)/vx;if(tn<=0)continue;if(y0+vy*tn+.5*GR*tn*tn<NT-8)return{vx,vy}}return null};
  let shake=0;
  const point=w=>{if(w==='p')ps++;else os++;msg=w==='p'?'Punkt für dich!':'Punkt für '+WHO[opp].name;msgT=1.2;if(w==='p')ding();else beep(250,.15,'sawtooth');sh=null;server=w;serveT=1.1;
   if(ps>=7||os>=7){over=true;const win=ps>os;done({score:{v:ps-os,label:ps+' : '+os},win,head:win?'Gewonnen!':'Verloren!',lines:['Du '+ps+' : '+os+' '+WHO[opp].name],rec:win?record('badminton',(save.best[bkey('badminton')]||0)+1,true):false})}};
  return{draw(dt){if(!over){t+=dt;msgT-=dt;smashT-=dt;swingP-=dt;hitT-=dt;shake-=dt;swingO-=dt;
    let ax=(keys.ArrowLeft?-1:0)+(keys.ArrowRight?1:0);if(tx!=null&&!ax){px+=clamp(tx-px,-560*dt,560*dt)}else px+=ax*300*dt;px=clamp(px,30,200);
    if(!sh){serveT-=dt;if(serveT<=0){sh={x:server==='p'?px+22:ox-22,y:reachY-10,vx:0,vy:0};launch(server==='p',false);if(server==='p')swingP=.25;else swingO=.25}}
    else{const ox0=sh.x;sh.vy+=GR*dt;sh.x+=sh.vx*dt;sh.y+=sh.vy*dt;
     if((ox0-NET)*(sh.x-NET)<=0&&sh.y>NT){sh.vx=-sh.vx*.2;sh.x=ox0}
     // AI
     if(sh.vx>0&&sh.x<NET+300){const a=.5*GR,b=sh.vy,c=sh.y-reachY;const disc=b*b-4*a*c;let lx=sh.x+sh.vx*.8;if(disc>0){const tt=(-b+Math.sqrt(disc))/(2*a);lx=sh.x+sh.vx*tt}ox+=clamp(lx+22-ox,-1,1)*Math.min(Math.abs(lx+22-ox),(270+ps*14)*dt)}
     else ox+=clamp(370-ox,-1,1)*Math.min(Math.abs(370-ox),120*dt);ox=clamp(ox,265,450);
     if(sh.x>NET&&last==='p'&&!miss&&sh.vy>0&&Math.hypot(sh.x-(ox-22),sh.y-reachY)<50){launch(false,sh.kind==='norm'&&sh.x<350&&Math.random()<.25);swingO=.25}
     if(sh.x<NET&&last==='o'&&sh.vy>-100&&hitT>0&&inReach()){swingP=.25;hitT=0;
      if(hitS){const good=sh.kind==='lob';
       if(!good&&Math.random()<.35){// risky smash fails: straight into the net
        sh.vx=(NET-sh.x)/.3;sh.vy=(NT+30-sh.y)/.3;sh.smash=true;sh.kind='fault';sh.trail=[];last='p';miss=false;msg='Ins Netz!';msgT=1;noise(.05,.2,3000)}
       else{launch(true,true);if(sh.kind==='fault'){msg='Zu tief – ins Netz!';msgT=1}else{miss=Math.random()<(good?.75:.3);msg=good?'SUPER-SMASH!':'Smash!';msgT=.9}}}
      else{launch(true,false);miss=Math.random()<.04}}
     if(sh&&sh.y>=GY){const inL=sh.x<NET,out=sh.x<12||sh.x>W-12;if(out)point(last==='p'?'o':'p');else point(inL?'o':'p')}}}
   g.save();if(shake>0)g.translate(rnd(-5,5)*shake*4,rnd(-5,5)*shake*4);
   // hall
   g.fillStyle='#e9d6b0';g.fillRect(0,52,W,H);for(let i=0;i<W;i+=48)line(i,GY,i,H,'#d8c093',2);g.fillStyle='#c9e0f2';g.fillRect(0,52,W,330);for(let i=0;i<6;i++)rr(20+i*80,80,60,90,3,'#fff',INK,1.5);
   text('Turnhalle Binningen',240,200,18,'#14304a');g.fillStyle='#2f9e6a';g.fillRect(0,GY,W,10);line(10,GY+2,W-10,GY+2,'#fff',3);
   kid(save.who,px,GY,.95,(keys.ArrowLeft||keys.ArrowRight||(tx!=null&&Math.abs(tx-px)>4))?t*10:0);if(inReach()){const now=smashShot(true);circ(px+24,GY-104,30,now?'rgba(60,200,90,.4)':'rgba(255,210,63,.35)',now?'#2fa34a':'#ffd23f',3)}racket(px+24,GY-72,swingP>0?-1.2:.5);
   kid(opp,ox,GY,.95,0);racket(ox-24,GY-72,swingO>0?1.2:-.5);
   line(NET,GY,NET,NT,'#555',4);for(let y=NT;y<NT+50;y+=8)line(NET-4,y,NET+4,y,'#fff',1);rr(NET-5,NT-4,10,8,2,'#fff',INK,1);
   // smash hint: green halo on a good ball coming to you, red on a risky one
   const incoming=sh&&last==='o'&&sh.kind!=='smash',good=incoming&&sh.kind==='lob';
   if(incoming){const pu=1+Math.sin(t*12)*.15;circ(sh.x,sh.y,(good?22:16)*pu,good?'rgba(60,200,90,.35)':'rgba(232,65,60,.22)',good?'#2fa34a':'#e8413c',2);
    if(good)text('Smash-Chance!',clamp(px,80,180),GY-150,18,'#2f9e4a','center','#fff');}
   if(sh&&sh.trail){sh.trail.push([sh.x,sh.y]);if(sh.trail.length>9)sh.trail.shift();sh.trail.forEach((q,i)=>circ(q[0],q[1],2+i*.6,'rgba(255,140,40,'+(i/12)+')'))}
   if(sh){g.save();g.translate(sh.x,sh.y);g.rotate(Math.atan2(sh.vy,sh.vx)+Math.PI/2);poly([[-6,-12],[6,-12],[2,0],[-2,0]],'#fff',INK,1.5);circ(0,2,4,'#e8413c',INK,1.5);g.restore()}
   g.restore();
   topbar('Badminton',ps+' : '+os);if(msgT>0)text(msg,240,250,26,'#e8413c','center','#fff');
   if(!over){rr(10,632,W-20,74,16,'rgba(20,48,74,.75)','#fff',2);text('↔ ziehen = laufen   ↑ wischen = Schlag',240,652,15,'#fff');
    if(good){const nowS=inReach()&&smashShot(true);rr(60,668,360,30,10,nowS?'#ffd23f':'#2fa34a','#fff',2);text(nowS?'JETZT! 2 Finger ↑↑':'SMASH-CHANCE! Früh schlagen, solange er hoch ist',240,684,nowS?18:13,nowS?INK:'#fff')}else text(incoming?'⚠ Smash jetzt riskant (2 Finger ↑↑)':'2 Finger ↑↑ = Smash',240,684,14,incoming?'#ffb0a8':'#cfe3f5')}},
  key(k){if(k===' ')swing(false);if(k==='ArrowUp')swing(true)},
  touch(type,id,p){const now=performance.now();
   if(type==='down'){fingers.set(id,{x:p.x,y:p.y,t:now,hist:[[now,p.y]],done:false});if(dragId===null){dragId=id;dragPx=px;dragX=p.x;tx=px}return}
   const f=fingers.get(id);if(!f)return;
   if(type==='move'){f.x=p.x;if(id===dragId)tx=clamp(dragPx+(p.x-dragX)*1.4,30,200);
    f.hist.push([now,p.y]);while(f.hist.length&&now-f.hist[0][0]>220)f.hist.shift();
    // a quick upward flick: two fingers on the screen make it a smash
    if(!f.done&&f.hist[0][1]-p.y>50){f.done=true;const two=fingers.size>=2;if(two)for(const o of fingers.values())o.done=true;if(hitT>0&&!hitS&&now-lastFlick<180)hitS=true;else swing(two);lastFlick=now}return}
   if(type==='up'){fingers.delete(id);if(id===dragId){dragId=null;tx=null;const n=fingers.entries().next();if(!n.done){dragId=n.value[0];dragPx=px;dragX=n.value[1].x;tx=px}}}}}}})});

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
