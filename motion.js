// Planar rigid segment rotations in the sagittal plane of the 3D teaching model.
function jointPose(id,deg,length,force){
 const a=deg*Math.PI/180
 function joint([,y,z],b,[,Y,Z]=[0,y,z]){
  const c=Math.cos(b),s=Math.sin(b)
  const vector=([i,j,k])=>[i,c*j-s*k,s*j+c*k]
  return {vector,move:([x,h,d])=>[x,Y+c*(h-y)-s*(d-z),Z+s*(h-y)+c*(d-z)]}
 }
 const ankle=[0,-2.49,.01],knee=[0,-1.31,.03],hip=[0,-.155,.022],waist=[0,.08,-.15],elbow=[0,.59,-.13],jaw=[0,2.28,.035]
 const shin=joint(ankle,.4*a),thigh=joint(knee,-.6*a,shin.move(knee)),body=joint(hip,.21*a,thigh.move(hip))
 const back=joint(waist,a),arm=joint(elbow,-a),chin=joint(jaw,a)
 function transform(b){
  const g=b.g
  if(id===9){
   if(g===11||g===10&&b.p[1]<-2.49)return
   if(g===9||g===10)return shin
   if(g===12)return thigh
   return body
  }
  if(id===6&&g<8)return back
  if(id===5&&(g===5||g===7))return arm
  if(id===1&&g===1)return chin
 }
 const load=id===9?[0,-2.69,.14]:id===6?back.move([0,.08+length*.032,-.15]):id===5?arm.move([0,.59-length*.032,-.13]):[0,2.17,.035+length*.025]
 return {id,load,force,transform,pivot:id===9?shin.move(knee):id===6?waist:id===5?elbow:jaw,
 target:id===9?[0,-1.18,.02]:id===6?[0,1,.62]:id===5?[0,.51,.43]:[0,2.30,.07]}
}
function motionLab(change){
 const $=id=>document.getElementById(id),rad=Math.PI/180
 const lessons={
  9:['落地時，多花一點時間停下來呢？','膝屈曲示意',85,55,['身體質量','kg',30,90,5,50],['減速時間','秒',.08,.4,.01,.2],
  '平均地面反作用力','N',(a,m,t)=>m*(9.8+2/t),
  '把時間從 0.20 秒調到 0.10 秒。向上的平均合力變成兩倍，為什麼地面反作用力沒有？',
  '假設雙腳著地時向下速度為 2 m/s，最後停住。雙腳合計的平均地面反作用力還要包含體重。角度只示範姿勢，無法單靠彎曲角度推算減速時間或膝關節內力。',
  'R = mg + mΔv / Δt　｜　g = 9.8 m/s²，Δv = 2 m/s。取向上為正，R 是整段減速的平均值。'],
  6:['身體前彎時，腰背為何更費力？','軀幹前傾',60,30,['上半身質量','kg',15,50,1,30],['支點到重心','cm',15,45,1,30],
  '腰薦部重力矩','N·m',(a,m,l)=>m*9.8*l/100*Math.sin(a*rad),
  '固定質量和距離，從直立慢慢前彎。什麼時候重心離支點的水平距離最遠？',
  '把上半身視為繞腰薦部轉動的剛體。前彎使重力的力臂變長，維持姿勢時背肌要提供反向力矩。模型未計算各椎節運動、肌力或椎間盤壓力。',
  'M = mgL sin θ　｜　θ 從直立算起，L 是支點到重心的距離（公尺），水平力臂為 L sin θ。'],
  5:['手上同一本書，哪個角度最費力？','手肘屈曲',130,90,['物品重量','N',5,50,5,10],['手肘到物品','cm',15,40,1,30],
  '單側手肘外力矩','N·m',(a,f,l)=>f*l/100*Math.sin(a*rad),
  '比較 60°、90° 和 120°。哪兩個角度的力矩相同？',
  '想像上臂垂直，手握物品並停在不同角度。前臂水平時，物品重力的力臂最長。這裡只算單側物品的作用，忽略前臂自重和加速度。',
  'M = FL sin θ　｜　θ 從前臂自然下垂算起，F 是物品重量（牛頓），L 是肘到物品的距離（公尺）。'],
  1:['咬同樣的食物，前牙和後牙差在哪？','下顎張開',24,12,['閉口肌合力','N',50,400,10,200],['咬點力臂','cm',4,10,1,6],
  '閉口接觸時的估計咬力','N',(a,f,d)=>f*3/d,
  '把咬點力臂從 8 公分縮短到 4 公分，模擬從前牙移向後牙。咬力變成幾倍？',
  '箭頭標示閉口時食物對下顎的反力。下顎開合只示範旋轉，真實顳顎關節還會滑動。數值預測閉口咬住食物時的靜力平衡，張口時沒有實際接觸力。',
  'F咬 × d咬 = F肌 × 3 cm　｜　假設肌力臂固定為 3 公分，忽略下顎自重。兩個力臂均為支點到力作用線的垂直距離。']
 }
 let id=0,raf=0,pose=null
 function stop(){cancelAnimationFrame(raf);raf=0;$('play').textContent='▶ 播放'}
 function update(){
  const l=lessons[id],a=+$('bend').value,x=+$('varA').value,y=+$('varB').value
  pose=jointPose(id,a,y,id===9?l[8](a,x,y):id===6?x*9.8:id===1?l[8](a,x,y):x)
  $('degrees').textContent=a+'°'
  $('valueA').textContent=x+' '+l[4][1]
  $('valueB').textContent=(id===9?y.toFixed(2):y)+' '+l[5][1]
  $('answer').textContent=l[8](a,x,y).toFixed(id===9?0:2)+' '+l[7]
  $('extra').textContent=id===9?'平均合力 '+Math.round(x*2/y)+' N　＋　體重 '+Math.round(x*9.8)+' N':id===1?(a?'張口中，數值為閉口預測':'閉口位置，假設咬住食物'):'水平力臂 '+(y*Math.sin(a*rad)).toFixed(1)+' cm'
  change(id,false)
 }
 function open(n){
  stop();id=n;pose=null
  document.querySelectorAll('[data-joint]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.joint===id))
  $('lesson').hidden=$('player').hidden=!id
  $('inspector').hidden=$('layers').hidden=$('blend').hidden=$('wire').hidden=$('labels').hidden=!!id
  $('fold').open=false
  if(!id){change(0,true);return}
  const l=lessons[id]
  $('question').textContent=l[0];$('moveName').textContent=l[1]
  $('bend').max=l[2];$('bend').value=l[3]
  for(let [k,[title,unit,min,max,step,value]] of [['A',l[4]],['B',l[5]]]){
   $('name'+k).textContent=title
   Object.assign($('var'+k),{min,max,step,value})
  }
  $('metric').textContent=l[6];$('tryIt').textContent=l[9];$('notes').textContent=l[10];$('math').textContent=l[11]
  update();change(id,true)
 }
 for(let b of document.querySelectorAll('[data-joint]'))b.onclick=()=>open(+b.dataset.joint)
 $('bend').oninput=()=>{stop();update()}
 $('varA').oninput=$('varB').oninput=update
 $('restore').onclick=()=>open(id)
 $('play').onclick=()=>{
  if(raf){stop();return}
  const max=lessons[id][2],start=performance.now(),phase=Math.acos(1-2*$('bend').value/max)
  function step(t){
   if(t-start>=4800){$('bend').value=Math.round(max*(1-Math.cos(phase))/2);update();stop();return}
   $('bend').value=Math.round(max*(1-Math.cos(phase+2*Math.PI*(t-start)/4800))/2)
   update();raf=requestAnimationFrame(step)
  }
  $('play').textContent='Ⅱ 暫停';raf=requestAnimationFrame(step)
 }
 return {open,get pose(){return pose}}
}

// Illustrative force lines, displayed only in the sagittal view.
function drawForces(ctx,project,pose,w,h){
 const [x,y]=project(pose.pivot),[X,Y]=project(pose.load)
 const knee=pose.id===9,jaw=pose.id===1
 const color='#ffe18d',blue='#6af9fc'
 ctx.save();ctx.lineWidth=2;ctx.lineCap='round'
 function stroke(c,...path){
  ctx.strokeStyle=c;ctx.beginPath()
  path.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b))
  ctx.stroke()
 }
 if(!knee){
  ctx.setLineDash([4,4]);stroke(blue,[x,y],[X,y],[X,Y]);ctx.setLineDash([])
 }
 const end=Y+(knee?-1:1)*(34+Math.min(46,pose.force/(knee?50:3)))
 stroke(color,[X,Y],[X,end])
 const dy=knee?8:-8
 stroke(color,[X-5,end+dy],[X,end],[X+5,end+dy])
 ctx.fillStyle=color;ctx.beginPath();ctx.arc(X,Y,4,0,Math.PI*2);ctx.fill()
 const title=knee?'地面反力':jaw?'閉口咬點':'重力'
 ctx.font='bold 13px sans-serif'
 const size=ctx.measureText(title).width+12
 const tx=X+size+10<w?X+9:X-size-9,ty=Math.min(h-15,Math.max(15,end))
 if(X>0&&X<w&&end>0&&end<h){
  ctx.fillStyle='#09203fe0';ctx.fillRect(tx,ty-12,size,23)
  ctx.fillStyle=color;ctx.fillText(title,tx+6,ty+5)
 }
 ctx.restore()
}
