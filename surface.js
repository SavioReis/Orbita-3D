function surface(id){
 const W=1024,H=512, size=W*H
 let seed=125+id,random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function noise(w,h){
  const points=Float32Array.from({length:w*h},()=>random()-.5),out=new Float32Array(size)
  for(let j=0;j<H;j++){
   let y=j*h/H,k=Math.floor(y)*w,l=(k+w)%points.length,a=y%1;a=a*a*(3-2*a)
   for(let i=0;i<W;i++){
    let x=i*w/W,m=Math.floor(x),n=(m+1)%w,b=x%1;b=b*b*(3-2*b)
    out[j*W+i]=(1-a)*((1-b)*points[k+m]+b*points[k+n])+a*((1-b)*points[l+m]+b*points[l+n])
   }
  }
  return out
 }
 const rough=new Float32Array(size),fine=new Float32Array(size)
 for(let i=0;i<8;i++){
  let n=noise(8<<i,4<<i)
  for(let p=0;p<size;p++){rough[p]+=n[p]*(.72**i);fine[p]+=n[p]*(i>=3?.88**(i-3):0)}
 }
 const storm=noise(9,60),bands=noise(1,120),band2=noise(1,500)
 const result=new Uint8ClampedArray(size*4)
 let land
 if(id===2){
 let cv=document.createElement('canvas');cv.width=W;cv.height=H
 let ctx=cv.getContext('2d');ctx.scale(W/360,-H/180);ctx.translate(180,-90);ctx.fillStyle='white'
 for(const poly of [
 [-17,14,-15,28,-6,36,11,37,32,31,44,12,51,11,42,-1,39,-15,33,-26,20,-35,13,-33,8,-15,10,3,1,5,-10,5],
 [-10,36,-9,44,2,44,-5,49,10,55,6,61,22,71,38,67,65,70,100,77,145,72,177,66,180,59,162,63,157,50,142,55,132,42,120,39,122,25,108,20,105,10,98,17,99,6,91,22,85,21,77,8,69,22,58,26,54,17,43,13,35,31,25,40,15,45,16,38,7,44,0,40],
 [-168,66,-156,72,-130,70,-100,75,-80,72,-92,58,-75,62,-61,55,-53,47,-70,44,-81,32,-80,25,-86,30,-96,28,-95,19,-87,21,-83,10,-77,8,-86,9,-106,21,-124,42,-126,53,-142,60,-166,58],
 [-80,9,-69,12,-51,4,-49,-1,-35,-6,-41,-20,-49,-27,-58,-37,-68,-55,-75,-49,-70,-22,-82,-5],
 [113,-22,123,-14,134,-12,139,-17,143,-10,154,-27,149,-37,139,-35,130,-31,115,-35],
 [-73,78,-53,83,-16,80,-28,69,-44,60,-58,68],
 [47,-13,50,-17,45,-25,43,-22],[-7,50,-6,58,1,52],[132,32,142,42,140,35],[96,6,106,-6,115,-8,108,-4],[109,6,119,7,117,-4,109,-2],[130,-3,150,-6,146,-10],[169,-47,178,-37,175,-43]
 ]){ctx.beginPath();for(let i=0;i<poly.length;i+=2)ctx.lineTo(poly[i],poly[i+1]);ctx.fill()}
 land=ctx.getImageData(0,0,W,H).data
 }
 for(let p=0;p<size;p++){
 let u=p%W,v=p>>10,s=rough[p],f=fine[p],a=Math.abs(v-256)/256
 let r,g,b
 if(id>=4){
 const dx=(u-492)/(id===4?48:24),dy=(v-301)/(id===4?21:10),d=Math.hypot(dx,dy)
 const y=v+storm[p]*5+f*1.2+Math.sin(u*.01227+v*.08)*2+dy*15*Math.exp(-d*d*.5)
 const j=Math.max(0,Math.min(511,Math.floor(y)))*W
 let z=bands[j]*29+band2[j]*12+storm[p]*12+f*9+s*10+10*Math.cos(y*.19)+6*Math.cos(y*.46)
 const stripe=Math.cos(y*.091+Math.sin(y*.042)*1.4)
 if(id===5){r=238+z+stripe*11-a*82;g=200+z+stripe*19-a*67;b=147+z+stripe*22-a*30}
 if(id===4){let h=stripe*35+z+Math.cos(y*.23)*10;r=211+h*.55;g=168+h;b=127+h*1.25}
 if(id===6){r=117+z*.42;g=216+z*.38;b=230+z*.36}
 if(id===7){r=38+z*.55;g=92+z*.88;b=205+z}
 if(d<1&&id!==6){let mix=(1-d*d)*.8;r+=(id===4?10:-36)*mix;g-=(id===4?74:32)*mix;b-=30*mix}
 }else if(id===2){
 let l=land[((Math.min(511,Math.max(0,v+Math.round(f*6)))<<10)+(u+Math.round(s*8)&1023))*4]
 r=10+s*13;g=57+f*6+s*22;b=125+f*12+s*37
 if(l){let desert=Math.max(0,1-Math.abs(a-.26)*8+s*.6);r=71+desert*131+f*35;g=103+desert*67+s*32;b=58+desert*53+f*15}
 let cloud=Math.min(1,Math.max(0,(s+.46*f-.23)*2,(a-.8+s*.06)*12))
 r+=(245-r)*cloud;g+=(248-g)*cloud;b+=(255-b)*cloud
 }else{
 let c=s*57+f*27+random()*10
 if(id===0)r=162+c,g=154+c,b=147+c
 if(id===1)r=234+c*.54,g=154+c,b=56+c*.6
 if(id===3){r=191+c;g=86+c*.8;b=47+c*.65;if(a+f*.045>.87)r=g=b=226+c*.4}
 }
 result[p*4]=r;result[p*4+1]=g;result[p*4+2]=b
 }
 return result
}
