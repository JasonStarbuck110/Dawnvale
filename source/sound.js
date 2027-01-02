// One mixer per tab, subject to the browser’s autoplay policy. The game can run without Web Audio or storage.
const sound=(()=>{
  const menu=$('audioMenu'),dialog=$('mixer'),mute=$('silence')
  const play=$('playMusic')
  const storageKey='dawnvale.audio.v1'
  const levels=['music','fx','steps']
  const prefs={music:45,fx:65,steps:100,muted:false}
  const voices=new Set()
  let generation=0
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey))
    for(const key of levels){
      const v=saved?.[key]
      if(Number.isFinite(v)&&v>=0&&v<=100)prefs[key]=v
    }
    prefs.muted=saved?.muted===true
  }catch{}
  const tracks=Object.keys(musicCatalog)
  const byDungeon=new Map(tracks.flatMap(id=>
    (musicCatalog[id].themes||[]).map(theme=>[theme,id])))
  const byLocation=new Map(tracks.map(id=>[musicCatalog[id].location,id]))
  const list=$('songList'),positions=new Map()
  let candidate,enteredAt,preview
  let context,music,effects,footsteps,current,outgoing,requested,nextCheck=0,failed=false
  const decoded=new Map(),lastPlayed=new Map()
  function unavailable(){
    $('soundStatus').textContent='Audio unavailable in this browser.'
    $('soundStatus').hidden=false
  }
  function syncPrompt(){
    const off=prefs.muted||!prefs.music
    play.hidden=failed||!ready||(!off&&context?.state==='running')
    $('musicAction').textContent=prefs.muted?'Unmute':'Play music'
  }
  function startTitle(){
    nextCheck=0
    if(!prefs.muted&&prefs.music)unlock()
    syncPrompt()
  }
  play.onclick=()=>{
    // Only this explicit action may override a saved silence preference.
    if(prefs.muted||!prefs.music){
      prefs.muted=false
      if(!prefs.music)prefs.music=45
      saveLevels()
    }
    unlock()
  }
  function refresh(){
    syncPrompt()
    for(const key of levels){
      $(key+'Vol').value=prefs[key]
      $(key+'Value').textContent=prefs[key]+'%'
    }
    menu.classList.toggle('muted',prefs.muted||!(prefs.music||prefs.fx))
    mute.textContent=prefs.muted?'Unmute':'Mute all'
    if(!context)return
    // Short PCM cues can be warmed up together. Only the active music
    // is decoded so the library of full-length tracks stays inexpensive.
    if(!prefs.muted&&prefs.fx)load('effects')
    if(prefs.muted||!prefs.fx)stopEffects()
    const at=context.currentTime
    footsteps.gain.setTargetAtTime(prefs.steps/100,at,.015)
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
  for(const key of levels){
    const input=$(key+'Vol')
    input.oninput=()=>{
      prefs[key]=Number(input.value)
      if(key!=='steps')prefs.muted=false
      saveLevels()
    }
  }
  $('fxVol').onchange=()=>fx('coin')
  $('stepsVol').onchange=()=>fx('stepGrass',1,0,.145)
  dialog.onkeydown=e=>e.stopPropagation()

  function unlock(){
    if(failed||document.hidden)return
    try{
      if(!context){
        const Audio=window.AudioContext||window.webkitAudioContext
        context=new Audio()
        context.onstatechange=syncPrompt
        music=context.createGain()
        effects=context.createGain()
        footsteps=context.createGain()
        footsteps.connect(effects)
        music.connect(context.destination)
        effects.connect(context.destination)
        refresh()
      }
      if(context.state!=='running')context.resume().catch(()=>{})
      update(performance.now())
    }catch{failed=true;syncPrompt();unavailable()}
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
    stopEffects()
    if(context)context.suspend().catch(()=>{})
  }
  window.addEventListener?.('pagehide',background)
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)background()
    else if(context)unlock()
    else if(ready&&!p)startTitle()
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
  function stopEffects(){
    // Also discard delayed impacts and cues still waiting for the decoder.
    generation++
    lastPlayed.clear()
    for(const voice of voices)voice.stop()
    voices.clear()
  }
  async function fx(name,rate=1,delay=0,volume){
    if(!context||failed||document.hidden||prefs.muted||!prefs.fx||!effectRanges[name])return
    const step=name.startsWith('step')
    if(step&&!prefs.steps)return
    const time=context.currentTime,epoch=generation
    if(time-(lastPlayed.get(name)??-1)<.085)return
    lastPlayed.set(name,time)
    const [offset,duration]=effectRanges[name]
    const clip=await load('effects')
    if(!clip||epoch!==generation||document.hidden||context.currentTime-time>.35||voices.size>=12)return
    const source=context.createBufferSource()
    source.buffer=clip
    source.playbackRate.value=rate
    const gain=context.createGain()
    gain.gain.value=volume??({click:.28,hit:.55,fall:.6,bolt:.6,defeat:.9,level:1})[name]??.8
    source.connect(gain).connect(step?footsteps:effects)
    source.onended=()=>{voices.delete(source);source.disconnect();gain.disconnect()}
    voices.add(source)
    source.start(Math.max(time+delay,context.currentTime),offset,duration)
  }
  function theme(){
    if(!p)return 'title'
    if(stories.active())return stories.music()
    if(delve){
      const boss=delve.room.foes.some(e=>e.h>0&&e.role===3)
      if(boss)return delve.d.theme==='demon'?'demonlord':'boss'
      return byDungeon.get(delve.d.theme)||'dungeon'
    }
    // Keep the grotto's music when returning from its guardian.
    if(inside?.cave)return byDungeon.get(vaults[inside.cave.id]?.theme)||'dungeon'
    // Shops and homes keep the music of the district that owns the door.
    const local=byLocation.get(inside?towns[inside.i][2]:mapLocation(p))
    return local||byLocation.get(biomes[region(p.x,p.y)]?.[4])||'meadows'
  }
  function selectSong(name){
    const track=musicCatalog[name]
    list.value=name
    $('songArea').textContent=track.location
    $('songName').textContent=track.title
    preview=name
    nextCheck=0
  }
  function open(){
    if(!list.options.length){
      for(const id of tracks){
        const track=musicCatalog[id]
        list.add(new Option(track.location+' · '+track.title,id))
      }
    }
    selectSong(theme())
    dialog.showModal()
  }
  list.onchange=()=>selectSong(list.value)
  const step=delta=>selectSong(tracks[(list.selectedIndex+delta+tracks.length)%tracks.length])
  $('previousSong').onclick=()=>step(-1)
  $('nextSong').onclick=()=>step(1)
  dialog.onclose=()=>{
    preview=null
    nextCheck=0
    candidate=theme()
    enteredAt=-Infinity
  }

  async function transition(name){
    requested=name
    if(current?.name===name)return
    const buffer=await load(name)
    if(requested!==name||name!==(preview||theme())||prefs.muted||!prefs.music||document.hidden){
      if(requested===name)requested=current?.name
      decoded.delete(name)
      return
    }
    if(!buffer||current?.name===name)return
    const t=context.currentTime,source=context.createBufferSource(),fade=context.createGain()
    if(current){
      // Resume the melody after a shop visit, a short detour or a preview.
      // Rapid previews need at most one fading track in addition to the new one.
      if(outgoing)outgoing.stop()
      outgoing=current.source
      positions.set(current.name,t-current.start)
      current.fade.gain.setTargetAtTime(0,t,.25)
      current.source.stop(t+1.4)
      // Keep effects cached but release old multi-megabyte music buffers.
      decoded.delete(current.name)
    }
    source.onended=()=>{
      if(outgoing===source)outgoing=null
      source.disconnect()
      fade.disconnect()
    }
    source.loop=true
    // Some decoders leave MP3 encoder delay and frame padding in the buffer.
    const {seconds}=musicCatalog[name]
    const pad=Math.max(0,buffer.duration-seconds)
    source.loopStart=Math.min(pad,1105/24000)
    source.loopEnd=Math.min(buffer.duration,source.loopStart+seconds)
    source.buffer=buffer
    fade.gain.value=0
    fade.gain.setTargetAtTime(1,t,current ? .3 : .09)
    source.connect(fade).connect(music)
    const battle=name==='boss'||name==='demonlord'
    const offset=battle||preview ? 0 : (positions.get(name)||0)%seconds
    source.start(t,source.loopStart+offset)
    current={name,source,fade,start:t-offset}
  }
  function update(t){
    if(!context||failed||!ready||t<nextCheck||document.hidden)return
    nextCheck=t+180
    if(prefs.muted||!prefs.music)return
    const name=preview||theme()
    if(candidate!==name){candidate=name;enteredAt=t}
    if(name===requested)return
    // Avoid a burst of a new theme on a stream crossing or a brief step
    // over a biome boundary. Battles, interiors and previews switch now.
    if(!preview&&!stories.active()&&current&&p&&!inside&&!delve&&requested!=='title'){
      if(t-enteredAt<(name==='waters'?1500:550))return
    }
    transition(name)
  }
  return {fx,update,open,startTitle}
})()
