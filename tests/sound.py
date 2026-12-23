"""Test the generated standalone HTML and real Web Audio decoders."""
from pathlib import Path
import shutil, sys
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
# Observe the mix while leaving the audio graph connected to its normal outputs.
probe="""()=>{
  window.started=[]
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
    started.push([this.loop,this.buffer.duration])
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
    page.set_default_timeout(16000)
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
        assert js('$("titleScene").width===270 && !window.ac')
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
        assert not js('!!window.ac')
        tap('#audioMenu')
        wait("songs.includes('dawn') && played.includes('click')")
        wait('peak(0)>.001')
        assert js('ac.state==="running" && $("mixer").open')
        page.locator('#musicVol').fill('25')
        page.locator('#fxVol').fill('50')
        tap('#silence')
        page.wait_for_timeout(450)
        assert js('peak(0)<.0001 && peak(1)<.0001')
        page.reload()
        wait('ready')
        assert js('$("audioMenu").classList.contains("muted") && !window.ac')
        tap('#audioMenu')
        assert js('$("musicVol").value==="25" && $("fxVol").value==="50" && !songs.length')
        tap('#silence')
        wait('peak(0)>.001')
        tap('#mixer .gold')
        tap('#titleControls .gold')
        tap('#paths button:nth-child(2)')
        js('resume();attack()')
        wait("played.includes('sword')")
        js('p.hp=1;drink();reward(xpGoal());draw(performance.now());pause()')
        wait("played.includes('potion') && played.includes('level')")
        tap('#panel button:has-text("Sound")')
        page.keyboard.press('Escape')
        wait('!$("mixer").open')
        assert js('!overlay.hidden')
        js("Object.assign(p,gateStep(dungeons[0]));resume()")
        wait("songs.at(-1)==='road'")
        js("startRun(0);pause()")
        wait("songs.at(-1)==='vault'")
        js("p.run.current=p.run.rooms.findIndex(r=>r.tag==='B');prepareRoom();pause()")
        wait("songs.at(-1)==='crown'")
        tap('#panel button:has-text("Sound")')
        tap('#mixer .gold')
        js("title()")
        wait("songs.at(-1)==='dawn'")
        js("for(const k in audioClips)if(!songs.includes(k))sound.fx(k)")
        wait("Object.keys(audioClips).every(k=>songs.includes(k)||played.includes(k))")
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

with sync_playwright() as pw:
    for name in sys.argv[1:] or ['chromium']:
        check(pw,name)
