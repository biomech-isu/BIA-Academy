'use strict';
(()=>{
const $=s=>document.getElementById(s),el=(tag,cls,t)=>{let n=document.createElement(tag);n.className=cls;if(t!=null)n.textContent=t;return n}
const routes=[
 ['國中入門','身體觀察家','骨骼透視 → 跑鞋 → 仿生手','M12 2 19 6v9l-7 6-7-6V6z M12 2v8m7-4-7 4-7-4m7 4v11'],
 ['高中探究','力學實驗家','落地緩衝 → 手肘 → 骨板','M9 3h6m-5 0v6L4 19q-1 2 2 2h12q3 0 2-2l-6-10V3M7 14h10m-6 3h.2m3 1h.2'],
 ['進階研究','研究解讀家','有限元素 → 論文 → 自主學習','M10 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Zm6-2 6 6M5 11h3l2-5 2 7 2-3h2']
]
const tasks=[
 ['body','骨骼透視','選「人體透視」，再按「骨骼」，找出胸廓。','胸廓主要保護哪些器官？',['心臟與肺','膝蓋與腳踝'],0,'胸骨、肋骨與胸椎圍成胸廓，讓心肺得到保護。'],
 ['applications','跑鞋與回彈','展開「運動」的跑鞋比較，找出回彈的線索。','只量同一力量下鞋底壓縮多少，能算出回彈能量嗎？',['可以，壓得越深一定回彈越多','還需要量卸載過程'],1,'要知道鞋底釋放多少能量，還得觀察卸載時的力和變形。'],
 ['future','仿生手感測','展開「我想知道有沒有捏太緊」，認識感測工程師。','怎麼檢查仿生手量到的力量準不準？',['換一個顏色的手套','用已知重量校正'],1,'用已知的負荷比對感測訊號，才能檢查量測結果。'],
 ['body','落地緩衝','選「膝蓋落地」，把減速時間調到 0.10 秒。','體重與落地速度不變，減速時間縮短一半，平均合力如何變化？',['變成兩倍','變成一半'],0,'動量變化量相同，時間減半，平均合力加倍。地面反作用力還要加上體重。'],
 ['lab','手肘力矩','把書的重量設為 10 N，水平距離調到 30 cm。','書對手肘的力矩有多大？',['300 N·m','3 N·m'],1,'先把 30 公分換成 0.30 公尺，再乘以 10 牛頓。'],
 ['design','骨板與骨釘','在「骨折固定」中點選「外置骨板」。','施力固定，力臂從 5 mm 改為 15 mm，骨釘彎矩變成幾倍？',['3 倍','9 倍'],0,'彎矩等於力乘以垂直力臂。這裡只比較單支骨釘。'],
 ['fea','讀懂雲圖','等模型求解完成，切換到「總位移」雲圖。','兩張雲圖的紅色一定代表相同位移嗎？',['一定相同','要先核對色階數值和單位'],1,'色階依當次結果調整。比較兩組設計要查看數字與單位。'],
 ['research','判讀研究','進入「舟狀骨骨折」，點選「偏心置釘」。','研究中哪一組的勁度中位數比較高？',['中央置釘','偏心置釘'],0,'中央組為 74.10 N/mm，偏心組為 29.39 N/mm。勁度與失效負荷的意義不同。'],
 ['learn','設計對照實驗','選擇研究題目，開啟「02 實驗設計」並寫下假設。','只想研究厚度對位移的影響，哪些條件應保持一致？',['只需固定厚度','材料、載重和固定方式'],1,'一次改變一項條件，才較容易判斷差異來自何處。']
]
const key='BIA.academy.passport.8',url=new URL(location.href),name=url.pathname.split('/').pop().split('.')[0]
let saved=true,done=[],last=0
function read(){
 try{
  const v=JSON.parse(localStorage.getItem(key)||'{}')
  done=tasks.map((_,i)=>Number.isFinite(v?.done?.[i])&&v.done[i]>0&&v.done[i]<=Date.now()+86400000?v.done[i]:0)
  last=Number.isInteger(v?.last)&&tasks[v.last]?v.last:0
 }catch{saved=false;done=tasks.map(()=>0)}
}
read()
const total=()=>done.filter(Boolean).length
const link=(i,text,cls='')=>{const a=el('a',cls,text);a.href=tasks[i][0]+'.html?mission='+i;return a}
function write(){
 try{localStorage.setItem(key,JSON.stringify({done,last}));saved=true}catch{saved=false}
}
function refresh(){
 $('stamps').textContent=total()+'/9'
 if($('paths'))hub()
}
function icon(r){
 const div=el('div','emblem')
 div.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+r[3]+'"/></svg>'
 return div
}
function following(i){
 const indices=tasks.map((_,j)=>j)
 return [...indices.slice(i),...indices.slice(0,i)].find(j=>!done[j])
}
function hub(){
 $('paths').replaceChildren();$('badges').replaceChildren()
 routes.forEach((r,k)=>{
  const ids=[3*k,3*k+1,3*k+2],n=ids.filter(i=>done[i]).length
  const path=el('div','path8'),dots=el('div','dots8'),end=el('div','end8')
  ids.forEach(i=>dots.append(el('i',done[i]?'fill':'')))
  end.append(link(ids.find(i=>!done[i])??ids[0],(n===3?'重溫路線':n?'繼續任務':'開始探索')+' →'),dots)
  path.append(icon(r),el('small','',r[0]+'　·　'+n+' / 3'),el('h3','',r[1]),el('p','',r[2]),end)
  $('paths').append(path)
  const badge=el('div',n===3?'earned':'unearned'),top=el('div','badgetop'),title=el('div')
  title.append(el('b','',r[1]),el('small','',n===3?'✓ 已解鎖徽章':'還差 '+(3-n)+' 枚印章'))
  top.append(icon(r),title);badge.append(top)
  ids.forEach(i=>badge.append(link(i,(done[i]?'✓　':'○　')+tasks[i][1]+(done[i]?'　已完成':'　→'),'badgeStep'+(done[i]?' earned':''))))
  $('badges').append(badge)
 })
 $('score').textContent=total()+' / 9 枚印章　·　'+routes.filter((_,i)=>done.slice(i*3,i*3+3).every(Boolean)).length+' / 3 枚徽章'
 let next=following(last)
 $('suggestion').replaceChildren(next===undefined?'三條路線都完成了！可以開始自己的研究。':link(next,routes[Math.floor(next/3)][0]+' · '+tasks[next][1]+' →'))
 if(!saved)$('localNote').textContent='瀏覽器無法儲存護照。請允許本機儲存後再跨頁集章。'
 $('clear8').disabled=!total()
 $('clear8').onclick=()=>{
  if(!confirm('要清除這個瀏覽器的 9 站護照進度嗎？自主學習中心資料會保留。'))return
  done=tasks.map(()=>0);last=0;write();refresh()
 }
 $('download8').onclick=()=>{
  const text=['BIA Academy　生物力學線上科學館｜我的學習護照',$('score').textContent,'']
  tasks.forEach((t,i)=>{
   if(i%3===0)text.push(routes[i/3][1]+(done.slice(i,i+3).every(Boolean)?'（取得徽章）':''))
   text.push(t[1]+'　'+(done[i]?new Date(done[i]).toLocaleDateString('zh-TW')+' 完成':'尚未完成'))
   if(done[i])text.push(t[5]===0?t[4][0]:t[4][1],t[6])
   text.push(new URL(link(i,'').href).href,'')
  })
  const a=el('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+text.join('\r\n')],{type:'text/plain;charset=utf-8'}));a.download='BIA-Passport.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
}
function challenge(){
 const host=$('trail8'),view=url.searchParams.get('view')
 let i=tasks.findIndex(t=>t[0]===name)
 if(i===-1)return
 const query=Number(url.searchParams.get('mission'))
 if(name==='body'&&(query===3||!url.searchParams.has('mission')&&view!=='skin'&&view!=='bone'))i=3
 if(name==='body'&&i===0){
  document.querySelector('[data-joint="0"]').click()
  if(view==='skin')document.querySelector('[data-skin="100"]').click()
 }
 if(url.searchParams.has('mission')){last=i;write()}
 const t=tasks[i],route=routes[Math.floor(i/3)],head=el('div','missionHead'),copy=el('div'),btn=el('button','act8'),box=el('div','answer8'),answers=el('div','choices8'),feedback=el('div','coach'),bottom=el('div','bottom8')
 copy.append(el('small','',route[0]+'　'+(i%3+1)+' / 3　·　林教授的任務'),el('b','',t[2]))
 head.append(el('span','avatar'),copy,btn);host.append(head,box)
 const floating=el('button','','小B 出題了 ↑');floating.id='jump8';floating.hidden=true;document.body.append(floating)
 box.hidden=true;feedback.setAttribute('role','status')
 box.append(el('b','','小B 問你　'+t[3]),answers,feedback,bottom)
 let met=!!done[i]
 const targets=['#layers','article details:first-of-type','article details:nth-of-type(2)','#varB','#distance','#presets','#vm','#variants','#steps']
 function update(){
  btn.textContent=done[i]?'✓ 已集章':met?'回答問題':'前往操作 ↓'
  bottom.replaceChildren()
  if(done[i]){
   const start=i-i%3
   const n=[start+(i+1)%3,start+(i+2)%3].find(j=>!done[j])
   if(n===undefined)bottom.append(el('b','',route[0]+'完成！'))
   if(n!==undefined)bottom.append(link(n,'下一站 · '+tasks[n][1]+' →'))
  }
  const passport=el('a','','查看護照 →');passport.href='./#passport';bottom.append(passport)
  if(name==='body')bottom.append(link(i===0?3:0,i===0?'改做落地緩衝':'改做骨骼透視'))
 }
 function open(){
  floating.hidden=true;box.hidden=false
  host.scrollIntoView({block:'start'})
  answers.firstChild.focus({preventScroll:true})
 }
 btn.onclick=()=>{
  if(met){if(box.hidden)open();else box.hidden=true;return}
  if(i===0)document.querySelector('[data-joint="0"]').click()
  if(i===3)document.querySelector('[data-joint="9"]').click()
  if(i===5&&location.hash!=='#plate')location.hash='plate'
  if(i===7&&location.hash!=='#wrist')location.hash='wrist'
  if(i===8)document.querySelectorAll('#steps button')[1].click()
  const target=document.querySelector(targets[i])
  if(target?.tagName==='DETAILS'){target.open=true;achieve()}
  target?.scrollIntoView({block:'center'})
 }
 floating.onclick=open
 function achieve(){
  if(met)return
  met=true;update();floating.hidden=false
 }
 t[4].forEach((v,j)=>{
  const a=el('button','',v);answers.append(a)
  a.onclick=()=>{
   const ok=j===t[5]
   if(ok){if(saved)read();done[i]=done[i]||Date.now();last=following(i+1)??i;write();refresh();update()}
   Array.from(answers.children).forEach(b=>b.setAttribute('aria-pressed',a===b))
   const unlocked=done.slice(3*Math.floor(i/3),3*Math.floor(i/3)+3).every(Boolean)
   feedback.replaceChildren(el('span','avatar bot'),el('span','',(ok?(unlocked?'答對了！取得「'+route[1]+'」徽章。':'答對了！已取得印章。'):'再試一次。')+t[6]+(saved?'':' 瀏覽器無法儲存進度。')))
  }
 })
 if(i===1||i===2){
  const d=document.querySelector(targets[i])
  d.addEventListener('toggle',()=>{if(d.open)achieve()})
  d.addEventListener('click',achieve)
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(i===0&&b.dataset.skin==='0')achieve()
  if(i===5&&b.parentElement.id==='presets'&&b.textContent==='外置骨板')achieve()
  if(i===6&&b.id==='disp'&&$('status').hidden)achieve()
  if(i===7&&b.parentElement.id==='variants'&&b.textContent==='偏心置釘')achieve()
 })
 document.addEventListener('input',e=>{
  if(i===3&&e.target.id==='varB'&&$('moveName').textContent==='膝屈曲示意'&&+e.target.value===.1)achieve()
  if(i===4&&+$('distance').value===30&&+$('force').value===10)achieve()
  if(i===8&&e.target.dataset.field==='hyp'&&e.target.value.trim())achieve()
 })
 update()
}
refresh()
if($('trail8'))challenge()
window.addEventListener('pageshow',e=>{if(e.persisted){read();refresh()}})
window.addEventListener('storage',e=>{if(e.key===key){read();refresh()}})
document.querySelectorAll('#nav a').forEach(a=>a.addEventListener('click',()=>{$('nav').classList.remove('open');$('menu').setAttribute('aria-expanded','false')}))
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('nav').classList.remove('open');$('menu').setAttribute('aria-expanded','false')}})
})()
