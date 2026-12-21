'use strict';
(()=>{
const $=id=>document.getElementById(id),show=viewer($('model'))
const pm=id=>'https://pubmed.ncbi.nlm.nih.gov/'+id+'/'
const cases={
 tibia:{
 title:'脛骨骨折',method:'林教授共同研究 · 2017 · 生物力學試驗',q:'同一支脛骨，固定方式會改變勁度嗎？',
 protocol:'把三種固定構造裝在近端脛骨模型上，分別施加軸向壓縮和扭轉。勁度表示抵抗變形的能力。點選固定方式，比較試驗結果。',
 options:['內固定骨板','外置骨板','外固定器'],metric:'軸向勁度（N/mm）',values:[347.06,66.75,22.80],
 findings:['這組軸向勁度最高。這只表示在本試驗條件下，相同軸向力對應的變形較小。','外置骨板組介於另兩組之間。骨板離骨面更遠，骨釘的受力情況也會改變。','這組軸向勁度最低。換成扭轉試驗，三組差異未達統計顯著。'],
 limit:'軸向勁度組間 p = 0.002，扭轉勁度 p = 0.068。第二個結果不能證明三組完全相同。圖表列出後續論文引述的三組平均值，非個別病人的數據。',
 refs:[['Ma 等，Injury（2017）｜原始研究',pm(27919511)],['三組勁度數值來源｜後續研究討論段','https://doi.org/10.1186/s13018-021-02907-3']],
 ex:'線性試算｜同樣的力，會移動多少？',slider:['假設軸向力',5,30,5,15,'N'],
 calc:(i,x)=>(x/[347.06,66.75,22.8][i]).toFixed(3)+' mm',
 explain:'用位移 ≈ 力 ÷ 勁度估算。假設線性且通過原點，未納入骨折癒合過程。切換上方固定方式，再看位移。',
 prompt:'軸向勁度最高的組別，扭轉勁度一定也最高嗎？',choices:['一定，固定方式的排名不會變','不能這樣推論，要分別檢驗'],ok:1,why:'力的方向與變形模式不同，不能用壓縮試驗的排名替代扭轉試驗。'},
 spine:{
 title:'脊椎融合器',method:'外部研究 · 2012 · 人體脊椎標本試驗',q:'融合器加上後方骨釘，前彎時有何不同？',
 protocol:'前路腰椎椎體間融合術（ALIF）可放入融合器。研究以 8 具腰薦椎標本的 16 個活動節段，觀察加入雙側椎弓根骨釘後的變化。',
 options:['單用融合器','加雙側骨釘'],metric:'前彎勁度指數（單用融合器 = 100）',values:[100,555],
 findings:['把單用融合器的前彎勁度設為 100，方便比較。這是無單位指數。','論文報告前彎勁度增加 455%，所以指數為 555。側彎則增加 317%。'],
 limit:'本例由外部團隊完成。與林教授 2018 年會議論文的研究問題相關，但不使用該會議報告的結果。短期標本試驗不能預測日後骨融合程度。',
 refs:[['Spine（2012）研究摘要｜ALIF 與 DLIF 固定比較',pm(21971125)]],
 ex:'換算練習｜百分比和倍數',slider:['假設原始勁度指數',10,100,10,100,''],
 calc:(i,x)=>'前彎 '+(x*(i?5.55:1)).toFixed(1)+'　側彎 '+(x*(i?4.17:1)).toFixed(1),
 explain:'兩個方向各以自己的初始值為基準。指數 = 初始指數 ×（1 + 增幅）。不能比較兩方向的絕對勁度。',
 prompt:'增加 455% 等於原本的幾倍？',choices:['5.55 倍','4.55 倍'],ok:0,why:'增加的部分是原來的 4.55 倍，還要加回原來的 1 倍。'},
 teeth:{
 title:'人工植牙',method:'林教授共同研究 · 2026 · 有限元素最佳化',q:'四支植體的角度，如何影響周圍骨頭？',
 protocol:'研究模擬下顎 All-on-4 全口重建。分別在左側犬齒垂直施力，以及第一大臼齒斜向施力，尋找能分散齒槽嵴骨應力的植體角度。',
 options:['初始配置','垂直 200 N','斜向 250 N'],metric:'遠心／近心植體角度與骨應力變化',
 findings:['遠心 30°、近心 0°。研究以這組角度為比較基準。','遠心 20°、近心 2.8°。在相同垂直載重下，相較初始配置，齒槽嵴骨應力約降低 4–12%。','遠心 20.19°、近心 2°。在相同斜向載重下，相較初始配置，齒槽嵴骨應力約降低 4–16%。'],
 headline:['比較基準','降低約 4–12%','降低約 4–16%'],
 limit:'兩情境的力、方向與施力點均有差異。降低範圍是原研究的模型結果，無法直接給出個人適用角度。示意圖為簡化牙弓，角度差異請以數字為準。',
 refs:[['Chen 等，Journal of Dental Sciences（2026）',pm(42688622)]],
 ex:'百分比試算｜剩下多少應力？',slider:['假設初始應力',10,100,5,50,'MPa'],
 calc:(i,x)=>i?(x*(i===1 ? .88 : .84)).toFixed(1)+'–'+(x*.96).toFixed(1)+' MPa':x+' MPa',
 explain:'用假設初始值乘上（1 − 降幅）練習換算。這個初始值並非論文量測值，也沒有重新執行最佳化。',
 prompt:'兩組降幅上限不同，能否說差別只來自施力方向？',choices:['可以，兩者都是植牙','不行，施力點與大小也變了'],ok:1,why:'一次只改變一個條件，才比較容易辨別它的影響。'},
 jaw:{
 title:'下顎重建',method:'林教授研究 · 2022 · 體外試驗與有限元素分析',q:'下顎缺了一段，重建板要怎麼跨過缺口？',
 protocol:'研究團隊用人工下顎骨比較傳統重建板和自製 3D 列印鈦合金重建板，再用電腦模擬三組肌肉拉力。論文也探討板長與厚度的影響。',
 options:['傳統重建板','自製重建板'],metric:'研究結果｜定性比較',headline:['對照設計','骨板應力與骨應變表現較佳'],
 findings:['研究以傳統重建板作為對照，分開觀察金屬板承受的應力和骨頭的應變。','在該研究條件下，自製板的力學表現較佳。因子分析也指出，長度與厚度會影響應力。'],
 limit:'以可核對的公開摘要呈現定性結論。示意圖以跨距與粗細區別構造，未重建論文原始板型或骨移植段。不能將全部差別歸因於列印製程。',
 refs:[['Lin 等，Journal of Oral and Maxillofacial Surgery（2022）',pm(34968419)]],
 ex:'獨立教學模型｜矩形梁厚度',slider:['假設厚度',2,5,.5,3,'mm'],
 calc:(i,x)=>'相對抗彎剛性 '+(x**3/8).toFixed(2)+' 倍',
 explain:'另取等寬、同材質的矩形梁，以 2 mm 為基準。抗彎剛性 EI 與厚度三次方成正比。此練習不代表上方兩種板型的量測結果。',
 prompt:'光看自製板的表現，可以證明所有 3D 列印板都比較好嗎？',choices:['不能，板型及尺寸也有影響','可以，只看製造方式即可'],ok:0,why:'要比較製程，還要控制材料、幾何、載重與固定條件。'},
 wrist:{
 title:'舟狀骨骨折',method:'林教授研究 · 2020 · 八對前臂標本',q:'同樣一支骨釘，放在中央和偏心有差嗎？',
 protocol:'研究在配對標本的手腕舟狀骨建立腰部水平斜型骨折，從掌側置入骨釘，逐步增加負載，觀察勁度與失效負荷。',
 options:['中央置釘','偏心置釘'],metric:'勁度中位數（N/mm）',values:[74.10,29.39],
 findings:['中央組的勁度較高。研究以位移達 2 mm 作為測試終點，中央組失效負荷中位數為 54.14 N。','偏心組的勁度較低，失效負荷中位數為 26.22 N。'],
 limit:'此處顯示特定骨折模型的組別中位數。勁度來自負荷與位移曲線的線性區段，不能外推到失效點。示意圖呈現骨釘相對位置，未重建實際骨折切面。',
 refs:[['Lin 等，Applied Sciences（2020）｜全文及原始試驗圖','https://www.mdpi.com/2076-3417/10/23/8592']],
 ex:'線性試算｜相同位移增量需要多少力？',slider:['假設位移增量',.02,.2,.02,.1,'mm'],
 calc:(i,x)=>(x*[74.1,29.39][i]).toFixed(2)+' N',
 explain:'僅就線性區間，力的增量 ≈ 勁度 × 位移增量。切換置釘位置，比較同一位移增量需要的力。',
 prompt:'可以直接用勁度乘以 2 mm 預測實際失效負荷嗎？',choices:['可以，曲線一定是直線','不行，失效前可能已離開線性區'],ok:1,why:'勁度描述線性區段的斜率，失效負荷取自試驗終點，兩者回答不同問題。'}
}
const names=Object.keys(cases),state=names.map(k=>({i:0,x:cases[k].slider[4],answer:-1,notes:''}))
let id,c,s
function buttons(container,items,cb){
 $(container).replaceChildren(...items.map((t,i)=>{
  const b=document.createElement('button');b.textContent=t;b.onclick=()=>cb(i);return b
 }))
}
function mark(k,n){Array.from($(k).children).forEach((b,i)=>b.setAttribute('aria-pressed',i===n))}
function calculate(){
 $('variable').textContent=c.slider[0]+'　'+s.x+' '+c.slider[5]
 $('answer').textContent=c.calc(s.i,s.x)
}
function change(i){
 s.i=i;mark('variants',i);show(id,i)
 $('caption').textContent=c.options[i]
 $('finding').textContent=c.findings[i]
 $('chart').replaceChildren()
 if(c.values)c.values.forEach((v,k)=>{
  const r=document.createElement('div');r.className='barline'+(i===k?' on':'')
  r.innerHTML='<span>'+c.options[k]+'</span><span class="track"><i style="width:'+100*v/Math.max(...c.values)+'%"></i></span><span>'+(id==='spine'?v:v.toFixed(2))+'</span>'
  $('chart').append(r)
 })
 else $('chart').innerHTML='<strong>'+c.headline[i]+'</strong>'
 calculate()
}
function answer(j){
 s.answer=j;mark('choices',j)
 $('feedback').textContent=j===-1?'':(j===c.ok?'答對了！':'再想一想。')+c.why
 $('progress').textContent='已答對 '+state.filter((a,k)=>a.answer===cases[names[k]].ok).length+' / 5'
}
function open(){
 id=names.includes(location.hash.slice(1))?location.hash.slice(1):names[0]
 const n=names.indexOf(id);c=cases[id];s=state[n];mark('cases',n)
 if(document.getElementById('studyLink'))document.getElementById('studyLink').href='learn.html?topic='+(({tibia:'plate',spine:'cage',teeth:'tooth',jaw:'fea',wrist:'wrist'})[id])
 for(const [k,v] of Object.entries({serial:'0'+(n+1)+'  /  05　'+c.title,method:c.method,question:c.q,protocol:c.protocol,metric:c.metric,limits:c.limit,experiment:c.ex,explain:c.explain,prompt:c.prompt}))$(k).textContent=v
 buttons('variants',c.options,change);buttons('choices',c.choices,answer)
 $('refs').replaceChildren(...c.refs.map(([name,href])=>{let a=document.createElement('a');a.href=href;a.textContent=name+' ↗';a.target='_blank';a.rel='noopener';return a}))
 $('work').innerHTML='<label for="trial" id="variable"></label><input id="trial" type="range">'
 const [,min,max,step]=c.slider
 Object.assign($('trial'),{min,max,step,value:s.x})
 $('trial').oninput=e=>{s.x=+e.target.value;calculate()}
 $('notes').value=s.notes
 document.querySelector('details').open=false
 change(s.i);answer(s.answer)
}
$('notes').oninput=e=>s.notes=e.target.value
$('save').onclick=()=>{
 const sections=names.map((key,n)=>{
  const a=state[n],d=cases[key]
  return [d.title+'｜'+d.q,d.method,'目前配置　'+d.options[a.i],d.findings[a.i],d.limit,
   '教學試算　'+d.slider[0]+' '+a.x+' '+d.slider[5]+' → '+d.calc(a.i,a.x),d.explain,d.prompt,
   '我的回答　'+(a.answer<0?'尚未作答':d.choices[a.answer]+(a.answer===d.ok?'（正確）':'（再想想）')),
   '我的觀察　'+a.notes,...d.refs.map(r=>r.join('　'))].join('\r\n')
 })
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeffBIA Academy V6.0　研究學習紀錄　'+$('progress').textContent+'\r\n\r\n'+sections.join('\r\n\r\n')],{type:'text/plain;charset=utf-8'}))
 a.download='BIA-Research.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
$('next').onclick=()=>{location.hash=names[(names.indexOf(id)+1)%5];$('cases').scrollIntoView()}
buttons('cases',names.map(k=>cases[k].title),i=>location.hash=names[i])
window.addEventListener('hashchange',open);open()
})()
