import sys,json,time
sys.path.insert(0,'/home/claude/work/tools')
from fxprobe import *
from playwright.sync_api import sync_playwright
cls=int(sys.argv[1]) if len(sys.argv)>1 else 0
path=int(sys.argv[2]) if len(sys.argv)>2 else 2
keys=sys.argv[3].split(',') if len(sys.argv)>3 else ['path0']
with sync_playwright() as pw:
    b,page,errors=open_game(pw)
    page.evaluate(f'''()=>{{begin({cls});resume();
      p.l=30;p.xp=0;p.path={path};p.skills=[3,2,3,1];p.sp=0;p.hp=stats()[1];
      p.x=2500;p.y=11500;Object.assign(p,freePosition(p));
      enemies.length=0;
      const base=p;
      const mk=(dx,dy,k)=>{{const h=900;enemies.push({{x:base.x+dx,y:base.y+dy,X:base.x+dx,Y:base.y+dy,level:12,kind:k,h,max:h,next:0,hit:0}})}};
      mk(160,-40,'slime');mk(240,30,'wolf');mk(210,-120,'golem');mk(330,-30,'slime');mk(90,90,'bat');
    }}''')
    page.wait_for_timeout(500)
    for i,key in enumerate(keys):
        r=page.evaluate(f'''()=>{{abilityReady={{}};const ok=castAbility('{key}');return {{ok,note:(document.getElementById('note')||{{}}).textContent}}}}''')
        print(key,r)
        for t in range(3):
            page.wait_for_timeout(180)
            page.screenshot(path=f'/home/claude/work/scratch/fx_{cls}_{path}_{key}_{t}.png',clip={'x':0,'y':150,'width':390,'height':400})
        page.wait_for_timeout(1800)
        # reset enemy health for next cast
        page.evaluate('()=>{for(const e of enemies){e.h=e.max;e.stun=e.slow=e.shock=e.vuln=0;e.dot=null}}')
    print('errors',errors[:6])
    b.close()
