// Numeric indexes are for transient UI only. Saves and floor loot use stable item ids.
const heirlooms=(()=>{
  const all=trinkets.items.concat(trinkets.craftedWards)
  const sites=[0,4,13,10,7,11,1,16,2,3,12,18]
  const mats=[0,1,4,5,2,3,6,0,3,0,4,6,...trinkets.craftedWards.map(t=>wilds.elements.indexOf(t.ward))]
  const state=new WeakMap()
  function runtime(){if(!state.has(p))state.set(p,{combo:0});return state.get(p)}
  const worn=()=>trinkets.byId[p?.relics?.slot3]
  const rank=t=>p.relics?.trinkets?.[t.id]?.rank||0
  const value=k=>worn()?.effect.kind===k?worn().effect.values[rank(worn())-1]:0
  const ward=()=>worn()?.ward||p.ward
  function wardFactor(el){
    if(!el)return 1
    if(worn()?.ward===affinity.normalize(el))return value('ward')
    const factor=affinity.multiplier(ward()||'neutral',el,false)
    return factor>1?(worn()?.weakFactor??factor):factor
  }
  function proc(kind){
    const v=value(kind)
    if(!v)return 0
    const t=worn(),now=Date.now(),cd=p.relics.cooldowns??={}
    if(cd[t.id]>now)return 0
    cd[t.id]=now+t.cooldown*1000
    return v
  }
  function evade(){
    if(dodgeUntil-performance.now()<320||!(abilityReady.dodge>performance.now()))return
    const n=proc('evadeRefund')
    if(n)abilityReady.dodge=Math.max(performance.now()+1500,abilityReady.dodge-n*1000)
  }
  function strike(el,basic=false){
    const r=runtime(),type=affinity.normalize(el)
    if(basic&&value('comboCooldown'))r.combo=Math.min(3,r.combo+1)
    const boost=r.type&&r.type!==type?proc('switchBonus'):0
    r.type=type
    return 1+boost
  }
  function cooldown(key){
    const r=runtime()
    if(key==='dodge'||key==='potion'||r.combo<3)return 1
    const v=proc('comboCooldown')
    if(v)r.combo=0
    return 1-v
  }
  function interrupt(e){
    if(!e.warn&&!e.warning&&!trials.interrupt(e))return
    if(e.warning)e.warning=null
    e.warn=null;e.next=performance.now()+1300
    const v=proc('interruptGuard'),pulse=proc('interruptPulse')
    if(v)runtime().guard=performance.now()+worn().effect.seconds[rank(worn())-1]*1000
    if(pulse){
      const c=scene()
      later.add(90,()=>{if(!downed&&!inside&&aliveScene(c)&&e.h>0&&c.foes().includes(e)&&playerAttackClear(c.o,e))impact(e,pulse,{el:'holy'},{c,noCrit:true,passive:true})})
    }
  }
  const defense=()=>performance.now()<runtime().guard?1-value('interruptGuard'):1
  const snare=()=>runtime().snared=performance.now()+1800*(1-value('rootCut'))
  const speed=()=>performance.now()<runtime().snared ? .48 : 1
  function push(e){
    const d=48*(performance.now()<guardUntil?1-value('brace'):1)/(dist(e,p)||1)
    const x=(p.x-e.x)*d,y=(p.y-e.y)*d
    const target={x:p.x+x,y:p.y+y}
    if(!passages.locked(target)&&!overWater(target.x,target.y)&&terrainClear(p,target))walkStep(p,x,y)
  }
  const icons=new Map()
  function icon(i,material=false){
    const k=material?~i:i
    if(!icons.has(k))icons.set(k,relicCanvas(({R,D,T})=>{
      const c=ramp(wilds.colors[material?i:mats[i]])
      if(material){
        const silhouettes=[[0,1,1,2,2,3,3,4,4,5],[2,4,5,5,4,4,3,2,1,0],[0,1,4,3,5,4,5,3,4,1,0],
          [1,2,2,3,3,4,5,5,4,2],[0,1,2,2,3,3,2,2,1,1,0,0],[0,0,1,1,2,5,2,1,1,0,0],[0,1,2,1,2,3,4,4,3,2]]
        T(7,2,silhouettes[i],c.sh)
        T(7,3,silhouettes[i].slice(1,-1).map(n=>Math.max(0,n-1)),c.md)
        R(7,5,1,6,c.lt);R(6,6,1,2,c.hi)
      }else{
        const t=all[i].type
        if(t==='amulet')for(let j=0;j<5;j++)for(const s of [-1,1])R(7+s*(5-j),2+j,2,2,'#f9c453')
        if(t==='insignia'){R(4,2,8,6,c.md);R(7,2,2,6,'#ffe9af')}
        if(t==='charm')for(const s of [-1,1]){D(7+s*4,6,2,c.md);R(6+s*3,10,2,4,'#df7e3f')}
        if(all[i].crafted){
          T(7,4,[0,1,2,3,4,4,3,2,1,0],c.dk)
          const cuts={fire:[0,0,1,2,2,2,1],water:[0,1,1,2,2,1],storm:[[-1,1],[-2,0],[-2,2],[0,1],[0,0]],
            earth:[1,2,2,2,2],nature:[1,2,2,1,1,0],light:[0,0,1,3,1,0,0],shadow:[1,[-2,0],[-2,-1],[-2,0],1]}
          T(7,6,cuts[all[i].ward],c.md)
        }else{D(7,9,4,'#f1ab4b');D(7,9,3,c.dk);D(7,9,2,c.md)}
        // Cut distinct silhouettes at pickup scale, even where gems share a hue.
        const gold='#ffda83'
        if(t==='amulet'&&!all[i].crafted){
          if(i===0)T(7,10,[3,2,2,1,0],c.sh)
          if(i===1)for(const s of [-1,1])D(7+3*s,8,2,c.md)
          if(i===2){R(7,5,1,10,gold);R(1,9,13,1,gold)}
          if(i===3)for(const s of [-1,1])T(7+4*s,6,[0,1,1,1,1,0],gold)
        }
        if(t==='charm'){
          if(i===4)for(const s of [-1,1])T(7+5*s,3,[0,1,2,1],c.lt)
          if(i===5)for(let y=3;y<14;y+=3)R(2,y,11,1,gold)
          if(i===6){R(4,3,7,2,gold);R(4,12,7,2,gold);R(7,5,1,7,c.hi)}
          if(i===7){R(7,1,1,13,gold);R(3,12,9,1,gold)}
        }
        if(t==='insignia'){
          if(i===8)for(const s of [-1,1])T(7+4*s,1,[0,1,1,2,2,1],gold)
          if(i===9)T(7,5,[0,1,2,3,4,3,2,1,0],c.lt)
          if(i===10)for(const s of [-1,1])R(7+5*s,4,1,7,c.hi)
          if(i===11)for(let j=0;j<3;j++)R(2+j*5,11,1,4,gold)
        }
        R(6,7,2,2,c.hi)
      }
    }))
    return icons.get(k)
  }
  function pickupIcon(id){
    const i=all.indexOf(trinkets.byId[id])
    return rank(all[i])?materialSprite(sites[i],3):icon(i)
  }
  function roll(d,pack){
    const i=sites.indexOf(d.id)
    if(i>=0&&Math.random()<.1)pack.trinket=all[i].id
  }
  function loot(d){
    const i=sites.indexOf(d.id)
    return i<0?'':'<p>'+spriteTag(icon(i))+' Boss · '+all[i].name+' (10%) · Duplicates yield one core.</p>'
  }
  function collect(pack,names){
    if(pack.essence!=null){
      const a=p.essence??=Array(7).fill(0)
      a[pack.essence]+=pack.quantity
      names.push(wilds.materials[pack.essence]+' × '+pack.quantity)
    }
    if(pack.trinket){
      const t=trinkets.byId[pack.trinket],id=sites[all.indexOf(t)]
      if(rank(t))names.push(...takeRelics({id,rolls:[[3,1]]}))
      else{trinkets.migrate(p.relics).trinkets[t.id]={rank:1};names.push(t.name.replaceAll("'","’"))}
    }
  }
  function recipe(i){
    const t=all[i],n=rank(t),d=sites[i],m=mats[i],stock=p.relics.items[d]?.stock,have=p.essence?.[m]||0
    const need=t.crafted?2:i===0&&n===0?0:n+1
    return {stock,m,need,can:n<(t.crafted?1:3)&&have>=need&&(t.crafted||stock?.[3]>0),
      cost:(t.crafted?'':ingredientName(d,3)+' '+(stock?.[3]||0)+'/1 · '+dungeons[d].name+'<br>')+(need?wilds.materials[m]+' '+have+'/'+need+' · '+wilds.habitats[m]:'First forge needs only the core')}
  }
  function forge(i){
    const t=all[i],r=recipe(i)
    if(!r.can)return
    if(!t.crafted)r.stock[3]--
    if(r.need)p.essence[r.m]-=r.need
    trinkets.migrate(p.relics).trinkets[t.id]={rank:rank(t)+1}
    refresh()
  }
  function equip(i){
    const t=all[i]
    if(!rank(t))return
    p.relics.slot3=worn()===t?null:t.id
    runtime().combo=0
    refresh()
  }
  function refresh(){
    const scroll=panel.scrollTop
    save();open();panel.scrollTop=scroll
  }
  function describe(t,n){
    const e=t.effect,v=e.values[n-1]
    const amount=e.kind==='evadeRefund'?v+'s':Math.round(v*100)+'%'
    return amount+(e.seconds?' for '+e.seconds[n-1]+'s':'')
  }
  function open(){
    const current=worn()
    const rows=all.map((t,i)=>{
      const n=rank(t),on=worn()===t,r=recipe(i),e=t.effect
      const weakness=t.ward?' · '+elementName(affinity.table[t.ward].weak)+' damage +'+Math.round(100*((t.weakFactor??affinity.rates.normal.weak)-1))+'%':''
      const next=n<(t.crafted?1:3)
      return '<article>'+spriteTag(icon(i))+'<b>'+t.name+(n?' · '+n:'')+'</b><small>'+t.type+' · '+e.what+' '+describe(t,n||1)+(n&&next?' → '+describe(t,n+1):'')+weakness+(t.cooldown?' · '+t.cooldown+'s cooldown':'')+('<br>'+(next?r.cost:t.crafted?wilds.habitats[mats[i]]:dungeons[sites[i]].name))+'</small>'+
        (n?'<button onclick="heirlooms.equip('+i+')">'+(on?'Remove':'Wear')+'</button>':'')+
        (next?'<button '+(r.can?'':'disabled')+' onclick="heirlooms.forge('+i+')">'+(n?'Upgrade':'Forge')+'</button>':'')+'</article>'
    }).join('')
    show('Artificer','<div class="journey-head"><b>Third slot · '+(current?current.name+' · '+rank(current):'Empty')+'</b><small>'+(current?current.effect.what+' '+describe(current,rank(current))+'<br>':'')+'Amulets replace your ward while worn. Duplicate drops give one core.</small><button onclick="wilds.guide()">Field guide</button><button onclick="resume()">Done</button></div><div class="journey">'+rows+'</div>','relicBag()')
  }
  return {all,sites,icon,pickupIcon,roll,loot,collect,forge,equip,open,recipe,worn,value,ward,wardFactor,evade,strike,cooldown,interrupt,defense,speed,snare,push}
})()
