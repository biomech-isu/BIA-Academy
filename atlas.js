'use strict';
(()=>{
// name, position in upright mesh, teaching question, explanation, task, further study
const parts=[
['頭部',[0,2.46,.1],'安全帽裡為什麼有泡棉？','當頭部速度的變化相同，泡棉受壓變形可以延長減速時間，降低平均合力。吸收能量和分散接觸力也是防護設計的重點。','切到側面，想像頭部碰到地面的方向。如果減速時間加倍，平均合力會變成多少？','applications'],
['下顎',[0,2.08,.3],'咬同一塊食物，前牙和後牙有何不同？','把下顎想成槓桿。後牙比前牙更靠近顎關節。在簡化模型中，肌肉提供相同力矩時，較短的咬合力臂能產生較大的咬力。','從側面找出耳朵前方的顎關節位置。哪一排牙離它更近？','applications'],
['頸部',[0,1.86,.01],'低頭時，肌肉為什麼需要更用力？','當頭部重心往前移，重力對頸部的力臂可能增加。即使頭的重量相同，頸後肌群也要提供較大的反向力矩來維持姿勢。','從側面想像一條經過頭部重心的鉛直線。頭往前移，這條線到頸部的水平距離如何變化？','lab'],
['肩膀',[.56,1.52,.04],'伸直手臂拿書，為何比抱在胸前費力？','把肩膀看成支點，書的重力作用線離支點越遠，產生的力矩就越大。肌肉要提供相反方向的力矩，才能讓手臂保持不動。','想像同一本書離肩膀的水平距離從 20 公分變成 40 公分。只考慮書的重量，力矩會變成兩倍。','lab'],
['心臟',[.12,1.19,.24],'血液怎麼流向全身？','心臟收縮時建立壓力差，推動血液流動。以簡單管路來看，當壓力差相同，流動阻力越大，每秒通過的液體就越少。','這裡用胸口標示心臟的大致位置。想想用一樣的力道擠水，粗管和細管哪個比較容易讓水流過？','applications'],
['手肘',[-.67,.61,.02],'肌肉的拉力可能比書重還大嗎？','可以。彎曲手肘時，肌腱的力臂通常比手上物品的力臂短。在平衡狀態下，較短的力臂需要搭配較大的力量。','進入手臂實驗，將書重設為 10 牛頓，試試看力臂變成 2 倍時，力矩會增加多少。','lab'],
['腰椎',[0,.51,-.31],'為什麼脊椎由一節一節的骨頭組成？','相鄰腰椎之間有椎間盤，能傳遞與分散負荷。各節之間的小幅度活動加起來，讓軀幹可以彎曲。','切到背面找腰部中線。想一想，如果其中兩節固定在一起，整體活動會怎麼改變？','design'],
['手腕',[.7,-.12,.01],'用手掌撐地時，力怎麼傳遞？','地面的反作用力經由手掌、腕骨傳到前臂。接觸位置與手腕角度都會改變傳力路徑，這也是研究舟狀骨固定時要考慮的條件。','沿著模型從手腕移到手肘，再移到肩膀。三個關節的位置如何影響手臂支撐？','research'],
['髖部',[-.29,-.12,.01],'單腳站立時，骨盆為什麼能保持平衡？','身體重量會使骨盆有朝另一側下沉的趨勢。支撐側的髖外展肌產生相反方向的力矩，協助骨盆維持平衡。','切到正面，想像把支點從雙腳中間移到單側髖關節，身體重心和支點之間的水平距離會怎麼變？','applications'],
['膝蓋',[.32,-1.29,.11],'跳起來再落地，膝蓋為什麼會彎？','落地時，膝蓋和髖、踝關節一起彎曲，讓身體有更長的距離與時間減速。速度變化相同時，減速時間越長，平均合力越小。','切到側面，找出髖、膝與踝的位置。再讀下方的落地實驗，看看合力與地面反作用力有什麼不同。','landing'],
['腳踝',[-.33,-2.45,.04],'踮腳時，哪裡像槓桿？','以前腳掌為支點，小腿肌肉透過跟腱向上拉腳跟，讓身體升高。腳踝位置、跟腱和前腳掌的相對距離都會影響力矩。','從側面找出腳跟與前腳掌。當腳跟升高，身體的支撐範圍會怎麼改變？','lab'],
['足部',[.34,-2.68,.39],'足弓如何幫助我們走路？','走路時，足弓在承重下會稍微變形，再回復形狀。足部的肌肉、韌帶和足底筋膜一起參與支撐與能量儲存。','看看紙橋實驗，試著比較同樣的材料改變形狀後，承載能力有什麼不同。','learn']]
const $=id=>document.getElementById(id),canvas=$('human'),ctx=canvas.getContext('2d'),space=$('space')
const links={landing:['看落地力學的計算','#landing'],lab:['試試手臂力矩實驗','lab.html'],applications:['探索力學應用','applications.html'],research:['探索 BIA Lab 研究','https://biomech-isu.github.io/BIA-Lab/research.html'],design:['探索醫材研發','design.html'],learn:['做紙橋實驗','learn.html#paper']}
let yaw=0,pitch=0,zoom=1,active=9,wire=false,labels=true,W,H,D,vertices,faces,normals,frame,points=[],mirror=[]
const surface=document.createElement('canvas'),paintBones=makeSkeleton()
let opacity=.32
const guides=[
 ['顱骨','頭顱上方的骨頭形成硬殼，包住大腦。轉到側面，看看頭顱下方如何連到頸椎。'],
 ['下顎骨','沿著下巴往耳朵方向找，下顎骨的後上方與顳骨形成顳顎關節。'],
 ['頸椎','七節頸椎支撐頭部。切到側面，想像頭部往前移時，重力的力臂會怎麼變。'],
 ['鎖骨、肩胛骨與肱骨','從正面找橫向的鎖骨，再轉到背面找肩胛骨。它們連接軀幹與上肢。'],
 ['肋骨、胸骨與胸椎','胸廓像一個有彈性的籠子，保護心臟與肺。背面的肋骨連到胸椎，最下方兩對肋骨的前端則是自由的。'],
 ['橈骨與尺骨','前臂有兩根長骨。手掌翻轉時，橈骨會繞著尺骨移動。'],
 ['腰椎','在肋骨和骨盆之間找五節腰椎。它們把上半身的負荷傳向骨盆。'],
 ['腕骨與掌骨','從前臂往指尖找，手腕的小骨頭把力量傳到前臂，圖中將腕骨合併顯示。'],
 ['骨盆與股骨','股骨頭像球，嵌入骨盆的髖臼。走路時，力量透過這個關節在軀幹與腿之間傳遞。'],
 ['髕骨與脛骨','側面看膝蓋前方的小骨頭就是髕骨。它讓伸膝肌腱離關節轉軸更遠，增加力臂。'],
 ['腓骨與距骨','小腿外側較細的是腓骨。它和脛骨一起夾住距骨的上方，形成踝關節。'],
 ['跟骨與蹠骨','從側面看腳跟到前腳掌之間的弧線。足弓還需要韌帶與肌肉共同支撐。']
]
const heart=parts[4],thorax=['胸廓',[0,1.19,.285],'肋骨為什麼不長成一整塊硬板？', '肋骨之間留有空間，前方還有能彎曲的肋軟骨。吸氣時，肌肉帶動肋骨向上、向外移動，讓胸腔有更多空間。','轉到背面找肋骨的起點，再轉回正面，找找哪些肋骨沒有接到胸骨。','applications']
const buttons=parts.map(([name],i)=>{
 $('parts').add(new Option(String(i+1).padStart(2,'0')+'　'+name,i))
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>select(i,true);$('pins').append(b);return b
})
function layer(value){
 const open=$('challenge').open
 opacity=value/100
 $('skin').value=value;$('amount').textContent=value+'%'
 document.querySelectorAll('[data-skin]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.skin)===(value===100||value===0?value:32)))
 $('wire').disabled=!value
 parts[4]=value===100?heart:thorax
 buttons[4].textContent=parts[4][0];$('parts').options[4].textContent='05　'+parts[4][0]
 select(active)
 $('challenge').open=open
}
$('skin').oninput=e=>layer(+e.target.value)
document.querySelectorAll('[data-skin]').forEach(b=>b.onclick=()=>layer(+b.dataset.skin))
function select(i,fromModel=false){
 $('boneInfo').hidden=opacity===1
 $('boneInfo').textContent=guides[i].join(' ｜ ')

 active=i
 const [name,,title,body,task,key]=parts[i]
 $('parts').value=i;$('ask').textContent=title;$('explain').textContent=body;$('task').textContent=task;$('challenge').open=false
 $('more').href=links[key][1];$('more').textContent=links[key][0]+' →'
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 if(fromModel&&innerWidth<=860)document.querySelector('.inspector').scrollIntoView({block:'nearest'})
 draw()
}
// One Loop subdivision to smooth the low-poly mesh. Normals are computed in object space.
function mesh(buf){
 const n=new Uint16Array(buf,0,1)[0],xyz=new Int16Array(buf,2,n*3),tri=new Uint16Array(buf,2+n*6)
 const v=Array.from({length:n},(_,i)=>[0,1,2].map(j=>xyz[3*i+j]/10000)),neighbours=v.map(()=>new Set()),edges=new Map()
 vertices=[];faces=[]
 function edge(a,b,c){
  neighbours[a].add(b);neighbours[b].add(a)
  let k=Math.min(a,b)*n+Math.max(a,b)
  if(!edges.has(k))edges.set(k,{i:n+edges.size,a,b,opp:[]})
  let e=edges.get(k);e.opp.push(c);return e.i
 }
 for(let i=0;i<tri.length;i+=3){
  let a=tri[i],b=tri[i+1],c=tri[i+2],x=edge(a,b,c),y=edge(b,c,a),z=edge(c,a,b)
  faces.push([a,x,z],[b,y,x],[c,z,y],[x,y,z])
 }
 v.forEach((p,i)=>{let ns=[...neighbours[i]],m=ns.length,b=m===3?3/16:3/(8*m)
 vertices.push(p.map((x,k)=>x*(1-m*b)+b*ns.reduce((s,j)=>s+v[j][k],0)))})
 for(let {i,a,b,opp} of edges.values())vertices[i]=v[a].map((x,k)=>opp.length===2?(3*x+3*v[b][k]+v[opp[0]][k]+v[opp[1]][k])/8:(x+v[b][k])/2)
 normals=vertices.map(()=>[0,0,0])
 for(let f of faces){
  let [a,b,c]=f.map(i=>vertices[i]),u=b.map((x,k)=>x-a[k]),v=c.map((x,k)=>x-a[k])
  for(let i of f)for(let k=0;k<3;k++)normals[i][k]+=u[(k+1)%3]*v[(k+2)%3]-u[(k+2)%3]*v[(k+1)%3]
 }
 normals=normals.map(p=>p.map(x=>x/(Math.hypot(...p)||1)))
}
function draw(){if(!frame)frame=requestAnimationFrame(render)}
function render(){
 frame=0
 $('scale').textContent=Math.round(zoom*100)+'%'
 $('minus').disabled=zoom<=1;$('plus').disabled=zoom>=(lab.pose?6:3)
 document.querySelectorAll('[data-angle]').forEach(b=>b.setAttribute('aria-pressed',Math.cos(yaw-b.dataset.angle*Math.PI/180)>.9999&&Math.abs(pitch)<.01))
 if(!vertices&&opacity>0&&!lab.pose)return
 let c=Math.cos(yaw),s=Math.sin(yaw),t=Math.cos(pitch),u=Math.sin(pitch)
 function rot([x,y,z]){let a=c*z-s*x;return [c*x+s*z,t*y-u*a,t*a+u*y]}
 let pose=lab.pose,scale=H*.161*zoom,center=rot(pose?pose.target:parts[active][1]),shift=Math.min(1,(zoom-1)*1.2)
 let ox=W/2-center[0]*scale*shift,oy=H/2+center[1]*scale*shift
 function project(p){let [x,y,z]=rot(p);return [ox+scale*x,oy-scale*y,z]}
 ctx.clearRect(0,0,W,H)
 if(pose){
  paintBones(ctx,project,rot,scale,active,pose)
  const [x,y]=project(pose.pivot)
  ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.strokeStyle='#61fff5';ctx.lineWidth=2;ctx.stroke()
  if(Math.cos(yaw-Math.PI/2)>.9999&&Math.abs(pitch)<.01)drawForces(ctx,project,pose,W,H)
  points=[];$('lines').innerHTML=''
  return
 }
 if(opacity<1)paintBones(ctx,project,rot,scale,active)
 if(opacity>0){
 drawSkin(surface.getContext('2d'))
 ctx.globalAlpha=opacity;ctx.drawImage(surface,0,0,W,H);ctx.globalAlpha=1
 }
 function drawSkin(ctx){
 let P=vertices.map(project),pt=parts[active][1],radius=[.39,.21,.19,.25,.27,.22,.33,.21,.32,.26,.18,.23][active]
 // Directional lighting and depth-sorted surface triangles. Picking uses the same projected geometry.
 let shades=normals.map(n=>{let [x,y,z]=rot(n);return Math.max(0,-.43*x+.57*y+.69*z)+.28*Math.pow(1-Math.abs(z),3)})
 let order=faces.map(([a,b,c])=>[a,b,c,P[a][2]+P[b][2]+P[c][2]]).sort((a,b)=>a[3]-b[3])
 ctx.clearRect(0,0,W,H);ctx.lineJoin='round'
 for(let [a,b,c] of order){
 let A=P[a],B=P[b],C=P[c]
 if((B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1])>=0)continue
 let l=(shades[a]+shades[b]+shades[c])/3
 let x=vertices[a],y=vertices[b],z=vertices[c],dist=0
 for(let k=0;k<3;k++){let val=(x[k]+y[k]+z[k])/3;dist+=(val-pt[k])**2}
 let hot=opacity===1&&dist<radius*radius
 ctx.fillStyle=hot?'rgb('+(195+60*l)+','+(66+100*l)+','+(18+65*l)+')':'rgb('+(25+130*l)+','+(85+138*l)+','+(145+108*l)+')'
 ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.lineTo(C[0],C[1]);ctx.closePath()
 ctx.fill();ctx.strokeStyle=wire?'#052846':ctx.fillStyle;ctx.lineWidth=wire?.7:1;ctx.stroke()
 }
 }
 mirror=parts.map(([, [x,y,z]],i)=>project([i===4?x:-x,y,z]))
 points=parts.map(p=>project(p[1]))
 let paths='',bw=parseFloat(getComputedStyle(buttons[0]).width)
 for(let side=0;side<2;side++){
 let ids=points.map((_,i)=>i).filter(i=>(zoom<1.9||i===active)&&i%2===side&&points[i][1]>=0&&points[i][1]<=H).sort((a,b)=>points[a][1]-points[b][1])
 let prev=-20
 ids.forEach((i,k)=>{
 const [x,y]=points[i],hot=i===active,color=hot?'#ff914f':'#b8ecff'
 let top=Math.min(H-19-(ids.length-k-1)*39,Math.max(19,prev+39,y)),end=side?W-bw-11:bw+11;prev=top
 let b=buttons[i];b.style.top=top+'px';b.style.left=(side?end:11)+'px'
 if(x<0||x>W)return
 paths+='<path d="M'+end+' '+top+' H'+(end*.65+x*.35)+' L'+x+' '+y+'" stroke="'+color+'" stroke-opacity=".7" fill="none"/><circle cx="'+x+'" cy="'+y+'" r="'+(hot?6:3.5)+'" fill="'+(hot?color:'#12385c')+'" stroke="white" stroke-width="1.5"/>'
 })
 }
 buttons.forEach((b,i)=>b.hidden=!labels||(zoom>=1.9&&i!==active)||points[i][1]<0||points[i][1]>H||points[i][0]<0||points[i][0]>W)
 $('lines').innerHTML=labels?paths:''
}
function resize(){
 W=space.clientWidth;H=space.clientHeight;D=Math.min(2,devicePixelRatio||1)
 surface.width=W*D;surface.height=H*D;surface.getContext('2d').setTransform(D,0,0,D,0,0)
 canvas.width=W*D;canvas.height=H*D;ctx.setTransform(D,0,0,D,0,0);draw()
}
function magnify(x){zoom=Math.max(1,Math.min(lab.pose?6:3,x));draw()}
function reset(){pitch=yaw=0;magnify(1)}
$('home').onclick=reset
$('plus').onclick=()=>magnify(zoom+.5);$('minus').onclick=()=>magnify(zoom-.5)
$('focusPart').onclick=()=>{yaw=active===6?Math.PI:0;pitch=0;magnify(2.65);if(innerWidth<=860)$('view').scrollIntoView({block:'nearest'})}
$('next').onclick=()=>select((active+1)%parts.length)
$('parts').onchange=e=>select(+e.target.value)
$('wire').onclick=e=>{wire=!wire;e.target.setAttribute('aria-pressed',wire);draw()}
$('labels').onclick=e=>{labels=!labels;e.target.setAttribute('aria-pressed',labels);draw()}
document.querySelectorAll('[data-angle]').forEach(b=>b.onclick=()=>{yaw=b.dataset.angle*Math.PI/180;pitch=0;draw()})
function turn(x,y){yaw+=x;pitch=Math.max(-1.1,Math.min(1.1,pitch+y));draw()}
canvas.onkeydown=e=>{
 const keys={ArrowLeft:()=>turn(-.2,0),ArrowRight:()=>turn(.2,0),ArrowUp:()=>turn(0,-.15),ArrowDown:()=>turn(0,.15),Home:reset,'+':()=>magnify(zoom+.25),'=':()=>magnify(zoom+.25),'-':()=>magnify(zoom-.25)}
 if(Object.hasOwn(keys,e.key)){e.preventDefault();keys[e.key]()}
}
canvas.addEventListener('wheel',e=>{if(e.ctrlKey)return;e.preventDefault();magnify(zoom*Math.exp(-.001*e.deltaY))},{passive:false})
const fingers=new Map()
let tap,oldDist
function gap(){const [a,b]=[...fingers.values()];return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 tap=fingers.size===1?[e.clientX,e.clientY]:null
 if(fingers.size===2)oldDist=gap()
}
canvas.onpointermove=e=>{
 const p=fingers.get(e.pointerId);if(!p)return
 let x=e.clientX,y=e.clientY
 if(tap&&Math.hypot(x-tap[0],y-tap[1])>5)tap=null
 fingers.set(e.pointerId,{x,y})
 if(fingers.size===2){magnify(zoom*gap()/oldDist);oldDist=gap()}
 else if(!tap)turn((x-p.x)*.013,(y-p.y)*.008)
}
canvas.onpointerup=e=>{
 fingers.delete(e.pointerId)
 if(!tap||!points.length)return
 const box=canvas.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top
 const distance=([a,b,z])=>Math.hypot(x-a,y-b)-z*3
 let d=points.map((p,i)=>Math.min(distance(p),distance(mirror[i]))),m=Math.min(...d)
 if(m<Math.max(35,H*.075*zoom))select(d.indexOf(m),true)
 tap=null
}
canvas.onpointercancel=e=>{fingers.delete(e.pointerId);tap=null}
const lab=motionLab((id,init)=>{
 if(init){
  $('pins').hidden=!!id
  pitch=0;yaw=id?Math.PI/2:0
  if(id){
   active=id
   zoom=({9:1.85,6:1.65,5:1.85,1:5.5})[id]
  }else{zoom=1;select(active)}
 }
 draw()
})
resize();new ResizeObserver(resize).observe(space);layer(32);lab.open(9)
fetch('figure.bin').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(buf=>{
 if(buf.byteLength!==14216)throw Error()
 mesh(buf);$('load').hidden=true;draw()
}).catch(()=>{$('load').textContent='模型載入失敗，請重新整理。仍可使用部位選單閱讀解說。'})
})()
