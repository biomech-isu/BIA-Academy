'use strict';
(()=>{
const $=id=>document.getElementById(id),num=id=>Number($(id).value),canvas=$('plot'),ctx=canvas.getContext('2d')
const samples={
 plate:['實心骨板','厚一點，會少彎多少？','90 × 厚度 × 15','記錄 4 mm 厚的結果，改成 6 mm。保持其他條件不變，觀察最大位移與應力是否以相同比例下降。'],
 window:['開孔骨板','方孔附近的顏色有何不同？','90 × 厚度 × 15，兩孔各 5 × 5','改成軸向壓縮，觀察孔角，再切換細網格。比較兩次最大應力，想想為什麼只看一張圖不夠。'],
 shaft:['長骨骨幹','同一根空心管，壓和彎有何不同？','90 × 24 × 24，內孔 16 × 16','記錄軸壓結果，再用相同力量橫向彎曲。比較總位移，觀察力量方向如何改變骨幹的反應。'],
 cage:['脊椎融合器','材料變硬，應力也會跟著增加嗎？','12 × 18 × 24，內孔 12 × 16','保持軸壓不變，只把楊氏係數從 3.6 改為 110 GPa。看看最大位移和最大應力，哪一個變得比較多？']
}
let model,job,data,params,F,external=false,faces,field='vm',mesh=true,warp=false,mag,zoom,yaw,pitch,screen=[],selected=-1,logs=[],peak,umax,stress,disp,mean,box
const fmt=x=>x===0?'0':x<.001||x>=10000?x.toExponential(2):String(+x.toPrecision(4))
const pressed=(id,b)=>$(id).setAttribute('aria-pressed',b)
const views=()=>{yaw=-.49;pitch=.47;zoom=1;draw()}
const config=()=>({model,level:num('level'),axis:num('axis'),reverse:num('reverse'),nu:num('nu'),E:num('E'),thickness:num('thickness')})
function change(id){
 external=false;model=id;$('params').hidden=false;$('key').hidden=false;$('params').disabled=false;$('filemsg').textContent=''
 document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===id))
 $('question').textContent=samples[id][1];$('task').textContent=samples[id][3]
 $('thick').hidden=['shaft','cage'].includes(id)
 $('E').value=id==='shaft'?17000:id==='cage'?3600:110000
 $('axis').value=$('thick').hidden?0:1;$('loadN').value=50;$('level').value=1;$('nu').value=.3;$('reverse').value=0;$('thickness').value=5
 views();compute()
}
function busy(text){
 $('status').textContent=text;$('status').hidden=!text
 $('keep').disabled=!!text||external;$('export').disabled=!!text
 if(text){$('smax').textContent=$('umax').textContent='—';$('count').textContent='';$('warning').textContent='';$('check').textContent='';$('read').textContent='';$('ticks').textContent=''}
}
function compute(){
 job?.terminate();data=null;params=config();selected=-1;screen=[]
 $('size').textContent=samples[model][2].replace('厚度',params.thickness)+' mm'
 $('forceText').textContent=num('loadN')+' N'
 busy('正在求解三維網格…')
 job=new Worker('solver.js')
 job.onerror=()=>busy('求解器未載入，請重新整理。')
 job.onmessage=({data:d})=>{
  if(d.error)return busy('無法求解，請重設試件。')
  job.terminate();job=null;prepare(d)
 }
 job.postMessage(params)
}
function prepare(d){
 const surf=new Map()
 d.cells.forEach((c,i)=>{
  for(const inds of [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]]){
   const ids=inds.map(j=>c[j]),key=ids.slice().sort((a,b)=>a-b).join(',')
   if(surf.has(key))surf.delete(key);else surf.set(key,{ids,i})
  }
 })
 faces=[...surf.values()]
 box=[0,1,2].map(k=>{let v=d.nodes.map(p=>p[k]),a=Math.min(...v),b=Math.max(...v);return [(a+b)/2,b-a]})
 selected=-1;data=d;busy('');update()
}
function update(){
 if(!external)$('forceText').textContent=num('loadN')+' N'
 if(!data)return
 F=external?1:num('loadN')
 stress=data.stress.map(s=>s*F)
 disp=data.nodes.map((_,i)=>Math.hypot(data.U[3*i],data.U[3*i+1],data.U[3*i+2])*F)
 mean=data.cells.map(c=>c.reduce((s,n)=>s+disp[n],0)/8)
 peak=Math.max(...stress);umax=Math.max(...disp)
 const length=Math.max(...box.map(b=>b[1]))
 mag=umax?Math.max(1,Math.min(1e6,.085*length/umax)):1
 $('smax').textContent=fmt(peak)+' MPa';$('umax').textContent=fmt(umax)+' mm'
 $('count').textContent=data.nodes.length+' 節點　'+data.cells.length+' 元素'+(external?'　外部資料':'　端面 '+fmt(data.area)+' mm²')
 $('warning').textContent=umax>.02*length?'位移已超過最長尺寸的 2%，請留意小變形假設。此為教學提醒。':''
 $('check').textContent=''
 if(!external&&params.axis===0&&!params.nu&&model!=='window'){
  const ref=F*box[0][1]/(data.area*params.E)
  $('check').textContent='手算核對　F/A = '+fmt(F/data.area)+' MPa，FL/(AE) = '+fmt(ref)+' mm。最大位移相對誤差 '+(Math.abs(umax/ref-1)*100).toExponential(2)+'%。'
 }else if(!external&&model!=='window')$('check').textContent='想自己驗算？選「軸向壓縮」，再把卜松比設為 0。'
 compare();draw()
}
function color(t){
 const stops=[[56,95,242],[0,214,252],[75,234,149],[255,224,93],[255,84,64]]
 const j=Math.min(3,Math.floor(t*4)),p=4*t-j
 return 'rgb('+stops[j].map((v,i)=>Math.round(v*(1-p)+p*stops[j+1][i])).join(',')+')'
}
function draw(){
 if(!data)return
 let w=canvas.clientWidth,h=canvas.clientHeight,D=Math.min(devicePixelRatio,2)
 if(w<1||h<1)return
 canvas.width=w*D;canvas.height=h*D;ctx.setTransform(D,0,0,D,0,0)
 const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(pitch),b=Math.sin(pitch)
 function rotate(x,y,z){let q=z*c-x*s;return [x*c+z*s,q*b-y*a,q*a+y*b]}
 const raw=data.nodes.map((p,i)=>rotate(...p.map((x,k)=>x-box[k][0]+(warp?data.U[i*3+k]*F*mag:0))))
 const scale=zoom*Math.min(w*.41/Math.max(.01,...raw.map(v=>Math.abs(v[0]))),h*.34/Math.max(.01,...raw.map(v=>Math.abs(v[1]))))
 const pt=raw.map(([x,y,z])=>[w/2+scale*x,h/2+scale*y,z])
 const vals=field==='vm'?stress:mean,unit=field==='vm'?'MPa':'mm',max=field==='vm'?peak:umax
 const min=Math.min(...vals),flat=max-min<=Math.max(max*1e-8,1e-15)
 screen=faces.map(f=>{const q=f.ids.map(i=>pt[i]);return {...f,q,z:q.reduce((v,p)=>v+p[2],0)}}).sort((p,q)=>p.z-q.z)
 ctx.lineJoin='round'
 for(let f of screen){
  const path=new Path2D();f.q.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));path.closePath();f.path=path
  ctx.fillStyle=color(flat ? .5 :(vals[f.i]-min)/(max-min));ctx.fill(path)
  ctx.strokeStyle=f.i===selected?'white':mesh?'#061f47aa':ctx.fillStyle;ctx.lineWidth=f.i===selected?2:mesh ? .75:1;ctx.stroke(path)
 }
 if(!external){
  const rev=params.reverse,dir=[0,0,0];dir[params.axis]=params.axis===0&&rev?1:-1
  const [dx,dy,dz]=rotate(...dir),l=Math.hypot(dx,dy)
  const high=box[0][1]
  data.nodes.forEach((p,i)=>{
   if(Math.abs(p[0]-(rev?high:0))<1e-6){
    ctx.beginPath();ctx.arc(pt[i][0],pt[i][1],2,0,Math.PI*2);ctx.fillStyle='#5afde8';ctx.fill()
   }
  })
  let end=pt.filter((p,i)=>Math.abs(data.nodes[i][0]-(rev?0:high))<1e-6)
  const [x,y]=[0,1].map(k=>end.reduce((v,p)=>v+p[k],0)/end.length)
  ctx.save();ctx.translate(x,y);ctx.fillStyle=ctx.strokeStyle='#ffac42';ctx.lineWidth=3
  if(l<.08){ctx.beginPath();ctx.arc(0,0,10,0,7);ctx.fill();ctx.fillStyle='#102a49';ctx.font='bold 16px Arial';ctx.fillText(dz>0?'●':'×',-5,5)}
  else{
   ctx.rotate(Math.atan2(dy,dx));ctx.beginPath();ctx.moveTo(-Math.min(25+F/10,w*.085),0);ctx.lineTo(-7,0);ctx.stroke()
   ctx.beginPath();ctx.moveTo(1,0);ctx.lineTo(-12,-7);ctx.lineTo(-12,7);ctx.fill()
  }
  ctx.restore()
 }
 $('scale').style.background=flat?color(.5):''
 $('ticks').innerHTML='<span>'+fmt(min)+'</span><span>'+(flat?'近似均勻　':'')+unit+'</span><span>'+fmt(max)+'</span>'
 $('read').textContent=(selected<0?'點選表面讀值':'元素 '+(selected+1)+'　'+fmt(vals[selected])+' '+unit)+(warp?'　變形 × '+fmt(mag):'　原始幾何')
}
function compare(){
 if(!logs.length||external||!data){$('compare').textContent='記錄第一組，再改變一項參數，對照兩組最大值。';return}
 const pct=(v,base)=>((v/base-1)*100).toFixed(1)+'%'
 $('compare').textContent='目前相較第 1 組　最大等效應力變化 '+pct(peak,logs[0].s)+'，最大總位移變化 '+pct(umax,logs[0].u)+'。'
}
function list(){
 $('rows').replaceChildren()
 logs.forEach(({desc,s,u},i)=>{
 const row=document.createElement('div'),b=document.createElement('button')
 row.className='rowlog';row.textContent=(i+1)+'　'+desc+'　｜　'+fmt(s)+' MPa　'+fmt(u)+' mm'
 b.textContent='移除';b.onclick=()=>{logs.splice(i,1);list()};row.append(b);$('rows').append(row)
 })
 $('clear').disabled=$('csv').disabled=!logs.length;compare()
}
const title=id=>$(id).selectedOptions[0].textContent
$('keep').onclick=()=>{
 const fields=[samples[model][0],$('thick').hidden?'':params.thickness,F,title('axis'),title('reverse'),params.E,params.nu,title('level'),data.nodes.length,data.cells.length,peak,umax]
 logs.push({fields,s:peak,u:umax,desc:fields[0]+(fields[1]?' '+fields[1]+' mm':'')+' · '+F+' N · '+fields[3]+' · '+fields[4]+' · '+params.E/1000+' GPa · ν '+params.nu+' · '+fields[7]})
 list();$('keep').textContent='已記錄 '+logs.length+' 組'
 setTimeout(()=>$('keep').textContent='記錄這組',1100)
}
$('clear').onclick=()=>{if(confirm('清空這次的實驗紀錄？')){logs=[];list()}}
function save(name,text){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text]));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('csv').onclick=()=>save('BIA-FEA.csv','\ufeff試件,厚度mm,力N,方向,固定端,E_MPa,卜松比,網格,節點,元素,最大等效應力MPa,最大位移mm\r\n'+logs.map(r=>r.fields.join(',')).join('\r\n'))
$('export').onclick=()=>save('BIA-FEA.json',JSON.stringify({settings:external?null:{...params,force:F},nodes:data.nodes,cells:data.cells,U:Array.from(data.U,x=>x*F),stress}))
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 e.target.value=''
 try{
  if(file.size>5000000)throw Error()
  const {nodes,cells,U,stress}=JSON.parse(await file.text())
  const arr=(x,n,fn)=>Array.isArray(x)&&x.length===n&&x.every(fn),ok=x=>Number.isFinite(x)&&Math.abs(x)<1e10
  if(!nodes.length||nodes.length>12000||!cells.length||cells.length>5000||
    !arr(nodes,nodes.length,p=>arr(p,3,ok))||!arr(cells,cells.length,c=>arr(c,8,i=>Number.isInteger(i)&&i>=0&&i<nodes.length)&&new Set(c).size===8)||
    !arr(U,3*nodes.length,ok)||!arr(stress,cells.length,s=>ok(s)&&s>=0))throw Error()
  job?.terminate();job=null;external=true
  document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',false))
  $('params').hidden=true;$('key').hidden=true;$('params').disabled=true;$('question').textContent='外部結果檢視';$('size').textContent=file.name.slice(0,80)
  $('task').textContent='目前顯示匯入值，未重新求解。外力與固定端未知，無法調整參數。選取任一內建試件即可返回。'
  $('filemsg').textContent='已匯入 '+file.name;views();prepare({nodes,cells,U,stress});$('plot').scrollIntoView({block:'center'})
 }catch{$('filemsg').textContent='無法匯入。請確認 JSON 格式、檔案大小、節點索引與結果筆數。'}
}
let drag
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]}
canvas.onpointermove=e=>{if(!drag)return;yaw=drag[2]+(e.clientX-drag[0])*.012;pitch=drag[3]+(e.clientY-drag[1])*.012;draw()}
canvas.onpointercancel=()=>drag=null
canvas.onpointerup=e=>{
 if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5){
  const b=canvas.getBoundingClientRect()
  ctx.save();ctx.resetTransform()
  selected=screen.slice().reverse().find(f=>ctx.isPointInPath(f.path,e.clientX-b.left,e.clientY-b.top))?.i??-1
  ctx.restore();draw()
 }
 drag=null
}
canvas.onkeydown=e=>{
 const key=e.key
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(key))return
 e.preventDefault()
 if(key==='Home')return views()
 yaw+=(key==='ArrowRight')*.15-(key==='ArrowLeft')*.15;pitch+=(key==='ArrowDown')*.15-(key==='ArrowUp')*.15;draw()
}
$('vm').onclick=$('disp').onclick=e=>{field=e.target.id;pressed('vm',field==='vm');pressed('disp',field==='disp');draw()}
$('mesh').onclick=()=>{mesh=!mesh;pressed('mesh',mesh);draw()}
$('warp').onclick=()=>{warp=!warp;pressed('warp',warp);draw()}
$('more').onclick=()=>{zoom=Math.min(3,zoom*1.2);draw()}
$('less').onclick=()=>{zoom=Math.max(.55,zoom/1.2);draw()}
$('home').onclick=views
$('top').onclick=()=>{yaw=0;pitch=Math.PI/2;zoom=1;draw()}
$('front').onclick=()=>{yaw=pitch=0;zoom=1;draw()}
$('loadN').oninput=update
document.querySelectorAll('#params select').forEach(s=>s.onchange=compute)
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>change(b.dataset.m))
$('reset').onclick=()=>change(model)
new ResizeObserver(draw).observe(canvas)
change('plate')
})()
