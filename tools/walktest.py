import sys;sys.path.insert(0,'/home/claude/work/tools')
from fxprobe import open_game
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b,page,errors=open_game(pw)
    page.evaluate("begin(0);resume()")
    # find a grass spot away from roads/town
    spot=page.evaluate("""()=>{for(let r=900;r<4000;r+=150)for(let a=0;a<6.28;a+=.4){const x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;if(!overWater(x,y)&&region(x,y)>=0&&region(x,y)!==3&&distanceTo(roads,x,y)>200&&!onStreet({x,y}))return {x,y}}return null}""")
    print(spot)
    page.evaluate("s=>{p.x=s.x;p.y=s.y}",spot)
    for i in range(14):
        page.evaluate("()=>{p.x+=14;p.y+=2}");page.wait_for_timeout(90)
    page.wait_for_timeout(120)
    page.screenshot(path='/home/claude/work/scratch/walk.png')
    print(page.evaluate("prints.map(f=>f.kind).join()"),errors[:4])
    b.close()
