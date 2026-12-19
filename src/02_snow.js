/* ---------- snow games: sledge in Nuglar, ski on the Margarethenhügel ---------- */
function snowBg(off,edge){g.fillStyle='#f4f8ff';g.fillRect(0,52,W,H);
 for(let i=0;i<14;i++){const y=((i*90-off)%1260+1260)%1260-60;stroke([[30+(i*67)%400,y],[60+(i*67)%400,y+40]],'rgba(150,180,220,.35)',3)}
 if(edge){for(let i=-1;i<12;i++){const y=i*80-((off%80)+80)%80+80;pine(22,y,1,true);pine(W-22,y+40,1,true)}}}
function steerPad(){hold('◀',20,620,120,80,'ArrowLeft','rgba(20,48,74,.75)',32);hold('▶',W-140,620,120,80,'ArrowRight','rgba(20,48,74,.75)',32)}
function sledSprite(x,y,tilt,air){g.save();g.translate(x,y);g.rotate(tilt*.25);const s=1+(air||0)*.25;g.scale(s,s);
 ell(0,22,22,8,'rgba(0,0,0,.15)');line(-14,-26,-14,24,'#555',3);line(14,-26,14,24,'#555',3);stroke([[-14,-26],[-10,-34],[-4,-30]],'#555',3);stroke([[14,-26],[10,-34],[4,-30]],'#555',3);
 rr(-18,-20,36,40,5,'#b4733d',INK,2);for(let i=-12;i<20;i+=8)line(-16,i,16,i,'#8a5428',1.5);
 const c=WHO[save.who];rr(-14,-14,28,26,9,c.top,INK,2);circ(-17,-12,5,SKIN,INK,1.5);circ(17,-12,5,SKIN,INK,1.5);
 face(save.who,0,-24,.42,{beanie:'#e8413c'});g.restore()}
function skierSprite(x,y,ang,k){g.save();g.translate(x,y);g.rotate(ang);
 rr(-12,-30,6,62,3,'#e8413c',INK,1.5);rr(6,-30,6,62,3,'#e8413c',INK,1.5);line(-20,-10,-24,24,'#777',2.5);line(20,-10,24,24,'#777',2.5);
 const c=WHO[k||save.who];rr(-15,-14,30,30,10,c.top,INK,2);
 face(k||save.who,0,-18,.42,{helmet:'#2c62b0'});g.restore()}

addGame({id:'schlitten',name:'Schlitteln',place:'Nuglar',where:'Schlittelbahn hinunter nach Nuglar',icon:'🛷',x:430,y:640,rec:v=>v.toFixed(1)+' s',
 make:()=>shell({id:'schlitten',title:'Schlitteln in Nuglar',bg:()=>{g.fillStyle='#8fd0f2';g.fillRect(0,0,W,H);g.fillStyle='#e3eef8';g.fillRect(0,275,W,H)},
 intro:['Lenk den Schlitten die Bahn','hinunter nach Nuglar!','In den Kurven früh lenken.','Kirschen 🍒 = 0.5 s schneller!'],
 make(done){const N=900,track=[],cher=[];
  while(track.length<N+80){const straight=22+(Math.random()*30|0);for(let i=0;i<straight;i++)track.push(0);
   const c=(Math.random()<.5?-1:1)*(.35+Math.random()*.45),len=35+(Math.random()*40|0);for(let i=0;i<len;i++)track.push(c*Math.min(1,i/12,(len-i)/12))}
  for(let i=40;i<N-10;i+=18+(Math.random()*20|0))cher.push({i,x:(Math.random()-.5)*1.1,got:false});
  let d=0,v=0,x=0,time=0,count=3,state='ready',pen=0,stun=0,touch=0,steer=0,ch=0,over=false;const HOR=250;
  return{down(p){if(p.y>52)touch=p.x<240?-1:1},move(p){if(touch)touch=p.x<240?-1:1},up(){touch=0},
  draw(dt){const want=keys.ArrowLeft?-1:keys.ArrowRight?1:touch;steer+=(want-steer)*Math.min(1,dt*9);
   if(state==='ready'){count-=dt;if(count<=0){state='run';beep(900,.3)}}
   if(state==='run'){time+=dt;const c=track[d|0];
    if(stun>0)stun-=dt;else{v+=((keys.ArrowDown?16:38)-v)*Math.min(1,dt*.6);d+=v*dt;
     x+=(steer*1.7*Math.min(1,v/12)-c*1.0*(v/38)**2)*dt;
     if(Math.abs(x)>1.05){pen+=3;stun=1.4;v=0;x=0;thump(70,.3,.4);noise(.3,.2,700)}}
    for(const k of cher)if(!k.got&&(d|0)===k.i&&Math.abs(k.x-x)<.28){k.got=true;ch++;beep(1200,.07,'triangle')}
    if(d>=N&&!over){over=true;state='done';const tot=Math.max(0,time+pen-ch*.5);done({win:true,head:'In Nuglar!',lines:['Zeit '+time.toFixed(1)+' s, Strafe '+pen+' s',ch+' Kirschen: −'+(ch*.5).toFixed(1)+' s','Total '+tot.toFixed(1)+' s'],rec:record('schlitten',tot,false),score:{v:tot,low:true,label:tot.toFixed(1)+' s'}})}}
   g.save();g.translate(240,600);g.rotate(-steer*.07);g.translate(-240,-600);
   g.fillStyle='#8fd0f2';g.fillRect(-60,-60,600,HOR+100);poly([[-60,HOR+30],[60,150],[170,HOR],[300,130],[540,HOR+30]],'#9db3c8');
   // Nuglar church far away
   rr(330,HOR-10,40,40,2,'#f3e7d0',INK,1.5);rr(360,HOR-50,16,50,2,'#f3e7d0',INK,1.5);poly([[358,HOR-50],[368,HOR-72],[378,HOR-50]],'#8a3a2a',INK,1.5);
   g.fillStyle='#e3eef8';g.fillRect(-60,HOR+25,600,560);
   const pts=[],base=d|0,frac=d-base;let dx=0,cx=0;
   for(let i=0;i<70;i++){const z=Math.max(0,i-frac),s=1/(1+z*.16);dx+=(track[base+i]||0)*(i?1:1-frac)*1.1;cx+=dx;pts.push({s,y:HOR+400*s,x:240+(cx-x*235)*s,w:255*s,i:base+i})}
   for(let i=pts.length-2;i>=0;i--){const a=pts[i],b=pts[i+1],stripe=(a.i>>2)%2;
    poly([[a.x-a.w,a.y],[a.x+a.w,a.y],[b.x+b.w,b.y],[b.x-b.w,b.y]],stripe?'#fbfdff':'#eef5fc');
    for(const side of[-1,1])poly([[a.x+side*a.w,a.y],[a.x+side*a.w*1.1,a.y],[b.x+side*b.w*1.1,b.y],[b.x+side*b.w,b.y]],stripe?'#e8413c':'#ffd23f');
    if(a.i%9===0){pine(a.x-a.w*1.55,a.y,3*a.s,true);(a.i%18?pine:tree)(a.x+a.w*1.55,a.y,3*a.s,true)}
    for(const k of cher)if(k.i===a.i&&!k.got){const kx=a.x+k.x*235*a.s,ky=a.y-12*a.s,r=Math.max(2,14*a.s);line(kx,ky-r,kx+r*.6,ky-r*2,'#2f8a4a',Math.max(1,3*a.s));circ(kx-r*.5,ky,r,'#c8102e',INK,1.5);circ(kx+r*.6,ky+r*.1,r,'#c8102e',INK,1.5)}
    if(a.i<=N&&b.i>N){g.fillStyle='#14304a';g.fillRect(a.x-a.w,a.y-90*a.s,7*a.s+2,90*a.s);g.fillRect(a.x+a.w,a.y-90*a.s,7*a.s+2,90*a.s);text('NUGLAR',a.x,a.y-90*a.s,Math.max(10,46*a.s),'#e8413c','center','#fff')}}
   g.restore();
   // own sledge seen from the driver's seat
   g.save();g.translate(240+steer*26,720);g.rotate(steer*.16+(stun>0?Math.sin(stun*18)*.25:0));
   for(const s of[-1,1]){line(s*95,0,s*62,-150,'#5a3820',17);g.beginPath();g.moveTo(s*62,-150);g.quadraticCurveTo(s*55,-200,s*25,-178);g.strokeStyle='#5a3820';g.lineWidth=15;g.stroke()}
   for(let i=0;i<4;i++)rr(-88+i*5,-30-i*30,176-i*10,20,6,'#c98d55',INK,2.5);
   for(const s of[-1,1]){rr(s*40-19,-175,38,70,16,WHO[save.who].legs,INK,3);rr(s*40-21,-180,42,22,10,'#5a3a22',INK,2);line(s*150,10,s*82,-70,WHO[save.who].top,34);circ(s*78,-76,19,'#f08a24',INK,3)}
   line(-66,-150,-78,-78,'#7a4a2b',4);line(66,-150,78,-78,'#7a4a2b',4);g.restore();
   if(Math.abs(x)>.75&&state==='run')text('Achtung Rand!',240,200,24,'#e8413c','center','#fff');
   const ahead=track[base+26]||0;if(Math.abs(ahead)>.15){rr(200,95,80,50,10,'#ffd23f',INK,3);text(ahead>0?'➜':'⬅',240,121,34,INK)}
   topbar('Nuglar','⏱ '+(time+pen).toFixed(1)+'  🍒 '+ch);rr(10,60,460*Math.min(1,d/N),7,3,'#e8413c');
   if(stun>0)text('Gestürzt! +3 s',240,300,34,'#e8413c','center','#fff');
   if(state==='ready'){text(String(Math.ceil(count)),240,370,90,'#e8413c','center','#fff');text('Links / rechts halten = lenken',240,440,18,'#14304a','center','#fff')}
   if(state!=='done'){hold('◀',16,600,120,100,'ArrowLeft','rgba(20,48,74,.6)',34);hold('▶',W-136,600,120,100,'ArrowRight','rgba(20,48,74,.6)',34)}}}}})});

addGame({id:'ski',name:'Ski-Slalom',place:'Margarethenhügel',where:'Slalom auf dem Margarethenhügel',icon:'⛷️',x:110,y:478,rec:v=>v.toFixed(1)+' s',
 make:()=>shell({id:'ski',title:'Slalom Margarethen',bg:()=>snowBg(0,true),
 intro:['Fahr durch alle Tore:','zwischen den zwei Stangen!','Verpasstes Tor = 3 Sekunden','Strafe. Wie schnell bist du?'],
 make(done){const N=18;let x=240,vx=0,dist=0,t=0,over=false,tx=null,gates=[],pen=0,ok=0,flash=0,flashTxt='';
  let gx=240;for(let i=0;i<N;i++){gx=clamp(gx+rnd(-110,110),120,W-120);gates.push({x:gx,y:500+i*460,col:i%2?'#2c62b0':'#e8413c',done:false})}
  const LEN=500+N*460+200;
  return{draw(dt){if(!over){t+=dt;let ax=(keys.ArrowLeft?-1:0)+(keys.ArrowRight?1:0);if(tx!=null&&!ax)ax=clamp((tx-x)/40,-1,1);
    vx+=ax*2600*dt;vx*=Math.pow(.02,dt);x=clamp(x+vx*dt,45,W-45);const v=300-Math.abs(vx)*.15;dist+=v*dt;flash-=dt;
    if(x<60||x>W-60){dist-=v*dt*.5}
    for(const gt of gates)if(!gt.done&&gt.y-dist<0){gt.done=true;if(Math.abs(gt.x-x)<62){ok++;beep(880,.07,'triangle')}else{pen+=3;flash=1;flashTxt='Tor verpasst! +3 s';sad()}}
    if(dist>=LEN){over=true;const tot=t+pen;done({score:{v:tot,low:true,label:tot.toFixed(1)+' s'},win:true,lines:['Zeit: '+t.toFixed(1)+' s','Strafe: '+pen+' s','Total: '+tot.toFixed(1)+' s',ok+' von '+N+' Toren'],rec:record('ski',tot,false)})}}
   snowBg(dist,true);
   const st=60-dist+190;if(st>-200){text('START',240,st,28,'#e8413c','center','#fff');rr(200,st-150,80,70,2,'#efe6d6',INK,2);rr(225,st-210,30,60,2,'#efe6d6',INK,2);poly([[221,st-210],[240,st-245],[259,st-210]],'#8a3a2a',INK,2);text('Margarethenkirche',240,st-70,12,'#14304a','center','#fff')}
   const fy=LEN-dist+190;if(fy<H+40){rr(0,fy,W,12,0,'#e8413c');for(let i=0;i<W;i+=24)rr(i,fy,12,12,0,'#fff');text('ZIEL',240,fy+36,30,'#e8413c','center','#fff')}
   for(const gt of gates){const sy=gt.y-dist+190;if(sy<40||sy>H+30)continue;for(const s of[-1,1]){line(gt.x+s*60,sy-28,gt.x+s*60,sy+6,gt.col,5);poly([[gt.x+s*60,sy-28],[gt.x+s*60-s*18,sy-22],[gt.x+s*60,sy-14]],gt.col,INK,1)}
    if(sy>190&&!gt.done){g.globalAlpha=.25;rr(gt.x-58,sy-4,116,8,4,gt.col);g.globalAlpha=1}}
   skierSprite(x,190,vx/900);
   topbar('Margarethenhügel','⏱ '+(t+pen).toFixed(1));text('Tore: '+ok+'/'+N,60,74,16,'#14304a','center','#fff');
   if(flash>0)text(flashTxt,240,330,28,'#e8413c','center','#fff');
   if(!over)steerPad()},
  down(p){if(p.y>52)tx=p.x},move(p){tx=p.x},up(){tx=null}}}})});
