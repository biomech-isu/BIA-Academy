document.querySelector('#menu').onclick=function(){this.setAttribute('aria-expanded',document.querySelector('nav').classList.toggle('open'))}
if(document.getElementById('force')){
 const get=id=>document.getElementById(id),f=get('force'),d=get('distance')
 function update(){
 const x=38+d.value*8
 get('book').setAttribute('transform','translate('+x+' 0)')
 get('dim').setAttribute('d','M38 101v12m0 -6H'+x+'m0 -6v12')
 get('weight').textContent=f.value+' 牛頓'
 get('lengthValue').textContent=d.value+' 公分'
 get('result').textContent='力矩 '+(f.value*d.value/100).toFixed(2)+' 牛頓公尺'
 }
 f.oninput=d.oninput=update
 get('reset').onclick=()=>{f.value=10;d.value=15;update()}
 update()
}