(()=>{
const scene=$('#voyage'),canvas=$('#universe'),g=canvas.getContext('2d'),v=visuals(g),dest=$('#destination'),guide=$('#guide'),report=$('#report')
const names=[...data.map(p=>p[0]),'Sol','Buraco negro','Lua','Estação Aurora','Andrômeda','Galáxia do Triângulo','Satélite Íris'],route=[8,0,1,2,11,10,3,14,4,5,6,7,12,13,9],keys=new Set()
const limit=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=x=>{x=limit(x,0,1);return x*x*(3-2*x)}
let film,stopped,index,body,elapsed,clock,last,frameId,scoreboard,muted,voice,scanning,low,alt,travel,next,handle,original,drag,ref,px,py,viewX,viewY,distance,slide,drive,force,fade,saved,heading,tilt
const length=10,opening=5
dest.innerHTML=route.map(i=>'<option value="'+i+'">'+names[i]+'</option>').join('')
const fx=frontier(g,v),ground=document.createElement('canvas'),layer=ground.getContext('2d'),terrain=frontier(layer,visuals(layer))
let density=1,slow=0,free=false,landing=0,surfaceTime=0,moveTo=null,location3=[0,0,0],targetId=5
const bodies=[
 [-5,0,0,.4],[-3,1,4,.68],[2,0,6,.82],[8,0,3,.59],[13,1,-3,1.85],[17,0,7,1.56],[-14,0,9,1.2],[-21,2,-6,1.17],[0,0,0,2.05],[65,-6,-35,3.1],[3.5,.42,6,.235],[2.1,.6,7.08,.13],[-65,7,-46,20],[46,5,-82,24],[12,-3,15,.52]]
const localAsset=i=>i===10?11:i
function preload(i){
 if(i<=8||i===10)ultra.request(localAsset(i)).catch(()=>{})
}
function approach(i){
 const [x,y,z,r]=bodies[i]
 return [x,y,z+r*(i>=12&&i<14?1.72:4.8)]
}
function navigate(i){
 targetId=i;dest.value=i;preload(i)
 moveTo={start:location3.slice(),end:approach(i),u:0,heading:Math.atan2(Math.sin(heading),Math.cos(heading)),tilt}
 report.hidden=true;scanning=false;$('#radar').setAttribute('aria-pressed','false')
 scoreboard?.warp();speak('Rota para '+names[i])
}
function toggleFree(){
 if(travel>=0||film)return
 free=!free;scene.classList.toggle('free',free)
 $('#free').setAttribute('aria-pressed',free);$('#free').textContent=free?'Voltar à órbita':'Voo livre'
 moveTo=null;centerShip()
 if(free){
 location3=approach(body);targetId=body;low=false;landing=0;scanning=false;report.hidden=true
 $('#radar').setAttribute('aria-pressed','false')
 $('#lock').textContent='Aproximar';guide.textContent='Escolha um destino ou pilote com W, A, S e D'
 }else{
 $('#lock').textContent='Centralizar';setWorld(targetId)
 }
}
$('#free').onclick=toggleFree
function drawFree(w,h,dt,side){
 const M=Math.min(w,h),f=M*.84
 if(moveTo){
 let m=moveTo;m.u+=Math.min(.42,dt)/5
 let p=ease(m.u),bend=Math.sin(Math.PI*p)
 heading=m.heading*(1-p);tilt=m.tilt*(1-p)
 location3=m.start.map((x,i)=>x+(m.end[i]-x)*p+(i===1?bend*Math.min(5,Math.hypot(...m.start.map((v,j)=>v-m.end[j]))*.13):0))
 if(m.u>=1){moveTo=null;scoreboard?.ping()}
 }
 const ca=Math.cos(heading),sa=Math.sin(heading),sb=Math.sin(tilt),cb=Math.cos(tilt)
 if(!moveTo){
 const speed=Math.min(.12,dt)*(keys.has('ShiftLeft')?22:4)
 location3[0]+=speed*(drive*sa*cb+side*ca);location3[1]+=speed*drive*sb
 location3[2]+=speed*(-drive*ca*cb+side*sa)
 }
 v.field(w,h,clock,heading,tilt,location3[2])
 if(!moveTo){
 for(let i=0;i<bodies.length;i++){
 if(i===12||i===13)continue
 const [x,y,z,r]=bodies[i],d=Math.hypot(location3[0]-x,location3[1]-y,location3[2]-z)
 if(d>0&&d<r*1.09)location3=location3.map((p,j)=>bodies[i][j]+(p-bodies[i][j])*r*1.09/d)
 }
 }
 const [u,j,k]=location3
 const visible=bodies.map(([x,y,z,r],i)=>{
 const X=x-u,Y=y-j,Z=k-z,q=X*sa+Z*ca,depth=q*cb+Y*sb
 return {i,depth,x:w/2+f*(X*ca-Z*sa)/depth,y:h*.47+f*(Y*cb-q*sb)/depth,r:f*r/depth,dist:Math.hypot(X,Y,Z)}
 }).sort((a,b)=>b.depth-a.depth)
 let closest=visible.reduce((a,b)=>a.dist/bodies[a.i][3]<b.dist/bodies[b.i][3]?a:b)
 if(!moveTo&&!scanning&&(Math.abs(drive)>.05||side)&&closest.i!==targetId){targetId=closest.i;dest.value=targetId}
 let labels=[]
 for(let o of visible){
 const {i,x,y,r,depth}=o
 if(depth<.04||x< -3*r||x>w+3*r||y< -2*r||y>h+2*r)continue
 g.save();g.translate(x,y)
 const R=Math.min(r,M*1.8)
 if(i===12||i===13)fx.galaxy(i,R*2.15,R*2.15,clock,clock*.04,.48,0)
 else if(i===11||i===14)fx.station(R,clock,i===14)
 else if(i===8&&i===targetId)v.sun(R,clock)
 else if(i===8){v.glow(0,0,R*3,'#ff9328',1);g.fillStyle='#fff1ad';g.beginPath();g.arc(0,0,R,0,Math.PI*2);g.fill()}
 else if(i===9)v.hole(R,clock)
 else if((i===targetId||i===closest.i&&targetId>=12)&&R>13)paintWorld(g,localAsset(i),R,clock,scanning,.29)
 else if(i===10){g.fillStyle='#b9b5b1';g.beginPath();g.arc(0,0,R,0,Math.PI*2);g.fill()}
 else if(R>8){
 const img=portraits[i]
 if(img?.naturalWidth){if(i!==5){g.beginPath();g.arc(0,0,R*.908,0,Math.PI*2);g.clip()}else g.globalCompositeOperation='screen'
 g.drawImage(img,-R,-R,R*2,R*2)}
 else v.glow(0,0,R*2,'#80bfee',.8)
 }else v.glow(0,0,Math.max(9,R*2),'#d9f4ff',1)
 g.restore()
 if((i===targetId||scanning)&&x>15&&x<w-15&&y>25&&y<h*.81)labels.push(o)
 }
 for(let {x,y,r,i} of labels){
 g.font='14px monospace';g.textAlign='center';g.fillStyle='#03141bdd';g.fillRect(x-72,y+r+7,144,23)
 g.fillStyle=i===targetId?'#86ffdf':'white';g.fillText(names[i],x,y+r+23)
 }
 if(moveTo){guide.textContent='Em rota · '+names[targetId]}
 else guide.textContent=names[targetId]+' · '+(innerWidth<700?'Arraste para olhar':'WASD para pilotar · Shift para acelerar')
 if(v.cabin.naturalWidth)g.drawImage(v.cabin,-w*.018-viewX*w*.5,-h*.012-viewY*h*.4,w*1.036,h*1.03)
}
const portraits=Array.from({length:11},(_,i)=>{const img=new Image();if(i<8)img.src=i+'.webp';return img})

function speak(s){
 if(!voice||film||muted||!window.speechSynthesis)return
 speechSynthesis.cancel()
 const u=new SpeechSynthesisUtterance(s);u.lang='pt-BR';u.rate=.98;u.volume=.8;speechSynthesis.speak(u)
}
function clear(){
 keys.clear();force=0;drag=null
}
function centerShip(){
 viewX=viewY=slide=alt=drive=heading=tilt=0;distance=3.3;px=py=0;clear()
}
function setWorld(i){
 body=i;preload(i);landing=surfaceTime=0;dest.value=i;index=route.indexOf(i);elapsed=0;low=false;scanning=false;centerShip()
 $('#land').style.display=i>=8&&i!==10?'none':''
 $('#land').textContent=landLabel(i)
 $('#radar').setAttribute('aria-pressed','false');report.hidden=true
 guide.textContent=innerWidth<700?'Arraste para olhar e segure para voar':'Arraste para olhar • W/S para voar • A/D para deslocar'
 speak('Destino. '+names[i])
}
function landLabel(i){return i===3?'Pousar':i===10?'Crateras':i===1?'Vulcões':i>3?'Nuvens':'Superfície'}
function warp(i){
 if(travel>=0||body===i)return
 preload(i);next=i;travel=0;scanning=false;report.hidden=true;clear();scoreboard?.warp()
}
function wake(){
 scene.classList.remove('quiet');clearTimeout(handle)
 if(film&&!stopped)handle=setTimeout(()=>scene.classList.add('quiet'),2200)
}
function enter(movie){
 if(window.voyaging)return
 original=document.activeElement;window.voyaging=true;scene.hidden=false;scene.className=movie?'film':'manual'
 $('header').inert=$('main').inert=true;document.body.style.overflow='hidden'
 saved=on;if(saved)$('#sound').click()
 free=false;moveTo=null;$('#free').textContent='Voo livre';$('#free').setAttribute('aria-pressed','false');$('#lock').textContent='Centralizar'
 film=movie;stopped=false;voice=!!window.speechSynthesis;muted=false;clock=0;travel=-1;fade=0;last=performance.now()
 try{scoreboard=score();scoreboard?.ac.resume()}catch{scoreboard=null}
 $('#freeze').textContent='Pausar';$('#music').textContent='Som ligado';$('#voice').textContent=voice?'Voz ligada':'Voz indisponível';$('#voice').disabled=!voice
 setWorld(film?8:current);if(film)elapsed=-opening
 $('#leave').focus({preventScroll:true});wake();frameId=requestAnimationFrame(draw)
}
function quit(){
 if(!window.voyaging)return
 window.voyaging=false;cancelAnimationFrame(frameId);clearTimeout(handle);clear();scene.hidden=true
 window.speechSynthesis?.cancel();scoreboard?.ac.close();scoreboard=null
 $('header').inert=$('main').inert=false;document.body.style.overflow='';restoreWorld()
 if(saved)$('#sound').click()
 original?.focus({preventScroll:true})
}
$('#movie').onclick=()=>enter(true);$('#pilot').onclick=()=>enter(false)
$('#leave').onclick=quit
$('#freeze').onclick=()=>{
 stopped=!stopped;$('#freeze').textContent=stopped?'Continuar':'Pausar'
 last=performance.now();if(stopped)scoreboard?.ac.suspend();else scoreboard?.ac.resume()
 wake()
}
$('#music').onclick=()=>{
 muted=!muted;scoreboard?.mute(muted);if(muted)window.speechSynthesis?.cancel()
 $('#music').textContent=muted?'Som desligado':'Som ligado'
}
$('#voice').onclick=()=>{
 voice=!voice;$('#voice').textContent=voice?'Voz ligada':'Voz desligada'
 if(voice&&!muted)speak('Computador de bordo ativo');else window.speechSynthesis?.cancel()
}
dest.onchange=()=>{
 const i=+dest.value;if(free){navigate(i);return}
 if(stopped)$('#freeze').click()
 if(travel>=0){dest.value=next;return}
 if(i===body){centerShip();return}
 warp(i)
}
$('#lock').onclick=()=>{if(free){navigate(targetId);return}centerShip();scoreboard?.ping()}
$('#land').onclick=()=>{
 if(travel>=0)return
 low=!low;centerShip();guide.textContent=low?(body===3?'Descida em Marte':body===10?'Voo sobre as crateras':'Voo rasante'):'Retornando à órbita';$('#land').textContent=low?'Órbita':landLabel(body)
 speak(low?'Iniciando voo rasante':'Retornando à órbita')
}
$('#radar').onclick=()=>{
 if(travel>=0)return
 scanning=!scanning;report.hidden=!scanning
 $('#radar').setAttribute('aria-pressed',scanning)
 if(!scanning)return
 if(!free)centerShip();scoreboard?.ping()
 const body=free?targetId:+dest.value
 const description=body<8?data[body][1]:body===8?'Estrela central do Sistema Solar.':['Simulação de lente gravitacional.','Lua · Relevo com crateras','Estação orbital de pesquisa','Galáxia espiral · Andrômeda','Galáxia espiral · Triângulo','Satélite de observação'][body-9]
 report.innerHTML='<strong>'+names[body].toUpperCase()+'</strong><br>'+(body<8?'Diâmetro '+val(body,0)+' · Gravidade '+val(body,1):description)
 speak('Leitura concluída. '+names[body]+'. '+description)
}
for(let [id,d] of [['#boost',1],['#brake',-1]]){
 let b=$(id)
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);force=d;distance=limit(distance-d*.13,1.08,35)}
 b.onlostpointercapture=b.onpointercancel=()=>force=0
 b.onclick=e=>{if(!e.detail)distance=limit(distance-.35*d,1.08,35)}
}
scene.onmousemove=scene.ontouchstart=scene.onfocusin=wake
canvas.onpointerdown=e=>{wake();canvas.setPointerCapture(e.pointerId);drag=e}
canvas.onlostpointercapture=()=>drag=null
canvas.onpointermove=e=>{
 if(film)return
 px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5
 if(drag){
 heading-=(e.clientX-drag.clientX)*.005;tilt=limit(tilt-(e.clientY-drag.clientY)*.005,-1.45,1.45);drag=e
 }
}
canvas.onwheel=e=>{e.preventDefault();if(free&&!moveTo){
 const delta=limit(e.deltaY*.003,-1,1);location3[2]+=Math.cos(heading)*delta;location3[0]-=Math.sin(heading)*delta
 }else if(!film)distance=limit(distance*Math.exp(e.deltaY*.001),1.08,35)}
window.addEventListener('keydown',e=>{
 if(!window.voyaging)return
 e.stopImmediatePropagation();wake()
 if(e.key==='Escape')return quit()
 if(e.target===dest&&!e.code.startsWith("Key"))return
 if(film&&e.code==='Space'){e.preventDefault();if(!e.repeat)$('#freeze').click()}
 if(!film){if(e.code.startsWith("Key"))e.preventDefault();keys.add(e.code)}
},true)
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',clear)
function caption(s,w,h,y,a,size){
 g.save();g.globalAlpha=limit(a,0,1);g.textAlign='center';g.font='500 '+size+'px Arial';g.letterSpacing=size*.24+'px';g.fillStyle='white';g.shadowColor='#03080e';g.shadowBlur=16;g.fillText(s,w*.5,h*y,w*.94);g.restore()
}
function draw(now){
 if(!window.voyaging)return
 frameId=requestAnimationFrame(draw)
 if(stopped||now-last<15)return
 let dt=Math.min(.45,(now-last)*.001);last=now;clock+=dt
 if(dt>.085)slow++;else slow=Math.max(0,slow-1)
 if(slow>5&&density>.62){density*=.85;slow=0}
 const w=innerWidth,h=innerHeight,M=Math.min(w,h),d=Math.min(devicePixelRatio,3840/w,2160/h)*density
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 g.setTransform(d,0,0,d,0,0)
 if(travel>=0){
 let before=travel;travel+=dt/3.85
 if(before<.5&&travel>=.5)setWorld(next)
 if(travel>=1)travel=-1
 }
 if(travel<0)elapsed+=dt
 if(film&&elapsed>=length&&travel<0){
 if(index===route.length-1)return quit()
 warp(route[index+1])
 }
 const thrust=force+Number(keys.has('KeyW'))-Number(keys.has('KeyS')),lateral=Number(keys.has('KeyD'))-Number(keys.has('KeyA'))
 drive+=(thrust-drive)*.13
 if(!film&&!moveTo){
 heading+=dt*(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')))
 tilt=limit(tilt+dt*(Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'))),-1.45,1.45)
 let speed=Math.min(dt,.13)*2.1
 let X=slide+speed*(drive*Math.sin(heading)*Math.cos(tilt)+lateral*Math.cos(heading))
 let Y=alt+speed*drive*Math.sin(tilt)
 let Z=distance-speed*(drive*Math.cos(heading)*Math.cos(tilt)-lateral*Math.sin(heading))
 if(Math.hypot(X,Y,Z)>1.06){distance=Z;slide=X;alt=Y}
 viewX+=(px*.05-viewX)*.08;viewY+=(py*.05-viewY)*.08
 }
 scoreboard?.update(travel>=0?1:Math.abs(drive))
 if(free){drawFree(w,h,dt,lateral);return}
 const inTunnel=travel>.26&&travel<.74;const step=ease(elapsed/length),a=film?step*1.4:heading+viewX,b=film?.08*Math.cos(clock*.4):tilt+viewY
 if(!inTunnel&&!(low&&landing>=1))v.field(w,h,clock,a,b,distance)
 let x=w*.5,y=h*.47,r=M*.3,show=true,near=0
 if(film){
 x+=w*.18*Math.sin(step*3.7-.9);y+=h*.055*Math.cos(step*5)
 r=M*(.18+.25*step)*(body===5?.79:body===9?.65:1)
 if(elapsed<0)r*=.04+.96*ease((elapsed+1.8)/1.8)
 if([1,3,10,5].includes(body))near=ease((elapsed-4.7)/3.8)
 if(travel>=0){
 let leaving=travel<.5,k=leaving?ease(travel*2):1-ease((travel-.5)*2)
 x-=leaving?w*k:0;r*=leaving?1+k*2:Math.max(.015,1-k)
 }
 }else{
 const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b)
 const side=-slide*ca-distance*sa,forward=distance*ca-slide*sa,z=forward*cb-alt*sb
 const focal=.89*M
 show=z>.02;x+=focal*side/z;y+=focal*(-alt*cb-forward*sb)/z
 r=focal/Math.max(.25,z)
 landing=limit(landing+(low?1:-1)*dt/(body===3?4.8:2.7),0,1);near=ease(landing)
 if(low&&landing===1&&body===3)guide.textContent='Pouso concluído · Marte'
 if(Math.abs(drive)>.08||lateral||Math.abs(heading)>.04||Math.abs(tilt)>.05){
 guide.textContent=(low?'Voo rasante':'Voo livre')+' · '+(show&&x>0&&x<w&&y>0&&y<h?'Alvo à vista':'Use Centralizar para voltar')
 }
 }
 if(near>0){r*=1+near*.6;y+=near*h*.42}
 if(body===3&&near>0)near=ease((near-.12)/.55)
 const t=film?Math.max(0,elapsed)*1.45:clock+Math.atan2(slide,distance)*6.25
 if(near<1&&!inTunnel&&show&&r>0&&x>-3*r&&x<w+3*r&&y>-2*r&&y<h+2*r){
 if(body<8||body===10){
 const lx=x-r*.81,ly=y-r*.62
 v.glow(lx,ly,M*.41,'#ffe0ac',.76)
 g.save();g.translate(x,y);paintWorld(g,localAsset(body),r,t,scanning,.29);g.restore()
 v.glow(lx,ly,w*.57,'#ffe2bc',.48,.022)
 for(let i=1;i<5;i++)v.glow(lx+(w/2-lx)*i*.56,ly+(h/2-ly)*i*.56,M*.022*i,'#80beff',.14)
 }else{g.save();g.translate(x,y);if(body===8)v.sun(r,clock);else if(body===9)v.hole(r,clock);else if(body===11||body===14)fx.station(r*.81,t,body===14);else fx.galaxy(body,r*4,r*4,t,t*.12+heading,.36+.28*Math.sin(t*.32)+tilt,film?step*.83:Math.min(1.82,(3.3-distance)*.84));g.restore()}
 }
 if(near<1&&!inTunnel&&(body===3||body===4))v.rocks(w,h,clock)
 if(!inTunnel&&near<.6&&[2,10,11,14].includes(body))fx.meteors(w,h,clock)
 if(!inTunnel&&near>0){
 surfaceTime+=dt*(body===3?(1-(film?ease((elapsed-5)/4.5):landing))*4.6:2.5+drive*3)
 g.save();g.globalAlpha=near
 if([1,3,10].includes(body)){
 const gd=Math.min(1,1350/w)
 if(ground.width!==Math.round(w*gd)||ground.height!==Math.round(h*gd)){ground.width=Math.round(w*gd);ground.height=Math.round(h*gd)}
 layer.setTransform(gd,0,0,gd,0,0)
 terrain.ground(w,h,body,surfaceTime,slide+heading*5,body===3?(film?ease((elapsed-5)/4.5):landing):near)
 g.drawImage(ground,0,0,w,h)
 }
 else v.landscape(w,h,body,clock*3-distance*2,slide+heading*6)
 g.restore()
 }
 if(travel>=0)v.tunnel(w,h,travel)
 if(film){
 g.fillStyle='black';g.fillRect(0,0,w,h*.088);g.fillRect(0,h*.912,w,h*.088)
 if(elapsed<0&&travel<0)caption('ÓRBITA',w,h,.52,ease(clock/.95)*ease(-elapsed/1.6),Math.min(w*.104,h*.114))
 if(elapsed>0&&travel<0)caption(names[body].toUpperCase(),w,h,.81,ease(elapsed/.85)*ease((4.3-elapsed)/1.4),Math.min(w*.05,h*.04))
 if(index===route.length-1&&elapsed>7){g.fillStyle='rgba(0,0,0,'+ease((elapsed-7)/3)+')';g.fillRect(0,0,w,h)}
 $('#timeline div').style.transform='scaleX('+limit((opening+index*13.85+elapsed+(travel>=0?(travel<.5?travel:travel-1)*3.85:0))/(opening+route.length*13.85-3.85),0,1)+')'
 }else{
 if(scanning){
 const line=h*(clock*.35%1);g.fillStyle='#7affdc99';g.fillRect(0,line,w,2)
 let gr=g.createLinearGradient(0,line-h*.19,0,line);gr.addColorStop(0,'#70ffe000');gr.addColorStop(1,'#70ffe02c');g.fillStyle=gr;g.fillRect(0,line-h*.19,w,h*.19)
 }
 if(v.cabin.naturalWidth)g.drawImage(v.cabin,-w*.018-viewX*w*.5,-h*.012-viewY*h*.4,w*1.036,h*1.03)
 }
}
})()
