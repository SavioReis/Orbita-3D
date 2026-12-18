function score(){
 if(!window.AudioContext)return null
 const ac=new AudioContext(),master=ac.createGain(),engine=ac.createOscillator(),power=ac.createGain(),echo=ac.createDelay(2),feedback=ac.createGain()
 master.gain.value=.58;master.connect(ac.destination)
 echo.delayTime.value=.46;feedback.gain.value=.36;echo.connect(feedback).connect(echo);feedback.connect(master)
 engine.type='triangle';engine.frequency.value=39;power.gain.value=.04;engine.connect(power).connect(master);engine.start()
 function note(freq,amp,dur,attack,pan=0,end=freq,start=ac.currentTime){
 let o=ac.createOscillator(),gain=ac.createGain(),p=ac.createPanner()
 p.panningModel='HRTF';p.positionX.value=pan;p.positionZ.value=-1;p.positionX.linearRampToValueAtTime(-pan,start+dur)
 o.frequency.setValueAtTime(freq,start);o.frequency.exponentialRampToValueAtTime(end,start+dur)
 gain.gain.setValueAtTime(.0001,start);gain.gain.linearRampToValueAtTime(amp,start+attack);gain.gain.exponentialRampToValueAtTime(.0001,start+dur)
 o.connect(gain).connect(p);p.connect(master);p.connect(echo);o.start(start);o.stop(start+dur)
 }
 let bar=0,next=0
 return {ac,update(speed){
 const t=ac.currentTime
 engine.frequency.setTargetAtTime(39+speed*45,t,.14);power.gain.setTargetAtTime(.036+speed*.075,t,.16)
 if(t<next)return
 const chord=[[0,7,12,15,22],[ -4,3,8,15,20],[-2,5,10,17,22],[-5,2,7,14,19]][bar++%4]
 let hz=n=>73.42*2**(n/12)
 chord.forEach((v,i)=>note(hz(v),.092-i*.011,8.5,1.85,i%2?-.72:.7))
 for(let i=0;i<8;i++){
 let f=hz(chord[[1,2,3,2,4,3,2,3][i]]+12)
 note(f,.029,2.5,.09,i%2?1:-1,f,t+i*.55)
 }
 next=t+4.4
 },warp(){note(46,.24,2.3,.82,-1,165);note(98,.28,2,.08,.35,28,ac.currentTime+1.13);note(190,.037,1.8,.78,1.7,960)},
 ping(){note(520,.078,.36,.018,.45,730);note(830,.08,.54,.01,-.45,830,ac.currentTime+.15)},
 mute(off){master.gain.setTargetAtTime(off?0:.58,ac.currentTime,.04)}}
}
