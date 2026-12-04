import test from 'node:test'
import assert from 'node:assert/strict'

test('the locker schedules audio only for interactions and distinguishes paper, metal and camera',async()=>{
 const events=[]
 const parameter={setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}}
 const node=type=>({
   gain:{...parameter},frequency:{...parameter,exponentialRampToValueAtTime(end){this.end=end}},
   Q:{value:0},connect(target){this.output=target;return target},stop(){},
   start(at){events.push({type,at,frequency:this.output?.frequency?.end})}
 })
 let count=0
 class Context{
  constructor(){count++;this.state='suspended';this.sampleRate=8000;this.currentTime=1;this.destination=node('destination')}
  createGain(){return node('gain')}
  createBuffer(_channels,length){return {getChannelData:()=>new Float32Array(length)}}
  createBufferSource(){return node('noise')}
  createBiquadFilter(){return node('filter')}
  createOscillator(){return node('tone')}
  resume(){this.state='running';return Promise.resolve()}
 }
 globalThis.window={AudioContext:Context}
 try{
  const {playLockerSound}=await import('../src/locker-audio.js')
  assert.equal(count,0)
  playLockerSound('paper')
  await Promise.resolve()
  assert.equal(count,1)
  assert.equal(events.length,3)
  assert.ok(events.every(e=>e.type==='noise'))
  assert.ok(events[0].at<1.01)
  events.length=0
  playLockerSound('open')
  assert.ok(events.some(e=>e.type==='tone'&&e.at<1.01))
  events.length=0
  playLockerSound('close')
  assert.ok(events.some(e=>e.at<1.01)&&events.some(e=>e.at>1.75))
  events.length=0
  playLockerSound('approach')
  playLockerSound('retreat')
  assert.deepEqual(events.map(e=>e.frequency),[1520,375])
  events.length=0
  playLockerSound('pc-on')
  assert.equal(events.filter(e=>e.type==='tone').length,3)
  assert.ok(events.at(-1).at>events[1].at)
  events.length=0
  playLockerSound('pc-off')
  assert.equal(events.filter(e=>e.type==='tone').length,2)
  events.length=0
  for(const cue of ['pc-click','pc-page','pc-open'])playLockerSound(cue)
  assert.equal(events.length,6)
  assert.equal(count,1)
 }finally{delete globalThis.window}
})
