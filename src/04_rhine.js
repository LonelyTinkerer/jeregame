/* ---------- on the Rhine: kayak, surfing, Frogger at Wettsteinplatz ---------- */
function riverBg(off){g.fillStyle='#3f9fc8';g.fillRect(0,52,W,H);
 for(let i=0;i<26;i++){const y=((i*53+off*.9)%(H+60))-30,x=(i*97)%W;stroke([[x,y],[x+18,y+3]],'rgba(255,255,255,.45)',2.5)}
 for(let i=-1;i<10;i++){const y=i*90+((off%90)+90)%90;rr(-10,y,42,92,0,'#7fb069');rr(W-32,y,42,92,0,'#d9cdb6');tree(14,y+60,1);house(W-30,y+30,26,30,['#e8d5b5','#f1c8a0'][(i+20)%2])}}
function kayakSprite(x,y,ang,t){g.save();g.translate(x,y);g.rotate(ang);ell(0,4,16,48,'rgba(0,0,0,.15)');ell(0,0,15,46,'#f08a24',INK,2.5);ell(0,0,8,14,'#222');
 const pa=Math.sin(t*6)*.6;g.save();g.rotate(pa);line(-38,0,38,0,'#555',3);ell(-40,0,6,10,'#ffd23f',INK,1.5);ell(40,0,6,10,'#ffd23f',INK,1.5);g.restore();
 face(save.who,0,-4,.36,{helmet:'#e8413c'});g.restore()}
function swimmer(x,y,col,t){ell(x+16,y+2,14,9,col,INK,2);line(x+10,y+2,x+22,y+2,'rgba(0,0,0,.3)',2);circ(x,y,9,SKIN,INK,2);g.beginPath();g.arc(x,y-1,9,Math.PI,0);g.fillStyle=['#6b4a2c','#e7c04a','#222'][(x|0)%3];g.fill();line(x-8,y+6+Math.sin(t*5)*3,x-16,y+2,SKIN,4)}
function ferry(x,y,w,name){ell(x+w/2,y+4,w/2,16,'rgba(0,0,0,.15)');rr(x,y-12,w,26,12,'#7a4a2a',INK,2.5);rr(x+12,y-20,w-24,16,4,'#e8e1cf',INK,2);rr(x+w/2-3,y-34,6,16,2,'#555');text(name,x+w/2,y-12,10,'#14304a')}
const FERRIES=['Wilde Maa','Leu','Vogel Gryff','Ueli'];

addGame({id:'kajak',name:'Kajak',place:'Rhein',where:'Im Kajak den Rhein hinunter, unter allen Brücken durch',icon:'🛶',x:95,y:166,rec:v=>v+' Läckerli',
 make:()=>shell({id:'kajak',title:'Kajak auf dem Rhein',bg:()=>riverBg(0),
 intro:['Paddle durch Basel!','Unter den Brücken zwischen','den Pfeilern durch, nicht in','Schwimmer und Fähren. 🍪 sammeln!'],
 make(done){const BR=['Wettsteinbrücke','Mittlere Brücke','Johanniterbrücke','Dreirosenbrücke'],GAP=2200;let x=240,vx=0,dist=0,t=0,hp=3,inv=0,lk=0,over=false,tx=null,obj=[],passed=0;
  const PIERS=[[70,240,410],[150,330],[60,240,420],[140,330]];BR.forEach((n,i)=>{const y=1400+i*GAP;obj.push({k:'bridge',y,n,piers:PIERS[i]})});
  for(let y=500;y<BR.length*GAP+900;y+=rnd(110,170)){if(obj.some(o=>o.k==='bridge'&&Math.abs(o.y-y)<160))continue;const r=Math.random();
   if(r<.35)obj.push({k:'swim',x:rnd(70,W-90),y,col:['#f08a24','#2f9e6a','#e8413c','#8e5cc4'][Math.random()*4|0],vx:rnd(-15,15)});
   else if(r<.5)obj.push({k:'ferry',x:rnd(40,W-140),y,w:110,vx:rnd(40,70)*(Math.random()<.5?-1:1),n:FERRIES[Math.random()*4|0]});
   else if(r<.62)obj.push({k:'buoy',x:rnd(60,W-60),y});
   else for(let i=0;i<3;i++)obj.push({k:'lk',x:clamp(rnd(70,W-70),70,W-70)+i*0,y:y+i*34})}
  const END=1400+(BR.length-1)*GAP+300;
  const hit=()=>{if(inv>0)return;hp--;inv=1.3;noise(.25,.2,600);thump(70,.3,.3);if(hp<=0){over=true;done({score:{v:passed*100+lk,label:passed+' Brücken, '+lk+' 🍪'},win:false,lines:['Gekentert! Platsch!',lk+' Läckerli gesammelt.',passed+' Brücken geschafft.'],rec:false})}};
  return{draw(dt){if(!over){t+=dt;const ax=(keys.ArrowLeft?-1:0)+(keys.ArrowRight?1:0);
    // the kayak follows the finger directly; keys still steer with a little momentum
    if(tx!=null&&!ax){const nx=x+(clamp(tx,50,W-50)-x)*Math.min(1,dt*12);vx=(nx-x)/Math.max(dt,.001);x=nx}
    else{vx+=ax*2400*dt;vx*=Math.pow(.03,dt);x=clamp(x+vx*dt,50,W-50)}dist+=250*dt;inv-=dt;
    for(const o of obj){if(o.gone)continue;const sy=o.y-dist;
     if(o.k==='ferry'){o.x+=o.vx*dt;if(o.x<20||o.x>W-20-o.w)o.vx*=-1}if(o.k==='swim')o.x=clamp(o.x+o.vx*dt,50,W-80);
     if(Math.abs(sy)>60)continue;
     if(o.k==='bridge'){if(Math.abs(sy)<16)for(const px of o.piers)if(Math.abs(px-x)<30)hit();if(sy<-16&&!o.done){o.done=true;passed++;ding()}}
     else if(o.k==='swim'&&Math.abs(sy)<22&&x>o.x-24&&x<o.x+42)hit();
     else if(o.k==='ferry'&&Math.abs(sy)<26&&x>o.x-14&&x<o.x+o.w+14)hit();
     else if(o.k==='buoy'&&Math.hypot(o.x-x,sy)<28)hit();
     else if(o.k==='lk'&&Math.hypot(o.x-x,sy)<30){o.gone=true;lk++;beep(1100,.06,'triangle')}}
    if(dist>=END){over=true;done({score:{v:400+lk,label:'4 Brücken, '+lk+' 🍪'},win:true,head:'Angekommen!',lines:['Alle 4 Brücken geschafft!',lk+' Basler Läckerli 🍪'],rec:record('kajak',lk,true)})}}
   riverBg(dist);
   for(const o of obj){if(o.gone)continue;const sy=-(o.y-dist)+520;if(sy<-60||sy>H+60)continue;
    if(o.k==='bridge'){rr(-10,sy-16,W+20,32,4,'#c9b79a',INK,2.5);for(let i=0;i<W;i+=20)line(i,sy-16,i,sy-10,'#a89676',2);for(const px of o.piers){rr(px-24,sy-22,48,44,8,'#b5a17f',INK,2)}text(o.n,240,sy-30,14,'#fff','center','#14304a')}
    else if(o.k==='swim')swimmer(o.x,sy,o.col,t);
    else if(o.k==='ferry'){line(0,sy-40,W,sy-40,'rgba(0,0,0,.35)',1.5);ferry(o.x,sy,o.w,o.n)}
    else if(o.k==='buoy'){circ(o.x,sy,13,'#e8413c',INK,2);rr(o.x-13,sy-3,26,6,0,'#fff')}
    else{rr(o.x-11,sy-8,22,16,3,'#b06a2a',INK,1.5);circ(o.x-4,sy-2,2,'#fff');circ(o.x+4,sy+2,2,'#fff')}}
   if(!(inv>0&&Math.floor(t*10)%2))kayakSprite(x,520,clamp(vx/900,-.5,.5),t);
   topbar('Rhein','🍪 '+lk);hearts(hp,3,100,72);text('Brücken '+passed+'/4',W-70,74,16,'#fff','center','#14304a');
   if(!over)steerPad()},
  down(p){if(p.y>52)tx=p.x},move(p){tx=p.x},up(){tx=null}}}})});

/* Surfing the Rhine wave: paddle hard, stand up, keep your balance */
function surfBg(t,wave){g.fillStyle='#9fd7f2';g.fillRect(0,52,W,H);
 for(let i=0;i<10;i++)house(i*50-10,250+(i%3)*10,40,40,['#e8d5b5','#f1c8a0','#dfe4ea'][i%3]);munster(380,300,.9);
 g.fillStyle='#3f9fc8';g.beginPath();g.moveTo(0,H);g.lineTo(0,430);for(let x=0;x<=W;x+=10){const y=430-wave*Math.exp(-(((x-240)/90)**2))+Math.sin(x/30+t*4)*4;g.lineTo(x,y)}g.lineTo(W,H);g.fill();
 for(let i=0;i<14;i++){const x=(i*41+t*120)%W,y=460+(i*37)%220;stroke([[x,y],[x+16,y+2]],'rgba(255,255,255,.5)',2.5)}
 if(wave>20)for(let i=0;i<8;i++){const x=200+i*12,y=430-wave+8+Math.sin(t*9+i)*4;circ(x,y,4,'rgba(255,255,255,.8)')}}
function surfer(x,y,ang,pose,t){g.save();g.translate(x,y);g.rotate(ang);ell(0,4,74,11,'#ffd23f',INK,2.5);line(-60,4,60,4,'#e8413c',3);
 if(pose==='lie'){g.save();g.translate(-10,-6);g.rotate(-Math.PI/2);kid(save.who,0,0,.55,t*10);g.restore()}
 else if(pose==='kneel'){kid(save.who,0,-2,.6,0,{armsUp:false})}
 else kid(save.who,0,-2,.75,0,{armsUp:true});g.restore()}
addGame({id:'surf',name:'Rhein-Surfen',place:'Rheinwelle',where:'Surfen auf der Welle im Rhein',icon:'🏄',x:420,y:206,rec:v=>v.toFixed(1)+' s',
 make:()=>shell({id:'surf',title:'Rhein-Surfen',bg:()=>surfBg(0,40),
 intro:['1. «Paddle strong!» ◀ ▶ abwechselnd','2. «Top!» im grünen Moment.','3. Gleichgewicht halten','   mit ◀ ▶. Nicht reinfallen!'],
 make(done){let ph='paddle',sp=0,last='',t=0,sw=0,tries=3,ang=0,av=0,time=0,over=false,msg='',msgT=0,fallT=0;
  const say=s=>{msg=s;msgT=1.3};
  const paddle=side=>{if(ph!=='paddle')return;sp=Math.min(100,sp+(last!==side?14:7));last=side;noise(.08,.08,1800);if(sp>=100){ph='stand';sw=0;say('Top!?')}};
  const stand=()=>{if(ph!=='stand')return;const m=(Math.sin(sw*2)+1)/2;if(m>.28&&m<.72){ph='surf';ang=(Math.random()-.5)*.1;av=0;time=0;fanfare();say('Top! Du surfst!')}else{tries--;sad();say('Platsch!');if(tries<=0){over=true;done({score:{v:0,label:'0 s'},win:false,lines:['Dreimal ins Wasser gefallen.','Nochmal paddeln!'],rec:false})}else{ph='paddle';sp=55}}};
  return{draw(dt){if(!over){t+=dt;msgT-=dt}
   const wave=ph==='surf'?70:ph==='stand'?50:20+sp*.3;surfBg(t,wave);
   if(!over){if(ph==='paddle')sp=Math.max(0,sp-6*dt);
    if(ph==='stand')sw+=dt;
    if(ph==='surf'){time+=dt;const diff=.5+time/40;av+=(Math.sin(t*1.3)*.6+Math.sin(t*2.3+1)*.4+(Math.random()-.5)*1.2)*diff*dt+ang*.6*dt;
     av+=((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*3.4*dt;av*=Math.pow(.15,dt);ang+=av*dt*1.4;
     if(Math.abs(ang)>.95){over=true;noise(.5,.25,500);done({score:{v:time,label:time.toFixed(1)+' s'},win:time>5,head:time>20?'Surf-Profi!':time>5?'Cool!':'Platsch!',lines:['Du hast '+time.toFixed(1)+' Sekunden','auf der Welle gesurft.'],rec:record('surf',time,true)})}}}
   const sy=430-wave*.92;surfer(240,sy,ph==='surf'?ang:0,ph==='surf'||over&&ph==='surf'?'stand':ph==='stand'?'kneel':'lie',t);
   topbar('Rhein-Surfen',ph==='surf'?'⏱ '+time.toFixed(1)+' s':'Versuche '+tries);
   if(msgT>0)text(msg,240,120,30,'#e8413c','center','#fff');
   if(over)return;
   if(ph==='paddle'){text('Paddle strong!',240,110,26,'#14304a','center','#fff');rr(90,140,300,24,12,'rgba(0,0,0,.2)');rr(90,140,300*sp/100,24,12,sp>80?'#2f9e6a':'#ffd23f');
    button('◀ Paddle',20,620,200,80,()=>paddle('l'),'#2f7fb5',24);button('strong! ▶',W-220,620,200,80,()=>paddle('r'),'#2f7fb5',24)}
   if(ph==='stand'){const m=(Math.sin(sw*2)+1)/2;rr(90,140,300,30,12,'#e8413c','#fff',2);rr(90+300*.28,140,300*.44,30,0,'#2f9e6a');circ(90+300*m,155,14,'#fff',INK,3);
    button('TOP!',90,620,300,80,stand,'#c2571a',40)}
   if(ph==='surf'){rr(90,140,300,24,12,'rgba(0,0,0,.2)');rr(90+150-6,136,12,32,4,'#2f9e6a');circ(240+ang/.95*150,152,12,Math.abs(ang)>.65?'#e8413c':'#ffd23f',INK,2);text('Gleichgewicht',240,182,14,'#14304a','center','#fff');
    hold('◀',20,620,160,80,'ArrowLeft','rgba(20,48,74,.8)',34);hold('▶',W-180,620,160,80,'ArrowRight','rgba(20,48,74,.8)',34)}},
  key(k){if(ph==='paddle'){if(k==='ArrowLeft')paddle('l');if(k==='ArrowRight')paddle('r')}if(ph==='stand'&&(k===' '||k==='ArrowUp'||k==='Enter'))stand()}}}})});

/* Frogger at Wettsteinplatz: cars and trams, then the Rhine ferries */
addGame({id:'frosch',name:'Rhein-Überquerung',place:'Wettsteinplatz',where:'Vom Wettsteinplatz über Strasse und Rhein zum Münster',icon:'⛴️',x:350,y:118,rec:v=>v+' mal drüben',
 make:()=>shell({id:'frosch',title:'Wettsteinplatz',bg:()=>{g.fillStyle='#3f9fc8';g.fillRect(0,52,W,H)},
 intro:['Über die Strasse ohne Autos','und Drämmli zu treffen.','Dann über den Rhein: nur auf','den Fähren und Booten stehen!'],
 make(done){const CW=40,RH=44,Y0=64,COLS=12;let px=6,py=10,lives=3,score=0,lvl=1,t=0,over=false,dead=0,homes=[false,false,false,false],ride=0;
  const HOME=[1,4,7,10];
  const mk=()=>{const L=[];const sp=1+(lvl-1)*.25;
   const lane=(row,dir,speed,len,gap,type)=>{const items=[];let x=Math.random()*gap;while(x<COLS*CW+gap){items.push({x,len,type,n:FERRIES[items.length%4]});x+=len*CW+gap}L[row]={dir,speed:speed*sp,items,water:row<5}};
   lane(1,1,45,3,130,'ferry');lane(2,-1,70,2,90,'boat');lane(3,1,55,4,150,'ferry');lane(4,-1,80,3,110,'boat');
   lane(6,-1,90,1,120,'car');lane(7,1,60,3,230,'tram');lane(8,-1,110,1,140,'car');lane(9,1,75,2,170,'bus');return L};
  let lanes=mk();
  const die=why=>{if(dead>0)return;dead=1;lives--;sad();if(lives<=0){over=true;setTimeout(()=>done({score:{v:score,label:score+' mal drüben'},win:score>0,head:score?'Gut gemacht!':'Schade!',lines:[score+' mal sicher drüben','angekommen.'],rec:record('frosch',score,true)}),900)}};
  const moveP=(dx,dy)=>{if(over||dead>0)return;const nx=px+dx,ny=py+dy;if(nx<0||nx>=COLS||ny>10)return;
   if(ny===0){const hi=HOME.indexOf(nx);if(hi<0||homes[hi])return;homes[hi]=true;score++;fanfare();px=6;py=10;ride=0;if(homes.every(h=>h)){homes=[false,false,false,false];lvl++;lanes=mk()}return}
   px=nx;py=ny;ride=0;beep(700,.04)};
  return{draw(dt){t+=dt;
   if(dead>0){dead-=dt;if(dead<=0){dead=0;px=6;py=10;ride=0}}
   for(const L of lanes)if(L)for(const it of L.items){it.x+=L.dir*L.speed*dt;const span=COLS*CW+250;if(L.dir>0&&it.x>COLS*CW+60)it.x-=span;if(L.dir<0&&it.x+it.len*CW<-60)it.x+=span}
   // player world x in px (float on water)
   let wx=(px+.5)*CW+ride;
   if(!over&&dead===0){const L=lanes[py];if(L&&L.water){const on=L.items.find(it=>wx>it.x+4&&wx<it.x+it.len*CW-4);if(on){ride+=L.dir*L.speed*dt;wx=(px+.5)*CW+ride;if(Math.abs(ride)>=CW){const s=Math.sign(ride);px+=s;ride-=s*CW}if(wx<4||wx>COLS*CW-4)die()}else die()}
    else if(L){if(L.items.some(it=>wx>it.x+6&&wx<it.x+it.len*CW-6))die()}}
   // draw
   g.fillStyle='#d9cdb6';g.fillRect(0,Y0,W,RH);for(let i=0;i<4;i++){const hx=HOME[i]*CW;rr(hx+2,Y0+4,CW-4,RH-8,8,homes[i]?'#ffd23f':'#9fd37a',INK,2);if(homes[i])face(save.who,hx+CW/2,Y0+RH/2,.3)}
   munster(250,Y0+20,.22);
   g.fillStyle='#3f9fc8';g.fillRect(0,Y0+RH,W,RH*4);for(let i=0;i<12;i++){const x=(i*61+t*30)%W;stroke([[x,Y0+RH+20+(i%4)*RH],[x+14,Y0+RH+22+(i%4)*RH]],'rgba(255,255,255,.5)',2)}
   g.fillStyle='#c9b79a';g.fillRect(0,Y0+RH*5,W,RH);text('Rheinweg',60,Y0+RH*5.5,12,'#5b4632');
   g.fillStyle='#6f757d';g.fillRect(0,Y0+RH*6,W,RH*4);for(let r=7;r<10;r++)for(let x=0;x<W;x+=40)rr(x+8,Y0+RH*r-2,20,4,1,'#ddd');line(0,Y0+RH*7.5,W,Y0+RH*7.5,'#999',2);
   g.fillStyle='#e6dccb';g.fillRect(0,Y0+RH*10,W,RH);text('Wettsteinplatz',240,Y0+RH*10.5,13,'#5b4632');
   for(let r=1;r<10;r++){const L=lanes[r];if(!L)continue;const y=Y0+r*RH;for(const it of L.items){const w=it.len*CW;
    if(it.type==='ferry')ferry(it.x,y+RH/2,w,it.n);else if(it.type==='boat'){rr(it.x+2,y+10,w-4,RH-20,14,'#5a3a22',INK,2);rr(it.x+10,y+16,w-20,RH-32,6,'#8a5a32')}
    else if(it.type==='tram')tramTop(it.x,y+6,w,RH-12);else if(it.type==='bus'){rr(it.x+2,y+6,w-4,RH-12,8,'#f4c22b',INK,2);for(let i=10;i<w-10;i+=18)rr(it.x+i,y+10,12,8,2,'#bfe3f5')}
    else car(it.x,y+6,w,RH-12,['#e8413c','#2f7fb5','#2f9e6a','#8e5cc4'][(it.x|0)%4<0?0:(Math.abs(it.x|0))%4])}}
   if(!over||dead>0){const sx=wx,sy=Y0+py*RH+RH/2;if(dead>0){text(lanes[py]&&lanes[py].water?'💦':'💥',sx,sy,30)}else{g.save();g.translate(sx,sy+16);kid(save.who,0,0,.27,t*8);g.restore()}}
   topbar('Wettsteinplatz','Drüben: '+score);rr(0,Y0+RH*11,W,H-(Y0+RH*11),0,'#14304a');hearts(lives,3,30,600);text('Level '+lvl,W-60,600,16,'#ffd23f');dpad(240,640)},
  key(k){if(k==='ArrowUp')moveP(0,-1);if(k==='ArrowDown')moveP(0,1);if(k==='ArrowLeft')moveP(-1,0);if(k==='ArrowRight')moveP(1,0)},
  up(p,dx,dy){if(p.y>Y0+RH*11)return;if(Math.hypot(dx,dy)<15)moveP(0,-1);else if(Math.abs(dx)>Math.abs(dy))moveP(Math.sign(dx),0);else moveP(0,Math.sign(dy))}}}})});
