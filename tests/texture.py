from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args=['--no-sandbox'])
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.set_content((root/'Dawnvale.html').read_text())
    page.wait_for_function('ready')
    print(page.evaluate("""()=>{
      const seen=new Set()
      let equal=0
      for(const g of grottos){
        const x=Math.floor(g.x/CHUNK),y=Math.floor(g.y/CHUNK),s=CHUNK*pixelScale
        const a=terrainChunk(x,y).toDataURL()
        const id=region(g.x,g.y)
        seen.add(id)
        groundCache.clear()
        terrainChunk(x+1,y)
        if(terrainChunk(x,y).toDataURL()!==a)throw Error('Unstable chunk '+x+','+y)
        const whole=groundGrain(s*x,s*y,s*2),right=groundGrain(s*(x+1),s*y,s)
        for(let i=0;i<s;i++)for(let j=0;j<s;j++){
          if(whole[(i*2+1)*s+j]!==right[i*s+j])throw Error('Patch seam')
          equal++
        }
      }
      if(seen.size!==8)throw Error('Region coverage')
      return {regions:seen.size,matchingSamples:equal,repeatRenders:8}
    }"""))
    assert not errors,errors
    browser.close()
