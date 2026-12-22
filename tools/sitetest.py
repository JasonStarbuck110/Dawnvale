import sys;sys.path.insert(0,'/home/claude/work/tools')
from fxprobe import open_game
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b,page,errors=open_game(pw)
    page.evaluate("begin(0);resume()")
    print(page.evaluate("setPieces.map(s=>s.type+' '+Math.round(s.x)+','+Math.round(s.y)+' r'+region(s.x,s.y)).join(' | ')"))
    n=page.evaluate("setPieces.length")
    for i in range(n):
        t=page.evaluate("i=>{const s=setPieces[i];p.x=s.x+(s.type==='gorge'?-300:s.type==='sky'?-760:s.type==='falls'?250:0);p.y=s.y+(s.type==='gorge'?0:s.type==='sky'?0:s.type==='falls'?200:150);return s.type}",i)
        page.wait_for_timeout(900)
        page.screenshot(path=f'/home/claude/work/scratch/site_{t}.png')
    print(errors[:5]);b.close()
