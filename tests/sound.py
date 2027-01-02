"""Test the generated standalone HTML and real Web Audio decoders."""
from pathlib import Path
import shutil, sys
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
# Observe the mix while leaving the audio graph connected to its normal outputs.
probe="""()=>{
  window.started=[]
  window.loops=new Set()
  window.buses=[]
  const connect=AudioNode.prototype.connect, start=AudioBufferSourceNode.prototype.start
  AudioNode.prototype.connect=function(target,...args){
    if(target===this.context.destination){
      window.ac=this.context
      const meter=ac.createAnalyser()
      connect.call(this,meter)
      buses.push(meter)
    }
    return connect.call(this,target,...args)
  }
  AudioBufferSourceNode.prototype.start=function(...args){
    if(this.loop){
      loops.add(this)
      this.addEventListener('ended',()=>loops.delete(this))
    }
    started.push([this.loop,args[2]??this.buffer.duration])
    return start.apply(this,args)
  }
  window.peak=n=>{
    const meter=buses[n],a=new Float32Array(meter.fftSize)
    meter.getFloatTimeDomainData(a)
    return Math.max(...a)
  }
}"""
def check(pw,engine):
    kind=getattr(pw,engine)
    args={'executable_path':shutil.which('chromium'),'args':['--no-sandbox']} if engine=='chromium' else {}
    if engine=='webkit':
        args['executable_path']=kind.executable_path
    browser=kind.launch(**args)
    mobile=engine!='firefox'
    page=browser.new_page(has_touch=mobile,is_mobile=mobile,viewport={'width':390,'height':844})
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.set_default_timeout(60000)
    def tap(selector):
        if mobile: page.tap(selector)
        else: page.click(selector)
    # Record successful decode and playback separately. Use only the test copy.
    html=(root/'Dawnvale.html').read_text().replace(
        'source.buffer=clip','played.push(name);source.buffer=clip').replace(
        'source.buffer=buffer','songs.push(name);source.buffer=buffer')
    page.add_init_script('window.played=[];window.songs=[];('+probe+')()')
    page.route('http://local.test/**',lambda r:r.fulfill(body=html,content_type='text/html'))
    js=page.evaluate
    wait=page.wait_for_function
    try:
        page.goto('http://local.test/')
        wait('ready && !$("titleScene").hidden')
        assert js('$("titleScene").width===270 && !!window.ac')
        frame=js('$("titleScene").toDataURL()')
        page.wait_for_timeout(265)
        assert js('$("titleScene").toDataURL()')!=frame
        page.set_viewport_size({'width':1024,'height':650})
        wait('$("titleScene").width===624')
        assert js('$("coverArt").getBoundingClientRect().width===$("titleScene").getBoundingClientRect().width')
        page.emulate_media(reduced_motion='reduce')
        wait('$("titleScene").hidden')
        page.emulate_media(reduced_motion='no-preference')
        wait('!$("titleScene").hidden')
        # A normal page load requests First Light without opening settings.
        wait("songs.includes('title')")
        if js("ac.state!=='running'"):
            tap('#playMusic')
        wait('peak(0)>.001 && $("playMusic").hidden')
        assert js('songs.length===1 && !$("mixer").open')
        tap('#audioMenu')
        wait("songs.includes('title') && played.includes('click')")
        wait('peak(0)>.001')
        assert js('ac.state==="running" && $("mixer").open')
        assert js('$("songList").options.length===25')
        tap('#nextSong')
        wait("songs.at(-1)==='briarbrook'")
        tap('#previousSong')
        wait("songs.at(-1)==='title'")
        page.select_option('#songList','gloaming')
        wait("songs.at(-1)==='gloaming'")
        assert js('$("songArea").textContent==="The Gloaming"')
        tap('#mixer .gold')
        wait("songs.at(-1)==='title'")
        tap('#audioMenu')
        page.locator('#musicVol').fill('25')
        page.locator('#fxVol').fill('50')
        page.locator('#stepsVol').fill('0')
        js("sound.fx('stepWood')")
        assert js("!played.includes('stepWood')")
        js("sound.fx('stepStone',1,3)")
        assert js("!played.includes('stepStone')")
        page.locator('#stepsVol').fill('35')
        js("sound.fx('stepWood')")
        wait("played.includes('stepWood')")
        js("sound.fx('stepStone',1,3)")
        wait("played.includes('stepStone')")
        tap('#silence')
        page.wait_for_timeout(450)
        assert js('peak(0)<.0001 && peak(1)<.0001')
        assert js('loops.size<=2')
        page.reload()
        wait('ready')
        assert js('$("audioMenu").classList.contains("muted") && !window.ac && !$("playMusic").hidden')
        tap('#audioMenu')
        assert js('$("musicVol").value==="25" && $("fxVol").value==="50" && $("stepsVol").value==="35" && !songs.length')
        tap('#silence')
        wait('peak(0)>.001')
        tap('#mixer .gold')
        tap('#titleControls .gold')
        tap('#paths button:nth-child(2)')
        js('resume();attack()')
        wait("played.includes('sword') && songs.at(-1)==='briarbrook'")
        js('p.hp=1;drink();reward(xpGoal());draw(performance.now());pause()')
        wait("played.includes('potion') && played.includes('level')")
        tap('#panel button:has-text("Sound")')
        page.keyboard.press('Escape')
        wait('!$("mixer").open')
        assert js('!overlay.hidden')
        # Drive actual world positions while paused to avoid combat during travel.
        def expect(track):
            wait(f"songs.at(-1)==='{track}'")
        for i,name in enumerate(['briarbrook','sunmill','rosehaven','nightspire',
                                 'mossport','emberleaf','frostwatch','tidefall']):
            js(f'Object.assign(p,at(towns[{i}]))')
            expect(name)
        js("enterRoom(doors.find(d=>d.i===1));pause()")
        expect('sunmill')
        js('clearRoom()')
        js("""() => {window.findZone=i=>{
            const [x,y]=biomes[i]||towns[0]
            for(let dist=0;dist<=2400;dist+=150){
              for(let k=0;k<8;k++){
                const a={x:x+dist*Math.cos(k*.785),y:y+dist*Math.sin(k*.785)}
                if(region(a.x,a.y)===i&&currentDistrict(a)<0&&!overWater(a.x,a.y)){
                  Object.assign(p,a)
                  return
                }
              }
            }
            throw Error("Missing zone "+i)
        }}""")
        for i,name in enumerate(['meadows','wildwood','honeyfields','amber',
                                 'frost','coast','petal','gloaming'],-1):
            js(f'findZone({i})')
            expect(name)
        js('p.x=40;p.y=40')
        page.wait_for_timeout(400)
        assert js("songs.at(-1)==='gloaming'")
        expect('waters')
        # Open the four errand paths before touring all dungeon themes.
        js('p.side.fill(3);p.passage=7;p.q=4;passages.load();relief.sync()')
        # Visit every entrance, then a boss room for each exploration track.
        routes=['dungeon','crypts','stronghold','dungeon','stronghold',
                'dungeon','dungeon','sanctum','sanctum','crypts',
                'sanctum','stronghold','sanctum','sanctum','crypts',
                'sanctum','stronghold','stronghold','crypts','castle']
        tested=set()
        for i,explore in enumerate(routes):
            battle='demonlord' if i==19 else 'boss'
            js(f"clearDelve();p.run=null;p.q=4;p.l=60;Object.assign(p,gateStep(dungeons[{i}]));discoverTick();startRun({i});pause()")
            expect(explore)
            if explore in tested:
                continue
            tested.add(explore)
            tap('#panel button:has-text("Sound")')
            assert js(f'$("songList").value==="{explore}" && $("songName").textContent===musicCatalog["{explore}"].title')
            tap('#mixer .gold')
            js("p.run.current=p.run.rooms.findIndex(r=>r.tag==='B');prepareRoom();pause()")
            expect(battle)
            tap('#panel button:has-text("Sound")')
            assert js(f'$("songList").value==="{battle}"')
            tap('#mixer .gold')
            js("delve.room.foes.forEach(e=>e.h=0)")
            expect(explore)
        js('clearDelve();p.run=null;p.x=grottos[0].x;p.y=grottos[0].y+42;enterCave(grottos[0]);pause()')
        expect('sanctum')
        js("title()")
        expect('title')
        assert js('new Set(songs).size===25')
        wait('loops.size===1')
        # A burst is capped at twelve voices. Retry missing cues as voices finish.
        js("""async()=>{
          for(let n=0;n<100;n++){
            const missing=Object.keys(effectRanges).filter(k=>!played.includes(k))
            if(!missing.length)return
            await Promise.all(missing.map(k=>sound.fx(k,1,0,0)))
            await new Promise(r=>setTimeout(r,160))
          }
        }""")
        wait("Object.keys(effectRanges).every(k=>played.includes(k))")
        assert js('started.every(([loop,d])=>loop?d>=39.95:d>.055)')
        assert js('$("soundStatus").hidden')
        # A device without Web Audio still permits starting a hero.
        result=js('[songs,new Set(played).size]')
        page.add_init_script("window.AudioContext=window.webkitAudioContext=undefined")
        page.reload()
        wait('ready')
        tap('#titleControls button:last-child')
        wait("document.querySelector('#paths')")
        assert js('!$("soundStatus").hidden')
        assert not errors,errors
        print(engine,'passed',result,flush=True)
    except Exception:
        print(engine,errors[:2],js('[songs,played,started,window.ac?.state,$("soundStatus").textContent]'))
        raise
    finally:
        browser.close()

def title_policy(pw):
    # Headless Chromium can allow autoplay despite browser flags. Force a
    # suspended real AudioContext on one pass, with resume gated by input.
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),
        args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    try:
        for blocked in (False,True):
            page=browser.new_page(has_touch=True,is_mobile=True,viewport={'width':390,'height':844})
            page.route('http://local.test/**',lambda r:r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
            page.add_init_script('('+probe+')()')
            if blocked:
                page.add_init_script("""
                // Automation can set navigator.userActivation during evaluation.
                // Only a real input event should release this simulated block.
                let titleGesture=false
                for(const type of ['pointerdown','pointerup','click','keydown']){
                  window.addEventListener(type,e=>{if(e.isTrusted)titleGesture=true},true)
                }
                window.AudioContext=class extends AudioContext{
                    constructor(){super();super.suspend()}
                    resume(){
                      if(titleGesture)return super.resume()
                      return Promise.reject(new DOMException('Gesture required','NotAllowedError'))
                    }
                }""")
            page.goto('http://local.test/')
            wait=page.wait_for_function
            wait('ready && window.ac')
            if blocked:
                wait('ac.state==="suspended" && !$("playMusic").hidden')
                page.tap('#playMusic')
            wait('ac.state==="running" && peak(0)>.001 && $("playMusic").hidden')
            page.touchscreen.tap(175,372)
            assert page.evaluate('!p && !$("mixer").open && started.filter(s=>s[0]).length===1')
            page.close()
        print('Autoplay, gesture fallback and single title loop passed',flush=True)
    finally:
        browser.close()

with sync_playwright() as pw:
    for name in sys.argv[1:] or ['chromium']:
        if name=='chromium': title_policy(pw)
        check(pw,name)
