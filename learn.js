'use strict';
(()=>{
const $=id=>document.getElementById(id),all=q=>Array.from(document.querySelectorAll(q)),key='BIA.academy.study.7',base='https://biomech-isu.github.io/BIA-Academy/'
const courses={
 paper:['紙橋結構','實作入門','截面形狀如何改變紙橋的承載能力？','平紙、U 形紙、風琴紙各做三次。用同一尺寸的新紙，橋跨 15 cm，固定硬幣及加載位置。每筆只記一個重複試驗。','#paper','截面形狀','承載枚數（枚）','結構力學','輔具設計工程師會比較不同截面的重量與承載能力。紙橋的結果不能直接套用到人體。'],
 arm:['手肘力矩','力學入門','手上的物品離手肘越遠，力矩如何改變？','把物品重量固定為 10 N，選三個不同力臂，分別記錄力矩。','lab.html','力臂（cm）','外力矩（N·m）','普通物理','復健工程師運用力臂原理，評估輔具的位置與支撐方式。'],
 knee:['跳躍落地','動態模擬','停止時間如何影響平均地面反作用力？','在膝蓋落地模擬中固定質量和初速，依序設定 0.10、0.20、0.30 秒。請使用模擬，無須實際跳躍。','body.html','減速時間（s）','平均地面反作用力（N）','運動生物力學','動作分析人員使用測力板量測外力，並區分平均力與瞬間峰值。'],
 plate:['骨折固定','醫材設計','骨板離骨面越遠，骨釘彎矩如何改變？','固定單支骨釘受力 100 N，依序測試 5、15、35 mm。這是懸臂試算，不能代表整套固定器。','design.html#plate','力臂（mm）','骨釘彎矩（N·m）','材料力學','骨科醫材研發工程師須檢查受力條件，設計對照試驗。'],
 hip:['人工髖關節','醫材設計','水平偏距如何影響股骨柄彎矩？','固定垂直力 1,000 N，比較 30、40、50 mm 的水平偏距。','design.html#hip','水平偏距（mm）','彎矩（N·m）','工程力學','植入物設計人員使用電腦輔助設計，分析幾何與受力之間的關係。'],
 cage:['脊椎融合器','醫材設計','接觸面積加倍，平均壓力如何變化？','維持 800 N，比較 100、200、300 mm²。平均壓力無法直接預測局部沉陷。','design.html#cage','接觸面積（mm²）','平均壓力（MPa）','生物材料','脊椎醫材工程師會把材料、幾何與接觸位置納入設計。'],
 tooth:['人工植牙','牙科力學','咬合方向偏離植體長軸時，橫向分力如何變化？','固定咬合力 200 N、植體偏角 0°，將咬合力偏角從 0° 調到 30°。','design.html#tooth','咬合力偏角（°）','橫向分力（N）','向量與牙科力學','牙科醫材研發人員會拆解載重方向，檢查植體周圍受力。'],
 fea:['骨板有限元素分析','數值模擬','厚度對實心骨板最大位移有何影響？','用實心骨板測試 4、5、6 mm。固定載重、方向、支承、材料、網格密度，並說明網格誤差。','fea.html','厚度（mm）','最大總位移（mm）','有限元素分析','模擬工程師會以手算、網格細化和材料試驗交叉檢查模型。'],
 wrist:['舟狀骨研究','論文判讀','中央與偏心置釘的勁度中位數差多少？','讀取原研究兩組勁度中位數，各錄入一次。說明試驗條件，勿把中位數當作個別病人資料。','research.html#wrist','置釘位置','勁度中位數（N/mm）','生物統計與實驗設計','研究人員要能辨別配對設計、樣本數和中位數的意義。']
}
const device={plate:['骨面到施力線的距離 (mm)',2,3],hip:['球心到柄軸的水平偏距 (mm)',2,3],cage:['單側有效接觸面積 (mm²)',2,3],tooth:['咬合力偏角 (°)',3,4]}
const fields=[
 ['title','研究題目','可以修改成自己的題目'],['why','研究動機','從一次生活經驗或科學館的觀察開始。'],['question','研究問題','我想知道……對……的影響。'],['hyp','我的假設','如果……，那麼……，因為……。'],['x','操縱變因','只改一項條件'],['y','應變變因','如何量測？用什麼單位？'],['fixed','控制變因','哪些條件必須相同？'],['protocol','實驗步驟與資料來源','材料、操作、測量、重複次數與排除規則。']]
const summary=[['author','作者或暱稱（選填）','可留白'],['conclusion','結論','用數字回應假設，結果不符預期也可以。'],['limits','限制與改進','哪些因素會影響結果？下一次如何改善？'],['refs','引用資料','記錄作者、年份、篇名、網址或 DOI，並指出使用了哪些數據。']]
const weeks=c=>[
 '體驗「'+c[0]+'」，記下三個想問的問題','閱讀科學館資料，整理「'+c[7]+'」的關鍵詞','找一篇相關研究，記錄來源和研究限制','決定研究問題與可驗證的假設','規劃如何改變「'+c[5]+'」','定義「'+c[6]+'」的量測方式與控制條件','試做一組，核對單位、步驟和紀錄表','檢討試做結果，修訂方法並保留修訂理由','收集第一種條件的資料','收集其他條件的資料','回查資料來源或重複實作，標記異常值','整理原始紀錄，確認缺漏與單位','製作比較圖，描述差異','對照最初假設與文獻，解釋結果','檢查限制與誤差，提出改進方式','探索「'+c[7]+'」與醫工職涯的連結','完成報告初稿，核對圖表及引用','向同學分享，反思並匯出成果']
const el=(tag,text,cls)=>{const a=document.createElement(tag);if(text!=null)a.textContent=text;if(cls)a.className=cls;return a}
const fmt=x=>Number(x.toPrecision(5)).toString()
const ids=Object.keys(courses)
function fresh(id){
 const a=courses[id]
 return {title:a[0]+'探究',question:a[2],hours:'1',start:'',x:a[5],y:a[6],plan:weeks(a).map(task=>({task,done:false,note:'',h:''})),rows:(id==='paper'?Array.from({length:9},(_,i)=>[['平紙','U 形紙','風琴紙'][Math.floor(i/3)],'']):[['',''],['',''],['','']]),conditions:''}
}
let db={v:7,current:'paper',projects:{}},id,c,p,step=0
function valid(obj){
 if(obj?.v!==7||!ids.includes(obj.current)||!obj.projects||Array.isArray(obj.projects)||typeof obj.projects!=='object')throw Error()
 for(let [k,a] of Object.entries(obj.projects)){
  if(!ids.includes(k)||a.plan.length!==18||!Array.isArray(a.plan)||!Array.isArray(a.rows)||a.rows.length>500||!a.rows.every(r=>Array.isArray(r)&&r.length===2&&r.every(s=>typeof s==='string'))||!a.plan.every(w=>['task','note','h'].every(t=>typeof w[t]==='string')&&typeof w.done==='boolean')||Object.keys(a).some(t=>!['plan','rows'].includes(t)&&typeof a[t]!=='string'))throw Error()
  if(a.start&&!Number.isFinite(Date.parse(a.start)))throw Error()
 }
 return obj
}
let blocked=false
try{const s=localStorage.getItem(key);if(s)db=valid(JSON.parse(s))}catch{blocked=true}
function persist(){
 try{if(blocked)throw Error();localStorage.setItem(key,JSON.stringify(db));$('saved').textContent='已儲存在此瀏覽器 · '+new Date().toLocaleTimeString('zh-TW')}
 catch{$('saved').textContent='無法自動儲存，請下載備份。'}
}
function download(name,s,type='text/plain'){
 const a=el('a');a.href=URL.createObjectURL(new Blob([s],{type:type+';charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function csv(name,arr){
 const quote=x=>{let s=String(x);if(/^[\s]*[=+@-]/.test(s)&&!Number.isFinite(Number(s)))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
 download('BIA-'+id+'-'+name+'.csv','\ufeff'+arr.map(r=>r.map(quote).join(',')).join('\r\n'),'text/csv')
}
function setupFields(a,target){
 for(const [k,t,hint] of a){const l=el('label',t),v=el(['title','author','x','y'].includes(k)?'input':'textarea');v.dataset.field=k;v.placeholder=hint;l.append(v);$(target).append(l)}
}
setupFields(fields,'designFields');setupFields(summary,'reportFields')
function date(i){
 if(!p.start)return ''
 let d=new Date(p.start+'T12:00:00Z')
 if(!Number.isFinite(d.getTime()))return ''
 d.setUTCDate(d.getUTCDate()+7*i)
 return d.toISOString().slice(0,10)
}
function progress(){
 const done=p.plan.filter(w=>w.done).length,n=p.plan.findIndex(w=>!w.done)
 $('total').textContent='已完成 '+done+' / 18 週';$('percent').textContent=Math.round(100*done/18)+'%';$('meter').value=done
 $('resume').textContent=n<0?'查看成果報告 →':'繼續第 '+(n+1)+' 週 →'
 $('sum').textContent='預計 '+(18*Number(p.hours))+' 小時'
}
function list(){
 const holder=$('weeks');holder.replaceChildren()
 p.plan.forEach((w,i)=>{
  if(w.done&&$('pending').checked)return
  const r=el('div',null,'week'),ck=el('input'),d=el('details'),s=el('summary'),tag=el('span','第 '+(i+1)+' 週'),t=el('span',w.task)
  tag.append(el('small',date(i).slice(5)));s.append(tag,t);d.append(s);d.id='week'+i;ck.type='checkbox';ck.checked=w.done;ck.setAttribute('aria-label','完成第 '+(i+1)+' 週')
  ck.onchange=()=>{w.done=ck.checked;progress();persist();if($('pending').checked)list()}
  for(let [k,title] of [['task','本週任務'],['note','完成了什麼？請留下證據與反思。'],['h','實際時數']]){
   const l=el('label',title),v=el(k==='note'?'textarea':'input');if(k==='h')Object.assign(v,{type:'number',step:'.25',min:0,max:168})
   v.value=w[k];v.oninput=()=>{w[k]=k==='h'&&!v.validity.valid?'':v.value;if(k==='task')t.textContent=w.task;persist()};l.append(v);d.append(l)
  }
  r.append(ck,d);holder.append(r)
 })
 if(!holder.children.length)holder.textContent='18 週都完成了！可以整理成果報告。'
}
$('resume').onclick=()=>{
 const n=p.plan.findIndex(w=>!w.done);if(n<0)return tab(4)
 tab(0);const d=$('week'+n);d.open=true;d.scrollIntoView({block:'center'})
}
$('pending').onchange=list
$('planCSV').onclick=()=>csv('plan',[['週次','起始日','任務','預計時數','完成','實際時數','心得'],...p.plan.map((w,i)=>[i+1,date(i),w.task,p.hours,w.done?'是':'否',w.h,w.note])])
all('[data-field]').forEach(v=>v.oninput=()=>{
 const k=v.dataset.field
 if((k==='hours'||k==='start')&&(!v.validity.valid||(!v.value&&k==='hours')))return
 p[k]=v.value
 if(k==='start')list()
 progress();persist()
})
function good(x,y){
 return x.trim()&&y.trim()&&Number.isFinite(+y)&&+y>=0&&+y<1e12&&(id!=='paper'||Number.isInteger(+y))&&(['wrist','paper'].includes(id)||Number.isFinite(+x))
}
function stats(){
 const g=new Map()
 for(let [x,y] of p.rows)if(good(x,y)){
  x=['wrist','paper'].includes(id)?x.trim():String(+x)
  if(!g.has(x))g.set(x,[])
  g.get(x).push(+y)
 }
 return Array.from(g,([x,a])=>({x,n:a.length,avg:a.reduce((v,b)=>v+b,0)/a.length,lo:Math.min(...a),hi:Math.max(...a)}))
}
function analysis(){
 const g=stats(),count=g.reduce((s,r)=>s+r.n,0),missing=p.rows.filter(r=>r.some(v=>v.trim())).length-count
 let msg='有效 '+count+' 筆，共 '+g.length+' 組。'+(missing?' 有 '+missing+' 筆不完整或數值不符，未計入。':'')
 if(g.length>1){
  const [a,b]=g,delta=b.avg-a.avg
  msg+=' 第 2 組相較第 1 組的平均值'+(delta===0?'相同。':(delta>0?'增加 ':'減少 ')+fmt(Math.abs(delta))+(a.avg?'（'+fmt(100*Math.abs(delta)/a.avg)+'%）':'')+'。')
 }else msg+=' 至少輸入兩個不同條件才能比較。'
 $('results').textContent=msg;$('graph').replaceChildren()
 const peak=Math.max(...g.map(v=>v.avg),0)
 for(const r of g){
  const row=el('div',null,'bar7'),bar=el('i');bar.style.width=(peak?100*r.avg/peak:0)+'%'
  row.append(el('span',r.x),bar,el('span',fmt(r.avg)+'（'+r.n+' 筆）'));$('graph').append(row)
 }
 if(g.length)$('graph').prepend(el('strong','各組平均值 · '+c[6]))
 $('conditions').textContent=p.conditions
}
function table(){
 $('table').replaceChildren()
 const labels=el('div',null,'entry');labels.append(el('b',c[5]),el('b',c[6]),el('span','操作'));$('table').append(labels)
 p.rows.forEach((pair,i)=>{
  const row=el('div',null,'entry')
  pair.forEach((v,j)=>{
   const f=el('input');f.value=v;f.setAttribute('aria-label','第 '+(i+1)+' 筆 '+c[5+j])
   if(j||!['wrist','paper'].includes(id))f.inputMode='decimal'
   f.oninput=()=>{pair[j]=f.value;persist();analysis()};row.append(f)
  })
  const remove=el('button','移除');remove.onclick=()=>{p.rows.splice(i,1);table();persist()};row.append(remove);$('table').append(row)
 })
 $('add').disabled=p.rows.length>=500;analysis()
}
$('add').onclick=()=>{p.rows.push(['','']);table();persist();$('table').lastChild.firstChild.focus()}
$('dataCSV').onclick=()=>csv('data',[[c[5],c[6]],...p.rows.filter(r=>good(...r))])
function parse(s){
 const rows=[];let r=[],v='',q=false
 for(let i=0;i<s.length;i++){
  let a=s[i]
  if(a==='"'){if(q&&s[i+1]==='"'){v+='"';i++}else q=!q}
  else if(!q&&(a===','||a==='\n')){r.push(v.trim());v='';if(a==='\n'){if(r.some(Boolean))rows.push(r);r=[]}}
  else v+=a
 }
 if(q)throw Error('CSV 引號不完整。')
 r.push(v.trim());if(r.some(Boolean))rows.push(r)
 return rows
}
$('import').onclick=()=>$('csvFile').click()
$('csvFile').onchange=async e=>{
 const f=e.target.files[0],project=p;if(!f)return;e.target.value=''
 try{
  if(f.size>500000)throw Error('請選取小於 500 KB 的 CSV。')
  let [h,...r]=parse(await f.text()),rows,cond=''
  if(p!==project)return
  if(!h||!r.length)throw Error('找不到有效資料。')
  const controls=cols=>{
   cond='匯入時的固定條件　'+cols.map(j=>{
    if(!r[0][j]||r.some(a=>a[j]!==r[0][j]))throw Error('「'+h[j]+'」未保持固定。請先篩選同一條件再匯入。')
    return h[j]+' = '+r[0][j]
   }).join('、')
  }
  if(h[0]===c[5]&&h[1]===c[6])rows=r.map(a=>a.slice(0,2))
  else if(id==='paper'&&h[0]==='截面形狀'&&h[1]==='第1次（枚）')rows=r.flatMap(a=>a.slice(1,4).filter(Boolean).map(b=>[a[0],b]))
  else if(id==='fea'&&h[0]==='試件'&&h[11]==='最大位移mm'){
   if(r.some(a=>a[0]!=='實心骨板'))throw Error('本題只接受實心骨板，請先篩選試件。')
   controls([2,3,4,5,6,7]);rows=r.map(a=>[a[1],a[11]])
  }else if(device[id]&&h[device[id][1]]===device[id][0]){
   const [,x,y]=device[id];controls(id==='tooth'?[1,2]:[1]);rows=r.map(a=>[a[x],a[y]])
  }else throw Error('題目或欄名不符。請使用對應實驗匯出的 CSV。')
  if(!rows.length||rows.length>500||rows.some(a=>a.length!==2||!good(...a)))throw Error('請提供 1 至 500 筆完整的分組與數值資料。')
  if(p.rows.some(a=>a[1].trim())&&!confirm('要以匯入資料取代本題的數據表嗎？筆記與計畫會保留。'))return
  p.conditions=cond;p.rows=rows;table();persist();$('importMsg').textContent='已匯入 '+rows.length+' 筆。'
 }catch(err){$('importMsg').textContent=err.message}
}
const css='.study{font:16px/1.7 "Microsoft JhengHei",sans-serif;color:#163554;max-width:960px;margin:auto;overflow-wrap:anywhere}.study h2{font-size:25px}.study h3{margin:22px 0 5px;color:#10539a}.study p{white-space:pre-wrap;margin:4px 0 12px}.study table{border-collapse:collapse;width:100%;font-size:14px}.study td,.study th{border:1px solid #b3c7d9;padding:6px;text-align:left;vertical-align:top;white-space:pre-wrap}.study th{background:#eaf2fc}.study tr{break-inside:avoid}.study .bar7{display:grid;grid-template-columns:25% 1fr 25%;gap:8px;margin:8px 0}.study i{background:#2476be;height:16px;display:block;align-self:center;print-color-adjust:exact}@page{margin:16mm}'
const style=el('style',css);document.head.append(style)
function report(){
 analysis()
 const root=el('div',null,'study'),g=stats()
 function out(tag,t){root.append(el(tag,t))}
 function drawTable(h,rows){
  const tbl=el('table'),head=el('thead'),body=el('tbody'),tr=el('tr')
  h.forEach(t=>tr.append(el('th',t)));head.append(tr)
  rows.forEach(r=>{let line=el('tr');r.forEach(v=>line.append(el('td',v)));body.append(line)})
  tbl.append(head,body);root.append(tbl)
 }
 const add=(k,t)=>{out('h3',t);out('p',p[k]?.trim()||'（尚待填寫）')}
 out('small','BIA ACADEMY　｜　高中生自主學習成果')
 out('h2',p.title||c[0]);out('p',(p.author||'未署名')+'　｜　'+c[1]+'　｜　完成 '+p.plan.filter(w=>w.done).length+' / 18 週')
 fields.slice(1).forEach(([k,t])=>add(k,t))
 out('h3','資料與分析')
 if(p.conditions)out('p',p.conditions)
 if(g.length){
  drawTable([c[5],c[6]+' 平均值','最低值','最高值','筆數'],g.map(a=>[a.x,fmt(a.avg),fmt(a.lo),fmt(a.hi),a.n]))
  const plot=$('graph').cloneNode(true);plot.removeAttribute('id');root.append(plot)
 }else out('p','（尚無有效數據）')
 out('p',$('results').textContent)
 add('insight','結果解讀');add('conclusion','研究結論');add('limits','限制與改進');add('reflection','醫工學習與職涯反思');add('next','後續問題');add('refs','引用資料')
 out('p','科學館學習工具　'+base+(id==='paper'?'learn.html':'')+c[4])
 out('h3','18 週學習歷程')
 out('p','預計 '+18*Number(p.hours)+' 小時，已記錄 '+fmt(p.plan.reduce((n,w)=>n+Number(w.h),0))+' 小時。')
 drawTable(['週次','起始日','本週任務','狀態','時數','心得與證據'],p.plan.map((w,i)=>[i+1,date(i),w.task,w.done?'完成':'未完',w.h,w.note]))
 if(g.length){out('h3','附錄｜原始有效資料');drawTable([c[5],c[6]],p.rows.filter(r=>good(...r)))}
 $('report').replaceChildren(root)
 const missing=[...fields,...summary.slice(1),['insight','結果解讀'],['reflection','職涯反思']].filter(([k])=>!p[k]?.trim()).map(x=>x[1])
 if(g.length<2)missing.push('兩組數據')
 $('checklist').textContent=missing.length?'建議補充　'+missing.join('、'):'主要欄位已填寫，請再核對資料與引用。'
 return root
}
$('preview').onclick=report
$('print').onclick=()=>{report();window.print()}
$('html').onclick=()=>download('BIA-'+id+'-report.html','<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BIA 自主學習報告</title><style>'+css+'</style><body>'+report().outerHTML+'</body></html>','text/html')
function tab(n){
 step=n
 all('#steps button').forEach((b,i)=>b.setAttribute('aria-pressed',n===i))
 all('#workspace>section').forEach((a,i)=>a.hidden=i!==n)
 $('back').disabled=n===0;$('forward').textContent=n===4?'回到學習計畫':'下一步 →'
 if(n===4)report()
}
function switchTo(k){
 id=k;c=courses[k];db.current=k;p=db.projects[k]??=fresh(k)
 $('topic').value=k;$('category').textContent=c[1]+'　／　'+c[7]
 $('guide').textContent=c[3];$('question').textContent=c[2]
 for(const link of [$('tool'),$('run')]){
  link.href=c[4];link.textContent=k==='paper'?'查看紙橋操作步驟 ↓':'開啟對應實驗或研究 ↗'
  link.target=k==='paper'?'_self':'_blank';link.rel='noopener'
 }
 $('designHelp').textContent='小B 的提示　'+c[3]+' 請用自己的話寫下預測和理由。'
 $('chartTitle').textContent=c[5]+' 與 '+c[6]
 $('dataHelp').textContent=c[3]+(device[k]||k==='fea'?' 可直接匯入該實驗的 CSV，或手動填入。':' 請手動填入，或使用本頁的兩欄 CSV。')+' 相同條件會合併平均，空白資料不計。'
 $('career').textContent=c[7]+' × '+c[0];$('careerInfo').textContent=c[8]
 $('importMsg').textContent=''
 all('[data-field]').forEach(v=>v.value=p[v.dataset.field]??'')
 $('pending').checked=false;progress();list();table();tab(0);persist()
}
ids.forEach((k,i)=>$('topic').add(new Option('0'+(i+1)+'　'+courses[k][0],k)))
$('topic').onchange=e=>switchTo(e.target.value)
all('#steps button').forEach((b,i)=>b.onclick=()=>tab(i))
function move(n){tab(n);$('steps').scrollIntoView()}
$('back').onclick=()=>move(step-1);$('forward').onclick=()=>move((step+1)%5)
$('backup').onclick=()=>download('BIA-study.json',JSON.stringify(db),'application/json')
$('restore').onclick=()=>$('json').click()
$('json').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return
 try{
  const restored=valid(JSON.parse(await f.text()))
  if(!confirm('以備份取代目前全部題目與進度？需要保留時請先取消並備份。'))return
  db=restored;blocked=false;switchTo(db.current)
 }catch{$('saved').textContent='無法讀取備份，請選擇本中心下載的 JSON。'}
}
$('erase').onclick=()=>{
 if(!confirm('確定清除此瀏覽器的全部題目、紀錄與筆記？此操作無法復原。'))return
 try{localStorage.removeItem(key)}catch{$('saved').textContent='瀏覽器不允許清除資料。';return}
 blocked=false;db={v:7,current:'paper',projects:{}};$('report').replaceChildren();switchTo('paper')
}
const initial=new URLSearchParams(location.search).get('topic')
switchTo(ids.includes(initial)?initial:db.current)
if(initial)history.replaceState(null,'',location.pathname+location.hash)
})()
