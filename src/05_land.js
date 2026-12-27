/* ---------- badminton in Binningen (rules and physics in 05b_badsim.js) ---------- */
function racket(x,y,ang){g.save();g.translate(x,y);g.rotate(ang);line(0,0,0,-26,'#555',3);ell(0,-38,10,13,'rgba(255,255,255,.4)',INK,2);g.restore()}
function candySprite(x,y,t){g.save();g.translate(x,y);g.rotate(Math.sin(t*3)*.2);poly([[-16,-6],[-9,0],[-16,6]],'#ff8fc8',INK,1.5);poly([[16,-6],[9,0],[16,6]],'#ff8fc8',INK,1.5);ell(0,0,10,7,'#e8417c',INK,2);line(-4,-5,2,5,'#fff',2);g.restore()}
addGame({id:'badminton',name:'Badminton',place:'Binningen',where:'In der Turnhalle in Binningen',icon:'🏸',x:66,y:618,rec:v=>v+' Siege',
 make:()=>shell({id:'badminton',title:'Badminton Binningen',bg:()=>{g.fillStyle='#e9d6b0';g.fillRect(0,52,W,H)},
 intro:duo.mode?['Ihr spielt gegeneinander! Ziehen =','laufen, nach oben wischen = Schlag.','Knopf halten + loslassen = Aufschlag','oder (im Stehen) SMASH. 7 Punkte!']:['Finger ziehen = laufen. Nach oben','wischen = Schlag: genau im richtigen','Moment = flach, schnell, Stilpunkte.','Knopf: Aufschlag oder SMASH. 7 Punkte!'],
 make(done){const B=BAD,GYb=B.GY;
  // who plays where: on two phones the host runs the game (left), the other phone sends its moves (right)
  const mode=duo.mode==='net'?(net.host?'host':'guest'):duo.mode==='local'?'local':'solo',me=mode==='guest'?'o':'p';
  const who={p:mode==='guest'?other(save.who):mode==='local'?duo.p1:save.who};who.o=other(who.p);
  const mine=s=>mode==='local'||s===me;
  let S=null,lvl=null,view=null,t=0,labels=[],sw={p:0,o:0},jump={p:0,o:0},msg='',msgT=0,shake=0,finished=false,snapT=0,evOut=[];
  const ctl={p:{tx:null,swipe:false,smT:false,kl:0,kr:0,ks:0},o:{tx:null,swipe:false,smT:false,kl:0,kr:0,ks:0}};
  const fingers=new Map(),drag={p:null,o:null},base={p:null,o:null};
  // remote play state
  const netIn={tx:null,ext:[]};let rtt=.08,gTrail=[],gCharge=null,gLastTx=null,gSendT=0,pingT=0,viewAt=0,viewX={p:110,o:370};
  const start=k=>{lvl=k;save.badLvl=k;persist();badLevel(k);if(mode!=='guest')S=badNew(mode==='solo')};
  const curX=s=>mode==='guest'?viewX[s]:S.P[s].x;
  const rect=s=>mode==='local'?(s==='p'?{x:10,y:632,w:130,h:74}:{x:340,y:632,w:130,h:74}):{x:320,y:632,w:150,h:74};
  const label=(txt,col,x,y,size)=>labels.push({txt,col,x,y,size:size||24,t:0});
  const handle=ev=>{const sx=s=>curX(s)+(s==='p'?10:-10),Y=GYb-200,big=s=>mine(s)?26:20;
   if(ev.k==='hit'){sw[ev.side]=.25;if(ev.smash&&!ev.fault)jump[ev.side]=.35;
    if(ev.fault)label('Netz!','#e8413c',sx(ev.side),Y,big(ev.side));else label(ev.perfect?'★ +'+ev.pts:'+'+ev.pts,ev.perfect?'#ffd23f':'#fff',sx(ev.side),Y,big(ev.side)+(ev.perfect?6:0));
    if(ev.smash&&!ev.fault){thump(90,.18,.35);noise(.12,.3,1800);shake=.25}else{noise(.05,.2,3000);beep(ev.perfect?880:500,.05,'triangle')}}
   if(ev.k==='serve'){sw[ev.side]=.25;noise(.05,.2,3000);if(ev.fault)label('Netz!','#e8413c',sx(ev.side),Y,22)}
   if(ev.k==='whiff'&&mine(ev.side)&&S!==undefined)label(ev.far?'zu weit weg':'verpasst','#e8413c',sx(ev.side),Y,18);
   if(ev.k==='candy'){label('+'+ev.pts+' 🍬','#ff8fc8',ev.x,GYb-60,24);beep(1200,.06,'triangle');beep(1500,.08,'triangle',.06)}
   if(ev.k==='point'){const nm=WHO[who[ev.w]].name;msg=mode==='solo'?(ev.w==='p'?'Punkt für dich!':'Punkt für '+nm):'Punkt für '+nm+'!';msgT=1.2;if(ev.w===me||mode==='local')ding();else beep(250,.15,'sawtooth')}};
  const finish=(score,style)=>{if(finished)return;finished=true;netHook=null;const L=s=>score[s]+' Punkte · Stil '+style[s];
   if(mode==='solo'){const win=score.p>score.o;return done({score:{v:score.p-score.o,label:score.p+' : '+score.o},win,head:win?'Gewonnen!':'Verloren!',lines:['Du '+score.p+' : '+score.o+' '+WHO[who.o].name,'Stilpunkte: Du '+style.p+' · '+WHO[who.o].name+' '+style.o,'Level: '+BAD_LEVELS[lvl].name],rec:win?record('badminton',(save.best[bkey('badminton')]||0)+1,true):false})}
   if(mode==='local')duo.res[who.o]={v:score.o,low:false,label:L('o'),who:who.o};
   done({score:{v:score[me],label:L(me)},win:score[me]>score[otherSide(me)],lines:[L(me)]})};
  if(mode!=='solo'&&mode!=='local')netHook=m=>{
   if(mode==='host'){if(m.t==='gI')netIn.tx=m.tx;if(m.t==='gW')netIn.ext.push({type:m.k,p:m.p,lag:Math.min(.3,m.lag||0)});if(m.t==='gP')send('gQ',{c:m.c})}
   else{if(m.t==='gQ')rtt=rtt*.7+.3*Math.min(.5,(performance.now()-m.c)/1000);
    if(m.t==='gS'){if(!lvl){lvl=m.lv;badLevel(lvl)}view=m;viewAt=performance.now();for(const ev of m.ev||[])handle(ev);if(m.ov)finish({p:m.sc[0],o:m.sc[1]},{p:m.st[0],o:m.st[1]})}}};
  const smashHeld=s=>ctl[s].smT||!!ctl[s].ks;
  const inputFor=s=>{const c=ctl[s],x=curX(s);let tx=c.tx;if(c.kl)tx=x-60;if(c.kr)tx=x+60;const I={tx,swipe:c.swipe,smash:smashHeld(s)};c.swipe=false;return I};
  return{draw(dt){
   if(!lvl){g.fillStyle='#e9d6b0';g.fillRect(0,52,W,H);topbar('Badminton','');
    if(mode==='guest'){face(who.p,160,300,1.1);face(who.o,320,300,1.1);text('Warte auf '+WHO[who.p].name+' …',240,420,22,'#14304a','center','#fff');text(WHO[who.p].name+' wählt das Level.',240,456,16,'#14304a');return}
    text(mode==='solo'?'Wie stark spielt '+WHO[who.o].name+'?':'Welches Level?',240,110,22,'#14304a','center','#fff');
    [['junioren','Junioren',mode==='solo'?'Gemütlich, viel Zeit':'Viel Zeit, Hilfe beim Aufschlag','#3f9a55'],['amateur','Amateur','Ein richtiges Spiel','#e8a020'],['pro','Pro',mode==='solo'?'Schnell und genau':'Genaues Timing nötig','#e8413c']].forEach(([k,n,d,c],i)=>{
     button('',70,150+i*130,340,108,()=>start(k),c,20);text(n,240,190+i*130,32,'#fff');text(d,240,228+i*130,16,'rgba(255,255,255,.9)');if(save.badLvl===k)text('zuletzt',372,166+i*130,12,'#fff')});
    face(who.p,120,620,.9);face(who.o,360,620,.9);text('gegen',240,620,20,'#14304a');return}
   t+=dt;msgT-=dt;shake-=dt;for(const s of SIDES){sw[s]-=dt;jump[s]-=dt}
   // advance the game (the guest only shows what the host sends)
   let P,sh,score,style,server,candy,chargeOf;
   if(mode!=='guest'){const inp={p:mine('p')?inputFor('p'):{}};if(mode==='local')inp.o=inputFor('o');if(mode==='host'){inp.o={tx:netIn.tx,ext:netIn.ext.splice(0)}}
    const n0=S.ev.length;badStep(S,Math.min(dt,.05),inp);const evs=S.ev.splice(n0);S.ev.length=0;for(const ev of evs)handle(ev);
    if(mode==='host'){evOut.push(...evs);if((snapT-=dt)<=0||S.over){snapT=.05;const s0=S.sh;
     send('gS',{lv:lvl,x:[S.P.p.x,S.P.o.x],ch:[S.P.p.charge!=null?(S.t-S.P.p.charge)/B.CHARGE:-1,S.P.p.sc!=null?(S.t-S.P.p.sc)/B.SERVE_T:-1],mv:[S.P.p.moving?1:0],sc:[S.score.p,S.score.o],st:[S.style.p,S.style.o],sv:S.server,
      sh:s0?[s0.x,s0.y,s0.vx,s0.vy,s0.kind,s0.from,s0.trail?1:0]:0,cd:S.candy?[S.candy.x,S.candy.t]:0,ov:S.over?1:0,ev:evOut.splice(0).map(e=>({k:e.k,side:e.side,pts:e.pts,perfect:e.perfect,smash:e.smash,fault:e.fault,far:e.far,w:e.w,x:e.x}))})}}
    P={p:S.P.p.x,o:S.P.o.x};sh=S.sh;score=S.score;style=S.style;server=S.server;candy=S.candy;
    chargeOf=s=>{const pl=S.P[s];return pl.sc!=null?{serve:1,f:(S.t-pl.sc)/B.SERVE_T}:pl.charge!=null?{serve:0,f:(S.t-pl.charge)/B.CHARGE}:null};
    if(S.over)finish(S.score,S.style)}
   else{if(!view){g.fillStyle='#e9d6b0';g.fillRect(0,52,W,H);topbar('Badminton','');text('Verbinde …',240,360,22,'#14304a');return}
    // send my moves to the host; flicks and button releases go out right away, dated back by the delay
    const c=ctl.o,I=inputFor('o');gSendT-=dt;if(I.tx!==gLastTx&&gSendT<=0||gSendT<-.25){send('gI',{tx:I.tx});gLastTx=I.tx;gSendT=.05}
    if(I.swipe&&gCharge==null)send('gW',{k:'n',lag:rtt});
    const serving=!view.sh&&view.sv==='o',moving=I.tx!=null&&Math.abs(I.tx-viewX.o)>6;
    if(I.smash&&gCharge==null&&(serving||!moving))gCharge={t:performance.now(),serve:serving};
    if(!I.smash&&gCharge){const f=(performance.now()-gCharge.t)/1000;if(gCharge.serve)send('gW',{k:'serve',p:Math.min(1,f/B.SERVE_T)});else send('gW',{k:'s',p:clamp(f/B.CHARGE,.25,1),lag:rtt});gCharge=null}
    if((pingT-=dt)<=0){pingT=1;send('gP',{c:performance.now()})}
    for(const s of SIDES)viewX[s]+=(view.x[s==='p'?0:1]-viewX[s])*Math.min(1,dt*15);
    const age=(performance.now()-viewAt)/1000,v=view.sh;P=viewX;
    sh=v?{x:v[0]+v[2]*age,y:Math.min(GYb,v[1]+v[3]*age+.5*B.GR*age*age),vx:v[2],vy:v[3]+B.GR*age,trail:v[6]?gTrail:null}:null;if(!v||!v[6])gTrail=[];
    score={p:view.sc[0],o:view.sc[1]};style={p:view.st[0],o:view.st[1]};server=view.sv;candy=view.cd?{x:view.cd[0],t:view.cd[1]}:null;
    chargeOf=s=>s==='o'?(gCharge?{serve:gCharge.serve?1:0,f:(performance.now()-gCharge.t)/1000/(gCharge.serve?B.SERVE_T:B.CHARGE)}:null):view.ch[1]>=0?{serve:1,f:view.ch[1]}:view.ch[0]>=0?{serve:0,f:view.ch[0]}:null}
   // hall
   g.save();if(shake>0)g.translate(rnd(-4,4)*shake*4,rnd(-4,4)*shake*4);
   g.fillStyle='#e9d6b0';g.fillRect(0,52,W,H);for(let i=0;i<W;i+=48)line(i,GYb,i,H,'#d8c093',2);g.fillStyle='#c9e0f2';g.fillRect(0,52,W,330);for(let i=0;i<6;i++)rr(20+i*80,90,60,90,3,'#fff',INK,1.5);
   text('Turnhalle Binningen',240,206,18,'#14304a');g.fillStyle='#2f9e6a';g.fillRect(0,GYb,W,10);line(10,GYb+2,W-10,GYb+2,'#fff',3);
   if(candy){if(candy.t<5||Math.floor(t*8)%2)candySprite(candy.x,GYb-8,t)}
   const jy=k=>k>0?-Math.sin(k/.35*Math.PI)*40:0;
   for(const s of SIDES){const d=DIR[s],x=P[s],ch=chargeOf(s),y=GYb+jy(jump[s]);kid(who[s],x,y,.95,0);
    racket(ch&&!ch.serve?x+6*d:x+24*d,y-(ch&&!ch.serve?96:72),(ch&&!ch.serve?-.9:sw[s]>0?-1.2:.5)*d);
    if(ch){const f=clamp(ch.f,0,1),bw=90,bx=x-bw/2,by=GYb-185;rr(bx-2,by-2,bw+4,16,6,'rgba(20,48,74,.8)');
     if(ch.serve&&lvl==='junioren'){const[a,b]=B.SERVE_OK;rr(bx,by,bw*a,12,3,'#e8413c');rr(bx+bw*a,by,bw*(b-a),12,0,'#3fbf5a');rr(bx+bw*b,by,bw*(1-b),12,3,'#e8413c');line(bx+bw*f,by-4,bx+bw*f,by+16,'#fff',4);line(bx+bw*f,by-4,bx+bw*f,by+16,INK,1.5)}
     else rr(bx,by,bw*f,12,3,ch.serve?'#7fc8ff':f>=1?'#e8413c':'#ffd23f');
     text(ch.serve?'Aufschlag':'Smash',x,by-12,12,'#fff','center','#14304a')}}
   line(B.NET,GYb,B.NET,B.NT,'#555',4);for(let y=B.NT;y<B.NT+50;y+=8)line(B.NET-4,y,B.NET+4,y,'#fff',1);rr(B.NET-5,B.NT-4,10,8,2,'#fff',INK,1);
   if(sh){if(sh.trail){sh.trail.push([sh.x,sh.y]);if(sh.trail.length>9)sh.trail.shift();sh.trail.forEach((q,i)=>circ(q[0],q[1],2+i*.6,'rgba(255,140,40,'+(i/12)+')'))}
    g.save();g.translate(sh.x,sh.y);g.rotate(Math.atan2(sh.vy,sh.vx)+Math.PI/2);poly([[-6,-12],[6,-12],[2,0],[-2,0]],'#fff',INK,1.5);circ(0,2,4,'#e8413c',INK,1.5);g.restore()}
   else if(server&&mine(server))text(WHO[who[server]].name+': Knopf halten, dann loslassen',240,300,16,'#14304a','center','#fff');
   for(const l of labels){l.t+=dt;g.globalAlpha=clamp(1.6-l.t,0,1);text(l.txt,clamp(l.x,50,W-50),l.y-l.t*30,l.size,l.col,'center','#14304a');g.globalAlpha=1}labels=labels.filter(l=>l.t<1.6);
   g.restore();
   topbar('Badminton · '+BAD_LEVELS[lvl].name,score.p+' : '+score.o);
   rr(0,52,W,26,0,'rgba(20,48,74,.6)');text('Stil ★  '+WHO[who.p].name+' '+style.p+'   ·   '+WHO[who.o].name+' '+style.o,240,65,14,'#fff');
   if(msgT>0)text(msg,240,256,26,'#e8413c','center','#fff');
   // controls: drag and flick on the court; the button is held and let go (serve, or a smash when standing still)
   if(!finished){if(mode==='local')text('↔ ziehen  ↑ wischen',240,669,14,'#14304a','center','#fff');
    else{rr(10,632,300,74,16,'rgba(20,48,74,.75)','#fff',2);text('↔ ziehen = laufen',160,654,15);text('↑ wischen = Schlag',160,684,15)}
    for(const s of SIDES){if(!mine(s))continue;const r=rect(s),ch=chargeOf(s),serving=!sh&&server===s;
     const moving=mode==='guest'?(ctl.o.tx!=null&&Math.abs(ctl.o.tx-viewX.o)>6):S.P[s].moving,ok=serving||!moving||ch;
     rr(r.x,r.y+4,r.w,r.h,12,'rgba(0,0,0,.3)');rr(r.x,r.y,r.w,r.h,12,ch?'#e8413c':serving?'#2f7fb5':ok?'#c2571a':'rgba(120,110,100,.8)','#fff',3);
     text(ch?'loslassen!':serving?'AUFSCHLAG':'SMASH',r.x+r.w/2,r.y+r.h/2+(mode==='local'?-8:1),mode==='local'?17:20);if(mode==='local')text(WHO[who[s]].name,r.x+r.w/2,r.y+r.h/2+16,12,'#fff');
     if(!ok&&smashHeld(s))text('erst stehen bleiben',r.x+r.w/2,r.y-10,12,'#e8413c','center','#fff')}}},
  raw(k,down){if(!lvl)return;const v=down?1:0;
   const map=mode==='local'?{a:['p','kl'],d:['p','kr'],s:['p','ks'],w:['p','sw'],ArrowLeft:['o','kl'],ArrowRight:['o','kr'],ArrowDown:['o','ks'],ArrowUp:['o','sw']}
    :{a:[me,'kl'],ArrowLeft:[me,'kl'],d:[me,'kr'],ArrowRight:[me,'kr'],s:[me,'ks'],ArrowDown:[me,'ks'],w:[me,'sw'],ArrowUp:[me,'sw'],' ':[me,'sw']};
   const m=map[k.length===1?k.toLowerCase():k];if(!m)return;if(m[1]==='sw'){if(down)ctl[m[0]].swipe=true}else ctl[m[0]][m[1]]=v},
  touch(type,id,p){if(!lvl)return;const now=performance.now();
   if(type==='down'){for(const s of SIDES){if(!mine(s))continue;const r=rect(s);if(p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h){fingers.set(id,{side:s,smash:true});ctl[s].smT=true;return}}
    const s=mode==='local'?(p.x<240?'p':'o'):me;fingers.set(id,{side:s,x:p.x,hist:[[now,p.y]],done:false});
    if(drag[s]==null){drag[s]=id;base[s]={px:curX(s),x:p.x};ctl[s].tx=curX(s)}return}
   const f=fingers.get(id);if(!f)return;const s=f.side;
   if(type==='move'){if(f.smash)return;f.x=p.x;if(drag[s]===id)ctl[s].tx=clamp(base[s].px+(p.x-base[s].x)*1.4,LIM[s][0],LIM[s][1]);
    f.hist.push([now,p.y]);while(f.hist.length&&now-f.hist[0][0]>220)f.hist.shift();
    if(!f.done&&f.hist[0][1]-p.y>50){f.done=true;ctl[s].swipe=true}return}
   if(type==='up'){fingers.delete(id);if(f.smash){ctl[s].smT=[...fingers.values()].some(o=>o.side===s&&o.smash);return}
    if(drag[s]===id){drag[s]=null;ctl[s].tx=null;for(const[k2,o]of fingers)if(o.side===s&&!o.smash){drag[s]=k2;base[s]={px:curX(s),x:o.x};ctl[s].tx=curX(s);break}}}}}}})});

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
