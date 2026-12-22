import sys,base64
sys.path.insert(0,'/home/claude/work/tools')
from fxprobe import *
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b,page,errors=open_game(pw)
    res=page.evaluate('''()=>{
      const out={}
      begin(0);resume();p.l=60
      p.relics={items:{},worn:[-1,-1],latest:-1}
      for(const id of [0,6,12,19]){p.relics.items[id]={rank:[3,3],stock:[5,5,5,5],radiant:false}}
      out.bonus=[0,6,12,19].map(id=>[id,dungeons[id].level,relicBonus(id,0),relicBonus(id,1),relicTitle(id,1)])
      // sheet: icons per class
      const sheet=document.createElement('canvas');sheet.width=16*20;sheet.height=16*12*1;const g=sheet.getContext('2d');g.imageSmoothingEnabled=false
      let row=0
      for(const cls of [0,1,2]){for(let id=0;id<8;id++){for(const slot of [0,1]){g.drawImage(classRelicIcon(relicColorOf(id),slot,cls,id),(id*2+slot)*16,row*16)}}row++}
      out.icons=sheet.toDataURL()
      // hero sheet by gear
      const hs=document.createElement('canvas');hs.width=21*13*2;hs.height=24*3;const h=hs.getContext('2d')
      return out
    }''')
    for r in res['bonus']: print(r)
    open('/home/claude/work/scratch/icons.png','wb').write(base64.b64decode(res['icons'].split(',')[1]))
    # hero sheets: for each class, tiers 0..12 w/ helm
    for cls in [0,1,2]:
        page.evaluate(f'''()=>{{location.reload}}''')
    sheets=[]
    for cls in [0,1,2]:
        data=page.evaluate(f'''()=>{{
          begin({cls});resume();p.relics={{items:{{3:{{rank:[3,3],stock:[0,0,0,0]}}}},worn:[3,3],latest:3}}
          const sh=document.createElement('canvas');sh.width=21*13;sh.height=24*2;const g=sh.getContext('2d')
          for(let t=0;t<13;t++){{p.gear=[t,t];applyGear(true);g.drawImage(art[heroNames[p.i]],t*21,0);g.drawImage(art[heroNames[p.i]+'Right'],t*21,24)}}
          return sh.toDataURL()}}''')
        open(f'/home/claude/work/scratch/hero{cls}.png','wb').write(base64.b64decode(data.split(',')[1]))
    print('errors',errors[:5]); b.close()
