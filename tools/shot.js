const {chromium}=require('/opt/node-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:480,height:720}});const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForTimeout(500);
const only=process.argv[2];
if(!only){await p.screenshot({path:'/tmp/s_title.png'});await p.evaluate(()=>go(mapScene()));await p.waitForTimeout(300);await p.screenshot({path:'/tmp/s_map.png'});}
const ids=await p.evaluate(()=>GAMES.map(g=>g.id));
for(const id of ids){if(only&&id!==only)continue;await p.evaluate(id=>go(GAMES.find(g=>g.id===id).make()),id);await p.waitForTimeout(200);await p.screenshot({path:`/tmp/s_${id}_0.png`});
 await p.keyboard.press('Enter');await p.waitForTimeout(2500);await p.screenshot({path:`/tmp/s_${id}_1.png`});
 for(let i=0;i<6;i++){await p.keyboard.press(['ArrowLeft','ArrowRight','ArrowUp',' '][i%4]);await p.waitForTimeout(400)}
 await p.waitForTimeout(3000);await p.screenshot({path:`/tmp/s_${id}_2.png`});}
console.log('errors:',errs.slice(0,10));await b.close()})();
