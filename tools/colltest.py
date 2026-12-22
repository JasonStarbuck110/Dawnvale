import sys;sys.path.insert(0,'/home/claude/work/tools')
from fxprobe import open_game
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b,page,errors=open_game(pw)
    page.evaluate("begin(0);resume()")
    r=page.evaluate("""()=>{
      const out={};const tr=(name,s,sx,sy,dx,dy,n)=>{p.x=sx;p.y=sy;for(let i=0;i<n;i++)walkStep(p,dx,dy);out[name]=[Math.round(p.x-s.x),Math.round(p.y-s.y)]}
      const g=setPieces.find(s=>s.type==='gorge');tr('gorge_off_bridge',g,g.x-300,g.y-300,8,0,80)
      tr('gorge_on_bridge',g,g.x-300,g.y,8,0,80)
      const k=setPieces.find(s=>s.type==='sky');tr('sky_off',k,k.x-760,k.y-120,8,0,80);tr('sky_bridge',k,k.x-760,k.y,8,0,80)
      const f=setPieces.find(s=>s.type==='falls');tr('falls_off',f,f.x-200,f.y+150,0,-8,60);tr('falls_bridge',f,f.x+200,f.y+150,0,-8,60)
      return out}""")
    print(r);print(errors[:3]);b.close()
