"""Run with python3 tests/unified.py [previous_storm.html previous_exploration.html]."""
from pathlib import Path
import shutil
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
current = root / 'Dawnvale.html'
old_main, old_trails = map(Path, sys.argv[1:]) if len(sys.argv) == 3 else (current, current)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    t = b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    errors = []
    t.on('pageerror', lambda e: errors.append(e.stack))
    t.route('http://local.test/**', lambda r: r.fulfill(path=source,content_type='text/html'))
    t.set_default_timeout(8000)
    js = t.evaluate
    def boot(path):
        global source
        source = path
        t.goto('http://local.test/game')
        t.wait_for_function('ready')
    def tap(name):
        t.get_by_role('button',name=name,exact=True).tap()
    boot(old_trails)
    if old_trails == current:
        js('key=trailSlot')
    js("""begin(0);resume();p.l=28;p.path=2;p.skills=[3,2,2,0];p.gold=77;
      const site=grottos[0];p.x=site.x;p.y=site.y+42;p.loot=[site.loot];
      enterCave(site);hollow(site).open=true;challengeKeeper();save();title()""")
    boot(current)
    tap('Continue')
    assert js('key===trailSlot&&delve?.run.cave===0&&p.gold===77&&abilityList().path4.open')
    js('pause()')
    tap('Retreat')
    assert js('inside.cave.id===0&&hollow(inside.cave).open')
    js('save();title()')
    boot(old_main)
    if old_main == current:
        js('key=mainSlot')
    js('begin(2);resume();p.gold=123;p.l=12;p.found={2:1};p.loot=[25];save();title()')
    boot(current)
    tap('Continue')
    t.get_by_role('button',name='Storm & Wilds',exact=False).tap()
    assert js("key===mainSlot&&p.gold===123&&isFound(2)&&p.i===2&&readSave(trailSlot).gold===77")
    js('journal()')
    tap('Grotto trails')
    t.get_by_role('button',name='Lantern Grotto',exact=False).tap()
    assert js('goal()===grottos[0]')
    js('p.x=goal().x;p.y=goal().y+42;interact()')
    assert js("inside?.lit.every(Boolean)&&!hollow(inside.cave).open")
    def floor(x,y):
        point=js('([x,y])=>{const {ox,oy,w,h}=roomView();return [(x+ox)*innerWidth/w,(y+oy)*innerHeight/h]}',[x,y])
        t.touchscreen.tap(*point)
        t.wait_for_function('!inside?.target')
    for i,x in enumerate([42,114,78,150]):
        floor(x,96)
        assert js('hollow(inside.cave).value')==i+1
    floor(151,49)
    tap('Enter passage')
    assert js('delve.run.cave===0')
    js('pause()')
    tap('Title screen')
    assert not errors,errors
    tap('Continue')
    t.get_by_role('button',name='Exploration',exact=False).tap()
    assert js('p.i===0&&key===trailSlot&&p.gold===77&&readSave(mainSlot).gold===123')
    js('begin(1);resume();const g1=grottos[0];p.x=g1.x;p.y=g1.y+42;enterCave(g1)')
    for x in [34,158]:
        floor(x,74)
        assert js('inside.bats?.length===1')
        js('for(let i=0;i<5&&inside.bats.length;i++)roomAttack(performance.now())')
        assert js('!inside.bats.length')
    floor(96,40)
    tap('Read the seal')
    tap('Try it')
    assert js('p.loot.includes(25)')
    print('Both historical saves, hero selection, keeper reload, journal tracking, tap puzzles and lantern fights passed.')
    assert not errors, errors
    t.unroute('http://local.test/**')
    def serve(route):
        uri = route.request.url.split('/Dawnvale/')[1]
        if uri in ('','Dawnvale.html','exploration/'):
            file = uri if uri.endswith('.html') else uri+'index.html'
            route.fulfill(path=root/file, content_type='text/html')
        else:
            route.abort()
    t.route('http://local.test/Dawnvale/**',serve)
    assert (root/'index.html').read_bytes()==current.read_bytes()
    for link in ('','Dawnvale.html','exploration/'):
        t.goto('http://local.test/Dawnvale/'+link)
        if link=='exploration/':
            t.wait_for_url('**/Dawnvale/Dawnvale.html')
        t.wait_for_function('window.document.querySelector("#titleControls button") !== null')
        assert t.url=='http://local.test/Dawnvale/'+('Dawnvale.html' if link else '')
        tap('Continue')
        assert t.get_by_text('Choose your hero',exact=True).is_visible()
    print('Root, direct game and legacy exploration links passed with shared saves.')
    assert not errors,errors
