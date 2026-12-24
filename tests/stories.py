"""Story milestones, replay, input and mobile layout on the built game."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,shutil,json
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    page=b.new_page(is_mobile=True,has_touch=True,viewport={'width':390,'height':844})
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.set_default_timeout(30000)
    page.route('http://local.test/**',lambda r:r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
    page.goto('http://local.test/')
    page.wait_for_function('ready')
    js=page.evaluate
    js("""()=>{window.talkTo=i=>{
        const npc=npcAt(i)
        Object.assign(p,{x:npc.x,y:npc.y+56})
        interact()
    }}""")
    def snapshot(name):
        assert js('stories.active() && panel.hidden && !overlay.hidden')
        assert not errors,errors
        assert js('$("storyScene").scrollWidth <= $("storyScene").clientWidth && $("storyScene").scrollHeight <= $("storyScene").clientHeight+1'),name
        if sys.argv[1:]:
            page.locator('#storyScene').screenshot(path=Path(sys.argv[1])/(name+'.png'))
    for i,(w,h) in enumerate([(390,844),(667,320),(1280,720)]):
        page.set_viewport_size({'width':w,'height':h})
        js(f'begin({i});resume();talkTo(0)')
        page.wait_for_timeout(300)
        assert js('p.q===1&&readSave().q===1')
        snap=js('$("storyStage").toDataURL()')
        page.wait_for_timeout(160)
        assert js('$("storyStage").toDataURL()')!=snap
        page.tap('#storyStage')
        page.keyboard.press('Enter')
        page.wait_for_timeout(550)
        snapshot('letter-'+str(w))
        page.tap('#skipScene')
        assert js('!stories.active()&&!panel.hidden&&!overlay.hidden&&p.q===1')
        js('resume();talkTo(0)')
        assert not js('stories.active()')
        js('resume();talkTo(1)')
        assert js('p.q===2&&readSave().q===2')
        page.tap('#nextScene')
        page.tap('#nextScene')
        snapshot('sun-'+str(w))
        page.keyboard.press('Space')
        page.wait_for_timeout(680)
        assert js('stories.music()==="castle"'),js('$("storyLine").textContent')
        snapshot('vision-'+str(w))
        page.tap('#nextScene')
        page.wait_for_timeout(600)
        snapshot('slime-'+str(w))
        page.tap("#nextScene")
        assert js('$("nextScene").textContent==="Finish"')
        page.tap('#nextScene')
        assert js('!stories.active()&&!panel.hidden&&!overlay.hidden&&panel.textContent.includes("four wild slimes")')
        js('resume();pause()')
        before=js('JSON.stringify(p)')
        page.tap('#panel button:has-text("Memories")')
        page.tap('#panel button.wide:nth-of-type(2)')
        assert js('stories.active()')
        page.keyboard.press('Escape')
        assert js('!stories.active()&&!overlay.hidden&&panel.textContent.includes("Memories")')
        after=js('p')
        state=json.loads(before)
        # The periodic autosave refreshes the timestamp even with no active
        # cooldowns. Compare the actual timers and every other save field.
        for record in (state,after):
            timers=record['abilityTimers']
            if not timers['remaining']:
                timers.pop('at')
        assert state==after,[(k,str(state[k])[:50],str(after[k])[:50]) for k in state if state[k]!=after[k]]
        js('resume();talkTo(0);resume();talkTo(0)')
        assert js('p.gold===11&&p.xp===40&&!stories.active()')
        print(w,h,'passed',flush=True)
    page.emulate_media(reduced_motion='reduce')
    js('begin(0);resume();talkTo(0)')
    a=js('$("storyStage").toDataURL()')
    page.wait_for_timeout(180)
    assert a==js('$("storyStage").toDataURL()')
    assert not errors,errors
    b.close()
