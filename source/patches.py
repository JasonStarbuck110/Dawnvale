# ---- source patches applied to the pristine Highlands build ----------------
# combat: storm shock, knight stun that actually lasts, visuals through basicFx
sub("""  if(id===2)count=1+tier
""","""  if(id===2)count=1+tier
""")
sub("""    if(id===1||id===8&&tier>=2)enemy.slow=1.5+tier*.25
    if(id===3&&enemy.role!==3)enemy.stun=.10+.045*tier""","""    if(id===1||id===8&&tier>=2)enemy.slow=1.5+tier*.25
    if(id===2)enemy.shock=1.6+tier*.5
    if(id===3&&enemy.role!==3)enemy.stun=Math.max(enemy.stun||0,.45+.2*tier)""")
sub("""  for(const [e,damage] of combatHits(list)){
    e.h=Math.max(0,e.h-damage);e.hit=now+230
    effects.push({x:p.x,y:p.y-40,u:e.x,v:e.y-32,end:now+530,damage,tint:pathColor()})
    if(!e.h)fieldKill(e,now)
  }""","""  const volley=combatHits(list);basicFx(volley)
  for(const [e,damage] of volley){
    e.h=Math.max(0,e.h-damage);e.hit=now+230
    if(!e.h)fieldKill(e,now)
    else shove(e,p,strikeForce())
  }""")
sub("""  for(const [e,damage] of combatHits(list)){
    if(!e.h)continue
    const endY=e.y-(e.role===3?24:12)
    e.h=Math.max(0,e.h-damage);e.flash=.16
    events.push({type:'attack',x:run.x,y:run.y-11,u:e.x,v:endY,t:.48,value:damage,tint:pathColor()})
    if(!e.h)defeatFoe(e)
  }""","""  const volley=combatHits(list);basicFx(volley)
  for(const [e,damage] of volley){
    if(!e.h)continue
    e.h=Math.max(0,e.h-damage);e.flash=.16
    if(!e.h)defeatFoe(e)
    else shove(e,run,strikeForce())
  }""")
sub("if(e.dot||e.stun||e.slow)tickStatus(e,dt,now)","if(e.dot||e.stun||e.slow||e.vuln||e.shock)tickStatus(e,dt,now)")
sub("  if(e.dot)glow(x,y-h*.5,16,e.dot.poison?'#ae5aff99':'#ff523991')\n}","  if(e.dot)glow(x,y-h*.5,16,e.dot.poison?'#ae5aff99':'#ff523991')\n  FX.status(e,x,top,w,y-h*.5-lift,1,now)\n}")
sub("(key.startsWith('path')?' + technique skill':'')","(['path0','path1','path2'].includes(key)?' + technique skill':'')")
sub("for(const key of ['path0','path1','path2','utility']){","for(const key of ['path0','path1','path2','technique2','path3','path4','path5','utility']){")

# ---- relics: scale with dungeon level, class art, tier names -------------------
import re as _re
i=html.index("  function bonus(id,slot,rank){")
j=html.index("  function relicStats(){")
html=html[:i]+'''  function relicMult(id){const L=dungeons[id].level;return [.5+L*.22,.7+L*.085,.8+L*.07]}
  function bonus(id,slot,rank){
    const r=p.relics.items[id]
    const base=catalog[id].bonus[slot]
    const level=rank??r.rank[slot]
    if(!level)return [0,0,0]
    // Power, health and defense all scale with the dungeon the relic came from.
    // Each rank adds roughly half again. Defense stays small on purpose.
    const m=relicMult(id),k=1+.45*(level-1)
    const values=base.map((n,i)=>Math.round(n/2*m[i]*k))
    // A small primary stat can round to the same value at all three ranks.
    const main=base[1]>base[0]?1:0
    values[main]=Math.max(values[main],Math.max(1,Math.round(base[main]/2*m[main]))+level-1)
    const L=dungeons[id].level
    if(slot&&r.radiant){values[0]+=1+Math.round(L*.18);values[1]+=4+Math.round(L*.9)}
    return values
  }
'''+html[j:]
sub("    return (slot&&p.relics.items[id]?.radiant?'Radiant ':'')+catalog[id].names[slot]","    return (slot&&p.relics.items[id]?.radiant?'Radiant ':'')+relicTierName(id)+' '+catalog[id].names[slot]")
sub("  const iconCache=new Map()\n","  const iconCache=new Map()\n  globalThis.relicColorOf=id=>catalog[id].color;globalThis.relicBonus=bonus;globalThis.relicTitle=titleFor\n")
sub("    const key=id*2+slot\n    if(!iconCache.has(key)){\n      const c=document.createElement('canvas'),g=c.getContext('2d')\n      c.width=c.height=16\n","    const key=id*8+slot*4+(p?p.i:0)\n    if(!iconCache.has(key)){\n      const c=document.createElement('canvas'),g=c.getContext('2d')\n      c.width=c.height=16\n      g.drawImage(classRelicIcon(catalog[id].color,slot,p?p.i:0,id),0,0);iconCache.set(key,c.toDataURL())\n      return '<img alt=\"\" class=\"relic-pixel\" src=\"'+iconCache.get(key)+'\">'\n")
sub("A radiant '+info.names[1]+' gains 1 power and 4 HP.","Relics from here are tier '+relicTierName(d.id)+' and grow stronger with deeper dungeons. A radiant '+info.names[1]+' gains '+(1+Math.round(d.level*.18))+' power and '+(4+Math.round(d.level*.9))+' HP.")

# ---- enemy roster -------------------------------------------------------------
sub("({slime:36,wolf:42,bat:35,golem:67}[kind])","(foeStats[kind].hp)")
sub("const type=start?'slime':r===3?'golem':r===6?'bat':rand()>.45?'wolf':'slime'","const type=pickFoe(a,b,r,start,rand)")
sub("""      if(r>50||!terrainClear(p,e))pursueTerrain(e,p,dt*(e.kind==='wolf'?107:77)*(e.slow>0?.42:1),now)
      if(r<69&&now>e.next&&terrainClear(p,e)){
        e.next=now+1100;p.hp-=hurtAmount((9+(e.level-1)*2.15)*(e.miniboss!=null?1.60:1));hurt=now+180""","""      const shooting=foeCaster(e,r,now,dt)
      if(!shooting&&(r>50||!terrainClear(p,e)))pursueTerrain(e,p,dt*foeSpeed(e,now)*(e.slow>0?.42:1),now)
      if(!shooting&&r<foeReach(e)&&now>e.next&&terrainClear(p,e)){
        e.next=now+1100;p.hp-=hurtAmount((9+(e.level-1)*2.15)*(e.miniboss!=null?1.60:1)*foeDmg(e));hurt=now+180""")
sub("  }else{\n    const h=art[o.kind].height*tileUnit*(o.miniboss!=null?1.6:1)\n","  }else{\n    if(drawFoe(o,now))return\n    const h=art[o.kind].height*tileUnit*(o.miniboss!=null?1.6:1)\n")
sub("({slime:0,wolf:1,bat:2,golem:3})[enemy.kind]??3","({slime:0,wolf:1,bat:2,golem:3,boar:1,wasp:2,spider:2,goblin:0,skeleton:3,wisp:0,crab:3,scorpion:2,treant:3,shroom:0,yeti:1,wraith:2,imp:2,frostwolf:1,direwolf:1,icegolem:3})[enemy.kind]??3")
sub("kind:['slime','wolf','wolf','slime','bat','golem','golem'][i]","kind:['goblin','boar','spider','yeti','wraith','treant','icegolem'][i]")

# ---- hidden dungeons ----------------------------------------------------------
sub("    gateTrails.push(line)\n    art['gate'+d.id]=dungeonGate(d)\n    const gate=prop('gate'+d.id,x,y,0)\n    gate.inTown=true\n","    art['gate'+d.id]=dungeonGate(d)\n    const gate=prop('gate'+d.id,x,y,0)\n    gate.inTown=true;d.prop=gate\n")
sub("    if(d.id===19)continue\n    const x=Math.round(d.x*pixelScale)","    continue\n    const x=Math.round(d.x*pixelScale)")
sub("  return dungeons.find(d=>Math.abs(p.x-d.x)<92&&p.y>=d.y&&p.y<d.y+128)","  return dungeons.find(d=>Math.abs(p.x-d.x)<92&&p.y>=d.y&&p.y<d.y+128&&isFound(d.id))")
sub("    anchor(d)\n    const mark=art['gate'+d.id].height*tileUnit","    anchor(d)\n    if(!isFound(d.id)){hiddenHint(d,now);continue}\n    const mark=art['gate'+d.id].height*tileUnit")
sub("  if(p.seek>=0)return dungeons[p.seek]\n","  if(p.seek>=0)return isFound(p.seek)?dungeons[p.seek]:rumorPoint(p.seek)\n")
sub("    const places=camp?outposts:dungeons\n","    const places=camp?outposts:dungeons.map(d=>isFound(d.id)?d:{...d,...rumorPoint(d.id),name:'Unknown ruin',hidden:true})\n")
sub("paintSprite(find('.atlas-boss canvas'),camp?tent(i):foeSprite(d,3))","paintSprite(find('.atlas-boss canvas'),camp?tent(i):d.hidden?art['hid'+i]:foeSprite(d,3))")
sub("(visited(i)?'Travel unlocked':'Visit to unlock travel'):d.foes[3]","(visited(i)?'Travel unlocked':'Visit to unlock travel'):d.hidden?'Hidden · search the area':d.foes[3]")
sub("paintSprite(pin.querySelector('canvas'),camp?tent(i):art['gate'+i]||art.keep)","paintSprite(pin.querySelector('canvas'),camp?tent(i):places[i].hidden?art['hid'+i]:art['gate'+i]||art.keep)")
sub("(camp?(visited(i)?'Visited':'Undiscovered'):clears+(clears===1?' clear':' clears'))","(camp?(visited(i)?'Visited':'Undiscovered'):d.hidden?'Undiscovered · somewhere near the marker':clears+(clears===1?' clear':' clears'))")

# ---- landscape set pieces -----------------------------------------------------
sub("  for(const [x,y] of crossings)reserve(x,y,172,70)\n","  for(const [x,y] of crossings)reserve(x,y,172,70)\n  for(const s of setPieces)reserve(s.x,s.y,s.rx,s.ry)\n")
sub("  groundCache.set(key,tile)\n","  paintSetPieces(g,x0,y0,size)\n  groundCache.set(key,tile)\n")

# ---- new spell icons ------------------------------------------------------------
sub(" default:diamond(10,10,6,4);diamond(10,10,3,6);",""" case 'missiles':for(const [x,y] of [[5,13],[10,9],[14,5]]){disk(x,y,2,3);disk(x,y,1,5);line(x-4,y+4,x-2,y+2,4)}spark(15,15,1);break;
 case 'warcry':poly([[3,8],[8,8],[15,3],[15,17],[8,12],[3,12]],3);poly([[4,9],[8,9],[14,5],[14,15],[8,11],[4,11]],4);line(17,6,19,4,5);line(17,10,19,10,5);line(17,14,19,16,5);break;
 case 'rapid':arrow(2,6,14,6);arrow(2,10,16,10);arrow(2,14,14,14);break;
 case 'fireball':flame(11,13,11,5);disk(9,11,3,5);disk(9,11,1,6);line(2,17,6,13,3,2);line(3,13,6,11,4);break;
 case 'meteor':line(2,2,13,13,3,4);line(2,2,13,13,4,2);disk(14,14,4,2);disk(14,14,3,4);disk(13,13,1,6);flame(15,17,5,2);break;
 case 'phoenix':poly([[10,3],[8,8],[2,6],[6,12],[10,17],[14,12],[18,6],[12,8]],3);poly([[10,5],[9,9],[5,8],[8,12],[10,15],[12,12],[15,8],[11,9]],5);spark(10,10,1,6);break;
 case 'lance':poly([[2,17],[3,14],[15,2],[18,2],[18,5],[6,17]],2);poly([[4,15],[15,4],[16,4],[16,5],[5,16]],5);line(3,16,15,4,6);spark(17,3,1,6);break;
 case 'frostnova':ring(10,10,7,3);for(const [x,y] of [[10,2],[10,18],[2,10],[18,10]])line(10,10,x,y,5);for(const [x,y] of [[4,4],[16,16],[4,16],[16,4]])line(10,10,x,y,4);disk(10,10,2,6);break;
 case 'blizzard':for(const [x,y] of [[4,4],[12,3],[8,9],[16,8],[5,14],[13,15]])spark(x,y,2,x%2?5:4);line(2,18,18,12,3,2);break;
 case 'orb':disk(10,10,7,2);disk(10,10,6,3);disk(10,10,4,4);bolt(11,10);spark(3,3,1);break;
 case 'field':ring(10,10,8,3);ring(10,10,5,4);for(const [x,y] of [[10,2],[17,13],[3,13]])line(10,10,x,y,5);disk(10,10,2,6);break;
 case 'stormcall':poly([[2,8],[5,4],[10,3],[15,4],[18,8],[16,10],[4,10]],3);poly([[3,8],[6,5],[10,4],[14,5],[17,8]],4);bolt(11,14);break;
 case 'shockwave':ring(10,12,8,3);ring(10,12,5,5);line(1,12,19,12,4);bolt(10,9);break;
 case 'roar':poly([[3,6],[9,6],[16,2],[16,18],[9,13],[3,13]],3);poly([[5,8],[9,8],[14,5],[14,15],[9,11],[5,11]],4);ring(17,10,3,5);break;
 case 'quake':poly([[2,12],[8,10],[10,15],[13,9],[18,13],[18,17],[2,17]],3);line(10,2,8,8,5,2);line(8,8,12,12,5,2);line(12,12,10,17,5,2);break;
 case 'smite':poly([[9,1],[11,1],[11,8],[17,8],[17,10],[11,10],[11,19],[9,19],[9,10],[3,10],[3,8],[9,8]],3);poly([[10,2],[10,18]],5);line(10,2,10,17,6);line(4,9,16,9,5);spark(10,9,3,6);break;
 case 'consecrate':ring(10,13,8,3);ring(10,13,5,4);line(10,2,10,12,5,2);line(6,6,14,6,5,2);spark(10,13,1,6);break;
 case 'aegis':shield();disk(10,9,3,5);spark(10,9,3,6);break;
 case 'crescent':poly([[3,15],[3,8],[8,3],[16,3],[11,5],[7,9],[6,15]],3);poly([[5,14],[5,9],[9,5],[13,4],[9,7],[8,10]],5);line(5,13,12,4,6);break;
 case 'flash':blade(3,17,10,10);disk(16,5,3,3);disk(16,5,2,5);line(13,8,17,4,6);spark(4,4,1);break;
 case 'cuts':line(3,3,16,16,3,2);line(3,16,16,3,3,2);line(4,4,15,15,5);line(4,15,15,4,5);spark(10,10,2,6);break;
 case 'ricochet':line(2,16,9,8,3,2);line(9,8,17,14,3,2);arrow(2,16,9,8);diamond(17,14,2,5);spark(9,8,1,6);break;
 case 'mark':ring(10,10,7,3);line(10,1,10,19,4);line(1,10,19,10,4);disk(10,10,2,5);put(10,10,6);break;
 case 'rail':line(1,14,17,14,2,4);line(1,14,17,14,4,2);line(1,14,17,14,6);poly([[16,10],[19,14],[16,18]],3);ring(6,14,3,5);ring(11,14,3,5);break;
 case 'vines':for(const x of [5,10,15])line(x,18,x+((x%10)?-2:2),9,3,2),line(x,9,x+((x%10)?2:-2),2,4,2);disk(5,5,2,5);disk(15,4,2,5);disk(10,9,1,6);break;
 case 'hunt':arrow(3,17,15,5);arrow(7,17,17,9);ring(16,4,3,5);break;
 case 'arrowstorm':for(const x of [4,9,14])arrow(x,15,x+2,3);line(2,18,18,18,3,2);spark(10,10,1,6);break;
 case 'smoke':disk(7,13,5,3);disk(13,12,5,3);disk(10,8,5,4);disk(10,10,3,5);disk(6,12,2,4);break;
 case 'backstab':blade(3,17,15,5);disk(16,16,2,5);spark(16,16,2,6);break;
 case 'blossom':for(const [x,y] of [[10,5],[15,10],[10,15],[5,10]])disk(x,y,3,3),disk(x,y,2,5);disk(10,10,2,6);break;
 default:diamond(10,10,6,4);diamond(10,10,3,6);""")
