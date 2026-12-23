// One gesture-unlocked mixer per tab. The game can run without Web Audio or storage.
const sound=(()=>{
  const menu=$('audioMenu'),dialog=$('mixer'),mute=$('silence')
  const storageKey='dawnvale.audio.v1'
  const prefs={music:45,fx:65,muted:false}
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey))
    for(const key of ['music','fx']){
      const v=saved?.[key]
      if(Number.isFinite(v)&&v>=0&&v<=100)prefs[key]=v
    }
    prefs.muted=saved?.muted===true
  }catch{}
  const lengths={dawn:48,road:48,vault:48,crown:40}
  let context,music,effects,current,requested,nextCheck=0,failed=false
  const decoded=new Map(),lastPlayed=new Map()
  function unavailable(){
    $('soundStatus').textContent='Audio unavailable in this browser.'
    $('soundStatus').hidden=false
  }
  function refresh(){
    for(const key of ['music','fx']){
      $(key+'Vol').value=prefs[key]
      $(key+'Value').textContent=prefs[key]+'%'
    }
    menu.classList.toggle('muted',prefs.muted||!(prefs.music||prefs.fx))
    mute.textContent=prefs.muted?'Unmute':'Mute all'
    if(!context)return
    const at=context.currentTime
    music.gain.setTargetAtTime(prefs.muted?0:prefs.music/100,at,.025)
    effects.gain.setTargetAtTime(prefs.muted?0:prefs.fx/100,at,.015)
  }
  function saveLevels(){
    try{localStorage.setItem(storageKey,JSON.stringify(prefs))}catch{}
    refresh()
    nextCheck=0
  }
  refresh()
  mute.onclick=()=>{prefs.muted=!prefs.muted;saveLevels()}
  for(const key of ['music','fx']){
    const input=$(key+'Vol')
    input.oninput=()=>{
      prefs[key]=Number(input.value)
      prefs.muted=false
      saveLevels()
    }
  }
  $('fxVol').onchange=()=>fx('coin')
  dialog.onkeydown=e=>e.stopPropagation()

  function unlock(){
    if(failed||document.hidden)return
    try{
      if(!context){
        const Audio=window.AudioContext||window.webkitAudioContext
        context=new Audio()
        music=context.createGain()
        effects=context.createGain()
        music.connect(context.destination)
        effects.connect(context.destination)
        refresh()
        if(!prefs.muted&&prefs.fx)load('click')
      }
      if(context.state!=='running')context.resume().catch(()=>{})
      update(performance.now())
    }catch{failed=true;unavailable()}
  }
  // On touch screens the release can be the first permitted activation.
  for(const type of ['keydown','pointerdown','pointerup','click']){
    document.addEventListener(type,()=>{
      if(context?.state!=='running')unlock()
    },true)
  }
  document.addEventListener('click',e=>{
    if(e.target.closest('button')&&(!overlay.hidden||!p||dialog.open)&&!e.target.closest('#silence'))fx('click')
  },true)
  function background(){
    if(context)context.suspend().catch(()=>{})
  }
  window.addEventListener?.('pagehide',background)
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)background()
    else if(context)unlock()
  })

  // A shared promise prevents duplicate decoding during rapid taps.
  function load(name){
    if(!decoded.has(name)){
      decoded.set(name,(async()=>{
        const raw=atob(audioClips[name]),bytes=new Uint8Array(raw.length)
        for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
        return await context.decodeAudioData(bytes.buffer)
      })().catch(()=>{unavailable();return null}))
    }
    return decoded.get(name)
  }
  async function fx(name,rate=1,delay=0){
    if(!context||failed||document.hidden||prefs.muted||!prefs.fx)return
    const time=context.currentTime
    if(time-(lastPlayed.get(name)??-1)<.085)return
    lastPlayed.set(name,time)
    const clip=await load(name)
    if(!clip||document.hidden||context.currentTime-time>.35)return
    const source=context.createBufferSource()
    source.buffer=clip
    source.playbackRate.value=rate
    const gain=context.createGain()
    gain.gain.value=({click:.28,hit:.55,fall:.6,bolt:.6,defeat:.9,level:1})[name]??.8
    source.connect(gain).connect(effects)
    source.start(Math.max(time+delay,context.currentTime))
  }
  function theme(){
    if(!p)return 'dawn'
    if(delve)return delve.room.foes.some(e=>e.h>0&&e.role===3)?'crown':'vault'
    if(inside)return inside.cave?'vault':'dawn'
    const district=currentDistrict(p)
    return district>=0&&district!==3?'dawn':'road'
  }
  async function transition(name){
    requested=name
    if(current?.name===name)return
    const buffer=await load(name)
    if(!buffer||requested!==name||current?.name===name)return
    const t=context.currentTime,source=context.createBufferSource(),fade=context.createGain()
    if(current){
      current.fade.gain.setTargetAtTime(0,t,.25)
      current.source.stop(t+1.4)
      // Keep effects cached but release old multi-megabyte music buffers.
      decoded.delete(current.name)
    }
    source.loop=true
    // Some decoders leave MP3 encoder delay and frame padding in the buffer.
    const pad=Math.max(0,buffer.duration-lengths[name])
    source.loopStart=Math.min(pad,1105/24000)
    source.loopEnd=Math.min(buffer.duration,source.loopStart+lengths[name])
    source.buffer=buffer
    fade.gain.value=0
    fade.gain.setTargetAtTime(1,t,current ? .3 : .09)
    source.connect(fade).connect(music)
    source.start(t,source.loopStart)
    current={name,source,fade}
  }
  function update(t){
    if(!context||failed||!ready||t<nextCheck||document.hidden)return
    nextCheck=t+180
    if(prefs.muted||!prefs.music)return
    const name=theme()
    if(name!==requested)transition(name)
  }
  return {fx,update,open(){dialog.showModal()}}
})()
