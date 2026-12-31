"""Load the three transition fixtures. Optional argument records a silent MP4.

Use an isolated browser. A scripted finishing hit skips the approach and fight.
"""
import json
from pathlib import Path
import shutil
import subprocess
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':960,'height':640},device_scale_factor=1)
    errors = []
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.route('http://local.test/**',lambda r:r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
    page.goto('http://local.test/')
    page.wait_for_function('ready',timeout=90000)
    js = page.evaluate
    for name in ['unpaid','paid','home']:
        data = json.loads((root/'docs/story/saves'/(name+'.json')).read_text())
        js("""data=>{
          start(data)
          const check=(ok,why)=>{if(!ok)throw Error(why)}
          const state=()=>JSON.stringify([p.q,p.supper,p.promises,p.side,p.townStories,p.passage])
          const expected=state()
          window.verifyRematch=()=>check(expected===state()&&p.clears[19]===2&&!stories.active(),'ending changed')
          const stash=groundLoot().find(b=>b.grade===2)
          Object.assign(p,{x:stash.x,y:stash.y})
          const gold=p.gold
          pickUpDrops()
          check(p.gold>gold,'first stash')
          Object.assign(p,gateStep(dungeons[19]))
          gatePanel(19)
          check(!stories.active(),'tower repeated')
          startRun(19)
          check(delve?.d.id===19,'re-entry')
          p.run.current=p.run.rooms.findIndex(r=>r.tag==='B')
          prepareRoom()
          const boss=delve.room.foes.find(e=>e.role===3)
          Object.assign(delve.run,{x:boss.x,y:boss.y+44})
          boss.h=1;last=0
          draw(performance.now())
        }""",data)
        recording = name=='home' and len(sys.argv)>1
        if recording:
            # Keep the last enemy poised until the first rendered frame.
            frames = [page.screenshot()]*6
        js("last=0;attack()")
        if recording:
            for _ in range(42):
                frames.append(page.screenshot())
                if js('!overlay.hidden'):
                    break
        page.wait_for_function('!overlay.hidden',timeout=10000)
        js("""()=>{
          verifyRematch()
          if(panel.querySelector('h1').textContent!=='Dungeon cleared')throw Error('first victory panel')
        }""")
        if recording:
            frames.extend([page.screenshot()]*12)
        js("""()=>{
          // Inspect the exit stash in the same frame, before auto-pickup.
          panel.querySelector('button[onclick="leaveRun()"]').click()
          start(readSave());verifyRematch()
          const drops=groundLoot().filter(b=>b.grade===2)
          if(drops.length!==1||drops[0].packs.length!==1)throw Error('stash count '+JSON.stringify(groundLoot()))
          const bag=drops[0],gold=p.gold,coins=bag.packs[0].gold
          Object.assign(p,{x:bag.x,y:bag.y});pickUpDrops()
          start(readSave());pickUpDrops()
          if(p.gold!==gold+coins||groundLoot().some(b=>b.packs.some(pack=>pack.gold)))throw Error('duplicate loot')
          verifyRematch()
        }""")
        if recording:
            frames.extend([page.screenshot()]*10)
            subprocess.run(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','12',
                            '-i','pipe:0','-an','-pix_fmt','yuv420p','-c:v','libx264',
                            '-movflags','+faststart',sys.argv[1]], input=b''.join(frames), check=True)
        assert not errors,errors
        print(name,'rematch, saved loot and ending passed',flush=True)
    browser.close()
