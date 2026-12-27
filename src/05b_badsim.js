/* ---------- badminton rules and physics, without drawing (tools/badsim.js plays it with bots to tune the numbers) ---------- */
const BAD={GY:590,NET:240,NT:500,GR:650,CY:515,REACH:62,WIN:200,PERF:30,SM_EARLY:250,SM_NET:90,SM_LATE:90,CHARGE:1.0,
 PV:560,AIV:240,AI_REACT:.3,AI_AIM:14,AI_SIG:95,AI_SM:.35,AI_SM_T:1.3,AI_SM_SIG:70,AI_SM_P:[.2,.45],AI_SMRET:.65,AI_PRESS:.25,AI_PLACE:.3,SERVE_Q:.6,WIN_PTS:7};
// the three levels change how well the computer plays (and, for juniors, how forgiving the timing is)
const BAD_LEVELS={
 junioren:{name:'Junioren',WIN:240,SM_NET:120,SM_LATE:120,AIV:220,AI_REACT:.33,AI_SIG:110,AI_SM:.25,AI_SM_P:[.1,.3],AI_SMRET:.7,AI_PRESS:.15,AI_PLACE:0},
 amateur:{name:'Amateur',WIN:200,SM_NET:90,SM_LATE:90,AIV:250,AI_REACT:.28,AI_SIG:75,AI_SM:.4,AI_SM_P:[.2,.45],AI_SMRET:.85,AI_PRESS:.1,AI_PLACE:.2},
 pro:{name:'Pro',WIN:180,SM_NET:75,SM_LATE:75,AIV:300,AI_REACT:.22,AI_SIG:45,AI_SM:.55,AI_SM_P:[.35,.65],AI_SMRET:.97,AI_PRESS:.06,AI_PLACE:.6}};
const BAD_BASE=Object.assign({},BAD);
function badLevel(k){Object.assign(BAD,BAD_BASE,BAD_LEVELS[k])}
const gauss=()=>{let u=0;while(!u)u=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*Math.random())};
function badNew(){return{t:0,px:110,ox:370,lastPx:110,moving:false,sh:null,ps:0,os:0,sp:0,so:0,server:'p',serveT:1.4,over:false,ev:[],sw:null,charge:null,ai:{tx:370,moveAt:0,arrive:null}}}
// where (and when) the shuttle comes down to hitting height on one side
function badPredict(sh,side,t){const B=BAD;let x=sh.x,y=sh.y,vx=sh.vx,vy=sh.vy,tt=t;for(let i=0;i<600;i++){const y0=y;vy+=B.GR/120;x+=vx/120;y+=vy/120;tt+=1/120;
 if(y0<B.CY&&y>=B.CY&&vy>0&&(side==='p'?x<B.NET:x>B.NET))return{x,t:tt};if(y>B.GY)break}return{x,t:tt}}
function badHit(S,side,e,type,p){const B=BAD,sh=S.sh,left=side==='p',x0=sh.x;let y0=sh.y,vx,vy;
 const q=Math.min(1,Math.abs(e)/B.WIN),perfect=Math.abs(e)<=B.PERF;
 const clears=(vx,vy,y0)=>{const tn=(B.NET-x0)/vx;return tn>0&&y0+vy*tn+.5*B.GR*tn*tn<B.NT-10};
 if(type==='s'){// jump smash: steep and fast; more charge = faster
  y0=Math.min(y0,B.CY-70);let spots=left?[440,420,390,360,330]:[40,60,90,120,150];const far=left?S.ox>380:S.px<100;if(far)spots=spots.slice().reverse();let ok=false;
  for(let T=.72-.32*p;T<1.2&&!ok;T+=.03)for(const tg of spots){vx=(tg-x0)/T;vy=(B.GY-y0-.5*B.GR*T*T)/T;if(clears(vx,vy,y0)){ok=true;break}}}
 else{// precise = flat and fast; the less precise, the higher and slower
  let tg=left?rnd(B.NET+45,W-38):rnd(38,B.NET-45);
  if(!left&&Math.random()<B.AI_PLACE)for(let k=0;k<3;k++){const c=rnd(38,B.NET-45);if(Math.abs(c-(S.px+22))>Math.abs(tg-(S.px+22)))tg=c}/* the computer aims away from you */let T=.6+1.15*q;for(let k=0;k<40;k++){vx=(tg-x0)/T;vy=(B.GY-y0-.5*B.GR*T*T)/T;if(clears(vx,vy,y0))break;T+=.05}}
 S.sh={x:x0,y:y0,vx,vy,from:side,kind:type,p,q,t0:S.t,crossT:null,trail:type==='s'?[]:null};
 const pts=perfect?10:Math.round(8*(1-q))+(type==='s'?3:0);if(left)S.sp+=pts;else S.so+=pts;
 S.ev.push({k:'hit',side,e:Math.round(e),perfect,smash:type==='s',x:x0,y:y0});
 if(left){const pr=badPredict(S.sh,'o',S.t);S.ai.tx=clamp(pr.x+22+gauss()*B.AI_AIM,265,450);S.ai.moveAt=S.t+B.AI_REACT;S.ai.arrive=null}
 else{S.ai.tx=370;S.ai.moveAt=S.t+.25}}
function badFault(S,side,e){const B=BAD,sh=S.sh;S.sh={x:sh.x,y:sh.y,vx:(B.NET-sh.x)/.3,vy:(B.NT+30-sh.y)/.3,from:side,kind:'fault',t0:S.t,crossT:0,trail:[]};S.ev.push({k:'hit',side,e:Math.round(e),fault:true,smash:true,x:sh.x,y:sh.y})}
function badPlayer(S,e){const B=BAD,sw=S.sw;S.sw=null;const sh=S.sh;
 if(Math.abs(sh.x-(S.px+22))>B.REACH){S.ev.push({k:'whiff',side:'p',far:true});return}
 if(sw.type==='s'){if(e<-B.SM_NET)return badFault(S,'p',e);if(e>B.SM_LATE){sh.tried=true;S.ev.push({k:'whiff',side:'p',e:Math.round(e)});return}return badHit(S,'p',e,'s',sw.p)}
 badHit(S,'p',e,'n',0)}
function badAI(S){const B=BAD,sh=S.sh;if(Math.abs(sh.x-(S.ox-22))>B.REACH){S.ev.push({k:'whiff',side:'o'});return}
 if(sh.kind==='s'&&Math.random()>clamp(B.AI_SMRET-.45*sh.p,.1,.9)){S.ev.push({k:'whiff',side:'o'});return}// smashes are hard to return
 if(sh.kind==='n'&&Math.random()<B.AI_PRESS*Math.max(0,1-sh.q*2.5)**2){S.ev.push({k:'whiff',side:'o'});return}// precise shots put it under pressure
 const ready=S.ai.arrive==null?0:S.t-S.ai.arrive;
 if(sh.kind==='n'&&S.t-sh.t0>=B.AI_SM_T&&ready>=.35&&Math.random()<B.AI_SM){const e=gauss()*B.AI_SM_SIG;if(e<-B.SM_NET)return badFault(S,'o',e);if(e>B.SM_LATE){S.ev.push({k:'whiff',side:'o'});return}return badHit(S,'o',e,'s',rnd(B.AI_SM_P[0],B.AI_SM_P[1]))}
 const e=gauss()*B.AI_SIG;if(Math.abs(e)>B.WIN){S.ev.push({k:'whiff',side:'o'});return}badHit(S,'o',e,'n',0)}
function badPoint(S,w,why){const B=BAD;if(w==='p')S.ps++;else S.os++;S.ev.push({k:'point',w,why});S.sh=null;S.server=w;S.serveT=1.4;S.sw=null;S.charge=null;S.ai.tx=370;S.ai.moveAt=S.t;if(S.ps>=B.WIN_PTS||S.os>=B.WIN_PTS)S.over=true}
// inp: {tx: where the finger wants the player (or null), swipe: a flick this frame, smash: the smash button is held}
function badStep(S,dt,inp){const B=BAD;if(S.over)return;S.t+=dt;
 S.moving=Math.abs(S.px-S.lastPx)>.4;S.lastPx=S.px;
 if(S.charge==null&&inp.tx!=null)S.px+=clamp(inp.tx-S.px,-B.PV*dt,B.PV*dt);S.px=clamp(S.px,30,200);
 // smash button: charging starts once the player stands still while holding it; letting go swings
 if(inp.smash&&S.charge==null&&!S.moving&&!S.smashUsed)S.charge=S.t;
 if(!inp.smash)S.smashUsed=false;
 if(!inp.smash&&S.charge!=null){S.sw={t:S.t,type:'s',p:clamp((S.t-S.charge)/B.CHARGE,.25,1)};S.charge=null}
 if(inp.swipe&&S.charge==null&&(!S.sw||S.t-S.sw.t>.3))S.sw={t:S.t,type:'n',p:0};
 if(S.t>=S.ai.moveAt){S.ox+=clamp(S.ai.tx-S.ox,-B.AIV*dt,B.AIV*dt);S.ox=clamp(S.ox,265,450);if(Math.abs(S.ox-S.ai.tx)<3&&S.ai.arrive==null)S.ai.arrive=S.t}
 if(!S.sh){S.serveT-=dt;if(S.serveT<=0){const sv=S.server;S.sh={x:sv==='p'?S.px+22:S.ox-22,y:B.CY,vx:0,vy:0};badHit(S,sv,B.WIN*B.SERVE_Q,'n',0);S.ev.pop();if(sv==='p')S.sp-=Math.round(8*(1-B.SERVE_Q));else S.so-=Math.round(8*(1-B.SERVE_Q));S.ev.push({k:'serve',side:sv})}return}
 const sh=S.sh,x0=sh.x,y0=sh.y;sh.vy+=B.GR*dt;sh.x+=sh.vx*dt;sh.y+=sh.vy*dt;
 if((x0-B.NET)*(sh.x-B.NET)<=0&&sh.y>B.NT&&!sh.netted){sh.vx=-sh.vx*.15;sh.x=x0;sh.netted=true}
 const recv=sh.from==='p'?'o':'p',onSide=recv==='p'?sh.x<B.NET:sh.x>B.NET;
 if(!sh.netted&&onSide&&sh.kind!=='fault'){
  if(sh.crossT==null&&y0<B.CY&&sh.y>=B.CY&&sh.vy>0){sh.crossT=S.t;
   if(recv==='o')badAI(S);else if(S.sw&&(S.t-S.sw.t)*1000<=(S.sw.type==='s'?B.SM_EARLY:B.WIN))badPlayer(S,(S.sw.t-S.t)*1000)}
  else if(recv==='p'&&sh.crossT!=null&&!sh.tried&&S.sw&&S.sw.t>=sh.crossT){const e=(S.sw.t-sh.crossT)*1000;
   if(e>(S.sw.type==='s'?B.SM_LATE:B.WIN)){sh.tried=true;S.sw=null;S.ev.push({k:'whiff',side:'p',e:Math.round(e)})}else badPlayer(S,e)}}
 if(S.sh===sh&&sh.y>=B.GY){const out=sh.x<12||sh.x>W-12;badPoint(S,out||sh.netted||sh.kind==='fault'?(sh.from==='p'?'o':'p'):(sh.x<B.NET?'o':'p'),(sh.from)+':'+(out?'out':sh.kind==='fault'?'smashnet':sh.netted?'net':sh.kind==='s'?'smashwin':'land'))}}
