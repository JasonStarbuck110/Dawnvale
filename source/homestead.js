// Optional activities use the same world clock and save slot as the hero.
// Only a successful action creates a record, so old saves stay small.
const homestead=(()=>{
  const sets=[
    {name:'Sunwarden',bonus:[0,18,3],text:'+18 health · +3 defense',boss:3},
    {name:'Duskweaver',bonus:[6,0,0],text:'+6 power',boss:19}
  ]
  const trades=['Angler','Herbalist','Carpenter']
  const fish=['Brook trout','Dappled perch','Sun carp','Amberfin','Snow char','Sea bass','Petal dace','Moon eel']
  const hamlets={0:'Hearthfield',4:'Juniper Row',8:'Snowbell Lodge',12:'Lamplight Quay'}
  const colors=['#ffe490','#df754e','#ebac5b']
  const empty=()=>({fish:0,herbs:0,wood:0,catch:[],visits:{},xp:[0,0,0],homes:[],decor:[],medals:[],forged:[],wear:-1})
  const state=()=>p.homestead||empty()
  const record=()=>p.homestead??=empty()
  const button=(label,action,on=true)=>'<button '+(on?'':'disabled ')+'onclick="homestead.'+action+'">'+label+'</button>'
  const rank=(h,i)=>Math.min(3,1+Math.floor(h.xp[i]/4))
  const supplies=h=>'<p>'+h.fish+' fish · '+h.herbs+' herbs · '+h.wood+' timber</p>'
  const ready=i=>!delve&&!inside&&outposts[i]&&dist(p,outposts[i])<=135&&p.camps.includes(i)&&!passages.locked(outposts[i])
  const cottage=()=>inside?.i===0&&inside.kind==='cottage'&&!inside.upper
  const name=i=>p?.homestead?.homes.includes(i)?hamlets[i]:outposts[i].name
  function journal(){
    const h=state()
    show('Life on the road',supplies(h)+trades.map((t,i)=>'<p><b>'+t+' · Rank '+rank(h,i)+'</b> · '+h.xp[i]+' jobs</p>').join('')+
      '<p>Fish from dry riverbanks. Forage at any outpost, then cook, brew or help the camp grow. Return to the downstairs cottage in Briarbrook to decorate.</p>'+
      '<h2>Fishing log · '+h.catch.length+' / 8</h2><p>'+(h.catch.map(i=>fish[i]).join(' · ')||'Try a cast near the water.')+'</p>'+
      '<h2>New settlements</h2>'+Object.keys(hamlets).map(i=>'<p>'+outposts[i].name+' → '+hamlets[i]+(h.homes.includes(+i)?' ✓':'')+'</p>').join('')+
      '<h2>Echo trophies</h2><p>'+(h.medals.map(id=>dungeons[id].foes[3]).join(' · ')||'After supper, revisit Slime Castle and the Demon Castle.')+'</p>'+
      sets.map((s,i)=>'<p>'+s.name+' · '+s.text+(h.wear===i?' · Equipped':'')+'</p>').join(''),'pause()')
  }
  let shoreCache
  function canFish(){
    if(!p||inside||delve||p.voyage?.boat||!p.q)return false
    const id=[Math.floor(p.x/12),Math.floor(p.y/12),p.passage].join('/')
    if(shoreCache?.id!==id){
      const wet=(x,y)=>p.passage&&flood.wet(x,y)||waterways.bank(x,y)<-4||shore(x,y)<-4||relief.depth(x,y)<-4
      const near=!overWater(p.x,p.y)&&[0,1,2,3,4,5,6,7].some(i=>wet(p.x+Math.cos(i*Math.PI/4)*69,p.y+Math.sin(i*Math.PI/4)*69))
      shoreCache={id,near}
    }
    return shoreCache.near&&!overWater(p.x,p.y)
  }
  let line=0
  function cast(){
    if(!canFish())return
    const h=state(),wait=Math.ceil((h.next||0)-p.calendar.seconds)
    if(wait>0)return note('Let the fish settle · '+wait+'s')
    const token=++line
    show('Bank fishing','<p>Wait for the float to dip, then reel in.</p><p id="float" aria-live="polite">The line drifts…</p>'+button('Reel in','reel('+token+')'))
    const bob=$('float')
    setTimeout(()=>{
      if(!bob.isConnected||overlay.hidden||line!==token)return
      bob.textContent='A bite! Reel in!'
      bob.dataset.bite='1'
      sound.fx('click')
    },1000+Math.random()*1700)
  }
  function reel(token){
    if(token!==line||overlay.hidden||!$('float')||!canFish())return
    line++
    if(!$('float').dataset.bite){resume();return note('Too soon · Try another cast')}
    const h=record(),i=region(p.x,p.y)+1,n=rank(h,0)
    h.fish+=n;h.xp[0]++;h.next=p.calendar.seconds+25
    if(!h.catch.includes(i))h.catch.push(i)
    resume();sound.fx('chest');note(fish[i]+' × '+n+' · '+h.catch.length+'/8 species')
  }
  function work(i,action='',item=-1){
    if(!ready(i))return
    const h=record(),now=p.calendar.seconds
    const canGather=!(h.visits[i]>now),canBuild=hamlets[i]&&!h.homes.includes(i)&&h.wood>=6&&h.herbs>=2
    let result=''
    if(action==='gather'&&canGather){
      h.visits[i]=now+90;h.wood+=2;h.herbs+=rank(h,1);h.xp[1]++;result='Gathered herbs and two lengths of timber.'
    }
    if(action==='build'&&canBuild){
      h.wood-=6;h.herbs-=2;h.homes.push(i);h.xp[2]+=2
      result='The first families moved in. The kitchen at '+hamlets[i]+' is open.'
    }
    const settled=h.homes.includes(i),cost=settled?1:2
    if(action==='brew'&&h.herbs>=cost&&p.pots<POTION_CAP){
      h.herbs-=cost;gainPotions(1);h.xp[1]++;result='Brewed a health potion.'
    }
    if(action==='cook'&&h.fish>=cost&&p.pots<POTION_CAP){
      h.fish-=cost;gainPotions(1);result='Packed a healing broth in a potion bottle.'
    }
    if(action==='forge'&&sets[item]&&h.medals.includes(sets[item].boss)&&!h.forged.includes(item)&&h.wood>=4&&p.bag.stock[5]>=2){
      h.wood-=4;p.bag.stock[5]-=2;h.forged.push(item);result='Forged the '+sets[item].name+' clasp and mantle.'
    }
    if(action==='wear'&&(item===-1||h.forged.includes(item))){
      h.wear=item;p.hp=Math.min(p.hp,stats()[1]);result=item<0?'Set removed.':sets[item].text
    }
    if(result){sound.fx('chest');save()}
    show(name(i),'<small>'+(result||'The trail workshop')+'</small>'+supplies(h)+
      button(canGather?'Gather herbs and wood':'Regrows in '+Math.ceil(h.visits[i]-now)+'s','work('+i+',\'gather\')',canGather)+
      '<p>'+button('Brew · '+cost+' herb'+(cost>1?'s':''),'work('+i+',\'brew\')',h.herbs>=cost&&p.pots<POTION_CAP)+
      button('Cook · '+cost+' fish','work('+i+',\'cook\')',h.fish>=cost&&p.pots<POTION_CAP)+'</p>'+
      (settled?'<p>The village kitchen halves ingredient costs.</p>':hamlets[i]?'<p>Build a village kitchen · 6 timber and 2 herbs</p>'+button('Found '+hamlets[i],'work('+i+',\'build\')',canBuild):'')+
      (p.supper?'<h2>Legendary sets</h2><small>Only one set can be worn. Each costs 4 timber, 2 Dawn crystals and requires an Echo trophy.</small>'+
        sets.map((s,j)=>'<p>'+s.name+' · '+s.text+'<br>'+button(h.wear===j?'Remove':h.forged.includes(j)?'Wear':h.medals.includes(s.boss)?'Forge set':'Defeat Echo · '+dungeons[s.boss].foes[3],
          'work('+i+',\''+(h.forged.includes(j)?'wear':'forge')+'\','+(h.wear===j?-1:j)+')',
          h.forged.includes(j)||h.medals.includes(s.boss)&&h.wood>=4&&p.bag.stock[5]>=2)+'</p>').join(''):''),
      'campPanel('+i+')')
  }
  function home(j=-1){
    if(!cottage())return
    const h=record(),price=rank(h,2)===1?3:2
    if(j>=0&&j<3&&!h.decor.includes(j)&&h.wood>=price){
      h.wood-=price;h.decor.push(j);h.xp[2]++;save();sound.fx('chest');draw(performance.now())
    }
    show('Orchard cottage',supplies(h)+'<p>Gather timber at the trail workshops. Skilled carpenters use less wood.</p>'+
      ['Woven rug','Window garden','Trophy shelf'].map((t,k)=>button(t+(h.decor.includes(k)?' ✓':' · '+(rank(h,2)===1?3:2)+' timber'),'home('+k+')',!h.decor.includes(k)&&h.wood>=(rank(h,2)===1?3:2))).join(''))
  }
  function decorate(){
    if(!cottage()||!p.homestead)return
    const h=state(),r=(x,y,w,l,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,l)}
    if(h.decor.includes(0)){
      r(74,79,44,18,'#6e3442');r(75,80,42,16,'#f1b858');r(76,81,40,14,'#a44546')
      for(let j=0;j<5;j++)r(94+j,88-2+j%3,1,5-j%3*2,'#fff395')
      for(let k=0;k<8;k++)for(const y of [77,97])r(76+k*5,y,2,2,'#ffde93')
    }
    if(h.decor.includes(1))for(const x of [36,147]){
      r(x,46,9,6,'#6e3842');r(x+1,46,7,5,'#df8545');r(x-1,44,11,3,'#417845')
      for(let j=0;j<3;j++)r(x+j*3,42-j%2,3,3,colors[j])
    }
    if(h.decor.includes(2)){
      r(111,33,23,3,'#593541');r(111,32,23,2,'#df9945')
      for(let i=0;i<2;i++){
        const c=h.medals.includes(sets[i].boss)?'#ffde62':'#ac8360',x=115+i*10
        r(x,26,6,3,c);r(x+2,29,2,2,c);r(x+1,31,4,1,c)
      }
    }
  }
  function bonus(i){return sets[p?.homestead?.wear]?.bonus[i]||0}
  function gate(id){
    if(!p.supper||p.q!==5||![3,19].includes(id)||!p.clears[id])return ''
    return '<h2>'+echoName(id)+'</h2><p>Echo challenge · Lv 70. Open both vaults before the boss door. The trophy unlocks a legendary set at any trail workshop.</p>'+button('Enter Echo','echo('+id+')',p.l>=70)
  }
  const echoName=id=>id===3?'The Glass Crown':'The Last Eclipse'
  function echo(id){
    if(!gate(id)||p.l<70||delve||nearestGate()?.id!==id||dungeonLock(dungeons[id]))return
    startRun(id,true)
  }
  function trial(d){
    // Two side vaults feed back into a central brazier hall. Never vary the critical path.
    const plan=d.id===3?['..B..','.RHR.','TbAbT','.bSb.']:
      ['..B..','T.H.T','RbAbR','b...b','bbSbb']
    const run=generateRun(d,plan,true)
    run.echo=true
    for(const r of run.rooms)for(const e of r.foes){
      const scaled=newFoe({...d,level:67},e.role,e.x,e.y)
      Object.assign(e,scaled)
      if(e.role===3){
        e.level=70
        e.max=e.h=Math.round(e.max*1.32)
        e.aff=d.id===3?'water':'shadow'
      }
    }
    return run
  }
  function trialData(d){
    return {...d,name:echoName(d.id),level:67,foes:[...d.foes.slice(0,3),d.id===3?'Glass King':'Eclipse Warden']}
  }
  function trophy(id){
    const h=record()
    if(!h.medals.includes(id))h.medals.push(id)
  }
  // Reuse the camp's fire and supply barrels. Both roofs fit above its original solid footprint.
  function village(i){
    const c=document.createElement('canvas'),g=c.getContext('2d')
    c.width=88;c.height=64;g.imageSmoothingEnabled=false
    g.drawImage(art['tent'+i],0,48,88,16,0,48,88,16)
    const r=(x,y,w,l,col)=>{g.fillStyle=col;g.fillRect(x,y,w,l)}
    const trim=['#b33d37','#427448','#4866a1','#28767b'][i/4]
    const ink='#392638',wood='#925137',gold='#ffd77b'
    for(const [x,y,w] of [[49,25,25],[16,17,37]]){
      r(x+6,y-11,6,15,ink);r(x+7,y-10,4,13,'#b77d62');r(x+5,y-11,8,2,ink)
      r(x,y+9,w,46-y,ink);r(x+2,y+11,w-4,40-y,'#ffd39a')
      r(x+2,51,w-4,2,'#907674')
      for(let row=0;row<16;row++){
        const dx=Math.floor((15-row)*.42)-3
        r(x+dx,y+row,w-2*dx,1,ink)
        if(row>0&&row<14)r(x+dx+2,y+row,w-2*dx-4,1,row%4===1?(i===8?'#f5ffff':'#ffb65d'):trim)
      }
      for(const dx of [3,w-10]){
        r(x+dx,42,7,8,ink);r(x+dx+1,43,5,5,gold);r(x+dx+3,43,1,5,wood)
      }
    }
    r(29,37,11,18,ink);r(31,39,7,15,wood);r(36,46,2,2,gold)
    r(27,53,15,3,ink);r(28,53,13,2,'#d1a175')
    for(let j=0;j<4;j++)r(49+6*j,37,6,5,j%2?'#fff6c3':trim)
    return c
  }
  return {village,journal,cast,reel,work,home,decorate,bonus,canFish,cottage,gate,echo,trial,trialData,trophy,name,
    settled:i=>p?.homestead?.homes.includes(i)}
})()
