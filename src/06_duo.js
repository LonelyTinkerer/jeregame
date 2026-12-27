/* ---------- playing in twos: on one device taking turns, or phone to phone (PeerJS) ---------- */
const duo={mode:null,game:null,seed:0,res:{},p1:'jeremias',shownAt:0,counted:false,inGame:false};
const net={peer:null,conn:null,host:false,code:'',status:'',pos:null,round:0,score:{}};
const meKey=()=>duo.mode==='net'?(net.host?'h':'g'):save.who;
const themKey=()=>net.host?'g':'h';
function send(t,o){if(net.conn&&net.conn.open)try{net.conn.send(Object.assign({t,r:net.round},o||{}))}catch(e){}}
function leave(){const p=net.peer;Object.assign(net,{peer:null,conn:null,status:'',pos:null});if(p)try{p.destroy()}catch(e){}if(duo.mode==='net')duo.mode=null}
function wire(c){net.conn=c;
 c.on('open',()=>{if(!net.host)send('hi',{who:save.who})});
 c.on('data',m=>{if(net.conn===c)onData(m)});
 c.on('close',()=>{if(net.conn===c&&duo.mode==='net'){duo.mode=null;go(lobbyScene('Verbindung verloren. Neu verbinden!'))}})}
const framed=(()=>{try{return window.self!==window.top}catch(e){return true}})();
function connect(host,code){leave();net.host=host;net.code=code;
 if(framed){net.status='Zwei Handys gehen nur auf eurer eigenen Webseite.';return}
 if(typeof Peer==='undefined'){net.status='Dieser Browser kann nicht verbinden.';return}
 net.status=host?'Warte auf das andere Handy …':'Verbinde …';
 const id='jeremiaslouis-basel-'+code;let p;try{p=host?new Peer(id):new Peer()}catch(e){net.status='Dieser Browser kann nicht verbinden.';return}
 net.peer=p;
 p.on('open',()=>{if(!host)wire(p.connect(id,{reliable:true}))});
 p.on('connection',c=>{if(net.conn&&net.conn.open)return c.close();wire(c)});
 p.on('error',e=>{if(net.peer!==p)return;net.status=e.type==='peer-unavailable'?'Kein Spiel mit diesem Code!':e.type==='unavailable-id'?'Code besetzt, nochmal versuchen.':'Keine Verbindung. Internet prüfen.'})}
let heard=0;
setInterval(()=>{if(duo.mode!=='net')return;send('ping');if(Date.now()-heard>12000){duo.mode=null;leave();go(lobbyScene('Verbindung verloren. Neu verbinden!'))}},2000);
document.addEventListener('visibilitychange',()=>{heard=Date.now()});
addEventListener('pagehide',()=>{if(net.peer)net.peer.destroy()});
let netHook=null;// a game played live on both phones listens here for its own messages (types starting with g)
function onData(m){heard=Date.now();if(m.t&&m.t[0]==='g'){if(netHook)netHook(m);return}
 if(m.t==='hi'){if(net.host)send('welcome',{who:save.who});return joined()}
 if(m.t==='welcome'){save.who=other(m.who==='louis'?'louis':'jeremias');persist();return joined()}
 if(m.t==='req'&&net.host)return launch(m.game);
 if(m.t==='start'){net.round=m.r;return startGame(m.game,m.seed)}
 if(m.t==='map'){netHook=null;Math.random=RAND0;duo.inGame=false;return go(mapScene())}
 if(m.t==='where'){net.pos=m;return}
 if(m.t==='fin'&&m.r===net.round){duo.res[themKey()]={v:m.v,low:m.low,label:m.label,who:other(save.who)};return}}
function joined(){if(duo.mode==='net')return;duo.mode='net';heard=Date.now();net.score={h:0,g:0};fanfare();go(mapScene())}

function launch(id){if(duo.mode==='net'&&!net.host)return send('req',{game:id});
 const seed=RAND0()*1e9|0;if(duo.mode==='net'){net.round++;send('start',{game:id,seed})}
 if(duo.mode==='local'){duo.p1=save.who}startGame(id,seed)}
function startGame(id,seed,keep){duo.game=id;duo.seed=seed;if(!keep){duo.res={};duo.counted=false}go(GAMES.find(x=>x.id===id).make())}
function toMap(){netHook=null;Math.random=RAND0;duo.inGame=false;if(duo.mode==='net')send('map');if(duo.mode==='local')save.who=duo.p1;go(mapScene())}

// every game calls this once when a round is over
function duoResult(sc){if(!duo.mode||duo.res[meKey()])return;
 duo.res[meKey()]={v:sc.v,low:sc.low,label:sc.label,who:save.who};duo.shownAt=performance.now();
 if(duo.mode==='net')send('fin',{v:sc.v,low:sc.low,label:sc.label})}
function better(a,b){if(!a||!b)return 0;if(a.v===b.v)return 0;return(a.low?a.v<b.v:a.v>b.v)?1:-1}
function drawDuo(){
 rr(40,190,400,350,22,'#fff','#14304a',4);
 if(duo.mode==='local'){const p1=duo.p1,p2=other(p1),a=duo.res[p1],b=duo.res[p2];
  if(!b){text('Jetzt ist '+WHO[p2].name+' dran!',240,232,26,'#e8413c');face(p1,110,310,.8);text(WHO[p1].name+': '+a.label,290,310,20,'#14304a');face(p2,240,410,.9);
   button(WHO[p2].name+' spielt ▶',70,470,220,52,()=>{save.who=p2;startGame(duo.game,duo.seed,true)},'#e8413c',20);button('Karte',300,470,110,52,toMap,'#2f7fb5',18);return}
  const w=better(a,b);if(!duo.counted){duo.counted=true;if(w)net.score[w>0?p1:p2]=(net.score[w>0?p1:p2]||0)+1}
  text(w===0?'Unentschieden!':WHO[w>0?p1:p2].name+' gewinnt!',240,232,30,'#e8413c');
  [p1,p2].forEach((k,i)=>{face(k,100,300+i*80,.7);text(WHO[k].name+': '+duo.res[k].label,275,300+i*80,20,'#14304a')});
  text('Siege: Jeremias '+(net.score.jeremias||0)+' : '+(net.score.louis||0)+' Louis',240,450,16,'#c2571a');
  button('Nochmal',70,475,165,48,()=>{save.who=p1;startGame(duo.game,RAND0()*1e9|0)},'#e8413c',20);button('Karte',245,475,165,48,toMap,'#2f7fb5',20);return}
 const me=duo.res[meKey()],them=duo.res[themKey()],ok=n=>n?n.label:'spielt noch …';
 const w=better(me,them);if(them&&me&&!duo.counted){duo.counted=true;if(w>0)net.score[meKey()]++;if(w<0)net.score[themKey()]++}
 text(!them?'Warte …':w===0?'Unentschieden!':w>0?'Du gewinnst!':WHO[other(save.who)].name+' gewinnt!',240,232,30,'#e8413c');
 face(save.who,100,300,.7);text('Du: '+ok(me),275,300,20,'#14304a');face(other(save.who),100,380,.7);text(WHO[other(save.who)].name+': '+ok(them),275,380,20,'#14304a');
 text('Siege: Du '+net.score[meKey()]+' : '+net.score[themKey()],240,450,16,'#c2571a');
 button('Nochmal',70,475,165,48,()=>launch(duo.game),'#e8413c',20);button('Karte',245,475,165,48,toMap,'#2f7fb5',20)}

function modeScene(){let t=0;return{draw(dt){t+=dt;bgBasel(t);rr(0,0,W,52,0,'#14304a');button('Zurück',8,8,80,36,()=>go(titleScene()),'#2f7fb5',16);text('Zu zweit spielen',280,27,21);
 face('jeremias',150,130,1.2);face('louis',330,130,1.2);
 rr(40,200,400,150,20,'rgba(255,255,255,.94)','#e8413c',4);text('Am gleichen Gerät',240,232,24,'#e8413c');text('Abwechselnd spielen, gleiche Strecke,',240,264,16,'#14304a');text('wer ist besser?',240,286,16,'#14304a');
 button('Los geht’s',140,300,200,42,()=>{leave();duo.mode='local';duo.p1=save.who;net.score={};go(mapScene())},'#e8413c',20);
 rr(40,380,400,150,20,'rgba(255,255,255,.94)','#2f7fb5',4);text('Zwei Handys',240,412,24,'#2f7fb5');text('Jeder auf seinem Handy, gleichzeitig.',240,444,16,'#14304a');text(framed?'Geht nur auf eurer eigenen Webseite.':'Braucht Internet.',240,466,16,framed?'#e8413c':'#14304a');
 button('Verbinden',140,480,200,42,()=>go(lobbyScene()),'#2f7fb5',20)}}}
function lobbyScene(note){let typed='',mode='menu';leave();
 return{draw(){g.fillStyle='#8fd0f2';g.fillRect(0,0,W,H);rr(0,0,W,52,0,'#14304a');button('Zurück',8,8,80,36,()=>{leave();go(modeScene())},'#2f7fb5',16);text('Zwei Handys',280,27,21);
  face('jeremias',150,135,1.3);face('louis',330,135,1.3);
  if(framed){rr(30,210,420,330,20,'#fff','#2f7fb5',4);text('Hier geht das leider nicht',240,245,24,'#e8413c');
   ['Diese Seite läuft in einem geschützten','Fenster. Darin dürfen sich zwei Handys','nicht direkt verbinden.','','Spielt «Am gleichen Gerät», oder öffnet','das Spiel auf eurer eigenen Webseite','(z. B. GitHub Pages). Dort erscheint','hier der Code zum Verbinden.'].forEach((l,i)=>text(l,240,290+i*26,16,'#14304a'));
   button('Am gleichen Gerät spielen',70,560,340,60,()=>{duo.mode='local';duo.p1=save.who;net.score={};go(mapScene())},'#e8413c',22);return}
  if(note&&mode==='menu')text(note,240,200,18,'#c0271f','center','#fff');
  if(mode==='menu'){text('Ein Handy eröffnet, das andere tritt bei',240,240,20,'#14304a');
   button('Spiel eröffnen',90,280,300,70,()=>{mode='host';connect(true,String(1000+RAND0()*9000|0))},'#e8413c',26);
   button('Mit Code beitreten',90,380,300,70,()=>{mode='join'},'#2f7fb5',26);if(net.status)text(net.status,240,500,16,'#14304a')}
  else if(mode==='host'){text('Sag den Code dem anderen Handy:',240,260,22,'#14304a');text(net.code||'',240,350,90,'#ffd23f','center','#14304a');text(net.status,240,440,18,'#14304a');if(/^(Keine|Code|Dieser)/.test(net.status))button('Nochmal versuchen',110,480,260,54,()=>connect(true,String(1000+RAND0()*9000|0)),'#e8413c',20)}
  else{rr(120,210,240,66,14,'#fff','#14304a',3);text(typed.padEnd(4,'–').split('').join(' '),240,245,34,'#14304a');
   ['1','2','3','4','5','6','7','8','9','⌫','0','OK'].forEach((k,i)=>button(k,105+(i%3)*95,300+(i/3|0)*75,80,62,()=>{if(k==='⌫')typed=typed.slice(0,-1);else if(k==='OK'){if(typed.length===4)connect(false,typed)}else if(typed.length<4)typed+=k},k==='OK'?'#54a867':'#2f7fb5',26));
   text(net.status,240,625,18,'#14304a')}}}}
