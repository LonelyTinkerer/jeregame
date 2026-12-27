// plays many badminton points between the computer and a bot with human-like reaction times, per level
const fs=require('fs'),vm=require('vm');
const ctx={W:480,Math,console,clamp:(v,a,b)=>v<a?a:v>b?b:v,rnd:(a,b)=>a+Math.random()*(b-a)};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname+'/../src/05b_badsim.js','utf8')+';Object.assign(this,{badLevel,BAD,badNew,badStep,badPredict,gauss})',ctx);
const {badLevel,BAD,badNew,badStep,badPredict,gauss,clamp}=ctx;
function play(bot,points){const st={why:{},pts:0,pw:0,phits:0,perf:0,osm:0,osmRet:0,rally:[],serveFault:0,serves:0};
 const S=badNew(true);BAD.WIN_PTS=1e9;let seen=null,plan=null,err=0,swingAt=0,swiped=false,smash=false,released=false,rel=null,hitsThis=0,lastOsm=false,serveHold=null;
 for(let step=0;step<60*60*90&&st.pts<points;step++){const dt=1/60,I={tx:null};const sh=S.sh,me=S.P.p;
  if(!sh&&S.server==='p'){if(serveHold==null)serveHold=S.t+.6;const want=clamp(.55+gauss()*0,.0,1)*BAD.SERVE_T;if(S.t>=serveHold&&S.t<serveHold+(bot._sv??(bot._sv=(.55+gauss()*bot.serveSig)*BAD.SERVE_T)))I.smash=true;else if(S.t>=serveHold){serveHold=null;bot._sv=null}}
  if(sh&&sh.from==='o'&&sh.kind!=='fault'&&seen!==sh.t0){seen=sh.t0;plan=badPredict(sh,'p',S.t);err=gauss()*bot.posErr;swingAt=plan.t+gauss()*bot.sig/1000;swiped=false;released=false;rel=null;
   smash=sh.kind==='n'&&plan.t-S.t>=bot.smashT&&Math.random()<bot.smP;lastOsm=sh.kind==='s';if(lastOsm)st.osm++}
  if(sh&&sh.from==='o'&&plan){const since=S.t-sh.t0;if(since>=bot.rt){const target=plan.x-22+err*Math.max(0,1-(since-bot.rt)/.5);I.tx=me.x+clamp(target-me.x,-bot.pv*dt,bot.pv*dt)}
   if(smash){if(rel==null)rel=plan.t+gauss()*bot.smSig/1000;if(!released&&since>bot.rt+.15&&S.t<rel)I.smash=true;else if(!released&&S.t>=rel)released=true}
   else if(!swiped&&S.t>=swingAt){I.swipe=true;swiped=true}}
  const n=S.ev.length;badStep(S,dt,{p:I});
  for(const ev of S.ev.slice(n)){if(ev.k==='serve'&&ev.side==='p'){st.serves++;if(ev.fault||ev.out)st.serveFault++}
   if(ev.k==='hit'){hitsThis++;if(ev.side==='p'){st.phits++;if(ev.perfect)st.perf++;if(lastOsm){st.osmRet++;lastOsm=false}}}
   if(ev.k==='point'){st.why[ev.why]=(st.why[ev.why]||0)+1;st.pts++;if(ev.w==='p')st.pw++;st.rally.push(hitsThis);hitsThis=0;plan=null;lastOsm=false}}
  S.ev.length=0}
 return{win:(st.pw/st.pts).toFixed(2),hits:(st.rally.reduce((a,b)=>a+b,0)/st.rally.length).toFixed(1),perf:(st.perf/st.phits).toFixed(2),serveFault:(st.serveFault/Math.max(1,st.serves)).toFixed(2),aiSm:st.osm,ret:st.osmRet,why:st.why}}
const BOTS={kid:{rt:.35,pv:420,posErr:35,sig:110,smashT:1.15,smP:.6,smSig:110,serveSig:.18},average:{rt:.3,pv:460,posErr:25,sig:80,smashT:1.1,smP:.6,smSig:80,serveSig:.12},good:{rt:.25,pv:520,posErr:15,sig:50,smashT:1.0,smP:.6,smSig:50,serveSig:.07}};
for(const lv of ['junioren','amateur','pro'])for(const[name,bot]of Object.entries(BOTS)){badLevel(lv);const r=play(bot,300);console.log(lv.padEnd(9),name.padEnd(8),JSON.stringify(r))}
