'use strict';
(()=>{
const $=id=>document.getElementById(id)
const cyan='#6ff9ed',gold='#ffb555',bone='url(#bone)',steel='url(#steel)'
const defs='<defs><linearGradient id="bone"><stop stop-color="#b59468"/><stop offset=".3" stop-color="#fff3d4"/><stop offset=".72" stop-color="#e8cba0"/><stop offset="1" stop-color="#ac885b"/></linearGradient><linearGradient id="steel"><stop stop-color="#538bb8"/><stop offset=".4" stop-color="#e2faff"/><stop offset=".68" stop-color="#91c0df"/><stop offset="1" stop-color="#3e719d"/></linearGradient><radialGradient id="ball" cx=".3" cy=".2" r=".85"><stop stop-color="white"/><stop offset=".6" stop-color="#a5cce7"/><stop offset="1" stop-color="#37648b"/></radialGradient></defs>'
const path=(d,fill=bone,stroke='#fff4',w=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round"/>'
const line=(x,y,X,Y,c=cyan,w=2)=>path('M'+x+' '+y+'L'+X+' '+Y,'none',c,w)
const rect=(x,y,w,h,r=6,f=steel)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'"/>'
const circle=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>'
let labels=true
const txt=(x,y,t,c='white',anchor='middle')=>labels?'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+c+'" font-weight="bold" font-size="18" stroke="#0c2946" stroke-width="5" paint-order="stroke">'+t+'</text>':''
function arrow(x,y,X,Y,c=gold){
 const a=Math.atan2(Y-y,X-x),u=Math.cos(a),v=Math.sin(a)
 return line(x,y,X-6*u,Y-6*v,c,4)+path('M'+X+' '+Y+'l'+(-13*u+6*v)+' '+(-13*v-6*u)+'l'+(-12*v)+' '+(12*u)+'Z',c,c)
}
const dim=(x,X,y,t)=>line(x,y,X,y)+line(x,y-7,x,y+7)+line(X,y-7,X,y+7)+txt((x+X)/2,y-12,t,cyan)
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function fixation(f,d){
 const x=231+d*3.5
 return path('M135 48 Q161 74 157 172 L179 190 197 169 231 182 V85 Q232 66 250 48 Z')+
 path('M157 191 L179 209 197 188 231 201 V309 Q230 331 250 354 H135 Q155 333 157 313Z')+
 rect(x-7,79,14,239,6)+seq(4,i=>{
 const y=[100,146,246,291][i]
 return rect(149,y-5,x-137,10,4,'#9bbfda')+seq(11,k=>line(156+k*6,y-7,159+k*6,y+7,'#41688a',2))+circle(x,y,8,'url(#ball)')})+
 dim(231,x,65,d+' mm')+arrow(x,149-Math.min(68,27+f*.22),x,146)+txt(x+15,125,f+' N',gold,'start')+
 txt(78,195,'骨折間隙')+line(121,190,167,190,'#cce5ff')+txt(88,252,'骨釘')+line(116,246,149,246,'#cce5ff')+
 txt(x+18,285,d===35?'外固定桿':d===5||d===15?'骨板':'固定構件','white','start')+txt(250,380,'放大觀察單支骨釘受力',cyan)
}
function hip(f,d){
 const x=310-2.25*d
 return path('M267 175 Q326 121 361 175 Q379 208 348 247 L336 366 H283 L269 251 Q260 215 223 197Z')+
 path('M'+(x-12)+' 111 L'+(x+11)+' 86 L301 174 339 168 322 334 Q311 356 302 329 L285 211Z',steel)+
 path('M'+(x-72)+' 111 a72 72 0 0 1 144 0 L'+(x+53)+' 111 a53 53 0 0 0 -106 0Z',bone)+
 path('M'+(x-54)+' 111 a54 54 0 0 1 108 0','none','#a3daef',12)+circle(x,111,45,'url(#ball)')+
 line(x,112,x,270,'#69e2e5',1)+line(310,209,310,273,'#69e2e5',1)+dim(x,310,264,d+' mm')+
 arrow(x,8,x,48+f*.021)+txt(x-17,32,f+' N',gold,'end')+
 txt(x-60,87,'髖臼杯','white','end')+txt(x-46,153,'人工股骨頭','white','end')+txt(402,296,'股骨柄')+line(326,290,369,290,'white',1)+txt(224,374,'水平偏距',cyan)
}
function cage(f,a){
 const w=a/2+35,x=250-w/2
 return [85,231].map(y=>rect(131,y,238,89,20,bone)+seq(13,i=>line(151+16*i,y+16,147+16*i,y+72,'#8e623830',4))+rect(128,y+4,244,7,4,'#ffedce')+rect(128,y+79,244,7,4,'#ffedce')).join('')+
 rect(x,174,w,57,9)+rect(x+12,185,w-24,35,6,'#12314e')+
 seq(3,i=>arrow(193+i*57,68-f*.021,193+i*57,84))+
 line(x,174,x+w,174,cyan,5)+line(x,230,x+w,230,cyan,5)+txt(250,21,'合計 '+f+' N',gold)+
 txt(250,210,'融合器')+txt(65,135,'椎體')+line(90,130,135,130,'white',1)+txt(428,173,'終板')+line(366,168,399,168,'white',1)+
 txt(250,360,'單側有效接觸面積 '+a+' mm²',cyan)
}
function tooth(f,i,b){
 const rad=Math.PI/180,delta=(b-i)*rad,x=250-112*Math.sin(i*rad),y=205-112*Math.cos(i*rad)
 const len=42+f*.132,u=Math.sin(b*rad),v=Math.cos(b*rad)
 const X=x-len*u,Y=y-len*v
 const ax=f*Math.cos(delta),side=f*Math.sin(delta)
 return path('M98 200 Q130 175 181 198 T308 198 Q352 175 402 200 V357 H98Z')+
 '<g transform="rotate('+(-i)+' 250 205)">'+rect(225,155,50,56,7)+path('M218 197 H282 L267 326 Q250 350 233 326Z',steel)+
 seq(10,k=>line(215+k*1.5,207+k*12,285-k*1.5,201+k*12,'#39749b',5))+
 path('M214 168 Q189 136 192 111 Q196 80 232 94 Q250 101 272 91 Q310 80 308 117 Q307 146 285 168Z','#fff5db')+
 line(250,98,250,348,cyan,2)+'</g>'+
 arrow(X,Y,x,y)+txt(X+18,Math.max(19,Y+5),f+' N',gold,'start')+
 txt(85,161,'牙冠')+txt(410,275,'植體')+txt(250,382,'軸向 '+ax.toFixed(1)+' N　橫向 '+Math.abs(side).toFixed(1)+' N',cyan)
}
const cases={
 plate:{
 name:'骨折固定',title:'單支骨釘的懸臂模型',q:'骨板離骨頭越遠，骨釘承受的彎矩越大嗎？',
 vars:[['單支骨釘承受的橫向力','N',20,200,10],['骨面到施力線的距離','mm',4,40,1]],
 presets:[['近骨面骨板',100,5],['外置骨板',100,15],['桿式外固定',100,35]],
 draw:fixation,metric:'骨面處的彎矩大小',unit:'N·m',calc:(f,d)=>f*d/1000,extra:([f,d])=>f+' N × '+d+' mm ÷ 1,000',
 task:'先記錄 5 mm，再把距離調到 15 mm。保持骨釘受力相同，彎矩會變成幾倍？',
 note:'骨釘像一支伸出骨面的短懸臂。相同的力作用得越遠，彎矩越大。這裡只改變力臂，沒有模擬多支骨釘如何分攤力量，也不能直接比較整體勁度。',
 formula:'M = F × d。假設骨面為固定端，力垂直於骨釘。把距離從毫米除以 1,000 換成公尺，得到牛頓公尺。',ref:'https://pubmed.ncbi.nlm.nih.gov/22695341/'},
 hip:{
 name:'人工髖關節',title:'股骨柄的偏心載重',q:'人工股骨頭位置改變，彎矩如何變化？',
 vars:[['垂直作用力','N',200,2000,50],['球心到柄軸的水平偏距','mm',25,60,1]],
 presets:[['小偏距',1000,30],['中偏距',1000,40],['大偏距',1000,50]],
 draw:hip,metric:'相對於股骨柄中心線的彎矩大小',unit:'N·m',calc:(f,d)=>f*d/1000,extra:([f,d])=>f+' N × '+d+' mm ÷ 1,000',
 task:'先把偏距調到 40 mm，再調到 50 mm。若作用力固定，彎矩增加了百分之多少？',
 note:'人工股骨頭在髖臼杯內轉動，頸部把力傳給股骨柄。此處只考慮垂直力，忽略肌肉、骨頭支撐和三維受力。偏距也會改變肌肉力臂，不能只追求最小彎矩。',
 formula:'M = F × d。d 是垂直作用線到柄軸的水平距離（公尺）。計算的是這個力對柄軸上參考點造成的彎矩，非繞柄長軸的扭矩。',ref:'https://orthoinfo.aaos.org/en/treatment/total-joint-replacement/'},
 cage:{
 name:'脊椎融合器',title:'融合器與椎體終板',q:'同一股力量，分散到更大面積會如何？',
 vars:[['軸向壓縮力','N',100,1800,50],['單側有效接觸面積','mm²',80,400,10]],
 presets:[['小面積',800,100],['中面積',800,200],['大面積',800,300]],
 draw:cage,metric:'單側終板平均接觸壓力',unit:'MPa',calc:(f,a)=>f/a,extra:([f,a])=>f+' N ÷ '+a+' mm²',
 task:'把接觸面積從 100 改為 200 mm²，再把力加倍。平均接觸壓力能回到原來的數值嗎？',
 note:'上下兩個接觸面依序傳力，每一面各自承受同一軸向力。圖中以寬度示意面積。實際壓力分布還受接觸位置、終板形狀與骨質影響，平均值無法預測沉陷。',
 formula:'p = F / A。以單側有效接觸面積計算，1 N/mm² = 1 MPa。這個平均值無法顯示局部的峰值。',ref:'https://pubmed.ncbi.nlm.nih.gov/41722321/'},
 tooth:{
 name:'人工植牙',title:'植體軸向與斜向載重',q:'咬合力相同，方向不同會差多少？',
 vars:[['咬合力','N',20,300,10],['植體軸向偏角','°',-25,25,1],['咬合力偏角','°',-35,35,1]],
 presets:[['沿軸施力',200,0,0],['斜向施力',200,0,30],['同向傾斜',200,20,20]],
 draw:tooth,metric:'垂直植體長軸的橫向分力大小',unit:'N',calc:(f,i,b)=>f*Math.sin(Math.abs(b-i)*Math.PI/180),extra:([f,i,b])=>'夾角 '+Math.abs(i-b)+'°　軸向分力 '+(f*Math.cos((b-i)*Math.PI/180)).toFixed(2)+' N',
 task:'先試斜向施力，再讓植體和咬合力都傾斜 20°。兩個方向一致時，橫向分力還有多少？',
 note:'從鉛直向下算起，向右為正、向左為負。青線代表植體長軸。橫向分力取決於兩方向的夾角。此處只分解外力，沒有計算骨內應力或植體鬆動。',
 formula:'θ = |咬合力偏角 − 植體偏角|。橫向分力大小 = F sin θ，軸向分力 = F cos θ。兩個分力互相垂直。',ref:'https://pubmed.ncbi.nlm.nih.gov/21483878/'}
}
const logs=new Map(Object.keys(cases).map(k=>[k,[]]))
let id,c,values,result
const describe=arr=>arr.map((v,i)=>c.vars[i][0]+' '+v+' '+c.vars[i][1]).join('、')
const show=n=>n.toFixed(2)+' '+c.unit
function refresh(){
 values=c.vars.map((v,i)=>+$('v'+i).value)
 values.forEach((v,i)=>$('o'+i).textContent=v+' '+c.vars[i][1])
 result=c.calc(...values)
 $('number').textContent=show(result)
 $('secondary').textContent=c.extra(values)
 $('diagram').innerHTML=defs+c.draw(...values)
 $('diagram').setAttribute('aria-label',c.title+'。'+describe(values)+'。'+c.metric+show(result))
 Array.from($('presets').children).forEach((b,k)=>b.setAttribute('aria-pressed',values.every((v,i)=>c.presets[k][i+1]===v)))
 const ref=logs.get(id)[0]
 const diff=ref?result-ref.result:0
 $('feedback').textContent=ref?'目前與第 1 組相比，'+c.metric+(Math.abs(diff)<1e-8?'相同':(diff>0?'增加 ':'減少 ')+show(Math.abs(diff))+(ref.result?'（'+(100*Math.abs(diff)/ref.result).toFixed(1)+'%）':''))+'。':'按「記錄這組」建立比較基準，再改變一個參數。'
}
function apply(a){a.forEach((v,i)=>$('v'+i).value=v);refresh()}
function button(t,fn){const b=document.createElement('button');b.textContent=t;b.onclick=fn;return b}
function list(){
 const data=logs.get(id)
 $('clear').disabled=$('save').disabled=!data.length
 $('rows').replaceChildren()
 data.forEach(({a,result},i)=>{
  const row=document.createElement('div'),text=document.createElement('span')
  row.className='record';text.textContent=(i+1)+'　'+describe(a)+'　→ '+show(result)
  row.append(text,button('套用',()=>apply(a)),button('刪除',()=>{data.splice(i,1);list()}))
  $('rows').append(row)
 })
 refresh()
}
function openCase(){
 id=Object.hasOwn(cases,location.hash.slice(1))?location.hash.slice(1):'plate'
 c=cases[id]
 if(document.getElementById('studyLink'))document.getElementById('studyLink').href='learn.html?topic='+(id)
 document.querySelectorAll('[data-id]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===id))
 for(let [el,val] of Object.entries({viewTitle:c.title,question:c.q,mission:c.task,reason:c.note,formula:c.formula,measure:c.metric}))$(el).textContent=val
 $('source').href=c.ref;$('formula').parentNode.open=false
 $('presets').replaceChildren(...c.presets.map(([t,...a])=>button(t,()=>apply(a))))
 $('inputs').innerHTML=c.vars.map(([name,unit,min,max,step],i)=>'<label class="dial" for="v'+i+'">'+name+'<output id="o'+i+'" for="v'+i+'"></output></label><input id="v'+i+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'">').join('')
 apply(c.presets[0].slice(1));list()
}
document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>location.hash=b.dataset.id)
window.addEventListener('hashchange',openCase)
$('inputs').oninput=refresh
$('labels').onclick=()=>{labels=!labels;$('labels').setAttribute('aria-pressed',labels);refresh()}
$('keep').onclick=()=>{logs.get(id).push({a:values.slice(),result});list()}
$('reset').onclick=()=>apply(c.presets[0].slice(1))
$('clear').onclick=()=>{if(confirm('清除「'+c.name+'」的全部紀錄？')){logs.set(id,[]);list()}}
$('save').onclick=()=>{
 const rows=[['組別',...c.vars.map(([t,u])=>t+' ('+u+')'),c.metric+' ('+c.unit+')'],...logs.get(id).map(({a,result},i)=>[i+1,...a,result.toFixed(4)])]
 const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
 const a=document.createElement('a');a.href=url;a.download='BIA-'+id+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
openCase()
})()
