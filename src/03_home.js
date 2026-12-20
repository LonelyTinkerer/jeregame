/* ---------- at home, Blauensteinerstrasse 33 ---------- */
function roomBg(){g.fillStyle='#f3e6cf';g.fillRect(0,52,W,H);g.fillStyle='#c99a62';g.fillRect(0,560,W,H);for(let i=0;i<W;i+=60)line(i,560,i,H,'#b3854f',2);
 rr(300,90,140,110,4,'#bfe3f5',INK,3);line(370,90,370,200,INK,3);line(300,145,440,145,INK,3);text('Gundeli',370,175,11,'#14304a');
 rr(40,90,90,120,4,'#2f7fb5',INK,2);text('FCB',85,125,22,'#e8413c','center','#fff');text('rot-blau',85,160,12,'#fff');
 rr(160,96,100,70,4,'#ffd23f',INK,2);text('🥁 ROCK',210,131,16,'#14304a')}

/* Drums: repeat the rhythm (memory) */
const DRUMS=[
 {n:'Hi-Hat',x:85,y:335,rx:46,ry:12,col:'#e7c04a',snd(){noise(.08,.18,7000)}},
 {n:'Tom',x:205,y:330,rx:44,ry:20,col:'#3f7fd0',snd(){thump(140,.25,.35)}},
 {n:'Becken',x:395,y:300,rx:56,ry:14,col:'#f0c93a',snd(){noise(.6,.14,5000)}},
 {n:'Snare',x:110,y:455,rx:52,ry:22,col:'#e8e8ee',snd(){noise(.16,.25,1500);thump(200,.08,.15)}},
 {n:'Bass',x:250,y:520,rx:78,ry:78,col:'#e8413c',snd(){thump(50,.35,.6)}},
 {n:'Floor-Tom',x:395,y:450,rx:50,ry:22,col:'#2f9e6a',snd(){thump(90,.3,.45)}}];
function drawKit(lit){
 for(const d of DRUMS){const on=lit===d,big=d.n==='Bass';
  if(d.n==='Hi-Hat'||d.n==='Becken'){line(d.x,d.y,d.x,d.y+200,'#888',4);ell(d.x,d.y,d.rx,d.ry,on?'#fff6a8':d.col,INK,2.5);ell(d.x,d.y-3,d.rx*.3,d.ry*.4,'#c9a23a')}
  else if(big){circ(d.x,d.y,d.rx,on?'#ff8a80':d.col,INK,3);circ(d.x,d.y,d.rx-12,on?'#fff':'#f4f4f4',INK,2);text('JL',d.x,d.y,30,'#e8413c')}
  else{rr(d.x-d.rx,d.y,d.rx*2,46,6,d.col,INK,2.5);ell(d.x,d.y,d.rx,d.ry,on?'#fff6a8':'#fafafa',INK,2.5);ell(d.x,d.y+46,d.rx,d.ry*.6,null,INK,1.5)}
  if(on){g.globalAlpha=.6;circ(d.x,d.y,big?90:60,null,'#ffd23f',6);g.globalAlpha=1}
  text(d.n,d.x,d.y+(big?100:d.n==='Hi-Hat'||d.n==='Becken'?-22:64),13,'#14304a','center','#fff')}}
addGame({id:'drums',name:'Schlagzeug',place:'Blauensteiner 33',where:'Im Zimmer an der Blauensteinerstrasse 33',icon:'🥁',x:255,y:440,rec:v=>v+' Schläge',
 make:()=>shell({id:'drums',title:'Schlagzeug',bg:()=>{roomBg();drawKit()},
 intro:['Hör gut zu, was gespielt wird.','Dann trommle es genau nach!','Jede Runde kommt ein','Schlag dazu.'],
 make(done){let seq=[],step=0,mode='wait',timer=1,lit=null,litT=0,score=0,t=0;
  const add=()=>{seq.push(Math.random()*DRUMS.length|0);step=0;mode='show';timer=.7};
  const hit=d=>{lit=d;litT=.25;d.snd()};
  return{draw(dt){t+=dt;timer-=dt;litT-=dt;if(litT<=0)lit=null;
   if(mode==='wait'&&timer<=0)add();
   if(mode==='show'&&timer<=0){if(step<seq.length){hit(DRUMS[seq[step]]);step++;timer=Math.max(.32,.62-seq.length*.02)}else{mode='you';step=0}}
   roomBg();kid(save.who,250,445,1.05,0,{armsUp:mode==='you'||!!lit});drawKit(lit);
   topbar('Schlagzeug','Runde '+Math.max(1,seq.length));
   rr(90,62,300,40,14,mode==='you'?'#2f9e6a':'#2f7fb5','#fff',3);text(mode==='you'?'Du bist dran! ('+step+'/'+seq.length+')':mode==='over'?'Hoppla!':'Hör zu …',240,83,20);
   if(mode==='you')for(const d of DRUMS)btns.push({x:d.x-d.rx,y:d.y-Math.max(d.ry,30),w:d.rx*2,h:Math.max(d.ry*2,60)+(d.n==='Bass'?0:30),fn(){if(mode!=='you')return;hit(d);
    if(DRUMS.indexOf(d)===seq[step]){step++;if(step===seq.length){score=seq.length;mode='wait';timer=.9;ding()}}
    else{mode='over';setTimeout(()=>done({score:{v:score,label:score+' Schläge'},win:score>0,head:score>=8?'Rockstar!':score>0?'Gut getrommelt!':'Schade!',lines:[score+' Schläge richtig','nachgetrommelt.'],rec:record('drums',score,true)}),700)}}})},
  key(k){const n=+k;if(mode==='you'&&n>=1&&n<=DRUMS.length){const d=DRUMS[n-1];const b=btns.find(b=>b.x===d.x-d.rx);b&&b.fn()}}}}})});

/* Trampoline in the courtyard */
function courtyardBg(){g.fillStyle='#bfe3f5';g.fillRect(0,52,W,H);
 house(-10,120,160,260,'#f1c8a0','#a8473a');house(330,140,170,240,'#e8d5b5','#a8473a');rr(140,200,200,180,2,'#dfe4ea',INK,2);for(let i=0;i<4;i++)for(let j=0;j<3;j++)rr(155+i*48,215+j*55,30,36,2,'#bfe3f5',INK,1.5);
 g.fillStyle='#8fc46a';g.fillRect(0,560,W,H);tree(30,600,1.6);tree(450,610,1.4);for(let i=0;i<5;i++)ell(60+i*90,640,30,10,'#79b25a')}
function tramp(dip){ell(240,560+dip,150,24,'#222',INK,3);ell(240,556,160,26,null,'#2c62b0',10);for(const x of[110,240,370])line(x,580,x+(x-240)*.1,640,'#555',6)}
addGame({id:'trampolin',name:'Trampolin',place:'Innenhof',where:'Im Innenhof der Blauensteinerstrasse 33',icon:'🤸',x:330,y:478,rec:v=>v+' Punkte',
 make:()=>shell({id:'trampolin',title:'Trampolin',bg:()=>{courtyardBg();tramp(0)},
 intro:['Drück HÜPF, wenn du landest:','dann springst du höher!','In der Luft: Kunststücke.','Aber vor der Landung fertig!'],
 make(done){const G=1500;let y=0,v=0,h=90,t=0,left=60,score=0,trick=null,rot=0,contact=0,lastPress=-9,msg='',msgT=0,over=false,stretch=0;
  v=Math.sqrt(2*G*h);
  const TR=[{n:'Grätsche',d:.38,p:1,col:'#2f9e6a'},{n:'Salto',d:.75,p:3,col:'#2f7fb5'},{n:'Doppelsalto',d:1.3,p:6,col:'#e8413c'}];
  const say=(s)=>{msg=s;msgT=1.2};
  const hop=()=>{lastPress=t;if(contact>0){h=Math.min(380,h+60);contact=-1;say('Höher!');beep(660,.08,'triangle')}};
  return{draw(dt){if(!over){t+=dt;left-=dt;msgT-=dt}
   if(left<=0&&!over&&y<=0){over=true;done({score:{v:score,label:score+' Punkte'},win:score>0,head:'Fertig!',lines:[score+' Punkte in 60 Sekunden'],rec:record('trampolin',score,true)})}
   if(!over){if(contact>0){contact-=dt;if(contact<=0){h=Math.max(70,h-45);v=Math.sqrt(2*G*h);y=0.01}}
    else{if(contact<0){contact=0;v=Math.sqrt(2*G*h);y=0.01}
     v-=G*dt;y+=v*dt;
     if(trick){trick.t+=dt;rot=trick.t/trick.d;if(trick.n==='Grätsche')stretch=Math.sin(Math.min(1,rot)*Math.PI);if(trick.t>=trick.d){score+=trick.p;say(trick.n+'! +'+trick.p);ding();trick=null;rot=0;stretch=0}}
     if(y<=0){y=0;if(trick){score=Math.max(0,score-2);say('Plumps! −2');sad();trick=null;rot=0;stretch=0;h=70;v=Math.sqrt(2*G*h);y=.01}
      else{thump(90,.15,.3);if(t-lastPress<.16){h=Math.min(380,h+60);say('Höher!');v=Math.sqrt(2*G*h);y=.01}else{contact=.18}}}}}
   courtyardBg();kid(other(save.who),430,640,.8,t*3,{armsUp:Math.sin(t*4)>0});
   const dip=y<=0?18:Math.max(0,18-y*.6);tramp(dip);
   const ky=545+dip-y;g.save();g.translate(240,ky-60);
   const isSalto=trick&&trick.n!=='Grätsche';g.rotate(isSalto?rot*Math.PI*2*(trick.n==='Doppelsalto'?2:1):0);g.translate(0,60);
   if(stretch>0){g.save();g.scale(1+stretch*.3,1);kid(save.who,0,0,.9,0,{armsUp:true});g.restore()}else kid(save.who,0,0,.9,0,{armsUp:v>0});g.restore();
   topbar('Trampolin','⭐ '+score);text('⏱ '+Math.max(0,Math.ceil(left)),60,74,18,'#14304a','center','#fff');
   rr(W-30,80,14,200,6,'rgba(0,0,0,.2)');rr(W-30,80+200-200*h/380,14,200*h/380,6,'#ffd23f');text('Höhe',W-23,295,11,'#14304a');
   if(msgT>0)text(msg,240,130,30,'#e8413c','center','#fff');
   if(!over){TR.forEach((tr,i)=>button(tr.n,16+i*152,600,144,44,()=>{if(!trick&&y>40&&contact===0){trick={n:tr.n,d:tr.d,p:tr.p,t:0};beep(520+i*120,.1,'triangle')}},trick&&trick.n===tr.n?'#ffd23f':tr.col,16));
    button('HÜPF!',120,654,240,56,hop,contact>0?'#2f9e6a':'#c2571a',26)}},
  key(k){if(k===' '||k==='ArrowUp')hop();const i={1:0,2:1,3:2,ArrowLeft:0,ArrowDown:1,ArrowRight:2}[k];if(i!==undefined){const b=btns.find(b=>b.y===600&&b.x===16+i*152);b&&b.fn()}}}}})});

/* Bike jam on the street in front of the house (sliding puzzle) */
const CELL=62,GX=54,GY=190;
// shortest solution from any position: breadth-first search over bike positions; a move slides one bike any distance
function veloSolve(start){const key=cs=>cs.map(c=>c[0]*6+c[1]).join(','),seen=new Map([[key(start),null]]);let q=[start];
 while(q.length){const nq=[];for(const cs of q){const o=new Array(36).fill(-1);cs.forEach((c,i)=>{for(let k=0;k<c[2];k++)o[(c[0]+(c[3]?0:k))*6+c[1]+(c[3]?k:0)]=i});
  const r=cs[0];let free=true;for(let c=r[1]+r[2];c<6;c++)if(o[r[0]*6+c]>=0)free=false;
  if(free){const path=[];let k=key(cs),fin=6-r[2]-r[1];if(fin)path.push([0,fin]);while(seen.get(k)){const[pk,i,d]=seen.get(k);path.unshift([i,d]);k=pk}return path}
  cs.forEach((c,i)=>{for(const dir of[-1,1])for(let d=dir;;d+=dir){const a=c[3]?c[1]+d:c[0]+d;if(a<0||a+c[2]>6)break;const cell=dir<0?a:a+c[2]-1;if(c[3]?o[c[0]*6+cell]>=0:o[cell*6+c[1]]>=0)break;
   const n=cs.map(x=>x.slice());if(c[3])n[i][1]=a;else n[i][0]=a;const nk=key(n);if(!seen.has(nk)){seen.set(nk,[key(cs),i,d]);nq.push(n)}}})}q=nq}return null}
function drawVehicle(c,i,px,py,sel){const L=c[2]*CELL-8,Wd=CELL-8,x=px+4,y=py+4,hz=c[3];
 const cols=['#e8413c','#2f7fb5','#2f9e6a','#f4c22b','#8e5cc4','#f08a24','#14a3a3','#d94f8a','#6b8e23','#5b6b7a','#c2571a','#3c4fa0','#9b6b3a'];
 const col=cols[i%cols.length];rr(x,y,hz?L:Wd,hz?Wd:L,12,sel?'#fff6a8':'rgba(255,255,255,.55)',i===0?'#e8413c':INK,i===0?4:2);
 g.save();g.translate(x+(hz?L:Wd)/2,y+(hz?Wd:L)/2);if(!hz)g.rotate(Math.PI/2);
 if(c[2]===3){bikeSide(-28,12,.75,col);rr(2,-16,50,30,4,'#c8955a',INK,2);text('Cargo',27,-1,11,'#fff')}
 else bikeSide(0,12,.75,col);
 g.restore();if(i===0){face(save.who,x+L/2,y+12,.28,{helmet:'#e8413c'})}}
addGame({id:'velo',name:'Velo-Chaos',place:'Vor dem Haus',where:'Auf der Strasse vor der Blauensteinerstrasse 33',icon:'🚲',x:200,y:520,rec:v=>'Level '+v+' geschafft',
 make:()=>shell({id:'velo',title:'Velo-Chaos',bg:()=>{g.fillStyle='#8a8f98';g.fillRect(0,52,W,H)},
 intro:['Lauter Velos stehen im Weg!','Schieb sie hin und her,','bis dein rotes Velo rechts','zur Strasse hinaus kann.'],
 make(done){if(!save.veloDone){save.veloDone={};for(let i=0;i<(save.veloLvl||0);i++)save.veloDone[i]=1}
  let lvl=duo.mode?duo.seed%5:Math.min(save.veloLvl||0,VELO_LEVELS.length-1),L=VELO_LEVELS[lvl],picking=!duo.mode;let cars=L.cars.map(c=>c.slice()),moves=0,sel=-1,start=null,off=0,won=false,wonT=0,exitX=0,demo=null,tip=0;
  const occ=(skip)=>{const o=new Array(36).fill(-1);cars.forEach((c,i)=>{if(i===skip)return;for(let k=0;k<c[2];k++)o[(c[0]+(c[3]?0:k))*6+c[1]+(c[3]?k:0)]=i});return o};
  const range=i=>{const c=cars[i],o=occ(i);let lo=0,hi=0;if(c[3]){while(c[1]+lo-1>=0&&o[c[0]*6+c[1]+lo-1]<0)lo--;while(c[1]+c[2]+hi<6&&o[c[0]*6+c[1]+c[2]+hi]<0)hi++;if(i===0&&c[1]+c[2]+hi===6)hi+=3}
   else{while(c[0]+lo-1>=0&&o[(c[0]+lo-1)*6+c[1]]<0)lo--;while(c[0]+c[2]+hi<6&&o[(c[0]+c[2]+hi)*6+c[1]]<0)hi++}return[lo,hi]};
  return{draw(dt){
   g.fillStyle='#9aa0a8';g.fillRect(0,52,W,H);house(20,62,440,90,'#f3e1c2','#a8473a');rr(220,110,40,42,2,'#6b4429',INK,2);rr(226,116,28,12,2,'#fff');text('33',240,122,12,'#14304a');
   rr(0,152,W,24,0,'#cfc8bc');text('Blauensteinerstrasse',240,165,12,'#5b4632');
   rr(GX-8,GY-8,CELL*6+16,CELL*6+16,10,'#6f757d',INK,3);for(let r=0;r<6;r++)for(let c=0;c<6;c++)rr(GX+c*CELL+2,GY+r*CELL+2,CELL-4,CELL-4,6,'#7d838c');
   g.fillStyle='#6f757d';g.fillRect(GX+CELL*6,GY+2*CELL,40,CELL);poly([[GX+CELL*6+10,GY+2.5*CELL-14],[GX+CELL*6+34,GY+2.5*CELL],[GX+CELL*6+10,GY+2.5*CELL+14]],'#ffd23f',INK,2);
   // playing the solution: each step slides one bike, then the next one starts
   if(demo){demo.t+=dt;const st=demo.steps[demo.k];if(st&&demo.t>.25){sel=st[0];off=st[1]*CELL*Math.min(1,(demo.t-.25)/.45);
     if(demo.t>.75){const c=cars[st[0]];if(c[3])c[1]+=st[1];else c[0]+=st[1];beep(500,.05);sel=-1;off=0;demo.k++;demo.t=0}}
    if(!st){if(cars[0][1]===4){exitX+=dt*400;if(exitX>300){cars=L.cars.map(c=>c.slice());moves=0;exitX=0;demo=null;sel=-1;tip=2.5}}else{demo=null;sel=-1}}}
   cars.forEach((c,i)=>{let px=GX+c[1]*CELL,py=GY+c[0]*CELL;if(i===sel){if(c[3])px+=off;else py+=off}if(i===0&&(won||demo))px+=exitX;drawVehicle(c,i,px,py,i===sel)});
   if(won){wonT+=dt;exitX+=dt*400;if(wonT>1.1&&!this.sent){this.sent=true;const nl=lvl+1;if(!duo.mode){save.veloDone[lvl]=1;save.veloLvl=Math.min(nl,VELO_LEVELS.length-1)}persist();
    done({score:{v:moves,low:true,label:moves+' Züge'},win:true,head:'Level '+(lvl+1)+' geschafft!',lines:['Mit '+moves+' Zügen.','(Bestens: '+L.moves+' Züge)',nl<VELO_LEVELS.length?'Weiter zu Level '+(nl+1)+'!':'Alle Level geschafft!'],again:nl<VELO_LEVELS.length?'Weiter':'Nochmal',rec:record('velo',lvl+1,true)})}}
   topbar('Velo-Chaos','Level '+(lvl+1)+'/'+VELO_LEVELS.length);
   text('Züge: '+moves,96,GY+CELL*6+40,20,'#fff','center','#14304a');
   if(!duo.mode&&!won&&!demo)button('💡 Lösung',172,GY+CELL*6+20,120,40,()=>{const steps=veloSolve(cars.map(c=>c.slice()));if(steps){demo={steps,k:0,t:0};sel=-1;off=0}},'#e8a020',17);
   if(demo)text('So geht’s! Schau zu …',240,GY-22,20,'#ffd23f','center','#14304a');else if((tip-=dt)>0)text('Jetzt du!',240,GY-22,22,'#ffd23f','center','#14304a');
   button('↺ Neu',304,GY+CELL*6+20,110,40,()=>{if(demo)return;cars=L.cars.map(c=>c.slice());moves=0},'#2f7fb5',18);
   if(!duo.mode&&!won&&!demo)button('▦ Level wählen',140,650,200,44,()=>{picking=true},'#5b6b7a',17);
   // level chooser: every level can be played, a tick marks the ones already solved (saved in this browser)
   if(picking){btns.length=0;g.fillStyle='rgba(20,48,74,.88)';g.fillRect(0,52,W,H);text('Welches Level?',240,110,28,'#ffd23f','center','#14304a');
    const n=VELO_LEVELS.length,doneN=VELO_LEVELS.filter((_,i)=>save.veloDone[i]).length;text(doneN+' von '+n+' geschafft',240,146,16,'#fff');
    VELO_LEVELS.forEach((lv,i)=>{const x=50+(i%2)*200,y=180+(i/2|0)*92,cur=i===lvl,ok=save.veloDone[i];
     button('',x,y,180,76,()=>{lvl=i;L=VELO_LEVELS[i];save.veloLvl=i;persist();cars=L.cars.map(c=>c.slice());moves=0;sel=-1;off=0;picking=false},ok?'#3f9a55':cur?'#e8a020':'#2f7fb5',18);
     text('Level '+(i+1),x+70,y+28,22,'#fff');text(lv.moves+' Züge',x+70,y+54,13,'rgba(255,255,255,.85)');
     if(ok){circ(x+150,y+38,18,'#fff',INK,2);stroke([[x+141,y+38],[x+148,y+46],[x+160,y+30]],'#2f8a45',5)}});
    button('Zurück zum Spiel',120,650,240,44,()=>{picking=false},'#5b6b7a',18)}},
  down(p){if(won||demo||picking)return;const c=Math.floor((p.x-GX)/CELL),r=Math.floor((p.y-GY)/CELL);if(c<0||c>5||r<0||r>5)return;const o=occ(-1);sel=o[r*6+c];if(sel>=0){start=p;off=0}},
  move(p){if(sel<0||demo)return;const c=cars[sel],[lo,hi]=range(sel);off=clamp(c[3]?p.x-start.x:p.y-start.y,lo*CELL,hi*CELL)},
  up(){if(sel<0||demo)return;const c=cars[sel],s=Math.round(off/CELL);if(s){if(c[3])c[1]+=s;else c[0]+=s;moves++;beep(500,.05)}
   if(sel===0&&c[1]+c[2]>6){c[1]=4;won=true;fanfare()}sel=-1;off=0}}}})});
