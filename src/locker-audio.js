const MASTER_GAIN=.29
let ctx,bus,grain,lastCue,lastAt,sequence=0
function tone(t,hz,end,duration,level,type='sine'){
 const oscillator=ctx.createOscillator(),amp=ctx.createGain()
 oscillator.type=type
 oscillator.frequency.setValueAtTime(hz,t)
 oscillator.frequency.exponentialRampToValueAtTime(end,t+duration)
 amp.gain.setValueAtTime(.0001,t)
 amp.gain.exponentialRampToValueAtTime(level,t+.004)
 amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
 oscillator.connect(amp).connect(bus)
 oscillator.start(t)
 oscillator.stop(t+duration+.01)
}
function texture(t,kind,hz,duration,level,end=hz,attack=.005){
 const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=ctx.createGain()
 noise.buffer=grain
 filter.type=kind
 filter.Q.value=kind==='bandpass'?1.2:.4
 filter.frequency.setValueAtTime(hz,t)
 filter.frequency.exponentialRampToValueAtTime(end,t+duration)
 amp.gain.setValueAtTime(.0001,t)
 amp.gain.linearRampToValueAtTime(level,t+Math.min(attack,duration*.2))
 amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
 noise.connect(filter).connect(amp).connect(bus)
 noise.start(t,Math.random()*.2)
 noise.stop(t+duration+.01)
}
function cue(name,t,instant){
 if(name==='key'){
  texture(t,'bandpass',2800,.06,.19,2100)
  tone(t+.01,1160,800,.08,.07,'triangle')
  texture(t+.16,'bandpass',1800,.13,.16,750)
  tone(t+.23,250,135,.065,.12)
 }else if(name==='open'){
  texture(t,'bandpass',2150,.075,.38,1450)
  tone(t,1020,710,.094,.13,'triangle')
  texture(t+.025,'bandpass',730,.35,.34,480,.02)
  tone(t+.06,218,129,.26,.13,'triangle')
 }else if(name==='close'){
  const contact=t+(instant ? .012 : .79)
  texture(t,'bandpass',610,instant ? .065 : .33,.31,990)
  tone(t,177,117,instant ? .06 : .28,.10,'triangle')
  texture(contact,'bandpass',1770,.13,.52,870)
  tone(contact,145,51,.18,.42)
  tone(contact+.006,890,532,.125,.16,'triangle')
 }else if(name==='paper'){
  texture(t,'highpass',950,.18,.62,2350,.002)
  texture(t+.016,'bandpass',1650,.22,.54,3200,.004)
  texture(t+.115,'highpass',2550,.14,.27,1700)
 }else if(name==='stow'){
  texture(t,'highpass',2450,.20,.34,1450)
  texture(t+.10,'bandpass',1680,.20,.39,910)
  tone(t+.24,135,72,.075,.13)
 }else if(name==='approach'){
  texture(t,'bandpass',460,.19,.29,1520,.015)
 }else if(name==='retreat'){
  texture(t,'bandpass',1420,.19,.26,375,.011)
 }else if(name==='pc-on'){
  texture(t,'bandpass',650,.14,.17,1080)
  tone(t+.042,392,400,.14,.10,'triangle')
  tone(t+.138,587,608,.20,.092,'sine')
  tone(t+.227,784,802,.28,.062,'sine')
 }else if(name==='pc-off'){
  tone(t,523,496,.13,.092,'sine')
  tone(t+.09,349,253,.21,.075,'triangle')
  texture(t+.12,'bandpass',510,.22,.15,190,.012)
 }else if(name==='pc-page'){
  texture(t,'bandpass',1300,.083,.14,2300)
  tone(t+.012,470,545,.095,.062,'triangle')
 }else if(name==='pc-open'){
  tone(t,306,426,.095,.095,'triangle')
  tone(t+.047,573,615,.105,.060,'sine')
 }else if(name==='pc-click'){
  texture(t,'bandpass',2000,.043,.15,950)
  tone(t,335,224,.049,.053,'triangle')
 }else if(name==='tap'){
  texture(t,'bandpass',1480,.055,.25,960)
  tone(t,385,240,.062,.064)
 }
}
export function playLockerSound(name,{instant=false}={}){
 if(typeof window==='undefined')return
 const Context=window.AudioContext||window.webkitAudioContext
 if(!Context)return
 const stamp=++sequence
 const started=performance.now()
 try{
  if(!ctx||ctx.state==='closed'){
   ctx=new Context()
   bus=ctx.createGain()
   bus.gain.value=MASTER_GAIN
   bus.connect(ctx.destination)
   grain=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.8),ctx.sampleRate)
   const samples=grain.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
   lastCue=undefined
  }
  const activeContext=ctx
  const play=()=>{
   if(ctx!==activeContext||ctx.state!=='running'||stamp!==sequence||performance.now()-started>280)return
   const now=ctx.currentTime
   if(lastCue===name&&now-lastAt<.06)return
   lastCue=name;lastAt=now
   cue(name,now+.005,instant)
  }
  if(ctx.state==='running')play()
  else void Promise.resolve(ctx.resume()).then(play).catch(()=>{})
 }catch{/* Audio may be blocked; interaction never waits for it. */}
}
