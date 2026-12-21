// Original parametric teaching shapes. Coordinates have no clinical scale.
function viewer(canvas){
 const ctx=canvas.getContext('2d'),bone=[249,223,173],metal=[119,209,255],accent=[255,148,57],cap=[240,247,251]
 let faces=[],yaw,pitch,scale,drag,auto=0,ghost=false,key,index
 const sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],norm=a=>a.map(x=>x/(Math.hypot(...a)||1))
 function tube(points,radii,col=bone,n=16){
  let rings=points.map((p,i)=>{
   const t=norm(sub(points[Math.min(points.length-1,i+1)],points[Math.max(0,i-1)]))
   const u=norm(cross(t,Math.abs(t[2])>.94?[0,1,0]:[0,0,1])),v=cross(t,u)
   const r=typeof radii==='number'?radii:radii[i]
   return Array.from({length:n},(_,j)=>{
    let a=2*Math.PI*j/n
    return p.map((x,k)=>x+u[k]*Math.cos(a)*(r[0]??r)+v[k]*Math.sin(a)*(r[1]??r))
   })
  })
  const add=p=>faces.push({p,col})
  add(rings[0]);add(rings.at(-1))
  for(let i=1;i<rings.length;i++)for(let j=0;j<n;j++){
   let k=(j+1)%n
   add([rings[i-1][j],rings[i-1][k],rings[i][k],rings[i][j]])
  }
 }
 function rod(a,b,r,c=metal){
  tube(Array.from({length:9},(_,i)=>a.map((x,k)=>x+(b[k]-x)*i/8)),r,c,12)
 }
 function pin(a,b,r){
  rod(a,b,r,metal)
  for(let j=0;j<9;j++){
   let at=t=>a.map((x,k)=>x+(b[k]-x)*t)
   tube([at(.06+j*.1),at(.09+j*.1)],r*1.28,accent,10)
  }
 }
 function make(id,i){
  if(key!==id){
   ghost=id==='wrist'||id==='teeth'
   document.getElementById('see').setAttribute('aria-pressed',ghost)
  }
  key=id;index=i;faces=[]
  if(id==='tibia'){
   const x=[.16,1.42,1.42][i]
   tube([[-.38,2.34,0],[-.38,2.21,0],[-.38,1.89,0],[-.38,1.35,0],[-.38,.58,0]],[.67,.83,.76,.54,.44])
   tube([[-.38,.42,0],[-.38,-.25,0],[-.38,-1.6,0],[-.38,-2.1,0],[-.38,-2.35,0]],[.43,.39,.35,.48,.46])
   if(i===2)rod([x,2,0],[x,-1.8,0],.105)
   else tube([[i?x:.55,2.17,0],[i?x:.43,1.65,0],[x,1.14,0],[x,0,0],[x,-1.79,0]],[[.09,.52],[.09,.45],[.09,.24],[.09,.23],[.09,.23]],metal)
   for(let y of i===2?[1.83,1.08,-.44,-1.5]:[1.96,1.58,.97,-.14,-.83,-1.5])pin([x+.13+(i ? 0 : y>1.8 ? .36 : y>1.5 ? .24 : 0),y,0],[y>1.5?-1.1:-.85,y,0],.056)
  }
  if(id==='spine'){
   for(let s of [-1,1]){
    let y=.97*s
    tube([[0,y-.62,.32],[0,y-.5,.32],[0,y,.32],[0,y+.5,.32],[0,y+.62,.32]],[[1.35,1],[1.42,1.04],[1.31,.96],[1.42,1.04],[1.35,1]])
    for(let j of [-1,1]){
     tube([[j*.77,y,0],[j*.71,y,-.86],[0,y,-1.3]],[.38,.32,.26])
     rod([j*.77,y,-.84],[j*1.86,y,-1.01],.17,bone)
     if(i)pin([j*.86,y,-1.58],[j*.43,y,1.04],.108)
    }
    tube([[0,y,-1.19],[0,y-.16,-1.95]],[.3,.14])
   }
   for(let j of [-1,1]){
    rod([j*.83,-.35,.32],[j*.83,.35,.32],.26,metal)
    if(i)rod([j*.86,-1.36,-1.49],[j*.86,1.36,-1.49],.1,metal)
   }
   for(let y of [-.25,.25])rod([-.96,y,.39],[.96,y,.39],.18,accent)
  }
  if(id==='teeth'){
   let [outer,inner]=[[30,0],[20,2.8],[20.19,2]][i]
   const arch=Array.from({length:17},(_,j)=>{let x=(j-8)*.24;return [x,-.66,1.04-.59*x*x]})
   tube(arch,arch.map(()=>[.78,.46]),bone)
   tube(arch.map(([x,y,z])=>[x,.35,z]),.19,metal)
   arch.filter((_,k)=>k%2===0).forEach(([x,y,z])=>tube([[x,.46,z],[x,1.06,z],[x,1.15,z]],[.22,.26,.21],cap))
   for(let j of [-1,1])for(let k of [0,1]){
    let x=j*(k?1.4:.49),z=1.04-.59*x*x,a=(k?outer:inner)*Math.PI/180
    pin([x,.33,z],[x-j*1.37*Math.sin(a),.33-1.37*Math.cos(a),z],.105)
   }
  }
  if(id==='jaw'){
   const arc=Array.from({length:19},(_,j)=>{let t=(j-9)/9;return [2*t,1.52*Math.abs(t)**5-1,1.22-2.4*t*t]})
   for(const part of [arc.slice(0,11),arc.slice(14)])tube(part,part.map(()=>[.42,.28]))
   for(const j of [-1,1])tube([[2*j,.45,-1.18],[j*2,1.24,-1.37],[j*2,1.5,-1.38]],[.31,.21,.3])
   arc.slice(4,11).forEach(([x,y,z])=>tube([[x,y+.4,z],[x,y+.71,z]],[.13,.15],cap))
   const path=arc.slice(i?4:7,18).map(([x,y,z])=>[x+.21,y-.08,z+.26])
   tube(path,i ? .161 : .105,metal)
   for(let k of [0,2,path.length-3,path.length-1]){
    let [x,y,z]=path[k];pin([x+.07,y,z+.12],[x-.33,y,z-.49],.06)
   }
  }
  if(id==='wrist'){
   tube([[-2,.18,0],[-1.83,.24,0],[-1.35,.28,0],[-.75,.15,0],[-.07,0,0]],[.25,.66,.89,.77,.58])
   tube([[.07,0,0],[.7,-.08,.02],[1.25,.04,.04],[1.73,.25,0],[2,.23,0]],[.58,.77,.94,.79,.34])
   pin([-1.94,i ? .38 : 0,.02],[1.91,i ? .38 : 0,.02],.13)
  }
  home()
 }
 function render(){
  let W=canvas.clientWidth,H=canvas.clientHeight,r=Math.min(2,devicePixelRatio||1)
  if(!W||!H)return
  if(canvas.width!==Math.round(W*r)||canvas.height!==Math.round(H*r)){canvas.width=Math.round(W*r);canvas.height=Math.round(H*r)}
  ctx.setTransform(r,0,0,r,0,0);ctx.clearRect(0,0,W,H)
  const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(pitch),b=Math.sin(pitch),L=Math.min(W,H)*scale/5.5
  const project=([x,y,z])=>{let q=c*z-s*x;return [W/2+L*(c*x+s*z),H/2-L*(a*y-b*q),L*(a*q+b*y)]}
  const list=faces.map(f=>{
   let q=f.p.map(project)
   return {q,col:f.col,d:q.reduce((t,p)=>t+p[2],0)/q.length}
  }).sort((a,b)=>a.d-b.d)
  ctx.lineJoin='round'
  for(const {q,col} of list){
   const [x,y,z]=norm(cross(sub(q[1],q[0]),sub(q[2],q[0])))
   const light=.51+.51*Math.max(0,Math.sign(z)*(-.45*x-.56*y+.71*z))
   ctx.globalAlpha=col===bone&&ghost ? .18 : 1
   ctx.fillStyle='rgb('+col.map(v=>Math.round(v*light)).join(',')+')'
   ctx.beginPath();q.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()
   ctx.fill();ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.65;ctx.stroke()
  }
  ctx.globalAlpha=1
 }
 function stop(){cancelAnimationFrame(auto);auto=0;document.getElementById('spin').textContent='自動旋轉'}
 function home(){
  stop();yaw=({tibia:-.48,spine:2.36,teeth:-.32,jaw:-.32,wrist:-.26})[key]
  pitch=key==='teeth' ? .43 : .22;scale=key==='wrist'?1.15:1;render()
 }
 document.getElementById('spin').onclick=e=>{
  if(auto)return stop()
  e.target.textContent='停止旋轉'
  let last=performance.now()
  function frame(t){yaw+=Math.min(70,t-last)*.00068;last=t;render();auto=requestAnimationFrame(frame)}
  auto=requestAnimationFrame(frame)
 }
 document.getElementById('home').onclick=home
 document.getElementById('see').onclick=e=>{ghost=!ghost;e.target.setAttribute('aria-pressed',ghost);render()}
 document.getElementById('bigger').onclick=()=>{scale=Math.min(2.5,scale*1.2);render()}
 document.getElementById('smaller').onclick=()=>{scale=Math.max(.6,scale/1.2);render()}
 canvas.onpointerdown=e=>{stop();canvas.setPointerCapture(e.pointerId);drag=[yaw,pitch,e.clientX,e.clientY]}
 canvas.onpointermove=e=>{if(drag){yaw=drag[0]+(e.clientX-drag[2])*.012;pitch=drag[1]+(e.clientY-drag[3])*.012;render()}}
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null
 canvas.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();stop();yaw+=.15*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));pitch+=.15*((e.key==='ArrowDown')-(e.key==='ArrowUp'));render()}
 new ResizeObserver(render).observe(canvas)
 return make
}
