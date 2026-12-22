import sys;sys.path.insert(0,'/home/claude/work/tools')
from fxprobe import open_game
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b,page,errors=open_game(pw)
    page.evaluate("begin(0);resume();p.l=40;p.path=2;ensureArsenal&&ensureArsenal()")
    page.evaluate("()=>{p.found={3:1};Object.assign(p,gateStep(dungeons[3]));startRun(3)}");page.wait_for_timeout(1200)
    print(page.evaluate("!!delve"))
    res=page.evaluate("""()=>{const out=[];for(const k of Object.keys(abilityList())){abilityReady={};try{const r=castAbility(k);out.push(k+':'+r)}catch(e){out.push('ERR '+k+' '+e.message)}}return out}""")
    print(res)
    for i in range(6):
        page.wait_for_timeout(500)
        page.evaluate("()=>{const e=living(delve.room)[0];if(e){delve.run.x=e.x-40;delve.run.y=e.y}}")
        page.keyboard.press(' ')
    page.wait_for_timeout(800);page.screenshot(path='/home/claude/work/scratch/delve.png')
    print(errors[:5]);b.close()
