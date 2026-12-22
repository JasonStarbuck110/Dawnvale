import sys;sys.path.insert(0,'/home/claude/work/tools')
from fxprobe import open_game
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b,page,errors=open_game(pw)
    page.evaluate("begin(0);resume()")
    r=page.evaluate("""()=>{
      const kinds=Object.keys(foeStats);const counts={}
      for(const e of enemies)counts[e.kind]=(counts[e.kind]||0)+1
      const missing=kinds.filter(k=>!art[k]||!art[k].width)
      return {counts,missing,total:enemies.length}}""")
    print(r)
    # line up one of each kind near the hero and screenshot
    page.evaluate("""()=>{
      const ks=Object.keys(foeStats);ks.forEach((k,i)=>{
        const e={x:p.x+((i%6)-2.5)*90,y:p.y+60+Math.floor(i/6)*110,X:0,Y:0,level:5,kind:k,h:100,max:100,next:9e9,hit:0};e.X=e.x;e.Y=e.y;enemies.push(e)})}""")
    page.wait_for_timeout(1200)
    page.screenshot(path='/home/claude/work/scratch/foes.png')
    print(errors[:5])
    b.close()
