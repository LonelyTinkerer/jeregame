// generate rush-hour puzzles: returns list of {cars:[[r,c,len,horiz]], moves}
function key(cs){return cs.map(c=>c[0]*6+c[1]).join(',')}
function grid(cs){const g=new Array(36).fill(-1);cs.forEach((c,i)=>{for(let k=0;k<c[2];k++){const r=c[0]+(c[3]?0:k),cc=c[1]+(c[3]?k:0);g[r*6+cc]=i}});return g}
function solve(start){const seen=new Map([[key(start),0]]);let q=[start],d=0;
 while(q.length){const nq=[];for(const cs of q){const a=cs[0];const gr=grid(cs);
  // solved if path from A to exit clear
  let clear=true;for(let c=a[1]+2;c<6;c++)if(gr[a[0]*6+c]!==-1)clear=false;if(clear)return d+1; // final slide counts as move
  cs.forEach((c,i)=>{for(const dir of[-1,1]){for(let s=1;s<6;s++){const n=c.slice();if(c[3])n[1]+=dir*s;else n[0]+=dir*s;
   const r2=c[3]?n[0]:(dir>0?n[0]+c[2]-1:n[0]),c2=c[3]?(dir>0?n[1]+c[2]-1:n[1]):n[1];
   if(r2<0||r2>5||c2<0||c2>5||gr[r2*6+c2]!==-1)break;
   const ncs=cs.slice();ncs[i]=n;const k=key(ncs);if(!seen.has(k)){seen.set(k,1);nq.push(ncs)}}}});}
  q=nq;d++;if(d>60)return -1}return -1}
function rand(n){return Math.floor(Math.random()*n)}
function gen(nc){const cs=[[2,rand(3),2,1]];const occ=grid(cs);let tries=0;
 while(cs.length<nc&&tries<500){tries++;const h=Math.random()<.5,len=Math.random()<.7?2:3;const r=h?rand(6):rand(7-len),c=h?rand(7-len):rand(6);
  if(h&&r===2)continue;const cand=[r,c,len,h?1:0];const gr=grid(cs);let ok=true;for(let k=0;k<len;k++){if(gr[(r+(h?0:k))*6+c+(h?k:0)]!==-1)ok=false}if(ok)cs.push(cand)}
 return cs}
const want=[3,5,7,9,11,13,15,18,21,24];const out={};
let N=0;while(Object.keys(out).length<want.length&&N<400000){N++;const cs=gen(8+rand(6));const m=solve(cs);
 for(const w of want)if(!out[w]&&(m===w))out[w]={cars:cs,moves:m}}
console.log(JSON.stringify(want.filter(w=>out[w]).map(w=>out[w])));console.error(N,Object.keys(out))
