// The victory journal is a view of the live quest, inventory and exploration
// records. A pin uses the same route slot as landmarks, camps and grottos.
const afterNightspire=(()=>{
  const town=i=>towns[i][2]
  const pending=i=>[
    ...(storyReady(i)?[storyNames[i]]:[]),
    ...(i>=4&&p.side[i-4]===2?[errands[i-4][2]]:[]),
    ...expeditionJobs.filter((j,id)=>giverFor(id)===i&&contractReady(id)).map(j=>j.title)
  ]
  function destination(kind,id){
    if(kind==='ward'&&ruins[id]&&!p.expedition.ruins.includes(id))
      return {label:ruinNames[id],point:at(ruins[id])}
    if(kind==='chest'&&treasures[id]&&!p.loot.includes(id))
      return {label:'Treasure · '+bearing(at(treasures[id])),point:at(treasures[id])}
    if(kind==='boss'&&expeditionBosses[id]&&!p.expedition.bosses.includes(id))
      return {label:minibossNames[id],point:enemies.find(e=>e.miniboss===id&&e.h>0)||expeditionBosses[id]}
    if(kind==='pay'&&npcAt(id)&&pending(id).length)
      return {label:returnTo(id),point:npcAt(id)}
  }
  function tracked(){
    if(p.q!==5||typeof p.route!=='string'||!p.route.startsWith('after:'))return
    const [,kind,id]=p.route.split(':')
    return destination(kind,+id)
  }
  function finish(kind,id){
    if(p.route==='after:'+kind+':'+id)p.route=-1
  }
  function pin(kind,id){
    if(delve||p.q!==5||!destination(kind,id))return
    clearRoom()
    p.route='after:'+kind+':'+id
    p.track=p.seek=p.expedition.tracking=-1
    resume()
  }
  // Provide bearings relative to a recognizable stop, even across biomes.
  function bearing(o){
    const i=passages.order.reduce((a,b)=>dist(at(towns[a]),o)<=dist(at(towns[b]),o)?a:b)
    const [x,y]=towns[i]
    if(dist({x,y},o)<210)return town(i)
    const wind=['E','SE','S','SW','W','NW','N','NE']
    return wind[(Math.round(Math.atan2(o.y-y,o.x-x)*4/Math.PI)+8)%8]+' of '+town(i)
  }
  const row=(icon,title,detail,action)=>'<button class="wide" onclick="'+action+'">'+pic(icon)+
    '<span>'+title+'<small>'+detail+'</small></span></button>'
  const link=(icon,title,detail,key)=>row(icon,title,detail,"afterNightspire.list('"+key+"')")
  const pinAction=(kind,id)=>"afterNightspire.pin('"+kind+"',"+id+")"
  const rest=(items,done)=>items.map((_,id)=>id).filter(id=>!done.includes(id))
  function missing(){
    return {
      boss:rest(expeditionBosses,p.expedition.bosses),
      ward:rest(ruins,p.expedition.ruins),
      chest:rest(treasures,p.loot),
      site:monuments.sites.map((s,i)=>p.sites?.[s.id]?-1:i).filter(i=>i>=0),
      dungeon:dungeons.filter(d=>!p.clears[d.id]).map(d=>d.id)
    }
  }
  function journal(entry){
    const left=missing()
    const count=key=>left[key].length?left[key].length+' left':'Complete'
    const dues=expeditionTowns.filter(i=>waitingAt(i)).map(i=>
      row(locals[i],returnTo(i),pending(i).join(' · '),pinAction('pay',i))).join('')
    const home=!p.supper&&!p.promises[2]
    const trackedPin=tracked()
    const next=trackedPin?row('map',trackedPin.label,'Stop tracking','trackExpedition(-1)'):''
    const jobs=expeditionJobs.filter((j,id)=>!p.expedition.jobs[id]?.done).length
    const errandsLeft=errands.map((job,i)=>p.side[i]<2?
      entry(i,locals[i+4],job[2],p.side[i]?'Recover the '+job[3]:'Talk to '+towns[i+4][3]+' in '+town(i+4),true):'').join('')
    show('Quest journal',
      '<b>✦ Story complete · The dawn returns</b><br><small>'+
      (p.supper?'Homecoming complete':home?'Supper is waiting in Briarbrook.':'Tell Captain Fern before going home.')+'</small>'+
      (dues?'<h2>Unpaid rewards</h2>'+dues:'')+
      (home?entry(-1,'father','Visit Father · Briarbrook','Choose how to greet him at home.',true):'')+
      next+'<h2>Discoveries</h2>'+
      link('quest','Guardian hunts · '+count('boss'),'Ancient wards · '+count('ward'),'wild')+
      link('chest','Treasure · '+count('chest'),'Fields, summits and grotto chests','chest')+
      link('keep','Dungeons · '+count('dungeon'),'Uncleared gates and hidden ruins','dungeon')+
      row('map','Landmarks · '+count('site'),'Visit the valley’s six landmarks.','landmarkAtlas('+(left.site[0]??0)+')')+
      link('bag','Workshop','Gear, relic recipes and supplies','craft')+
      '<h2>Across the valley</h2>'+
      link('courier','The blue post','Follow the new mail route and visit two families.','post')+
      row('quest','Regional jobs',jobs?jobs+' unsettled · including road patrols':'All jobs paid','expeditionPanel()')+
      errandsLeft+
      '<p><button onclick="neighborhood.book()">Neighbors'+(Object.values(p.neighbors).some(r=>r.mail&&!r.read)?' · New mail':'')+'</button>'+
      '<button onclick="grottoJournal()">Grotto trails</button></p>'+
      '<h2>Repeatable adventures</h2>'+
      row('keep','Demon Castle','Rematch the Demon Lord for fresh loot.','dungeonAtlas(19)')+
      '<p><button onclick="dungeonAtlas()">All dungeons</button><button onclick="almanac.open()">Calendar</button>'+
      '<button onclick="stories.memories()">Memories</button></p>')
    panel.classList.add('after')
  }
  function list(key){
    if(delve||p.q!==5)return
    const left=missing()
    const nearest=(ids,loc)=>ids.sort((a,b)=>dist(p,loc(a))-dist(p,loc(b)))
    const targets=kind=>nearest(left[kind],id=>destination(kind,id).point).map(id=>{
      const {point,label}=destination(kind,id)
      if(kind==='chest'){
        const g=grottos.find(g=>g.loot===id)
        if(g)return row('chest',g.name,'Grotto · '+bearing(g)+' · Light both lanterns','trackGrotto('+g.id+')')
        return row('chest',label,Math.round(dist(p,point)/lot)+' tiles away · Track chest',pinAction(kind,id))
      }
      const boss=kind==='boss'
      return row(boss?'quest':'shrine',label,bearing(point)+(boss?' · Lv '+point.level:' · Restore the ward'),pinAction(kind,id))
    }).join('')
    let name,html
    if(key==='wild'){
      name='Hunts and wards'
      html='<small>Nearest first. Choose a destination for your map and arrow. Previous victories count toward regional jobs.</small>'+
        '<h2>Guardians</h2>'+(targets('boss')||'All guardians defeated.')+
        '<h2>Ancient wards</h2>'+(targets('ward')||'Every ward restored.')+
        '<p><button onclick="expeditionPanel()">Regional jobs</button></p>'
    }else if(key==='chest'){
      name='Treasure trails'
      html=left.chest.length?'<small>Nearest first · Choose a chest to track it.</small>'+targets('chest'):'Every chest opened.'
    }else if(key==='dungeon'){
      name='Uncleared dungeons'
      const point=id=>isFound(id)?dungeons[id]:rumorPoint(id)
      html=nearest(left.dungeon,point).map(id=>row(isFound(id)?'keep':'hid'+id,
        isFound(id)?dungeons[id].name:'Unknown ruin',bearing(point(id))+' · Lv '+dungeons[id].level+
        (isFound(id)?' · View gate':' · Search near the marker'),'dungeonAtlas('+id+')')).join('')||'All dungeons cleared.'
    }else if(key==='craft'){
      name='Workshop'
      const gear=gearPlans()
      html=row('bag','Equipment',gear.length?gear.filter(r=>r.ready).length+' ready · '+gear.length+' unowned designs':'All equipment made or found','inventory(\'craft\')')+
        row('coin','Weapon styles',p.forms?.length===weaponForms[p.i].length?'Every style unlocked':'Forge a new style with 12 gold, 3 resin and 3 hide.','weaponStylePanel()')+
        '<small>Shops sell common materials and potion trios. Trade spare ingredients there. For rare parts, revisit a dungeon.</small>'+
        '<h2>Relic recipes</h2>'+
        '<small>Collect loot to open a workshop. Bosses drop headgear. Rings and headgear reach rank 3.</small>'+
        dungeons.map(d=>{
          const plan=relicPlan(d.id)
          const name=isFound(d.id)?d.name:'Unknown ruin · '+bearing(rumorPoint(d.id))
          if(!plan)return row('keep',name,'Find materials · Open the atlas','dungeonAtlas('+d.id+')')
          return row('bag',name,plan,'relicBag(true,'+d.id+')')
        }).join('')
    }else if(key==='post'){
      name='The blue post'
      html='<p>The first mail carts have crossed the old ward. Look for the blue flags on both northern roads and at Nightspire’s south gate.</p>'+
        '<small>Ask the families about the blue post. Choose a stop to travel there.</small>'+
        [[1,'May and Jory','A baker’s dozen for the children'],[7,'Finn','A parcel from the pass'],[6,'Hal','Letters from the coast']].map(([i,who,tip])=>
          row(landmarks[i],who+' · '+town(i),tip,p.visited.includes(i)?'travel('+i+')':'mapPanel()')).join('')+
        '<p>Father has mail in Briarbrook. Ask Mira about the bread in Sunmill and Fern about the roses in Rosehaven.</p>'
    }else return
    show(name,html,'journal()')
    panel.classList.add('after')
  }
  return {journal,list,tracked,pin,finish}
})()
