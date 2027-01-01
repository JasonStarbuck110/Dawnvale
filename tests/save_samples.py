"""Create isolated pre-update fixtures from a specified standalone build."""
import json
import shutil
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

base = Path(sys.argv[1]).resolve()
dest = Path(sys.argv[2])
dest.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    page=browser.new_page()
    page.add_init_script("window.requestAnimationFrame=()=>0")
    page.route('http://local.test/**',lambda r:r.fulfill(path=base,content_type='text/html'))
    page.goto('http://local.test/')
    page.wait_for_function("ready",polling=100,timeout=90000)
    records=page.evaluate("""()=>{
      draw=()=>{}
      const samples={}
      begin(1);resume();samples.fresh=readSave()
      samples.early=readSave();delete samples.early.calendar;delete samples.early.neighbors
      delete samples.early.version;delete samples.early.land
      for(const [cls,slot] of [[0,mainSlot],[2,trailSlot]]){
        key=slot;begin(cls);resume();reward(35000);choosePath(0);resume()
        p.relics.items[0]={rank:[3,3],stock:[4,3,2,1],radiant:true}
        p.relics.worn=[0,0];p.relics.latest=0;p.ward='fire';p.infusion='water'
        p.hotbar=['path0','technique','utility','dodge','potion'];p.barManual=Array(5).fill(true)
        Object.assign(p,at(towns[0]));questConversation(0);resume()
        p.bag.ironHook='bare';p.gold=200+cls;save();samples[slot]=readSave()
      }
      begin(2);resume();Object.assign(p,gateStep(dungeons[0]));discoverTick();startRun(0)
      p.run.current=p.run.rooms.findIndex(r=>r.tag==='B');prepareRoom();save()
      samples.dungeon=readSave()
      return samples
    }""")
    for name,data in records.items():
        (dest/(name+'.json')).write_text(json.dumps(data,separators=(',',':'))+'\n')
    browser.close()
