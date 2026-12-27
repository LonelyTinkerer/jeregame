/* ---------- badminton rules and physics, without drawing (tools/badsim.js plays it with bots to tune the numbers) ---------- */
const BAD={GY:590,NET:240,NT:500,GR:650,CY:515,REACH:62,WIN:200,PERF:30,SM_EARLY:250,SM_NET:90,SM_LATE:90,CHARGE:1.0,
 PV:560,AIV:240,AI_REACT:.3,AI_AIM:14,AI_SIG:95,AI_SM:.35,AI_SM_T:1.3,AI_SM_SIG:70,AI_SM_P:[.2,.45],AI_SMRET:.65,AI_PRESS:.25,AI_PLACE:.3,SERVE_T:1.2,SERVE_OK:[.25,.85],CANDY:5,WIN_PTS:7};
// the three levels change how well the computer plays (and, for juniors, how forgiving the timing is)
const BAD_LEVELS={
 junioren:{name:'Junioren',WIN:240,SM_NET:120,SM_LATE:120,AIV:220,AI_REACT:.33,AI_SIG:110,AI_SM:.25,AI_SM_P:[.1,.3],AI_SMRET:.7,AI_PRESS:.15,AI_PLACE:0},
 amateur:{name:'Amateur',WIN:200,SM_NET:90,SM_LATE:90,AIV:250,AI_REACT:.28,AI_SIG:75,AI_SM:.4,AI_SM_P:[.2,.45],AI_SMRET:.85,AI_PRESS:.1,AI_PLACE:.2},
 pro:{name:'Pro',WIN:180,SM_NET:75,SM_LATE:75,AIV:300,AI_REACT:.22,AI_SIG:45,AI_SM:.55,AI_SM_P:[.35,.65],AI_SMRET:.97,AI_PRESS:.06,AI_PLACE:.6}};
const BAD_BASE=Object.assign({},BAD);
function badLevel(k){Object.assign(BAD,BAD_BASE,BAD_LEVELS[k])}
const gauss=()=>{let u=0;while(!u)u=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*Math.random())};
// two sides: 'p' on the left, 'o' on the right; each is a person or (only 'o') the computer
const SIDES=['p','o'],DIR={p:1,o:-1},LIM={p:[30,200],o:[280,450]},otherSide=s=>s==='p'?'o':'p';
function badNew(ai){const mk=(s,x,human)=>({side:s,x,lastX:x,moving:false,charge:null,sc:null,sw:null,used:false,human});
 return{t:0,P:{p:mk('p',110,true),o:mk('o',370,!ai)},ai:!!ai,sh:null,score:{p:0,o:0},style:{p:0,o:0},server:'p',serveT:1.4,over:false,ev:[],candy:null,candyT:rnd(5,9),aiS:{tx:370,moveAt:0,arrive:null}}}
const rx=(S,s)=>S.P[s].x+22*DIR[s];// where that player's racket is
function badPredict(sh,side,t){const B=BAD;let x=sh.x,y=sh.y,vx=sh.vx,vy=sh.vy,tt=t;for(let i=0;i<600;i++){const y0=y;vy+=B.GR/120;x+=vx/120;y+=vy/120;tt+=1/120;
 if(y0<B.CY&&y>=B.CY&&vy>0&&(side==='p'?x<B.NET:x>B.NET))return{x,t:tt};if(y>B.GY)break}return{x,t:tt}}
function badLanding(sh){const B=BAD;const a=.5*B.GR,b=sh.vy,c=sh.y-B.GY,tt=(-b+Math.sqrt(Math.max(0,b*b-4*a*c)))/(2*a);return sh.x+sh.vx*tt}
function badAfterHit(S,side){const B=BAD;if(!S.ai)return;
 if(side==='p'){const pr=badPredict(S.sh,'o',S.t);S.aiS.tx=clamp(pr.x+22+gauss()*B.AI_AIM,265,450);S.aiS.moveAt=S.t+B.AI_REACT;S.aiS.arrive=null}else{S.aiS.tx=370;S.aiS.moveAt=S.t+.25}}
function badHit(S,side,e,type,p){const B=BAD,sh=S.sh,left=side==='p',x0=sh.x;let y0=sh.y,vx,vy;
 const q=Math.min(1,Math.abs(e)/B.WIN),perfect=Math.abs(e)<=B.PERF;
 const clears=(vx,vy,y0)=>{const tn=(B.NET-x0)/vx;return tn>0&&y0+vy*tn+.5*B.GR*tn*tn<B.NT-10};
 if(type==='s'){// jump smash: steep and fast; more charge = faster
  y0=Math.min(y0,B.CY-70);let spots=left?[440,420,390,360,330]:[40,60,90,120,150];const far=left?S.P.o.x>380:S.P.p.x<100;if(far)spots=spots.slice().reverse();let ok=false;
  for(let T=.72-.32*p;T<1.2&&!ok;T+=.03)for(const tg of spots){vx=(tg-x0)/T;vy=(B.GY-y0-.5*B.GR*T*T)/T;if(clears(vx,vy,y0)){ok=true;break}}}
 else{// precise = flat and fast; the less precise, the higher and slower
  let tg=left?rnd(B.NET+45,W-38):rnd(38,B.NET-45);
  /* the computer aims away from you */if(!left&&S.ai&&Math.random()<B.AI_PLACE)for(let k=0;k<3;k++){const c=rnd(38,B.NET-45);if(Math.abs(c-rx(S,'p'))>Math.abs(tg-rx(S,'p')))tg=c}
  let T=.6+1.15*q;for(let k=0;k<40;k++){vx=(tg-x0)/T;vy=(B.GY-y0-.5*B.GR*T*T)/T;if(clears(vx,vy,y0))break;T+=.05}}
 S.sh={x:x0,y:y0,vx,vy,from:side,kind:type,p,q,t0:S.t,crossT:null,trail:type==='s'?[]:null};
 const pts=perfect?10:Math.max(1,Math.round(8*(1-q)))+(type==='s'?3:0);S.style[side]+=pts;
 S.ev.push({k:'hit',side,e:Math.round(e),pts,perfect,smash:type==='s',x:x0,y:y0});badAfterHit(S,side)}
function badFault(S,side,e,serve){const B=BAD,sh=S.sh;S.sh={x:sh.x,y:sh.y,vx:(B.NET-sh.x)/.3,vy:(B.NT+30-sh.y)/.3,from:side,kind:'fault',t0:S.t,crossT:0,trail:serve?null:[]};
 S.ev.push({k:serve?'serve':'hit',side,e:Math.round(e||0),fault:true,smash:!serve,pts:0,x:sh.x,y:sh.y})}
// serve: p (0..1) is how long the button was held; too short goes into the net, too long goes out
function badServe(S,side,p){const B=BAD,x0=rx(S,side),y0=B.CY,d=200+300*p,tg=side==='p'?d:W-d;S.sh={x:x0,y:y0};
 if(side==='p'?tg<B.NET+8:tg>B.NET-8)return badFault(S,side,0,true);
 let T=.95+.5*p,vx,vy;for(let k=0;k<40;k++){vx=(tg-x0)/T;vy=(B.GY-y0-.5*B.GR*T*T)/T;const tn=(B.NET-x0)/vx;if(y0+vy*tn+.5*B.GR*tn*tn<B.NT-10)break;T+=.05}
 S.sh={x:x0,y:y0,vx,vy,from:side,kind:'n',p:0,q:.6,t0:S.t,crossT:null,trail:null};S.ev.push({k:'serve',side,out:tg<12||tg>W-12});badAfterHit(S,side)}
function badHuman(S,s,e){const B=BAD,pl=S.P[s],sw=pl.sw,sh=S.sh;pl.sw=null;
 if(Math.abs(sh.x-rx(S,s))>B.REACH){S.ev.push({k:'whiff',side:s,far:true});return}
 if(sw.type==='s'){if(e<-B.SM_NET)return badFault(S,s,e);if(e>B.SM_LATE){sh.tried=true;S.ev.push({k:'whiff',side:s,e:Math.round(e)});return}return badHit(S,s,e,'s',sw.p)}
 badHit(S,s,e,'n',0)}
function badAI(S){const B=BAD,sh=S.sh;const land=badLanding(sh);if(land>W-12){sh.tried=true;return}// lets a ball that goes out drop
 if(Math.abs(sh.x-rx(S,'o'))>B.REACH){S.ev.push({k:'whiff',side:'o'});return}
 if(sh.kind==='s'&&Math.random()>clamp(B.AI_SMRET-.45*sh.p,.1,.9)){S.ev.push({k:'whiff',side:'o'});return}/* smashes are hard to return */
 if(sh.kind==='n'&&Math.random()<B.AI_PRESS*Math.max(0,1-sh.q*2.5)**2){S.ev.push({k:'whiff',side:'o'});return}/* precise shots put it under pressure */
 const ready=S.aiS.arrive==null?0:S.t-S.aiS.arrive;
 if(sh.kind==='n'&&S.t-sh.t0>=B.AI_SM_T&&ready>=.35&&Math.random()<B.AI_SM){const e=gauss()*B.AI_SM_SIG;if(e<-B.SM_NET)return badFault(S,'o',e);if(e>B.SM_LATE){S.ev.push({k:'whiff',side:'o'});return}return badHit(S,'o',e,'s',rnd(B.AI_SM_P[0],B.AI_SM_P[1]))}
 const e=gauss()*B.AI_SIG;if(Math.abs(e)>B.WIN){S.ev.push({k:'whiff',side:'o'});return}badHit(S,'o',e,'n',0)}
function badPoint(S,w,why){const B=BAD;S.score[w]++;S.ev.push({k:'point',w,why});S.sh=null;S.server=w;S.serveT=1.4;S.aiS.tx=370;S.aiS.moveAt=S.t;
 for(const s of SIDES){const pl=S.P[s];pl.sw=null;pl.charge=null;pl.sc=null}if(S.score.p>=B.WIN_PTS||S.score.o>=B.WIN_PTS)S.over=true}
// inp[side]: {tx: where the finger wants the player (or null), swipe: a flick this frame, smash: button held,
//   lag: seconds to date a flick back (a phone far away), ext: [{type:'n'|'s'|'serve',p,lag}] actions decided on another phone}
function badStep(S,dt,inp){const B=BAD;if(S.over)return;S.t+=dt;
 for(const s of SIDES){const pl=S.P[s];if(!pl.human)continue;const I=inp[s]||{};
  pl.moving=Math.abs(pl.x-pl.lastX)>.4;pl.lastX=pl.x;
  if(pl.charge==null&&pl.sc==null&&I.tx!=null)pl.x+=clamp(I.tx-pl.x,-B.PV*dt,B.PV*dt);pl.x=clamp(pl.x,LIM[s][0],LIM[s][1]);
  const serving=!S.sh&&S.server===s;
  if(I.smash&&!pl.used){if(serving){if(pl.sc==null)pl.sc=S.t}else if(pl.charge==null&&!pl.moving)pl.charge=S.t}
  if(!I.smash){pl.used=false;
   if(pl.sc!=null){const p=Math.min(1,(S.t-pl.sc)/B.SERVE_T);pl.sc=null;if(serving)badServe(S,s,p)}
   if(pl.charge!=null){pl.sw={t:S.t,type:'s',p:clamp((S.t-pl.charge)/B.CHARGE,.25,1)};pl.charge=null}}
  if(I.swipe&&pl.charge==null&&(!pl.sw||S.t-pl.sw.t>.3))pl.sw={t:S.t-(I.lag||0),type:'n',p:0};
  for(const x of I.ext||[]){if(x.type==='serve'){if(!S.sh&&S.server===s)badServe(S,s,x.p)}else pl.sw={t:S.t-(x.lag||0),type:x.type,p:x.p||0}}}
 if(S.ai){const o=S.P.o;if(S.t>=S.aiS.moveAt){o.x+=clamp(S.aiS.tx-o.x,-B.AIV*dt,B.AIV*dt);o.x=clamp(o.x,265,450);if(Math.abs(o.x-S.aiS.tx)<3&&S.aiS.arrive==null)S.aiS.arrive=S.t}}
 // candy on the floor: walk over it for extra style points
 if(S.candy){S.candy.t+=dt;if(S.candy.t>7){S.candy=null;S.candyT=rnd(6,10)}else for(const s of SIDES)if(Math.abs(S.P[s].x-S.candy.x)<22){S.style[s]+=B.CANDY;S.ev.push({k:'candy',side:s,pts:B.CANDY,x:S.candy.x});S.candy=null;S.candyT=rnd(6,10);break}}
 else if(S.sh&&(S.candyT-=dt)<=0){const s=Math.random()<.5?'p':'o';S.candy={x:rnd(LIM[s][0]+10,LIM[s][1]-10),t:0}}
 if(!S.sh){if(S.ai&&S.server==='o'){S.serveT-=dt;if(S.serveT<=0)badServe(S,'o',rnd(.4,.75))}return}
 const sh=S.sh,x0=sh.x,y0=sh.y;sh.vy+=B.GR*dt;sh.x+=sh.vx*dt;sh.y+=sh.vy*dt;
 if((x0-B.NET)*(sh.x-B.NET)<=0&&sh.y>B.NT&&!sh.netted){sh.vx=-sh.vx*.15;sh.x=x0;sh.netted=true}
 const recv=otherSide(sh.from),onSide=recv==='p'?sh.x<B.NET:sh.x>B.NET,pl=S.P[recv];
 if(!sh.netted&&onSide&&sh.kind!=='fault'){
  if(sh.crossT==null&&y0<B.CY&&sh.y>=B.CY&&sh.vy>0){sh.crossT=S.t;if(!pl.human)badAI(S)}
  // a person's flick is judged against the moment the shuttle came down to hitting height
  if(pl.human&&S.sh===sh&&sh.crossT!=null&&!sh.tried&&pl.sw){const e=(pl.sw.t-sh.crossT)*1000,sm=pl.sw.type==='s',early=sm?B.SM_EARLY:B.WIN,late=sm?B.SM_LATE:B.WIN;
   if(e<-early){if(S.t-pl.sw.t>.35)pl.sw=null}else if(e>late){sh.tried=true;pl.sw=null;S.ev.push({k:'whiff',side:recv,e:Math.round(e)})}else badHuman(S,recv,e)}}
 if(S.sh===sh&&sh.y>=B.GY){const out=sh.x<12||sh.x>W-12;badPoint(S,out||sh.netted||sh.kind==='fault'?otherSide(sh.from):(sh.x<B.NET?'o':'p'),sh.from+':'+(out?'out':sh.kind==='fault'?'smashnet':sh.netted?'net':sh.kind==='s'?'smashwin':'land'))}}
