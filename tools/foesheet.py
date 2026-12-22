import sys;sys.path.insert(0,'/home/claude/work/tools')
from fxprobe import open_game
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b,page,errors=open_game(pw,w=900,h=500,mobile=False)
    url=page.evaluate("""()=>{const ks=['slime','wolf','bat','golem',...Object.keys(foeMakers),'frostwolf','direwolf','icegolem'];
      const c=document.createElement('canvas');c.width=900;c.height=300;const g=c.getContext('2d');g.fillStyle='#8fbf6a';g.fillRect(0,0,900,300);g.imageSmoothingEnabled=false
      ks.forEach((k,i)=>{const a=art[k],s=3,x=(i%10)*90+8,y=Math.floor(i/10)*130+120;g.drawImage(a,x,y-a.height*s,a.width*s,a.height*s)});return c.toDataURL()}""")
    import base64;open('/home/claude/work/scratch/sheet.png','wb').write(base64.b64decode(url.split(',')[1]));b.close()
