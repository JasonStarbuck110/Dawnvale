import sys;sys.path.insert(0,'/home/claude/work/tools')
from fxprobe import open_game
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b,page,errors=open_game(pw)
    page.evaluate("begin(0);resume()")
    print(page.evaluate("dungeons.map(d=>d.id+':'+isFound(d.id)+':'+(d.prop&&d.prop.img)).join(' ')"))
    for id in (0,8):
        page.evaluate("id=>{const d=dungeons[id];p.x=d.x+60;p.y=d.y+420}",id)
        page.wait_for_timeout(700)
        page.screenshot(path=f'/home/claude/work/scratch/hid{id}a.png')
        page.evaluate("id=>{const d=dungeons[id];p.x=d.x+40;p.y=d.y+260}",id)
        page.wait_for_timeout(500)
        page.evaluate("id=>{const d=dungeons[id];p.x=d.x;p.y=d.y+150}",id)
        page.wait_for_timeout(900)
        page.screenshot(path=f'/home/claude/work/scratch/hid{id}b.png')
        print(id,page.evaluate("id=>[isFound(id),dungeons[id].prop.img,!!nearestGate()]",id))
    page.evaluate("p.seek=5;g=goal();window._g=g");print(page.evaluate("[_g.x,_g.y,dungeons[5].x,dungeons[5].y]"))
    page.evaluate("dungeonAtlas(5)");page.wait_for_timeout(600)
    page.screenshot(path='/home/claude/work/scratch/atlas.png')
    print(errors[:5]);b.close()
