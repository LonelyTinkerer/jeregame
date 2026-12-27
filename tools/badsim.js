// plays many badminton points between the computer and a bot with human-like reaction times
const fs=require('fs'),vm=require('vm');
const ctx={W:480,Math,console,clamp:(v,a,b)=>v<a?a:v>b?b:v,rnd:(a,b)=>a+Math.random()*(b-a)};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname+'/../src/05b_badsim.js','utf8')+';this.badLevel=badLevel;this.BAD=BAD;this.badNew=badNew;this.badStep=badStep;this.badPredict=badPredict;this.gauss=gauss',ctx);
const {badLevel,BAD,badNew,badStep,badPredict,gauss,clamp}=ctx;
const over=JSON.parse(process.argv[2]||'{}');Object.assign(BAD,over.BAD||{});
function play(bot,points){const st={why:{},pts:0,pw:0,hits:0,perf:0,phits:0,psm:0,psmWin:0,osm:0,osmRet:0,whiffP:0,rally:[]};
 let S=badNew();BAD.WIN_PTS=1e9;let seen=null,plan=null,err=0,swingAt=0,swiped=false,smash=false,released=false,hitsThis=0,lastOsm=false;
 for(let step=0;step<60*60*60&&st.pts<points;step++){const dt=1/60,inp={tx:null};const sh=S.sh;
  if(sh&&sh.from==='o'&&sh.kind!=='fault'&&seen!==sh.t0){seen=sh.t0;plan=badPredict(sh,'p',S.t);err=gauss()*bot.posErr;swingAt=plan.t+gauss()*bot.sig/1000;swiped=false;released=false;bot._rel=null;
   smash=bot.smash&&sh.kind==='n'&&plan.t-S.t>=bot.smashT&&Math.random()<(bot.smP??.6);lastOsm=sh.kind==='s';if(lastOsm)st.osm++}
  if(sh&&sh.from==='o'&&plan){const since=S.t-sh.t0;if(since>=bot.rt){const target=plan.x-22+err*Math.max(0,1-(since-bot.rt)/.5);inp.tx=S.px+clamp(target-S.px,-bot.pv*dt,bot.pv*dt)}
   if(smash){if(bot._rel==null)bot._rel=plan.t+gauss()*bot.smSig/1000;
    // hold the button once in place (charging starts when standing still), let go at the chosen moment
    if(!released&&since>bot.rt+.15&&S.t<bot._rel)inp.smash=true;else if(!released&&S.t>=bot._rel){released=true;bot._rel=null}}
   else if(!swiped&&S.t>=swingAt){inp.swipe=true;swiped=true}}
  if(process.env.DBG&&S.t<8&&(inp.swipe))console.log(S.t.toFixed(2),JSON.stringify(inp),S.charge,plan&&plan.t.toFixed(2));const nEv=S.ev.length;badStep(S,dt,inp);if(process.env.DBG&&S.t<8)for(const e of S.ev.slice(nEv))console.log(S.t.toFixed(2),JSON.stringify(e));
  for(const ev of S.ev.slice(nEv)){if(ev.k==='hit'){hitsThis++;st.hits++;if(ev.side==='p'){st.phits++;if(ev.perfect)st.perf++;if(ev.smash&&!ev.fault)st.psm++}
    if(ev.side==='p'&&lastOsm){st.osmRet++;lastOsm=false}}
   if(ev.k==='whiff'&&ev.side==='p')st.whiffP++;
   if(ev.k==='point'){st.why[ev.why]=(st.why[ev.why]||0)+1;st.pts++;if(ev.w==='p')st.pw++;st.rally.push(hitsThis);hitsThis=0;plan=null;lastOsm=false}}}
 const avg=st.rally.reduce((a,b)=>a+b,0)/st.rally.length;
 return{pointShare:(st.pw/st.pts).toFixed(2),avgHits:avg.toFixed(1),perfect:(st.perf/st.phits).toFixed(2),pSmash:st.psm,aiSmash:st.osm,aiSmashReturned:st.osmRet,whiffP:st.whiffP,points:st.pts,why:st.why}}
const BOTS={kid:{rt:.35,pv:420,posErr:35,sig:110,smash:true,smashT:1.15,smSig:110},average:{rt:.3,pv:460,posErr:25,sig:80,smash:true,smashT:1.1,smSig:80},good:{rt:.25,pv:520,posErr:15,sig:50,smash:true,smashT:1.0,smSig:50}};
for(const lv of ['junioren','amateur','pro'])for(const[name,bot]of Object.entries(BOTS)){badLevel(lv);Object.assign(BAD,over[lv]||{});const r=play(bot,300);console.log(lv.padEnd(9),name.padEnd(8),'win',r.pointShare,'hits',r.avgHits,'perf',r.perfect,'pSm',r.pSmash,'aiSm',r.aiSmash,'ret',r.aiSmashReturned,JSON.stringify(r.why))}
