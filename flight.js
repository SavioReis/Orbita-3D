(()=>{
const stage=$('#flight'),c=stage.querySelector('canvas'),g=c.getContext('2d'),planet=$('#space'),title=stage.querySelector('strong'),skip=stage.querySelector('button')
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>{x=clamp(x);return x*x*x*(10+x*(6*x-15))}
const points=Array.from({length:610},()=>{
 let a=Math.random()*6.283185,r=.014+Math.random()**2*.82
 return [Math.cos(a)*r,Math.sin(a)*r,Math.random(),Math.random(),Math.random()]
})
const hues=['#ecdcd0','#ffad55','#70caff','#ff885e','#ffc597','#ffdb9c','#81ffed','#658fff']
const glowCache=new Map()
let active=false,handle,finish,fx
function whoosh(){
 if(!audio||!on)return
 const now=audio.currentTime
 fx=audio.createGain();fx.connect(volume)
 const buf=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),arr=buf.getChannelData(0)
 for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1
 let source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
 source.buffer=buf;filter.type='lowpass';filter.frequency.setValueAtTime(130,now)
 filter.frequency.exponentialRampToValueAtTime(4500,now+1.85);filter.frequency.exponentialRampToValueAtTime(80,now+3.25)
 gain.gain.setValueAtTime(.001,now);gain.gain.exponentialRampToValueAtTime(.23,now+1.6);gain.gain.exponentialRampToValueAtTime(.001,now+3.5)
 source.connect(filter).connect(gain).connect(fx);source.start()
 for(let hz of [44,66,88]){
 let o=audio.createOscillator(),a=audio.createGain()
 o.frequency.setValueAtTime(hz,now);o.frequency.exponentialRampToValueAtTime(hz*2.6,now+1.65);o.frequency.exponentialRampToValueAtTime(hz*.66,now+2.5)
 a.gain.setValueAtTime(.001,now);a.gain.linearRampToValueAtTime(.043,now+1.6);a.gain.exponentialRampToValueAtTime(.001,now+3.65)
 o.connect(a).connect(fx);o.start();o.stop(now+3.7)
 }
}
function flare(x,y,r,color,alpha,flat){
 if(alpha<.001)return
 g.save();g.translate(x,y);g.scale(1,flat);g.globalAlpha=clamp(alpha)
 const warm=parseInt(color.slice(1,3),16)>parseInt(color.slice(-2),16)
 const key=warm?'#ffc694':color==='#184679'?color:'#a8dbff'
 let sprite=glowCache.get(key)
 if(!sprite){
 sprite=document.createElement('canvas');sprite.width=sprite.height=384
 const layer=sprite.getContext('2d')
 let grad=layer.createRadialGradient(192,192,0,192,192,192);color=key
 grad.addColorStop(0,'white');grad.addColorStop(.06,color);grad.addColorStop(.28,color+'62');grad.addColorStop(1,color+'00')
 layer.fillStyle=grad;layer.fillRect(0,0,384,384);glowCache.set(key,sprite)
 }
 g.drawImage(sprite,-r,-r,r*2,r*2);g.restore()
}
$('#travel').onclick=()=>select(current+1)
window.travelTo=dest=>{
 if(active)return
 active=true;window.transit=true
 const from=current,start=performance.now(),focus=document.activeElement
 let changed=false,progress=0,previous=start,ready=false
 ultra.request(dest).catch(()=>{}).finally(()=>ready=true)
 const colors=hues.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)))
 stage.hidden=false;stage.style.opacity=0;title.textContent=data[dest][0]
 skip.focus({preventScroll:true});$('main').inert=true;$('header').inert=true
 whoosh()
 const finishTravel=()=>{
  cancelAnimationFrame(handle)
  if(!changed)displayWorld(dest)
  if(fx){fx.gain.setTargetAtTime(0,audio.currentTime,.04);let old=fx;setTimeout(()=>old.disconnect(),250);fx=null}
  stage.hidden=true;active=false;window.transit=false;$('main').inert=false;$('header').inert=false
  focus?.focus({preventScroll:true});center()
 }
 skip.onclick=finish=finishTravel
 function frame(now){
 const delta=Math.min(750,now-previous);previous=now
 progress=Math.min(ready||now-start>4500?1:.42,progress+delta/4300)
 const t=progress
 if(t>=1){finishTravel();return}
 if(t>.43&&!changed){displayWorld(dest);window.transit="capture";changed=true}
 const W=innerWidth,H=innerHeight,D=Math.hypot(W,H),ratio=Math.min(devicePixelRatio,1280/W,900/H)
 if(c.width!==Math.round(W*ratio)||c.height!==Math.round(H*ratio)){c.width=Math.round(W*ratio);c.height=Math.round(H*ratio)}
 g.setTransform(ratio,0,0,ratio,0,0)
 const boost=ease((t-.12)/.27)*(1-ease((t-.48)/.25)),exit=ease((t-.47)/.44)
 const x=W*(.5+.09*Math.sin(t*6)*boost),y=H*(.48+.044*Math.sin(t*8)*boost)
 const mix=ease((t-.3)/.4)
 const hue='#'+colors[from].map((ch,j)=>Math.round(ch+(colors[dest][j]-ch)*mix).toString(16).padStart(2,'0')).join('')
 stage.style.opacity=ease(t/.135)*(1-ease((t-.83)/.17))
 title.style.opacity=ease((t-.57)/.12)*(1-ease((t-.84)/.1))
 g.fillStyle='#02050d';g.fillRect(0,0,W,H)
 g.globalCompositeOperation='lighter'
 flare(x,y,D*.78,'#184679',.16+.29*boost,.8)
 flare(x,y,D*.45,hue,.09+.26*boost,.7)
 g.save();g.translate(x,y);g.rotate(.15*Math.sin(t*6))
 const travel=.16*t+1.35*ease((t-.1)/.67)
 for(let [a,b,z,size,k] of points){
  const depth=(z-travel+4)%1+.007,dist=D*.42/depth
  let px=a*dist,py=b*dist
  if(Math.abs(px)>W||Math.abs(py)>H)continue
  let tail=depth/(depth+.002+boost*(.14+.42*k))
  g.globalAlpha=clamp((1-depth)*3)*(.2+.76*size)
  g.strokeStyle=k>.86?hue:k>.53?'#b0f4ff':k>.34?'#749aff':'#ffffff'
  g.lineWidth=.4+size*size*(.85+boost*2.4)
  g.beginPath();g.moveTo(px*tail,py*tail);g.lineTo(px+0.45,py+.45);g.stroke()
 }
 g.restore()
 const flash=Math.exp(-(((t-.51)/.052)**2))
 flare(x,y,D*(.07+.23*flash),'#b9ecff',boost*.53,.92)
 flare(x,y,D*.77,hue,.39*boost,.014+.05*flash)
 g.globalCompositeOperation='source-over'
 const box=planet.getBoundingClientRect(),cx=box.left+box.width*.5,cy=box.top+box.height*(W<=760?.43:.46)
 if(t<.36||t>.50&&window.transit!=="capture"){
  let depart=ease(t/.38),out=t<.36
  let mag=out?1+.72*depart**2:.015+.985*exit
  let ax=out?cx-W*depart*.84:x+(cx-x)*exit
  let ay=out?cy+H*depart*.16:y+(cy-y)*exit
  g.save();g.translate(ax,ay);g.scale(mag,mag)
  g.globalAlpha=out?1-ease((t-.14)/.21):ease((t-.50)/.15)
  g.drawImage(planet,box.left-cx,box.top-cy,box.width,box.height)
  g.restore()
  if(!out){
   g.globalCompositeOperation='lighter'
   let radius=Math.min(box.width*.246,box.height*.365)*mag
   flare(ax-radius*.83,ay-radius*.55,W*.28,hue,.84*Math.sin(exit*Math.PI),.05)
   g.globalCompositeOperation='source-over'
  }
 }
 let bar=H*.092*ease(t/.17)*(1-ease((t-.8)/.2))
 g.fillStyle='black';g.fillRect(0,0,W,bar);g.fillRect(0,H-bar,W,bar)
 handle=requestAnimationFrame(frame)
 }
 handle=requestAnimationFrame(frame)
}
window.addEventListener('keydown',e=>{if(active){if(e.key==='Escape')finish();e.stopImmediatePropagation()}},true)
})()
