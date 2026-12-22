import sys,base64;sys.path.insert(0,'/home/claude/work/tools')
from fxprobe import open_game
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b,page,errors=open_game(pw,w=900,h=500,mobile=False)
    page.evaluate("begin(0);resume()")
    r=page.evaluate("""async()=>{const names=[...new Set([...newSpriteSpecs.flat().map(s=>s[0]),...classSpriteExtra.map(s=>s[0])])];
      const c=document.createElement('canvas');c.width=10*66;c.height=Math.ceil(names.length/10)*90;const g=c.getContext('2d');g.fillStyle='#222';g.fillRect(0,0,c.width,c.height);g.imageSmoothingEnabled=false
      for(let i=0;i<names.length;i++){const n=names[i],h=arsenalSprite(n,'gold'),src=/src="([^"]+)"/.exec(h)[1];const im=new Image();im.src=src;await im.decode();const x=(i%10)*66,y=Math.floor(i/10)*90;g.drawImage(im,x+3,y+3,60,60);g.fillStyle='#fff';g.font='9px sans-serif';g.fillText(n,x+3,y+78)}return c.toDataURL()}""")
    open('/home/claude/work/scratch/icons.png','wb').write(base64.b64decode(r.split(',')[1]));print(errors[:3]);b.close()
