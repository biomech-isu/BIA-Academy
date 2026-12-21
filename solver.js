'use strict'
// Structured bricks. mm, N, MPa. Isotropic infinitesimal elasticity.
function solve({model,level:r,thickness:t,E,nu=.3,axis,reverse}){
 const [L,H,W,nx,ny,nz]=model==='shaft'?[90,24,24,16,6,6]:model==='cage'?[12,18,24,4,6,6]:[90,t,15,18,2,6]
 const h=[L/nx/r,H/ny/r,W/nz/r],nodes=[],cells=[],ids=new Map()
 function node(x,y,z){
  let key=(x*100+y)*100+z
  if(!ids.has(key)){ids.set(key,nodes.length);nodes.push([x*h[0],y*h[1],z*h[2]])}
  return ids.get(key)
 }
 const corners=Array.from({length:8},(_,i)=>[i>>2,(i>>1)&1,i&1])
 for(let i=0;i<nx*r;i++)for(let j=0;j<ny*r;j++)for(let k=0;k<nz*r;k++){
  const x=Math.floor(i/r),y=Math.floor(j/r),z=Math.floor(k/r)
  if(model==='window'&&[4,13].includes(x)&&[2,3].includes(z))continue
  if((model==='shaft'||model==='cage')&&y>0&&y<5&&z>0&&z<5)continue
  cells.push(corners.map(([a,b,c])=>node(i+a,j+b,k+c)))
 }
 // Number by cross-section to limit the width of the matrix band.
 const order=Array.from(ids.entries()).sort((a,b)=>a[0]-b[0]),old=nodes.slice(),index=[]
 order.forEach(([,id],i)=>{nodes[i]=old[id];index[id]=i})
 cells.forEach(c=>c.forEach((v,i)=>c[i]=index[v]))
 const mu=E/(2*(1+nu)),lambda=2*mu*nu/(1-2*nu)
 function grad(p){
  return corners.map(v=>v.map((_,i)=>v.reduce((s,b,k)=>s*(k===i?(2*b-1)/h[k]:(1+(2*b-1)*p[k])/2),1)))
 }
 const ke=new Float64Array(24*24)
 for(let c of corners){
  const g=grad(c.map(x=>(2*x-1)/Math.sqrt(3)))
  for(let a=0;a<24;a++)for(let b=0;b<=a;b++){
   const u=g[Math.floor(a/3)],v=g[Math.floor(b/3)],i=a%3,j=b%3
   ke[a*24+b]+=(lambda*u[i]*v[j]+mu*(u[j]*v[i]+(i===j?u[0]*v[0]+u[1]*v[1]+u[2]*v[2]:0)))*h[0]*h[1]*h[2]/8
  }
 }
 // Fixed end removed by elimination. Band storage, lower triangle.
 const N=nodes.length*3,fix=reverse?L:0,free=L-fix
 let band=1
 for(let c of cells)band=Math.max(band,3*(Math.max(...c)-Math.min(...c)+1))
 const A=new Float64Array(N*band),U=new Float64Array(N)
 const locked=nodes.map(v=>Math.abs(v[0]-fix)<1e-7)
 locked.forEach((b,i)=>{if(b)for(let j=0;j<3;j++)A[(3*i+j)*band]=1})
 let area=0
 for(const cell of cells){
  const map=cell.flatMap(i=>[3*i,3*i+1,3*i+2])
  for(let a=0;a<24;a++){
   let i=map[a];if(locked[cell[Math.floor(a/3)]])continue
   for(let b=0;b<=a;b++){
    let j=map[b];if(locked[cell[Math.floor(b/3)]])continue
    A[Math.max(i,j)*band+Math.abs(i-j)]+=ke[24*a+b]
   }
  }
  for(let n of cell)if(Math.abs(nodes[n][0]-free)<1e-7){
   let w=h[1]*h[2]/4
   area+=w;U[n*3+axis]+=w*(axis===0&&reverse?1:-1)
  }
 }
 for(let i=0;i<N;i++)U[i]/=area
 for(let i=0;i<N;i++){
  const lo=Math.max(0,i-band+1),base=i*band
  for(let j=lo;j<=i;j++){
   let p=base+i-j,q=j*band,s=A[p]
   for(let k=1;k<=j-lo;k++)s-=A[p+k]*A[q+k]
   if(i===j){if(!(s>0))throw Error('非正定矩陣');A[p]=Math.sqrt(s)}
   else A[p]=s/A[q]
  }
  for(let j=lo;j<i;j++)U[i]-=A[base+i-j]*U[j]
  U[i]/=A[base]
 }
 for(let i=N-1;i>=0;i--){
  for(let j=i+1;j<Math.min(N,i+band);j++)U[i]-=A[j*band+j-i]*U[j]
  U[i]/=A[i*band]
 }
 const g=grad([0,0,0])
 const stress=cells.map(cell=>{
  const d=new Float64Array(9)
  cell.forEach((n,a)=>{for(let i=0;i<3;i++)for(let j=0;j<3;j++)d[3*i+j]+=U[n*3+i]*g[a][j]})
  return mu*Math.sqrt(2*((d[0]-d[4])**2+(d[4]-d[8])**2+(d[8]-d[0])**2)+3*((d[1]+d[3])**2+(d[2]+d[6])**2+(d[5]+d[7])**2))
 })
 return {nodes,cells,U,stress,area}
}
if(typeof self!=='undefined')self.onmessage=({data})=>{
 try{self.postMessage(solve(data))}catch(e){self.postMessage({error:e.message})}
}
