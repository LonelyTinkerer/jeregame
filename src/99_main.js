/* ---------- main loop ---------- */
go(titleScene());
let lastT=performance.now();
function loop(now){const dt=Math.min(.05,(now-lastT)/1000);lastT=now;btns=[];g.save();try{scene.draw(dt)}catch(e){console.error(e)}g.restore();requestAnimationFrame(loop)}
requestAnimationFrame(loop);
