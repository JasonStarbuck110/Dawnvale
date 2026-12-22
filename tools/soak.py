import pathlib,json,random
from playwright.sync_api import sync_playwright
html=pathlib.Path('out/Dawnvale.html').read_text()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args=['--no-sandbox'])
    page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    errs=[];page.on('pageerror',lambda e:errs.append(str(e)[:200]))
    page.set_content(html);page.wait_for_function('ready')
    page.evaluate("()=>{begin(0);resume();window.__f=[];let l=performance.now();const t=()=>{const n=performance.now();window.__f.push(n-l);l=n;requestAnimationFrame(t)};requestAnimationFrame(t)}")
    random.seed(5)
    pos=[]
    for leg in range(40):
        # travel to a random waypoint: a gate, outpost or town, then fight around it
        pt=page.evaluate("(k)=>{const L=[...dungeons.map(d=>[d.x,d.y+80]),...outposts.map(o=>[o.x,o.y+60])];const q=L[k%L.length];Object.assign(p,{x:q[0]+((k*37)%200-100),y:q[1]+((k*53)%160)});return q}",random.randint(0,50))
        for step in range(25):
            ang=random.random()*6.28
            page.evaluate("(a)=>{target=null;keys.d=Math.cos(a)>.3;keys.a=Math.cos(a)<-.3;keys.s=Math.sin(a)>.3;keys.w=Math.sin(a)<-.3;keys[' ']=true}",ang)
            page.wait_for_timeout(120)
        page.evaluate("()=>{for(const k of ['d','a','s','w',' '])keys[k]=false}")
    res=page.evaluate("()=>{const f=window.__f.slice(10).sort((a,b)=>a-b);return {frames:f.length,p50:f[f.length>>1],p95:f[Math.floor(f.length*.95)],max:f[f.length-1],hp:p.hp,kills:enemies.filter(e=>e.h<=0).length,inside:!!inside}}")
    print(json.dumps(res),errs[:5])
    b.close()
