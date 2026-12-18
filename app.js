const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const data=[
['Mercúrio','O menor planeta do Sistema Solar completa uma volta ao redor do Sol em apenas 88 dias.',4879,3.7,1407.6,5429],
['Vênus','Sob uma camada de nuvens densas, Vênus guarda a superfície mais quente entre os oito planetas.',12104,8.9,5832.5,5243],
['Terra','Oceanos cobrem a maior parte do nosso planeta, o único onde já encontramos vida.',12756,9.8,23.9,5514],
['Marte','O ferro oxidado na poeira dá ao planeta vermelho sua cor característica.',6792,3.7,24.6,3934],
['Júpiter','O maior planeta do Sistema Solar abriga uma tempestade colossal, a Grande Mancha Vermelha.',142984,23.1,9.9,1326],
['Saturno','O sexto planeta a partir do Sol, famoso por seus anéis formados por bilhões de partículas de gelo e rocha.',120536,9,10.7,687],
['Urano','Com o eixo quase deitado em relação à sua órbita, Urano atravessa estações que duram décadas.',51118,8.7,17.2,1270],
['Netuno','Ventos supersônicos atravessam a atmosfera azul do planeta mais distante do Sol.',49528,11,16.1,1638]]
const labels=['Diâmetro equatorial','Gravidade','Tempo de rotação','Densidade média'],units=[' km',' m/s²',' h',' kg/m³']
const val=(i,k)=>'<b>'+data[i][k+2].toLocaleString('pt-BR')+units[k]+'</b>'
const pic=i=>'<img alt="" src="'+i+'.webp">'
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches
let current=5,paused=reducedMotion
const dock=$('#planets')
dock.innerHTML=data.map(([n],i)=>'<button><i>'+pic(i)+'</i>'+n+'</button>').join('')
function select(i){
 const dest=(i+8)%8
 if(window.travelTo&&dest!==current&&!reducedMotion)return window.travelTo(dest)
 displayWorld(i)
}
function displayWorld(i){
 current=(i+8)%8
 const [name,desc]=data[current]
 $('h1').textContent=name
 $('#summary').textContent=desc
 $('#kind').textContent=current<4?'Planeta rochoso':current<6?'Gigante gasoso':'Gigante gelado'
 window.focusWorld?.(current)
 all('#planets button').forEach((b,j)=>{b.classList.toggle('active',j===current);b.setAttribute('aria-pressed',j===current)})
 center()
}
function center(){let b=dock.children[current];dock.scrollLeft=b.offsetLeft-dock.offsetLeft+(b.offsetWidth-dock.clientWidth)/2}
all('#planets button').forEach((b,i)=>b.onclick=()=>select(i))
$('#prev').onclick=()=>select(current-1)
$('#next').onclick=()=>select(current+1)
document.onkeydown=e=>{if(!$('dialog').open&&!$('#explore').hidden&&['ArrowLeft','ArrowRight'].includes(e.key))select(current+(e.key==='ArrowLeft'?-1:1))}
$('#details').onclick=()=>{
 $('#info').innerHTML='<h2>'+data[current][0]+'</h2><p>'+data[current][1]+'</p>'+labels.map((l,k)=>'<div class="row"><span>'+l+'</span>'+val(current,k)+'</div>').join('')
 $('dialog').showModal()
}
$('#close').onclick=()=>$('dialog').close()
$('dialog').onclick=e=>{if(e.target===$('dialog'))$('dialog').close()}
function view(i){
 all('section').forEach((s,j)=>s.hidden=i!==j)
 all('nav button:nth-child(-n+3)').forEach((b,j)=>b.classList.toggle('active',i===j))
 if(i===0)center()
 if(i===2)compare()
 window.scrollTo(0,0)
}
all('nav button:nth-child(-n+3)').forEach((b,i)=>b.onclick=()=>view(i))
$('.brand').onclick=()=>{view(0);select(5)}
function compare(){
 $('#pair').innerHTML=[current,current===2?5:2].map((v,i)=>'<label><img alt=""><select aria-label="Planeta '+(i+1)+'">'+data.map(([n],j)=>'<option value="'+j+'" '+(j===v?'selected':'')+'>'+n+'</option>').join('')+'</select></label>').join('')
 function update(){
 let [a,b]=all('#pair select').map(s=>{s.previousSibling.src=s.value+'.webp';return +s.value})
 $('#table').innerHTML=labels.map((l,k)=>'<div class="row">'+val(a,k)+'<span>'+l+'</span>'+val(b,k)+'</div>').join('')
 }
 $('#pair').onchange=update;update()
}
const orbs=data.map(([name],i)=>{
 const size=16+i*12
 $('#orbits').insertAdjacentHTML('beforeend','<div class="track" style="width:'+size+'%;height:'+size+'%"></div><button class="planet" title="'+name+'" aria-label="'+name+'">'+pic(i)+'</button>')
 const b=$('#orbits').lastChild
 b.onclick=()=>{view(0);select(i)}
 return b
})
let t=0,last=0
function move(now){
 if(!$('#map').hidden){
 if(!paused)t+=Math.min(50,now-last)*.001
 orbs.forEach((b,i)=>{
 const angle=i*2.4-t/(3+1.6*i),r=8+i*6
 b.style.left=50+r*Math.cos(angle)+'%'
 b.style.top=50+r*Math.sin(angle)+'%'
 })
 }
 last=now;requestAnimationFrame(move)
}
function pauseText(){$('#pause').textContent=paused?'Iniciar movimento':'Pausar movimento'}
$('#pause').onclick=()=>{paused=!paused;pauseText()}
pauseText();move(0)
let audio,volume,on=false
$('#sound').onclick=()=>{
 if(!audio){
 audio=new AudioContext();volume=audio.createGain();volume.gain.value=0;volume.connect(audio.destination)
 ;[73.42,110,146.83,147.06,220.2,277.18].forEach((f,i)=>{
 let osc=audio.createOscillator(),gain=audio.createGain()
 osc.frequency.value=f;gain.gain.value=.045/(1+i*.45)
 osc.connect(gain).connect(volume);osc.start()
 })
 }
 audio.resume();on=!on;volume.gain.setTargetAtTime(on?1:0,audio.currentTime,.18)
 $('#sound').setAttribute('aria-pressed',on)
}
if(!document.fullscreenEnabled)$('#full').remove()
else $('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
function stars(){
 const c=$('#stars'),ctx=c.getContext('2d'),w=c.width=innerWidth*2,h=c.height=innerHeight*2
 for(let i=0;i<w*h/2200;i++){
 let x=Math.random()*w,y=Math.random()*h,r=.4+Math.random()**5*1.9
 ctx.fillStyle='rgba(209,228,255,'+(.12+Math.random()*.6)+')'
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
 }
}
window.onresize=()=>{stars();center()}
stars();select(5);view(0)
