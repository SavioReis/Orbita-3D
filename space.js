(()=>{
let canvas=$('#space'),ctx=canvas.getContext('2d'),globe=document.createElement('canvas'),g=globe.getContext('2d')
const tau=2*Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
let w,h,r,cy,id,texture,angle=0,pitch=.29,roll=-.32,zoom=1,target=1,velocity=0,playing=!reducedMotion,holo=false,time=0,prev=0,entry=0,dirty=true
const maps=[],pointers=new Map()
const tint=['#dbcbbc','#ffae53','#6fcaff','#ff9863','#ffcb9c','#ffd69a','#90fff2','#7399ff','#ff8a18','#fff','#fff','#b6c7e6']
const atlas=new Image()
atlas.onload=()=>{
 const cv=document.createElement('canvas');cv.width=1024;cv.height=512
 const c=cv.getContext('2d',{willReadFrequently:true}),W=atlas.width/2,H=atlas.height/4
 c.imageSmoothingQuality='high'
 for(let i=0;i<8;i++){
  c.drawImage(atlas,(i%2)*W+2,(i>>1)*H+2,W-4,H-4,0,0,1024,512)
  let img=c.getImageData(0,0,1024,512).data
  for(let y=0;y<512;y++)for(let x=0;x<32;x++)for(let k=0;k<3;k++){
   let a=(y*1024+x)*4+k,b=(y*1024+1023-x)*4+k,m=(img[a]-img[b])*.5*(1-x/32)**2
   img[a]-=m;img[b]+=m
  }
  maps[i]=img
 }
 texture=maps[id===8?1:id===11?0:id]
}
atlas.src='atlas.webp'
const stars3=Array.from({length:330},()=>[Math.random()*tau,.2+Math.random()*3,Math.random()*2,Math.random()])
const ringData=Array.from({length:470},(_,i)=>{
 const radius=1.17+i*.00188
 const weight=radius<1.42?.24:radius<1.73?.95:radius<1.8?.07:radius<1.985?.7:radius<2.01?.09:.44
 return [radius,weight*(.58+Math.random()*.42+.13*Math.cos(i*.58)+.08*Math.cos(i*.17))]
})
function size(){
 if(!canvas.clientWidth)return
 const d=Math.min(3840/canvas.clientWidth,2160/canvas.clientHeight,Math.max(1.45,devicePixelRatio))
 w=canvas.width=Math.round(canvas.clientWidth*d);h=canvas.height=Math.round(canvas.clientHeight*d)
 cy=h*.46;r=Math.min(w*.246,h*.365)
 if(innerWidth<=760){cy=h*.43;r=Math.min(w*.239,h*.33)}
 dirty=true
}
new ResizeObserver(size).observe(canvas)
function reset(){pitch=.29;roll=id===5?-.32:id===6?-1.22:-.14;velocity=0;target=1;angle=id===4?-1.4:id===2?-.55:0;dirty=true}
window.focusWorld=i=>{
 id=i;ultra.request(i).catch(()=>{});texture=maps[i]??=surface(i);reset();entry=performance.now()
 canvas.setAttribute('aria-label',data[i][0]+' em 3D. Arraste para girar e incline na vertical.')
}
const spin=$('#spin')
function icon(){
 spin.innerHTML='<svg viewBox="0 0 24 24"><path d="'+(playing?'M8 5v14M16 5v14':'M6 4l13 8-13 8Z')+'"/></svg>'
 spin.title=playing?'Pausar animação':'Iniciar animação';spin.setAttribute('aria-label',spin.title)
}
spin.onclick=()=>{playing=!playing;velocity=0;icon()}
$('#scan').onclick=()=>{holo=!holo;$('#scan').setAttribute('aria-pressed',holo);dirty=true}
$('#reset').onclick=reset
function scaleBy(f){target=clamp(target*f,.55,2.8)}
$('#minus').onclick=()=>scaleBy(.8)
$('#plus').onclick=()=>scaleBy(1.25)
canvas.onwheel=e=>{e.preventDefault();scaleBy(Math.exp(-e.deltaY*.0013))}
function spread(){let [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);velocity=0}
canvas.onpointermove=e=>{
 let p=pointers.get(e.pointerId);if(!p)return
 if(pointers.size===2){let old=spread();pointers.set(e.pointerId,e);if(old>1)scaleBy(spread()/old);return}
 let dx=e.x-p.x,dy=e.y-p.y
 velocity=clamp(dx*.008,-.18,.18);angle+=velocity;pitch=clamp(pitch+dy*.008,-1.47,1.47);dirty=true
 pointers.set(e.pointerId,e)
}
canvas.onlostpointercapture=canvas.onpointercancel=e=>pointers.delete(e.pointerId)
let pixels,indices,lit,rim,grid,N
function prepare(n){
 N=n;globe.width=globe.height=n;pixels=g.createImageData(n,n)
 indices=new Int32Array(n*n);indices.fill(-1);lit=new Float32Array(n*n);rim=new Float32Array(n*n);grid=new Uint8Array(n*n)
 const sn=Math.sin(pitch),cs=Math.cos(pitch)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
 let x=(2*i+1)/n-1,y=(2*j+1)/n-1,q=1-x*x-y*y
 if(q<=0)continue
 let z=Math.sqrt(q),v=y*cs-z*sn,l=Math.asin(clamp(v,-1,1)),u=Math.atan2(x,z*cs+y*sn)
 let p=j*n+i
 indices[p]=(clamp(Math.floor(1024+l*2048/Math.PI),0,2047)<<12)+((2048+Math.floor(u*4096/tau))&4095)
 let light=-.56*x-.79*y+.34*z
 let brightness=.047+1.08*Math.pow(Math.max(0,light+.12),.68)
 if(id===5){
 let t=-v/(-.79*cs-.34*sn),rad=Math.hypot(x-.56*t,y-.79*t,z+.34*t)
 if(t>0&&rad>1.18&&rad<2.04)brightness*=rad<1.42?.87:rad>1.73&&rad<1.8?.95:.61
 }
 lit[p]=brightness;rim[p]=Math.pow(1-z,4)*(.25+Math.max(light,0))
 grid[p]=Math.abs(Math.sin(l*18))<.066?1:0
 pixels.data[p*4+3]=clamp(q*n*.45,0,1)*255
 }
 dirty=false
}
function renderSphere(R){
 if(ultra.draw(ctx,id,R,angle,pitch,time,holo,still))return
 const hd=ultra.pixels(id),m=ctx.getTransform()
 const n=Math.min(still?2180:1920,Math.max(200,Math.ceil(R*Math.hypot(m.a,m.b)/32)*64))
 if(N!==n||dirty)prepare(n)
 let pix=pixels.data,shift=Math.round(-angle*4096/tau),scan=(time*.25%1)*N
 let source=hd?.base||texture,reduce=hd?hd.width===2048?1:0:2,width=4096>>reduce
 for(let p=0,j=0;p<indices.length;p++,j+=4){
 let uv=indices[p];if(uv<0)continue
 let x=(uv+shift)&4095,y=uv>>12,a=((y>>reduce)*width+(x>>reduce))*4,k=lit[p],b=rim[p]
 if(id===8){
 pix[j]=source[a]*1.2;pix[j+1]=source[a+1]*1.06;pix[j+2]=source[a+2];continue
 }
 if(id===6||id===7)k+=.024*Math.sin(y*.67+Math.sin(x*.01+time*.1))
 pix[j]=source[a]*k*(id===5?1.07:1)+105*b;pix[j+1]=source[a+1]*k+151*b;pix[j+2]=source[a+2]*k*(id===5?.9:1)+190*b+3
 if(id===2&&hd){
 let night=Math.max(0,1-k*4),cl=Math.min(1,hd.cloud[(y*4096+((x+Math.floor(time*7))&4095))*4]/175)
 for(let l=0;l<3;l++)pix[j+l]=pix[j+l]*(1-cl)+cl*k*255+night*hd.night[a+l]*1.3
 }
 if(holo){
 let d=Math.abs(Math.floor(p/N)-scan),line=grid[p]||x%128<6
 let c=(line?100:0)+Math.max(0,68-d*2)+b*190
 for(let l=0;l<3;l++)pix[j+l]=pix[j+l]*.88+c
 }
 }
 g.putImageData(pixels,0,0)
 ctx.drawImage(globe,-R,-R,R*2,R*2)
}
function rings(R,near){
 let s=Math.sin(pitch),front=s>=0?near:!near
 ctx.save();ctx.scale(1,Math.max(.009,Math.abs(s)))
 for(let i=0;i<ringData.length;i++){
 let [rad,a]=ringData[i]
 if(holo&&i%13!==0)continue
 ctx.beginPath();ctx.arc(0,0,rad*R,front?0:Math.PI,front?Math.PI:tau)
 ctx.strokeStyle=holo?tint[id]:rad>1.79?'#bba997':rad<1.42?'#a9a1a1':'#f6e2bd'
 ctx.globalAlpha=clamp(a,0,1);ctx.lineWidth=holo?1.7:Math.max(.88,R*.00235);ctx.stroke()
 }
 ctx.restore();fragments(R,near)
}
const ice=Array.from({length:4200},()=>[Math.random()*tau,1.2+Math.random()*.83,Math.random(),Math.random()])
function fragments(R,near){
 ctx.save()
 for(let [a,d,l,j] of ice){
 if(d>1.73&&d<1.8)continue
 const t=a+time*.35/d**1.5,s=Math.sin(t)
 if((s>0)!==near)continue
 const radius=R*(.001+j**5*.005)
 ctx.fillStyle=l>.4?'#fff2d5a0':'#542e2044'
 ctx.fillRect(Math.cos(t)*R*d,R*(s*d*Math.sin(pitch)+(l-.5)*.008),radius,radius*.74)
 }
 ctx.restore()
}
let still=false
const photo=$('#photo')
photo.onclick=async()=>{
 if(photo.disabled)return
 const world=id,rot=angle,tilt=pitch,clock=time,spin=roll,mesh=holo
 photo.disabled=true
 const label=photo.querySelector('span')
 label.textContent='Gerando…'
 try{
 const sky=new Image();sky.src='sky.webp'
 await Promise.all([ultra.request(world),sky.decode()])
 const shot=document.createElement('canvas');shot.width=3840;shot.height=2160
 const c=shot.getContext('2d')
 c.fillStyle='#03060c';c.fillRect(0,0,3840,2160);c.globalAlpha=.56;c.drawImage(sky,0,0,3840,2160);c.globalAlpha=1
 let state={ctx,id,angle,pitch,time,roll,holo}
 try{
 still=true;ctx=c;id=world;angle=rot;pitch=tilt;time=clock;roll=spin;holo=mesh;dirty=true
 const radius=world===5?866:890
 c.translate(1920,1080);c.rotate(roll+.065*Math.sin(time*.42))
 const halo=c.createRadialGradient(0,0,radius*.95,0,0,radius*1.68)
 halo.addColorStop(0,tint[id]+'55');halo.addColorStop(.32,tint[id]+'0e');halo.addColorStop(1,tint[id]+'00')
 c.fillStyle=halo;c.fillRect(-2200,-2200,4400,4400)
 if(id===5)rings(radius,false)
 renderSphere(radius)
 if(id===5)rings(radius,true)
 }finally{({ctx,id,angle,pitch,time,roll,holo}=state);still=false;dirty=true}
 const blob=await new Promise(ok=>shot.toBlob(ok,'image/png'))
 if(!blob)throw Error('PNG')
 const link=document.createElement('a');link.href=URL.createObjectURL(creditPhoto(blob));link.download='Orbita-'+data[world][0]+'-4K.png';link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
 label.textContent='Foto pronta'
 }catch{label.textContent='Tentar de novo'}
 finally{photo.disabled=false;setTimeout(()=>label.textContent='Foto 4K',2200)}
}
window.paintWorld=(context,index,R,t,scan,tilt)=>{
 ctx=context
 if(id!==index){id=index;texture=maps[id===8?1:id===11?0:id]??=surface(id===8?1:id===11?0:id);dirty=true}
 if(pitch!==tilt){pitch=tilt;dirty=true}
 holo=scan;time=t;angle=(index===4?-1.4:index===2?-.55:0)+t*.16
 ctx.save()
 ctx.rotate((id===5?-.34:id===6?-1.22:-.1)+.13*Math.sin(t*.24))
 let halo=ctx.createRadialGradient(0,0,R*.94,0,0,R*1.4)
 halo.addColorStop(0,tint[id]+'66');halo.addColorStop(.28,tint[id]+'12');halo.addColorStop(1,tint[id]+'00')
 ctx.fillStyle=halo;ctx.fillRect(-1.4*R,-1.4*R,R*2.8,R*2.8)
 if(id===5)rings(R,false)
 renderSphere(R)
 if(!holo)phenomena(ctx,id,R,time)
 if(id===5)rings(R,true)
 ctx.restore();ctx=canvas.getContext('2d')
}
window.restoreWorld=()=>{holo=$('#scan').getAttribute('aria-pressed')==='true';focusWorld(current);zoom=1}
function satellite(x,y,radius){
 let m=ctx.createRadialGradient(x-radius*.55,y-radius*.5,0,x,y,radius)
 m.addColorStop(0,holo?'#91fff4':'#f8e5cf');m.addColorStop(.62,holo?'#287b87':'#79716c');m.addColorStop(1,'#080e18')
 ctx.fillStyle=m;ctx.beginPath();ctx.arc(x,y,radius,0,tau);ctx.fill()
}
function frame(now){
 requestAnimationFrame(frame)
 if(window.transit===true||window.voyaging||now-prev<15||!w||!h||$('#explore').hidden||document.hidden)return
 let dt=Math.min(.05,(now-prev)/1000);prev=now
 if(!pointers.size&&playing){time+=dt;angle+=dt*(id===1||id===6?-.21:.21)+velocity;velocity*=.91}
 zoom+=(target-zoom)*.18
 if(window.transit==='capture'){entry=now-999;zoom=1;window.transit=true}
 let arrival=reducedMotion?1:clamp((now-entry)/650,0,1)
 let R=r*zoom*(id===5?1:1.13)*(1-.55*(1-arrival)**3)
 ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(w/2,cy);ctx.rotate(roll+.065*Math.sin(time*.42))
 const glow=ctx.createRadialGradient(0,0,R*.95,0,0,R*1.85)
 glow.addColorStop(0,tint[id]+(holo?'55':'2a'));glow.addColorStop(.3,'#3682a817');glow.addColorStop(1,'#113b5200')
 ctx.fillStyle=glow;ctx.fillRect(-2*R,-2*R,4*R,4*R)
 for(let [a,b,z,k] of stars3){
 let t=a+.035*time*(1+k)+angle*.06
 ctx.fillStyle='rgba(161,236,255,'+(.15+.55*k)+')';ctx.fillRect(Math.cos(t)*b*r,Math.sin(t)*b*r*(.46+k),z,z)
 }
 let orbits=id===2?[[1.62,.13,.084,1]]:[[1.91,.12,.057,1.8],[1.52,-.67,.036,4.2]]
 if(holo){
  ctx.save()
  ctx.strokeStyle='#70f7ff66';ctx.lineWidth=1
  ctx.rotate(-time*.09)
  for(let i=0;i<120;i++){
   ctx.rotate(tau/120)
   const major=i%10===0
   ctx.beginPath();ctx.moveTo(0,R*1.09);ctx.lineTo(0,R*(major?1.14:1.105));ctx.stroke()
  }
  for(let i=0;i<4;i++){
   ctx.beginPath();ctx.arc(0,0,R*1.17,i*1.571,i*1.571+.77);ctx.stroke()
   ctx.beginPath();ctx.arc(0,0,R*1.19,i*1.571,i*1.571+.1);ctx.lineWidth=3;ctx.stroke();ctx.lineWidth=1
  }
  ctx.restore()
 }
 function satellites(front){
 for(let [d,tilt,sz,phase] of orbits){
 let t=phase+time*.7/d+angle*.34,s=Math.sin(t),v=Math.sin(pitch+tilt)
 if(holo){ctx.save();ctx.setLineDash([3,6]);ctx.strokeStyle="#75f9e166";ctx.scale(1,v);ctx.beginPath();ctx.arc(0,0,d*R,front?0:Math.PI,front?Math.PI:tau);ctx.stroke();ctx.restore()}
 if((s>0)!==front)continue
 satellite(Math.cos(t)*d*R,s*v*d*R,sz*R*(1+.22*s))
 }}
 if(id>=2)satellites(false)
 if(id===5)rings(R,false)
 renderSphere(R)
 if(!holo)phenomena(ctx,id,R,time)
 if(id===5)rings(R,true)
 if(id>=2)satellites(true)
 ctx.restore()
 $('output').textContent=Math.round(pitch*180/Math.PI)+'°  /  '+String(Math.floor((angle*360/tau%360+360)%360)).padStart(3,'0')+'°'
 $('#reset').textContent=zoom.toFixed(1)+'×'
}
size();focusWorld(current);icon();requestAnimationFrame(frame)
})()
