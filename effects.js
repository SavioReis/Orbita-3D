function visuals(g){
 const tau=2*Math.PI,{sin,cos,random}=Math
 const points=Array.from({length:1150},()=>[random()*tau,random(),random(),random()])
 const sky=new Image(),cabin=new Image()
 sky.src='sky.webp';cabin.src='cabin.webp'
 function glow(x,y,r,hue,a=1,flat=1){
 g.save();g.translate(x,y);g.scale(1,flat);g.globalCompositeOperation='lighter';g.globalAlpha=Math.min(1,Math.max(0,a))
 let grad=g.createRadialGradient(0,0,0,0,0,r)
 grad.addColorStop(0,'white');grad.addColorStop(.09,hue);grad.addColorStop(.38,hue+'50');grad.addColorStop(1,hue+'00')
 g.fillStyle=grad;g.fillRect(-r,-r,r*2,r*2);g.restore()
 }
 function arc(x,y,r,color,width=1,start=0,end=tau){
 g.beginPath();g.arc(x,y,r,start,end);g.strokeStyle=color;g.lineWidth=width;g.stroke()
 }
 function field(w,h,t,yaw,pitch,z){
 g.fillStyle='#02050b';g.fillRect(0,0,w,h)
 if(sky.naturalWidth){
 const d=Math.max(w/1.777,h)*1.26
 g.globalAlpha=.57;g.drawImage(sky,(w-d*1.777)*.5-d*.11*sin(yaw+t*.02),(h-d)*.5+d*.085*sin(pitch),d*1.777,d);g.globalAlpha=1
 }
 g.fillStyle='#d5efff'
 for(let [a,b,c,d] of points){
 let x=((a/tau-yaw/tau+c*z*.004+100)%1)*w,y=((b+pitch*.27+100)%1)*h
 g.globalAlpha=.45+.34*sin(c*6+t);g.fillRect(x,y,.5+d*d*1.3,.5+d*d*1.3)
 }
 g.globalAlpha=1
 }
 function tunnel(w,h,t){
 const p=t*t*(3-2*t),k=sin(Math.PI*t)**2,D=Math.hypot(w,h)
 g.save();g.fillStyle='rgba(0,4,15,'+Math.min(1,k*2.15)+')';g.fillRect(0,0,w,h)
 g.translate(w*(.5+.14*sin(t*tau)*k),h*(.48+.13*cos(t*tau)*k))
 g.rotate(p*.7);g.globalCompositeOperation='lighter'
 glow(0,0,D*.7,'#2855bb',k)
 for(let [a,b,c,d] of points){
 let f=(b+4-p*1.55)%1,r=D*.035/(f+.018),x=a+.65*f+t
 g.globalAlpha=k*(1-f)*.88;g.strokeStyle=d>.87?'#ffc7a4':d>.49?'#7dfdf8':'#8da6ff'
 g.lineWidth=.45+c*c*3;g.beginPath();g.moveTo(cos(x)*r,sin(x)*r)
 let end=r*(1+k*(.45+d));g.quadraticCurveTo(cos(x-.075)*r*1.2,sin(x-.075)*r*1.2,cos(x-.11)*end,sin(x-.11)*end);g.stroke()
 }
 for(let j=1;j<90;j++){
 let v=(j/90+4-p*1.55)%1,r=D*.05/(v+.04)
 g.globalAlpha=.18*k*(1-v);arc(r*.23*sin(v*8+t*9),r*.19*cos(v*6),r,'#7dc9ff',2)
 }
 g.restore()
 glow(w/2,h/2,D*.48,'#aadfff',Math.pow(k,6)*.5,.08)
 g.fillStyle='rgba(208,240,255,'+(.095*Math.pow(k,6))+')';g.fillRect(0,0,w,h)
 }
 function sun(R,t){
 glow(0,0,3.2*R,'#ff7813',.98)
 g.save();g.globalCompositeOperation='lighter'
 for(let j=0;j<14;j++){
 const a=j*2.4+t*.023,r=R*(1.03+.22*Math.pow(.5+.5*sin(t*.84+j),3))
 g.save();g.rotate(a)
 for(let k=0;k<26;k++){
 let b=sin(j*14+k*73+t*.66)*.05,c=cos(k*3+t)*.042
 g.strokeStyle=k%4?'#ff4b1014':'#ffbd652d';g.lineWidth=R*.005
 g.beginPath();g.moveTo(R*.94,R*(-.064+c));g.bezierCurveTo(r*(1+b),-R*(.18+b),r*(1+c),R*(.2+c),R*.95,R*(.09+b));g.stroke()
 }
 g.restore()
 }
 g.restore()
 paintWorld(g,8,R,t*.35,false,.12)
 arc(0,0,R,'#ffd67b',R*.005)
 for(let i=0;i<25;i++){
 let a=i*2.398+t*.02
 glow(R*cos(a),R*sin(a),R*.37,'#ff5410',.24+.19*sin(i+t))
 }
 }
 function hole(R,t){
 g.rotate(-.19+.06*sin(t*.3))
 glow(0,0,R*3.7,'#ff7933',.55)
 for(let [a,b,c,d] of points){
 let dist=.04+b*2.6,rad=R*(dist+Math.sqrt(dist*dist+4))/2,phi=a+t*.032
 g.globalAlpha=c*.75;arc(0,0,rad,'#dbedff',.4+d,phi,phi+.001+.009/(dist+.1))
 }
 g.globalAlpha=1
 for(let i=0;i<130;i++){
 let v=i/130,r=R*(1.035+v*.55),alpha=(1-v)*(.3+.32*Math.abs(sin(i*1.7+t)))
 g.globalAlpha=alpha;arc(0,0,r,i%3?'#ff7d30':'#ffdd98',R*.009,Math.PI,2*Math.PI)
 arc(0,0,R*(1.02+v*.16),'#ffbf65',R*.004,0,Math.PI)
 }
 g.globalAlpha=1;g.fillStyle='#000';g.beginPath();g.arc(0,0,R,0,tau);g.fill()
 arc(0,0,R*1.022,'#ffe7ad',R*.016)
 g.save();g.scale(1,.115);g.globalCompositeOperation='lighter'
 for(let i=0;i<175;i++){
 let d=i/175,rad=R*(1.15+d*2.55)
 g.globalAlpha=(1-d)*(.28+.55*Math.abs(sin(i*4+t*1.6)))
 arc(0,0,rad,i%4?'#ff8435':'#ffce79',R*.03,0,Math.PI)
 }
 g.restore();glow(-R,0,R*1.5,'#ffaa55',.9,.14)
 }
 function rocks(w,h,t){
 for(let i=0;i<36;i++){
 const [a,b,c,d]=points[i],z=(b+100-t*.12)%1+.02,r=.015*h*(.25+d)/z
 g.save();g.translate(w/2+cos(a)*w*(.16+c*.32)/z,h/2+sin(a)*h*.31/z);g.rotate(t*c+i)
 g.scale(r,r)
 for(let j=0;j<9;j++){
 let pt=k=>[cos(k*tau/9)*(.66+.34*sin(k*7+i)),sin(k*tau/9)*(.78+.21*cos(k*4+i))]
 g.beginPath();g.moveTo(-.18,.13);g.lineTo(...pt(j));g.lineTo(...pt((j+1)%9));g.closePath()
 let s=Math.floor(38+44*(1+cos(j*.7+t*c+i+2.4)))
 g.fillStyle='rgb('+s+','+s*.86+','+s*.74+')';g.fill()
 }
 g.restore()
 }}
 function landscape(w,h,id,t,lateral){
 const hues=[30,35,205,17,32,42,176,223],hue=hues[id],gas=id>3
 let sky=g.createLinearGradient(0,0,0,h*.65)
 sky.addColorStop(0,'#010510');sky.addColorStop(.7,'hsl('+hue+' 52% 42%)');sky.addColorStop(1,'hsl('+hue+' 75% 80%)')
 g.fillStyle=sky;g.fillRect(0,0,w,h)
 glow(w*.28,h*.42,h*.35,'#ffbb75',.85);glow(w*.28,h*.42,w*.7,'#ffc885',.5,.022)
 let previous=[]
 for(let j=65;j>=2;j--){
 let z=j-(t-Math.floor(t)),line=[]
 for(let i=-50;i<=50;i++){
 let x=i*.55+lateral,depth=j+Math.floor(t)
 let y=sin(x*.84+depth*.3)*.24+cos(x*.42-depth*.13)*.48+sin(x*2.2-depth*.73)*.11+sin(x*.17)*cos(depth*.19)
 if(gas)y*=.43
 line.push([w/2+i*.55*w*1.4/z,h*(.41+(3-y)*1.7/z),y])
 }
 if(previous.length)for(let i=1;i<line.length;i++){
 let a=line[i-1],b=line[i],c=previous[i],d=previous[i-1]
 if(b[0]<0||a[0]>w)continue
 let l=26+(gas?30:0)+24*((a[2]-b[2])+(a[2]-d[2]))+j*.48
 g.fillStyle='hsl('+hue+' '+(id===0?7:45)+'% '+l+'%)';g.strokeStyle=g.fillStyle;g.lineWidth=1
 g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.lineTo(d[0],d[1]);g.closePath();g.fill();g.stroke()
 }
 previous=line
 }
 if(gas){
 g.save()
 for(let i=0;i<460;i++){
 const [a,b,c,d]=points[i],z=(b+100-t*.016)%1+.12
 const x=w*(.5+(.5-a/tau+sin(lateral*.12)*.16)/z),y=h*(.39+(.067+c*.09)/z),r=h*(.018+.073*d)/z
 if(x<-r*2||x>w+2*r||y>h+r)continue
 g.save();g.translate(x,y);g.scale(2.4,1)
 const cloud=g.createRadialGradient(-r*.17,-r*.22,0,0,0,r)
 cloud.addColorStop(0,'hsla('+hue+',74%,'+(70+d*27)+'%,.72)')
 cloud.addColorStop(.58,'hsla('+hue+',46%,'+(43+d*32)+'%,.48)')
 cloud.addColorStop(1,'hsla('+hue+',46%,55%,0)')
 g.fillStyle=cloud;g.fillRect(-r,-r,r*2,r*2);g.restore()
 }
 g.restore()
 }
 }
 return {glow,field,tunnel,sun,hole,rocks,landscape,cabin}
}
