"""Exercise the real storage and title controls without touching a player's profile."""
from pathlib import Path
import base64,hashlib,json,shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
game=root/'Dawnvale.html'
data=game.read_bytes()
assert data==(root/'index.html').read_bytes()
worker=(root/'offline.js').read_text()
assert 'sha256-'+base64.b64encode(hashlib.sha256(data).digest()).decode() in worker
assert worker.split("'")[3].encode() in data
fixtures={f.stem:f.read_text() for folder in ['tests/saves','docs/story/saves'] for f in (root/folder).glob('*.json')}
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    t=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    errors=[]
    t.on('pageerror',lambda e:errors.append(e.stack))
    t.add_init_script('window.requestAnimationFrame=()=>0')
    t.route('http://local.test/**',lambda r:r.fulfill(path=game,content_type='text/html'))
    t.goto('http://local.test/')
    t.wait_for_function('ready',polling=100,timeout=90000)
    t.set_default_timeout(5000)
    js=t.evaluate
    for name,f in fixtures.items():
        print(name,flush=True)
        js("""bytes=>{
          const original=saveBook.parse(bytes)
          localStorage.setItem(mainSlot,bytes);title()
          const shape=h=>JSON.stringify([h.i,h.l,h.q,h.path,h.skills,h.gear,h.xp,h.gold,h.run?.current,h.relics,h.hotbar,h.supper])
          for(let j=0;j<2;j++){
            continueAdventure()
            if(!p||saveFailed||shape(p)!==shape(original))throw Error('load '+panel.textContent.slice(0,100))
            save();title()
          }
        }""",f)
    js("()=>{localStorage.clear();title();saveBook.create(2);resume();p.gold=41;save();pause();saveBook.open()}")
    with t.expect_download() as dl:
        t.get_by_text('Export current hero').tap()
    file=dl.value.path().read_bytes()
    assert json.loads(file)['hero']['gold']==41
    js('p.gold=93;save();title();saveBook.open()')
    def upload(buf):
        t.locator('input[type=file]').first.set_input_files(dict(name='hero.json',mimeType='application/json',buffer=buf))
    upload(file)
    t.get_by_text('Cancel',exact=True).tap()
    assert js('readSave().gold===93')
    js('saveBook.open()')
    upload(file)
    t.get_by_text('Confirm save').tap()
    assert js("readSave().gold===41&&readSave(mainSlot+'.prior').gold===93")
    js('saveBook.open()')
    t.get_by_text('Before replacement').first.tap()
    t.get_by_text('Confirm save').tap()
    assert js('readSave().gold===93')
    js("""()=>{
      const orig=localStorage.getItem(key)
      const testHero=readSave()
      const mage={...testHero,i:0,weapon:'reed',namedWeapons:['reed']}
      if(saveBook.parse(JSON.stringify(mage)).weapon!=='reed')throw Error('Reed Rod import')
      for(const d of dungeons){
        p=testHero
        const run=generateRun(d)
        saveBook.parse(JSON.stringify({...testHero,run}))
        p=null
      }
      for(const bad of ['{',JSON.stringify({game:'Dawnvale',format:2,hero:readSave()}),
        ...[{version:9},{i:7},{gear:[0,98]},{hotbar:['unknown']},{ward:'UNKNOWN'},{i:0,weapon:'unknown',namedWeapons:['unknown']},{route:'after:pay:99'},{calendar:{}},{neighbors:{0:{}}},{name:'<img>'},{run:{id:4}}].map(o=>JSON.stringify({...readSave(),...o}))]){
          saveBook.preview(0,null,bad)
          if(!panel.textContent.includes('Invalid')||localStorage.getItem(key)!==orig)throw Error('bad restore')
      }
      title()
      saveBook.preview(0,null,orig)
      localStorage.setItem(key,JSON.stringify({...testHero,gold:127}))
      saveBook.confirm()
      if(readSave().gold!==127)throw Error('stale restore')
      title();continueAdventure()
      const loaded=localStorage.getItem(key)
      const setter=Storage.prototype.setItem
      Storage.prototype.setItem=()=>{throw new DOMException('full','QuotaExceededError')}
      p.gold++;save()
      if(!saveFailed||localStorage.getItem(key)!==loaded)throw Error('quota')
      saveBook.leave()
      if(!p||!panel.textContent.includes('Leave without saving'))throw Error('unsaved exit')
      Storage.prototype.setItem=setter
      localStorage.setItem(key,JSON.stringify({...p,gold:100}))
      save()
      if(!saveFailed||readSave().gold!==100)throw Error('other tab')
      title()
      const getter=Storage.prototype.getItem
      Storage.prototype.getItem=()=>{throw new Error('blocked')}
      title();saveBook.create(0);save()
      if(!saveFailed||!p)throw Error('disabled')
      Storage.prototype.getItem=getter
      title()
    }""")
    for w,h in [(320,568),(844,390),(390,844)]:
        t.set_viewport_size(dict(width=w,height=h))
        js('comfort.open()')
        if w==320:
            for i in range(5): js(f'comfort.toggle({i})')
        for action in ['comfort.open()','saveBook.open()','continueAdventure();pause()','inventory()','hero()', 'journal()', 'tree()', 'hotbarPanel()', 'almanac.open()']:
            js(action)
            assert js('panel.scrollWidth<=panel.clientWidth+2'), (w,action,js('[panel.scrollWidth,panel.clientWidth]'))
        js('title()')
    assert not errors, errors
    print('Entry points, worker, two loads, actual download/import, cancellation, rollback, invalid data, quota, disabled storage, stale tab and compact panels passed')
    b.close()
