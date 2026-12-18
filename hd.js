const ultra=(()=>{
const files=['mercury','venus_atmosphere','earth_daymap','mars','jupiter','saturn','uranus','neptune','sun','earth_clouds','earth_nightmap','moon']
let wanted=-1;let loaded=new Map(),tasks=new Map(),active=-1,software=null
function fetchMap(i){
 if(loaded.has(i))return Promise.resolve(loaded.get(i))
 if(tasks.has(i))return tasks.get(i)
 const im=new Image();im.decoding='async';im.src='maps/'+files[i]+'.webp'
 let task=im.decode().then(()=>{
 loaded.set(i,im)
 while(loaded.size>5){
 const key=[...loaded.keys()].find(k=>k!==active&&k!==wanted&&k!==i&&!((active===2||wanted===2)&&(k===9||k===10)))
 if(key==null)break
 loaded.delete(key)
 }
 return im
 }).finally(()=>tasks.delete(i))
 tasks.set(i,task);return task
}
function request(i){
 wanted=i
 return Promise.all((i===2?[2,9,10]:[i]).map(fetchMap))
}
const vert=`#version 300 es
out vec2 uv;
void main(){
 vec2 a=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(a*2.-1.,0.,1.);uv=vec2(a.x,1.-a.y)*2.-1.;
}`
const frag=`#version 300 es
precision highp float;
in vec2 uv;
uniform float tilt,angle,tm;
uniform int id,mesh;
uniform sampler2D base,clouds,night;
out vec4 outColor;
void main(){
 float q=1.-dot(uv,uv);
 if(q<=0.) discard;
 vec3 p=vec3(uv,sqrt(q));
 float s=sin(tilt),c=cos(tilt),lat=p.y*c-p.z*s;
 vec2 a=vec2(0.5+(atan(p.x,p.z*c+p.y*s)-angle)/6.2831853,0.5+asin(clamp(lat,-1.,1.))/3.14159265);
 if(id==4||id==7){
 vec2 eye=id==4?vec2(.735,.625):vec2(.513,.69);
 vec2 delta=(a-eye)*vec2(1.,.83);
 delta.x-=round(delta.x);
 float norm=length(delta);
 float turn=.75*sin(tm*.54+norm*106.)*exp(-norm*norm*1030.);
 a+=(mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*delta-delta)/vec2(1.,.83);
 }
 vec2 dx=dFdx(a),dy=dFdy(a);dx.x-=round(dx.x);dy.x-=round(dy.x);
 vec3 col=textureGrad(base,a,dx*.8,dy*.8).rgb;
 vec3 light=normalize(vec3(-.58,-.72,.44));
 float sun=dot(p,light);
 float day=.037+1.08*pow(max(0.,sun+.085),.65);
 float limb=pow(1.-p.z,3.4);
 if(id==5){
 float hit=-lat/(light.y*c-light.z*s);
 float r=length(p+hit*light);
 if(hit>0.&&r>1.18&&r<2.04)day*=r<1.42?.82:r>1.73&&r<1.8?.95:.52;
 col*=vec3(1.07,.965,.87);
 }
 if(id==11||id==0||id==3){
 vec2 texel=vec2(1./4096.,1./2048.);
 float height=texture(base,a+texel).r-texture(base,a-texel).r;
 col*=1.+clamp(height,-.22,.22)*.92;
 }
 if(id==6||id==7){
 float x=a.x*6.2831853,y=a.y;
 float bands=sin(1380.*y+sin(7.*x+tm*.1)*.78+sin(150.*y)*3.)*.45+sin(y*612.+cos(x*13.)*.32)*.6+sin(y*2910.+cos(x*2.-tm*.2))*.26;
 col+=bands*(id==6?.022:.033);
 }
 vec3 rgb=col*day;
 if(id==2){
 float cloud=textureGrad(clouds,a+vec2(tm*.0017,0.),dx,dy).r;
 vec3 lamps=textureGrad(night,a,dx,dy).rgb;
 float water=smoothstep(.035,.21,col.b-col.r);
 rgb+=vec3(.96,.91,.84)*pow(max(0.,dot(normalize(light+vec3(0.,0.,1.)),p)),62.)*water*.48;
 rgb=mix(rgb,vec3(day)*1.07,clamp(cloud*1.45,0.,1.));
 rgb+=lamps*(1.-smoothstep(-.2,.075,sun))*1.32;
 rgb+=vec3(.08,.32,.88)*pow(1.-p.z,2.5)*max(0.,sun+.6);
 }
 rgb+=vec3(.55,.71,.91)*limb*(.12+max(0.,sun));
 if(id==8)rgb=col*vec3(1.2,1.06,1.)*(1.-.31*limb);
 if(mesh==1){
 vec2 scale=a*vec2(32.,18.);
 vec2 d=abs(fract(scale-.5)-.5)/max(fwidth(scale),vec2(.0001));
 float grid=1.-smoothstep(.2,1.12,min(d.x,d.y));
 float scan=max(0.,1.-abs((uv.y+.5+.5)*.5-fract(tm*.25))*18.);
 rgb=rgb*.88+vec3(.37,.44,.46)*(grid+.6*scan);
 }
 outColor=vec4(rgb,smoothstep(0.,max(.00001,fwidth(q)),q));
}`
function setup(){
 const can=document.createElement('canvas')
 const gl=can.getContext('webgl2',{alpha:true,premultipliedAlpha:false,antialias:false,depth:false})
 if(!gl||gl.getParameter(gl.MAX_TEXTURE_SIZE)<4096)return null
 const program=gl.createProgram()
 for(const [typ,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
 const sh=gl.createShader(typ);gl.shaderSource(sh,src);gl.compileShader(sh)
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
 gl.attachShader(program,sh)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const loc=k=>gl.getUniformLocation(program,k)
 let tex=['base','clouds','night'].map((name,j)=>{
 gl.uniform1i(loc(name),j);let t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+j);gl.bindTexture(gl.TEXTURE_2D,t)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
 return t
 })
 let last=-1
 return function(i,n,angle,pitch,time,holo){
 if(gl.isContextLost())return null
 if(n!==can.width||can.height!==n){can.width=can.height=n;gl.viewport(0,0,n,n)}
 if(i!==last){
 for(let [j,k] of (i===2?[2,9,10]:[i]).entries()){
 gl.activeTexture(gl.TEXTURE0+j);gl.bindTexture(gl.TEXTURE_2D,tex[j])
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,loaded.get(k));gl.generateMipmap(gl.TEXTURE_2D)
 }
 last=i
 }
 gl.uniform1i(loc('id'),i);gl.uniform1i(loc('mesh'),Number(holo));gl.uniform1f(loc('tm'),time);gl.uniform1f(loc('angle'),angle%(Math.PI*2));gl.uniform1f(loc('tilt'),pitch)
 gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3)
 return can
 }
}
let gpu
try{gpu=setup()}catch(e){console.warn(e)}
function ready(i){
 if(!loaded.has(i)||(i===2&&(!loaded.has(9)||!loaded.has(10)))){
 if(!tasks.has(i)&&active!==i)request(i).catch(()=>{})
 return false}
 active=i;return true
}
function draw(ctx,i,R,a,p,t,h,still){
 if(!ready(i)||!gpu)return false
 const m=ctx.getTransform(),n=Math.min(still?4096:3072,Math.max(192,Math.ceil(R*Math.hypot(m.a,m.b)/32)*64))
 const rendered=gpu(i,n,a,p,t,h)
 if(!rendered)return false
 ctx.drawImage(rendered,-R,-R,2*R,2*R);return true
}
function pixels(i){
 if(!ready(i))return null
 if(software?.i===i)return software
 software=null
 const img=loaded.get(i),cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height
 const c=cv.getContext('2d',{willReadFrequently:true})
 function read(k){c.drawImage(loaded.get(k),0,0);return c.getImageData(0,0,cv.width,cv.height).data}
 software={i,width:cv.width,base:read(i)}
 if(i===2){software.cloud=read(9);software.night=read(10)}
 cv.width=1;return software
}
request(5).catch(()=>{})
return {request,draw,pixels}
})()
function creditPhoto(blob){
 const text=new TextEncoder().encode('Description\0Orbita 3D - adapted maps by Solar System Scope https://www.solarsystemscope.com/textures/ - CC BY 4.0 https://creativecommons.org/licenses/by/4.0/')
 const chunk=new Uint8Array(text.length+12),view=new DataView(chunk.buffer)
 view.setUint32(0,text.length);chunk.set([116,69,88,116],4);chunk.set(text,8)
 let crc=0xffffffff
 for(let i=4;i<chunk.length-4;i++){
 crc^=chunk[i]
 for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)
 }
 view.setUint32(chunk.length-4,~crc)
 return new Blob([blob.slice(0,33),chunk,blob.slice(33)],{type:'image/png'})
}
