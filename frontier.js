function phenomena(g,id,r,t){
 if(![1,2,4,7].includes(id))return
 const {cos,sin,PI}=Math
 g.save();g.scale(r,r);g.globalCompositeOperation='lighter'
 if(id===2){
 for(let j=0;j<130;j++){
 const u=j/129,x=(u-.5)*1.08,y=-.84+.52*x*x+.024*sin(x*18+t)+.01*sin(x*34-2*t)
 let h=.025+.046*(.5+.5*cos(j*.94+3*t))
 g.strokeStyle='rgba(64,255,170,'+(.18+.16*sin(t+x*15))*sin(PI*u)+')'
 g.lineWidth=.011;g.beginPath();g.moveTo(x,y);g.lineTo(x*1.06,y-h);g.stroke()
 }
 }else{
 for(let i=0;i<5;i++){
 const a=t*.16+i*2.41,x=sin(a)*.74,y=.27*cos(4*i+t*.22)
 if(cos(a)<0)continue
 const power=Math.max(0,sin(2.3*t+i*7))**24
 if(power<.02)continue
 let grad=g.createRadialGradient(x,y,0,x,y,.15)
 grad.addColorStop(0,'#eef6ff');grad.addColorStop(1,'#7f8cfd00');g.globalAlpha=.65*power;g.fillStyle=grad;g.fillRect(x-.16,y-.16,.32,.32)
 g.strokeStyle='white';g.lineWidth=.004;g.beginPath();g.moveTo(x,y-.06)
 for(let k=0;k<8;k++)g.lineTo(x+.021*sin(k*3.8+i),y-.05+k*.015)
 g.stroke()
 }
 }
 g.restore()
}
function frontier(g,v){
 const {sin,cos,tan,PI,sqrt,hypot,abs,exp}=Math,tau=2*PI
 let seed=445
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const stars=Array.from({length:3600},()=>{
 const r=rand()**.72,theta=r*6+(rand()-.5)*(.54+r*.66)+Math.floor(rand()*3)*tau/3
 return [r*cos(theta),r*sin(theta),(rand()-.5)*(.12-r*.084),rand()]
 })
 const rocks=Array.from({length:30},()=>[(rand()-.5)*44,rand()*44,.45+rand()*2.4])
 function galaxy(id,w,h,t,yaw,pitch,depth=0){
 const shade=id===12?'#74cfff':'#eb9fff'
 g.save();g.globalCompositeOperation='lighter'
 let focal=Math.min(w,h)*.81,ca=cos(yaw),sa=sin(yaw),cp=cos(pitch),sp=sin(pitch)
 for(let idx=0;idx<stars.length;idx+=w<410?5:1){let [x,y,z,k]=stars[idx]
 const q=x*ca+y*sa,l=y*ca-x*sa,j=z*cp+l*sp,d=1.88-depth+l*cp-z*sp
 if(d<.03)continue
 let X=q*focal/d,Y=j*focal/d,s=Math.min(15,(.47+k*k*2.1)/d)
 if(abs(X)>w*1.6||abs(Y)>h*1.6)continue
 g.globalAlpha=.2+k*.65;g.fillStyle=k>.86?'#fff4e0':k>.45?shade:'#81a6ef'
 g.fillRect(X,Y,s,s)
 }
 if(depth<1.85){
 v.glow(0,0,Math.min(w*2,focal*.87/(1.88-depth)),shade,.99,.48)
 v.glow(0,0,Math.min(w*2,focal*.35/(1.88-depth)),'#ffce91',1,.68)
 }
 g.restore()
 }
 function station(R,t,small=false){
 const c=cos(t*.16),s=sin(t*.16),faces=[]
 function cube(x,y,z,a,b,d,color){
 let p=[]
 for(let i=0;i<8;i++){
 let X=x+(i&1?a:-a),Y=y+(i&2?b:-b),Z=z+(i&4?d:-d)
 let u=X*c-Z*s,l=X*s+Z*c
 p.push([u,Y*.91-l*.414,Y*.414+l*.91])
 }
 for(let idx of [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]]){
 const f=idx.map(i=>p[i]),[A,B,C]=f
 const e=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])
 if(e<=0)continue
 faces.push([f.reduce((n,u)=>n+u[2],0),f,color,idx[0]===0?.62:idx[0]===2?.31:1])
 }
 }
 cube(0,0,0,1.46,.037,.04,'#adb6bf')
 for(const sign of [-1,1]){
 for(let j=0;j<(small?1:3);j++){
 let x=sign*(.59+j*.36)
 cube(x,0,0,.156,.68,.02,'#243f71')
 for(let k=-6;k<=6;k++)cube(x,k*.105,.023,.154,.004,.004,'#97b6df')
 }
 cube(.29*sign,0,0,.11,.17,.15,'#adb8bf')
 }
 cube(0,0,0,.18,.53,.17,'#e1e5ea')
 for(let n=-2;n<=2;n++)cube(0,n*.18,0,.2,.023,.18,'#758594')
 cube(0,-.59,0,.095,.095,.09,'#d9ae5f')
 if(!small){cube(0,.26,.22,.47,.12,.12,'#e0d5c4');cube(0,.26,.38,.12,.12,.12,'#8393a4')}
 g.save();g.rotate(-.24);g.scale(R,R)
 for(let [,pts,color,shade] of faces.sort((a,b)=>b[0]-a[0])){
 g.fillStyle=color;g.beginPath()
 for(let [x,y,z] of pts)g.lineTo(x*4/(4+z),y*4/(4+z))
 g.closePath();g.fill();g.fillStyle='rgba(0,5,20,'+(1-shade)+')';g.fill()
 }
 v.glow(0,-.55,.1,'#ff6345',.55+.45*sin(t*5));g.restore()
 }
 function meteors(w,h,t){
 g.save();g.globalCompositeOperation='lighter'
 for(let i=0;i<26;i++){
 const u=(t*.39+i*.618)%1,x=w*((i*.457)%1+.28-.72*u),y=h*(u*.75-.16)
 if(u>.9)continue
 const l=(.06+.12*(i%4)/4)*w
 const grad=g.createLinearGradient(x,y,x+l,y-l*.55)
 grad.addColorStop(0,'#ffefd9');grad.addColorStop(.26,'#78bfff99');grad.addColorStop(1,'#99bbff00')
 g.globalAlpha=Math.max(0,sin(u/.9*PI))**4
 g.strokeStyle=grad;g.lineWidth=1.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+l,y-l*.55);g.stroke()
 g.fillStyle='#ffffef';g.fillRect(x-1,y-1,2.6,2.6)
 }
 g.restore()
 }
 const surfaces={},peaks=new Map();let buffer
 function ground(w,h,id,t,offset,down){
 const moon=id===10,venus=id===1
 let hue=moon?210:venus?31:15
 let sky=g.createLinearGradient(0,0,0,h*.54)
 sky.addColorStop(0,'#01030a');sky.addColorStop(1,moon?'#0e1420':venus?'#fa9531':'#ed9968')
 g.fillStyle=sky;g.fillRect(0,0,w,h)
 v.glow(w*.68,h*.35,h*.25,'#ffce91',.88)
 if(moon){
 g.save();g.translate(w*.3,h*.245);let r=h*.057
 let col=g.createRadialGradient(-r*.45,-r*.43,0,0,0,r)
 col.addColorStop(0,'#e2f4ff');col.addColorStop(.6,'#378ad4');col.addColorStop(1,'#051322')
 g.fillStyle=col;g.beginPath();g.arc(0,0,r,0,tau);g.fill();g.restore()
 }
 let top=h*(.4+.08*down)
 if(venus){
 for(let k of [.22,.72]){
 const x=k*w+sin(offset)*36,y=top-h*(k<.4?.16:.24)
 const key=k+'-'+w+'-'+h
 if(!peaks.has(key)){
 if(peaks.size>=4)peaks.clear()
 const image=document.createElement('canvas');image.width=Math.ceil(w);image.height=Math.ceil(h)
 const g=image.getContext('2d'),x=w*.5,y=top-h*(k<.4?.16:.24)
 const height=top+h*.16-y,wide=w*.29
 for(let q=0;q<65;q++){
 const p=q/65,bottom=(q+1)/65
 const spread=a=>18+wide*(.52*a+.48*a*a)
 const line=(a,i)=>{
 let u=i/90,theta=u*PI
 return [x+spread(a)*cos(theta)+sin(a*14+u*19)*a*4,y+height*a+sin(theta)*a*21+sin(u*32+a*11)*a*6+cos(u*42)*2]
 }
 for(let m=0;m<90;m++){
 const [X,Y]=line(p,m),[A,B]=line(bottom,m),[C,D]=line(bottom,m+1),[E,F]=line(p,m+1)
 const intensity=16+7*cos(m*.035)+4*sin(m*.57+p*3)+3*sin(m*1.86+p*4)+2*rand()+p*8
 g.fillStyle='hsl(16 46% '+intensity+'%)';g.strokeStyle=g.fillStyle;g.lineWidth=.85
 g.beginPath();g.moveTo(X,Y);g.lineTo(A,B);g.lineTo(C,D);g.lineTo(E,F);g.closePath();g.fill();g.stroke()
 }
 }
 peaks.set(key,[image,y])
 }
 const [peakImage,peakY]=peaks.get(key)
 g.drawImage(peakImage,x-w*.5,y-peakY)
 for(let i=0;i<6;i++){
 g.beginPath();g.moveTo(x,y);g.lineWidth=1+(i%2);g.strokeStyle='#ff731a'
 for(let j=1;j<=15;j++)g.lineTo(x+(i-2.5)*j*2.2+6*sin(i*8+j),y+j*h*.025)
 g.stroke()
 }
 v.glow(x,y,h*.18,'#ff5211',.9)
 for(let j=0;j<100;j++){
 const u=(t*.61+j*.763)%1
 g.fillStyle='#ffda72';g.fillRect(x+sin(j*71)*u*88,y-4*u*(1-u)*h*(.05+.08*abs(cos(j))),2,2)
 }
 }}
 let map=surfaces[id]
 if(!map){
 const heights=new Float32Array(1024*1024),tone=new Float32Array(heights.length)
 for(let grid=4;grid<=1024;grid*=2){
 const a=Float32Array.from({length:grid*grid},()=>rand()-.5),amp=(moon?.51:2.9)*Math.pow(4/grid,.92)
 for(let j=0;j<1024;j++){
 const Y=j*grid/1024,k=(Y|0)*grid,n=(k+grid)%a.length
 let b=Y%1;b=b*b*(3-2*b)
 for(let i=0;i<1024;i++){
 const X=i*grid/1024,l=X|0,m=(l+1)%grid
 let c=X%1;c=c*c*(3-2*c)
 heights[j*1024+i]+=amp*((a[k+l]*(1-c)+a[k+m]*c)*(1-b)+(a[n+l]*(1-c)+a[n+m]*c)*b)
 }
 }
 }
 if(moon){
 for(let t=0;t<400;t++){
 const X=rand()*1024|0,Y=rand()*1024|0,r=t===0?95:3+rand()**4*57
 const outer=Math.ceil(1.7*r)
 for(let y=-outer;y<=outer;y++)for(let x=-outer;x<=outer;x++){
 const q=Math.sqrt(x*x+y*y)/r
 heights[((Y+y)&1023)*1024+((X+x)&1023)]+=r*(.007*exp(-((q-1)**2)*17)-.019*exp(-q*q*2))
 }
 }
 }
 for(let i=0;i<heights.length;i++){
 const slope=(heights[i]-heights[(i+4)&1048575])*2.2+(heights[i]-heights[(i+4096)&1048575])*1.55
 tone[i]=Math.min(1.6,Math.max(.15,.8+slope+.095*(rand()-.5)))
 }
 surfaces[id]=map={heights,tone}
 }
 const W=Math.min(1190,Math.ceil(w)),H=Math.ceil(W*h/w)
 if(!buffer||buffer.width!==W||buffer.height!==H){
 buffer=document.createElement('canvas');buffer.width=W;buffer.height=H
 }
 const b=buffer.getContext('2d'),pic=b.createImageData(W,H),pixels=pic.data,cut=new Int32Array(W).fill(H)
 const color=moon?[167,163,161]:venus?[145,88,42]:[192,100,69],fog=moon?[88,92,101]:venus?[240,137,58]:[244,162,118]
 const horizon=(moon?.36:.395)*H,eye=6.9-4.85*down
 for(let z=.9;z<67;z+=.009+z*.009){
 const fz=(t+z)*22,blend=fz-Math.floor(fz),row=(Math.floor(fz)&1023)*1024,scale=H/z,fade=moon?.22*z/67:Math.min(.9,z/69)
 const dz=z/H*22
 let X=512+offset*30-dz*W*.5
 for(let x=0;x<W;x++,X+=dz){
 const idx=row+(Math.floor(X)&1023)
 const x1=row+((Math.floor(X)+1)&1023),tx=X-Math.floor(X),ty=blend,idx2=(idx+1024)&1048575,x2=(x1+1024)&1048575
 const h0=map.heights,ht=(h0[idx]*(1-tx)+h0[x1]*tx)*(1-ty)+(h0[idx2]*(1-tx)+h0[x2]*tx)*ty
 let y=Math.max(0,Math.round(horizon+(eye-ht)*scale))
 if(y>=cut[x])continue
 const tone=map.tone,lum=((tone[idx]*(1-tx)+tone[x1]*tx)*(1-ty)+(tone[idx2]*(1-tx)+tone[x2]*tx)*ty)*(1-fade),r=lum*color[0]+fog[0]*fade,green=lum*color[1]+fog[1]*fade,blue=lum*color[2]+fog[2]*fade
 for(let a=y;a<cut[x];a++){let j=(a*W+x)*4;const grain=((Math.imul(j,59876321)>>>27)-16)*.54;pixels[j]=r+grain;pixels[j+1]=green+grain;pixels[j+2]=blue+grain;pixels[j+3]=255}
 cut[x]=y
 }
 }
 b.putImageData(pic,0,0);g.drawImage(buffer,0,0,w,h)
 }
 return {station,galaxy,ground,meteors}
}
