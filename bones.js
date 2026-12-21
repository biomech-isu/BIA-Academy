// Schematic skeleton in the same 3D coordinates as the upright surface.
// Each segment carries its teaching region. Sizes are illustrative.
function makeSkeleton(){
 const pieces=[]
 function ball(g,p,r,h=r,d=r,dark=false){pieces.push({g,p,r,h,d,dark})}
 function line(g,r,...ps){for(let i=1;i<ps.length;i++)pieces.push({g,p:ps[i-1],q:ps[i],r})}
 function shaft(g,a,b,r){
  const at=t=>a.map((x,i)=>x+t*(b[i]-x))
  line(g,r,a,at(.33),at(.67),b)
  for(let t of [0,1]){ball(g,at(t),r*1.63,r*1.25,r*1.5);ball(g,at(t ? .94 : .06),r*1.25)}
 }
 ball(0,[0,2.11,-.089],.10,.09,.12)
 ball(0,[0,2.47,-.035],.263,.292,.292)
 ball(0,[0,2.275,.149],.2,.142,.148)
 ball(0,[0,2.235,.291],.032,.05,.02,true)
 line(1,.047,[-.13,2.084,.245],[0,2.06,.295],[.13,2.084,.245])
 const spine=y=>-.16-.085*Math.cos((y-1.18)*4.5)
 for(let i=0;i<24;i++){
  let y=i<7?2.04-i*.074:i<19?1.514-(i-7)*.079:.54-(i-19)*.103
  let g=i<7?2:i<19?4:6,r=i<7?.061:i<19?.076:.096,z=spine(y)
  ball(g,[0,y,z],r,r*.51,r*.85)
  line(g,r*.28,[-r*1.36,y,z-.03],[0,y,z-.07],[r*1.36,y,z-.03])
  line(g,r*.32,[0,y,z-.04],[0,y-.033,z-.125])
 }
 line(4,.046,[0,1.35,.26],[0,1.19,.285],[0,.85,.268])
 ball(8,[0,-.02,-.2],.13,.172,.074)
 for(let s of [-1,1]){
  const p=(x,y,z)=>[s*x,y,z]
  ball(0,p(.101,2.335,.258),.068,.067,.039,true)
  line(1,.039,p(.18,2.28,.035),p(.175,2.10,.075),p(.13,2.084,.245))
  line(3,.034,p(.02,1.456,.24),p(.23,1.51,.207),p(.39,1.562,.085),p(.52,1.54,-.05))
  ball(3,p(.341,1.302,-.211),.124,.209,.036)
  line(3,.042,p(.27,1.319,-.251),p(.435,1.453,-.199),p(.51,1.52,-.058))
  for(let j=0;j<12;j++){
   let a=1.514-.079*j,w=[.21,.28,.338,.373,.395,.41,.414,.409,.397,.377,.336,.29][j],pts=[]
   for(let k=0;k<=14;k++){
    let t=k/14*(j<10?Math.PI:j===10?1.95:1.62)
    pts.push(p(.049*(1-t/Math.PI)+w*Math.sin(t),a-.208*Math.sin(t*.68)+(j>=7?(j-6)*.084*(t/Math.PI)**4:0),spine(a)+(.27-spine(a))*(1-Math.cos(t))*.5))
   }
   line(4,.017,...pts)
  }
  shaft(3,p(.554,1.433,-.034),p(.639,.634,-.136),.049)
  ball(3,p(.54,1.446,-.04),.087)
  shaft(5,p(.679,.55,-.125),p(.733,-.092,-.031),.029)
  shaft(5,p(.599,.55,-.145),p(.681,-.092,-.134),.026)
  ball(7,p(.722,-.16,-.085),.052,.057,.092)
  for(let j=0;j<5;j++){
   let z=.072-j*.079,h=[-.56,-.82,-.88,-.835,-.746][j]
   line(7,.016,p(.727,-.19,-.072+(z+.072)*.41),p(.755,-.439,z),p(.763,h*.48-.23,z),p(.746,h,z-.01))
   ball(7,p(.755,-.439,z),.022)
  }
  ball(8,p(.217,.021,-.13),.175,.171,.084)
  line(8,.069,p(.104,.028,-.184),p(.3,.10,-.088),p(.283,-.123,.016),p(.163,-.273,.159),p(.012,-.252,.19))
  line(8,.044,p(.265,-.121,.014),p(.173,-.344,-.064),p(.012,-.252,.19))
  ball(8,p(.253,-.155,.022),.079)
  line(12,.059,p(.253,-.155,.022),p(.372,-.23,.016))
  shaft(12,p(.372,-.23,.016),p(.318,-1.25,.027),.064)
  for(let x of [.267,.368])ball(9,p(x,-1.267,.025),.065,.07,.084)
  ball(9,p(.318,-1.305,.158),.059,.076,.037)
  shaft(9,p(.297,-1.39,.034),p(.309,-2.417,-.012),.055)
  shaft(10,p(.425,-1.45,.01),p(.405,-2.461,-.026),.024)
  ball(10,p(.341,-2.517,.016),.09,.081,.115)
  ball(11,p(.338,-2.594,-.086),.086,.076,.093)
  for(let j=0;j<5;j++){
   let x=.239+j*.047
   line(11,.02,p(.34,-2.536,.01),p(x,-2.56,.166),p(x,-2.654,.354),p(x,-2.648,.513-j*.021))
  }
 }
 return function paint(ctx,project,rot,scale,active,pose){
  const xyz=[[1,0,0],[0,1,0],[0,0,1]].map(rot)
  const order=pieces.map(b=>{
   const joint=pose?.transform(b)
   const point=v=>project(joint?joint.move(v):v)
   let p=point(b.p),q=b.q&&point(b.q)
   return {b,p,q,joint,z:q?(p[2]+q[2])/2:p[2]}
  }).sort((a,b)=>a.z-b.z)
  ctx.lineCap='round'
  for(let {b,p:[x,y],q,joint,z} of order){
   let r=b.r*scale,hot=(b.g===12?8:b.g)===active
   let light=hot?'#ffe19c':'#fffef1',mid=hot?'#ff9538':'#e6ddbe',shade=hot?'#b73b13':'#838888'
   ctx.beginPath()
   if(q){
    let dx=q[0]-x,dy=q[1]-y,len=Math.hypot(dx,dy)||1,n=-dy*r/len,m=dx*r/len
    let grad=ctx.createLinearGradient(x-n,y-m,x+n,y+m)
    grad.addColorStop(0,shade);grad.addColorStop(.38,light);grad.addColorStop(.75,mid);grad.addColorStop(1,shade)
    ctx.moveTo(x,y);ctx.lineTo(q[0],q[1]);ctx.lineWidth=r*2;ctx.strokeStyle=grad;ctx.stroke()
   }else{
    const axes=joint?[[1,0,0],[0,1,0],[0,0,1]].map(v=>rot(joint.vector(v))):xyz
    const rr=[b.r*b.r,b.h*b.h,b.d*b.d],sum=(i,j)=>rr.reduce((v,a,k)=>v+a*axes[k][i]*axes[k][j],0)
    let a=sum(0,0),c=sum(1,1),f=-sum(0,1),h=Math.hypot(a-c,2*f)
    let rx=scale*Math.sqrt((a+c+h)/2),ry=scale*Math.sqrt((a+c-h)/2)
    ctx.ellipse(x,y,rx,ry,.5*Math.atan2(2*f,a-c),0,Math.PI*2)
    let grad=ctx.createRadialGradient(x-rx*.28,y-ry*.36,0,x,y,rx)
    grad.addColorStop(0,light);grad.addColorStop(.57,mid);grad.addColorStop(1,shade)
    ctx.fillStyle=b.dark?'#27394a':grad;ctx.fill()
   }
  }
 }
}
