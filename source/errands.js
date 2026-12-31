// Local stories share the town clock and scenery, but have no effect on
// passage flags, paid contracts or combat progression. Stages survive travel.
const townStories=(()=>{
  const still=matchMedia('(prefers-reduced-motion: reduce)')
  const loc=(i,u,v)=>({x:towns[i][0]+u*lot,y:towns[i][1]+v*lot})
  const site=(i,u,v,storyArt,verb,hint,text)=>({...loc(i,u,v),i,storyArt,verb,hint,text})
  const field=(i,x,y,...args)=>({...site(i,0,0,...args),x,y})
  const jobs={
    0:{title:'The first dry post',who:'Kit',gate:1,
      ask:'See the blue seal? Bram’s waiting for this one. Can you take the south road and put it in the box on the far bank of Beaver Pond? I’ll take the heavy sack.',
      steps:[field(0,4370,13759,'post','Mail','Follow the road across Beaver Pond to the blue postbox on the south bank.',
        'The envelope slides in. Dry all the way! Through the slot you see a parcel for Nell tied with a long piece of blue wool.')],
      thanks:'Nell followed that strand of wool all the way to the postbox. She’s put a shelf by her cottage for the replies.',
      later:'We used to weigh the mail in ounces. Now Nell needs a second shelf.'},
    4:{title:'One pull for home',who:'Bram',gate:2,
      ask:'We’ve got the bell back, but I can’t reach the rope from my boat. Splice the cord on the lower pier, then pull it tight at the upper one.',
      steps:[site(4,-7.49,6.08,'coil','Splice','Splice the coiled rope on the south pier, west of the inn.',
        'You tuck the loose ends through the knot. The line runs north along the quay.'),
        site(4,-7.49,-.81,'bell','Tension','Follow the boardwalk north to the brass bell on the upper pier.',
        'One tug. Three little boats turn together, as if they’d been practicing.')],
      thanks:'You heard them answer, didn’t you? Come down at dusk. I’ll ring the last boat in.',
      later:'The last boat in always rings back twice. That’s my sister.'},
    5:{title:'A queen on the move',who:'Perrin',gate:3,
      ask:'I made a hive for Ada. She’s got the queen in a basket under the guardian oak. Walk her down to the new hive by the eastern hedge, will you?',
      steps:[site(5,5,-.75,'basket','Meet Ada','Meet Ada at the yellow basket beneath the guardian oak.',
        '“Walk ahead of me,” says Ada. “They’re following the queen, and I’m following you.”'),
        site(5,5.76,1.23,'hive','Settle','Walk Ada south to the straw hive at the hedge east of the well.',
        'Ada lifts the lid. For a moment the air is all wings. Then, one by one, the bees go inside.')],
      thanks:'Ada’s first jar is on its way to the bakery in Sunmill. Look for the amber honey on the counter.',
      later:'I put little grooves in the landing board. You can see their dusty footprints now.'},
    1:{title:'The missing beat',who:'Jory',gate:3,
      ask:'Hear that squeak every turn? There’s a spare oak peg on the flour cart. Try it in the wheel beside the mill door.',
      steps:[site(1,-2.61,7.06,'tools','Take peg','Pick up the oak peg beside the flour cart southwest of the square.',
        'The wood is polished smooth at one end. The other end is just the right size for the wheel.'),
        site(1,-6.97,-1.14,'wheel','Fit peg','Listen for the skip in the sails. Fit the peg to the wheel left of the windmill door.',
        'You tap the peg home. The sails finish their first full turn without a squeak.')],
      thanks:'I can sleep again! The little ones will be here for the first loaves on festival morning.',
      later:'I keep waking up just before the squeak ought to happen.'},
    2:{title:'A cutting for two',who:'Lark',gate:4,
      ask:'A couple left a cutting by the chapel. Find the old garden it came from, then bring a fresh shoot back to the trellis.',
      steps:[site(2,7.47,.12,'pot','Inspect','Find the little pot just east of the chapel steps.',
        'A paper label reads “From the rose bed beyond the firs, southwest of the square.”'),
        site(2,-6.68,6.84,'briar','Prune','Clear the brambles at the west end of the old rose bed.',
        'Under the thorns a pale green shoot has taken root. You wrap it in the damp paper.'),
        site(2,7.96,2.77,'arch','Plant','Plant the shoot at the right end of the chapel trellis.',
        'The two stems bend toward one another. Ivo hangs a length of white silk between them.')],
      thanks:'When the valley starts to heal, we’ll hold the wedding under that arch. You must come see.',
      later:'They took a cutting with them. I wonder how many gardens that one rose has started.'},
    6:{title:'Three lights in the snow',who:'Hal',gate:5,
      ask:'The oil froze in the last storm. Pick up a warm flask by the east well, then fill the watch lamp beyond the south gate.',
      steps:[site(6,4.96,2.93,'flask','Take oil','Collect the oil flask just right of the well, east of the square.',
        'Mina wrapped it in a wool sock. A stitched arrow points south.'),
        site(6,1.67,12.9,'watch','Refill','Carry the flask south past both banners to the watch lamp on the right.',
        'A narrow wick drinks the oil. You pass the rest to the watch to fill the lamps back to town.')],
      thanks:'At night, look back from the last post. You can count all three lights through the snow.',
      later:'One of the patrols came in by your lights in a whiteout. She brought the sock back, too.'},
    7:{title:'A light in the glass',who:'Finn',gate:6,
      ask:'A ship is overdue. Take the blue lens from the fountain and hang it at Glasswater Light, southeast of town. The ship knows our signal.',
      steps:[site(7,-2.43,3.2,'lens','Take lens','Collect the glass lens on the east side of the fountain.',
        'A tiny ship is etched into the rim. Turn it toward the sea at Glasswater Light.'),
        field(7,24567,16372,'signal','Hang lens','Hang the lens at the west edge of Glasswater Light, southeast of Tidefall. Use Boat in deep water.',
        'A pinprick of light blinks back. Then another. The ship is turning for home.')],
      thanks:'She’s safe! Tell Dad the light reached all the way out to the reef.',
      later:'The crew brought me a jar of sand. Every grain shines like our glass.'},
    3:{title:'The last watch',gate:7,
      steps:[site(3,1.58,14.3,'station','Read log','South of Nightspire’s gate, look for a watch log beneath a torn red pennant.',
        '“The bell has fallen silent. I’ve sent the children through the gate. Look under the west tower for my next entry.”'),
        site(3,-1.14,6.13,'station','Read log','Read the log just inside the gate, beside the west tower.',
        '“Counted twice. All twelve are here. We’ll shelter under the east pillar in the castle court.”'),
        site(3,3.55,1.92,'station','Read log','Check the last watch post by the east pillar in the castle court.',
        'The last page holds twelve names in twelve different hands. Someone left space for a thirteenth.')],
      thanks:'“I’m Mara. I was the last one through. We spent the night teaching the youngest to write her name, so she could sign for herself.” Mara writes her own name below the others.',
      later:'“I’m keeping the gate open. The little ones know the way home now.”'}
  }
  const phase=i=>p.townStories?.[i]||0
  const done=i=>phase(i)>jobs[i].steps.length+1
  const open=i=>p.passage>=jobs[i].gate
  const current=i=>open(i)&&jobs[i].steps[(phase(i)||(i===3?1:0))-1]
  const returning=i=>phase(i)===jobs[i].steps.length+1
  const won=()=>p.q===5||p.clears[19]>0
  const giver=i=>neighbors.find(n=>n.name===jobs[i].who)
  const mail=()=>done(7)&&!p.townStories.word
  const survivor=site(3,2.19,1.57,'mara','Listen','Talk to Mara at the last watch post.')
  const seeking=i=>i===3&&returning(3)&&won()?survivor:current(i)
  let follower=null,lastHour=null,creak=0
  function reset(){follower=null;lastHour=null;creak=0}
  function instruction(i){
    if(done(i))return i===2&&!almanac.stage(2)?'Clear a local dungeon to bring the wedding party home.':jobs[i].later
    if(seeking(i))return seeking(i).hint
    if(i===3)return 'Return to the east pillar after defeating the Demon Lord.'
    return (phase(i)?'Report back to ':'Speak with ')+jobs[i].who+' in '+towns[i][2]+'.'
  }
  function advance(i){
    p.townStories??={}
    p.townStories[i]=(phase(i)||(i===3?1:0))+1
    save()
    sound.fx(done(i)?'quest':'click',1,0,.45)
  }
  function thanks(i){
    if(i===2&&almanac.stage(2))return 'The roses are blooming! Come see the wedding party under the arch. Ivo has the bell rope ready.'
    return jobs[i].thanks
  }
  function dialog(i,text){
    const j=jobs[i],next=seeking(i)
    if(i===3&&phase(i)>=2&&clue(i))text+='<br><br>'+clue(i)
    const walk=!inside&&!delve&&(next||i!==3&&!done(i))
    show(j.title,'<small>'+towns[i][2]+'</small><p>'+text+'</p>'+
      (done(i)?'':'<p><small>'+instruction(i)+'</small></p>')+
      (walk?'<button class="gold" id="towardLocal">'+(next?'Walk there':'Find '+j.who)+'</button>':''))
    if(walk)$('towardLocal').onclick=()=>{
      resume()
      if(next)approach(next)
      else neighborhood.approach(giver(i))
    }
  }
  function addButton(label,action){
    const b=document.createElement('button')
    b.textContent=label;b.dataset.local=label;b.onclick=action
    const back=panel.querySelector('button[onclick="resume()"]')
    panel.insertBefore(b,back?.parentElement||null)
  }
  function invite(o){
    const i=o.i,j=jobs[i]
    if(o.name==='Hal'&&mail())addButton('News from the reef',()=>{
      p.townStories.word=true;save()
      show('Hal',pic('sentry','portrait')+'<p>That was my boy’s light? His mother used to hold a bottle to the window for me. Just the same shade of blue.</p>')
    })
    if(!open(i)||j.who!==o.name)return
    const step=phase(i)
    addButton((returning(i)?'Finish · ':'')+j.title,()=>{
      if(dist(o,p)>90||step!==phase(i)||!open(i))return
      if(!step){
        show(j.title,pic(o.imgName,'portrait')+'<p>'+j.ask+'</p><button class="gold" id="localAccept">I’ll help</button>')
        $('localAccept').onclick=()=>{
          if(phase(i)||dist(o,p)>90)return
          advance(i);dialog(i,'Thank you. I’ll be here when you get back.')
        }
      }else if(returning(i)){
        advance(i);dialog(i,thanks(i))
      }else dialog(i,done(i)?instruction(i):'Here’s where to go next.')
    })
  }
  function journal(){
    let html=''
    for(const i of passages.order){
      if(!open(i)||(!phase(i)&&i!==3&&!p.visited.includes(i)))continue
      const j=jobs[i]
      const label=done(i)?'Complete':!phase(i)?'Local tip':returning(i)&&i!==3?'Report back':'In progress'
      html+='<button class="wide" data-errand="'+i+'">'+pic(i===3?'quest':giver(i).imgName)+
        '<span>'+j.title+' · '+towns[i][2]+'<small>'+instruction(i)+'</small></span><em>'+label+'</em></button>'
    }
    return (mail()?'<p>Finn’s signal · Bring the news to Hal in Frostwatch.</p>':'')+(html?'<h2>Local stories</h2>'+html:'')
  }
  function bind(){
    for(const b of panel.querySelectorAll('[data-errand]'))b.onclick=()=>{
      const i=+b.dataset.errand,j=jobs[i]
      const tip=i===3?'Look for signs of the old watch.':'An invitation from '+j.who+'.'
      // A completed step must not ask the player to retrieve its item again.
      const text=done(i)?instruction(i):returning(i)&&i!==3?'The work is done. Time to give '+j.who+' the news.':
        phase(i)&&j.ask?'Your next stop in '+towns[i][2]+'.':tip
      dialog(i,text)
    }
  }
  function nearby(o){
    return dist(p,o)<82&&surface(p)!=='swim'&&terrainClear(p,o)&&!passages.locked(o)
  }
  function reach(){
    for(const i of passages.order){
      const o=seeking(i)
      if(o&&nearby(o))return o
    }
  }
  function use(o){
    if(inside||delve||downed||!o||o!==seeking(o.i)||!nearby(o))return
    target=null
    advance(o.i)
    dialog(o.i,o.text||jobs[o.i].thanks)
  }
  function approach(o){
    if(nearby(o))return use(o)
    headFor(freePosition(o),()=>use(o))
  }
  function tap(point){
    for(const i of passages.order){
      const o=seeking(i)
      if(!o||Math.abs(o.x-point.x)>39)continue
      const y=projectedY(point.x,point.y)-projectedY(o.x,o.y)
      if(y>14||y< -88)continue
      approach(o);return true
    }
    return false
  }
  function update(dt){
    const h=almanac.hour()
    if(done(4)&&lastHour!=null&&lastHour<18&&h>=18&&h<19&&dist(p,at(towns[4]))<645){
      sound.fx('quest',.75,0,.48);note('The quay bell rings. Boats answer from the bend.')
    }
    lastHour=h
    if(phase(1)>0&&phase(1)<3&&dist(p,jobs[1].steps[1])<380&&(creak-=dt)<=0){
      sound.fx('stepWood',1.5,0,.32);creak=1.84
    }
    // Ada follows along the hero’s last few steps on the green. Rejoin at
    // the green after a detour, with no escort failure or timer.
    if(phase(5)!==2||dist(p,at(towns[5]))>600){follower=null;return}
    if(!follower||dist(follower,p)>210)follower={x:p.x,y:p.y-38,trail:[]}
    if(dist(follower.trail.at(-1)||follower,p)>8)follower.trail.push({x:p.x,y:p.y})
    if(follower.trail.length>5)Object.assign(follower,follower.trail.shift())
  }
  function millFrame(now){
    if(still.matches)return 0
    const tick=Math.floor(now/92)
    return phase(1)&&phase(1)<3?Math.min(tick%20,15):tick%16
  }
  function home(i){
    if(i===0&&done(0))return 'The day the road opened, I watched you go until I couldn’t see your boots. Then I stood there a good while longer.'
  }
  function memory(o){
    if(o.name==='Lark'&&done(2)&&!almanac.stage(2))return 'Once the valley starts to heal, we’ll be able to hold the wedding.'
    if(!done(o.i))return ''
    if(o.name==='Bram'&&p.neighbors[4]?.done)return p.neighbors[4].choice?'Those striped sails show up even in fog.':'I can spot your red sails from the bend.'
    if(o.name==='Kit')return 'Bram got his letter. The reply weighed more than the whole sack.'
    if(o.name==='Nell')return 'Kit left the bottom shelf for the little ones. They can reach their own letters now.'
    if(o.name==='Ivo'&&almanac.stage(2))return 'I got through the whole wedding without dropping the bell rope.'
    if(o.name==='May')return 'Jory says it’s quiet. I can hear every single grain now.'
    return ''
  }

  // Each set follows an accessible approach to an existing treasure or grotto.
  // Stable loot IDs let an old visit retire its clues without any new save data.
  const trails=[
    [0,0,'Someone dropped sealed letters along the east lane. The last few turn north.',[[4923,10604],[5016,10594],[5108,10584],[5186,10535]]],
    [4,20,'A net came loose on the southeast shore. Look for the blue floats washed up there.',[[5893,17333],[5965,17391],[6055,17400],[6124,17372],[6137,17280]]],
    [5,9,'The bees keep heading north. On the other side of the woods, look for amber flowers.',[[6648,2950],[6648,2764],[6648,2671],[6487,2585],[6320,2504]]],
    [1,1,'Gran’s grain sack split on her way southwest from the square. Even the hens found her hiding place.',[[12011,8398],[11936,8453],[11863,8509]]],
    [2,30,'The wild pink roses northwest of here only take root near the mouth of a cave.',[[18344,10472],[18213,10341],[18081,10209],[18055,10033],[18001,9957]]],
    [6,11,'Before the snow came, we stacked blue stones on the northeast trail. The biggest stack marks our cache.',[[16105,2405],[16265,2309],[16425,2214],[16584,2119],[16664,2071]]],
    [7,29,'Look south of the market. There’s a place where shells lie in the grass, all facing the same way.',[[23639,16576],[23654,16761],[23668,16947],[23682,17132],[23705,17208]]],
    [3,15,'The watch piled red stones on the west side of the court. There might still be supplies there.',[[25787,3253],[25720,3317],[25652,3381]]]
  ].map(([i,id,hint,points])=>({i,id,hint,marks:points.map(([x,y],n)=>({
    x,y,i,storyArt:'trail',density:n===points.length-1?3:n?2:1
  }))}))
  function clue(i){
    const trail=trails.find(t=>t.i===i)
    return trail&&!p.loot.includes(trail.id)?trail.hint:''
  }

  // These details are part of the existing depth sort. They never add a
  // collision box or move the surveyed paths of residents and merchants.
  const rope=site(4,-7.49,6.08,'rope')
  const extras=[
    site(0,-3.12,-1.36,'shelf'),site(6,-1.7,10.58,'watch'),site(6,1.74,15.17,'watch'),
    site(1,-3.79,7.28,'bread'),site(2,6.69,3.62,'couple'),site(5,-5,1.56,'bees'),
    field(7,24757,16259,'ship'),field(7,24695,16472,'ship'),site(4,-9.36,3.55,'ship'),
    site(3,-1.45,13,'patrol'),site(3,1.62,6.2,'patrol')
  ]
  // The post runs again after the castle falls. Keep the cart wheels off
  // the road and leave both lanes, the well and the watch logs accessible.
  const mailRun=[
    field(3,23706,9415,'mailCart'),field(3,26011,9712,'mailCart'),
    site(3,-2.76,10.08,'mailCart'),site(3,2.76,10.08,'post'),
    site(0,2.58,3.48,'parcels'),site(1,-3.85,1.44,'loaves'),
    site(2,2.35,3.13,'wreath'),site(6,2.12,2.86,'parcels')
  ]
  function collect(items,visible){
    const add=o=>{if(visible(o.x,o.y))items.push(o)}
    if(p.q===5)for(const o of mailRun)add(o)
    for(const trail of trails){
      if(p.loot.includes(trail.id)||passages.locked(trail.marks[0]))continue
      for(const mark of trail.marks)add(mark)
    }
    for(const i of passages.order){
      if(!open(i))continue
      for(const o of jobs[i].steps){
        if(['basket','tools','lens','flask'].includes(o.storyArt)&&phase(i)>1)continue
        add(o)
      }
    }
    if(phase(4)>1&&visible(rope.x,rope.y-170))items.push(rope)
    if(phase(5)===2&&follower)add({...follower,storyArt:'ada',i:5})
    if((returning(3)||done(3))&&won())add(survivor)
    for(const o of extras){
      if(o.i===7?phase(7)<3:!done(o.i))continue
      if(o.i===1&&(!almanac.fair()||almanac.hour()>=12))continue
      if(o.i===2&&!almanac.stage(2))continue
      if(o.i===4&&almanac.hour()<18)continue
      add(o)
    }
  }
  const ink='#40243a',plum='#773746',timber='#ae5e35',oak='#e4984a',gold='#ffc951',ivory='#fff4c0',
    scarlet='#eb444e',navy='#244477',blue='#449ce0',glass='#77f6ef',leaf='#34733b',lime='#9fdf5d'
  function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
  function slab(x,y,w,h,c,light){
    box(x,y,w,h,ink);box(x+1,y+1,w-2,h-2,c);box(x+1,y+1,w-2,1,light)
  }
  function flower(x,y,c){
    box(x-2,y-1,5,3,plum);box(x-1,y-2,3,5,c);box(x-2,y,5,1,c);box(x,y,1,1,gold)
  }
  function actor(name,x,y,h=27,flip=false,pose=0){
    ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1)
    const sprite=people.frame(name,pose),w=Math.round(sprite.width*h/sprite.height)
    box(-7,-1,15,3,'#28213652');ctx.drawImage(sprite,-Math.floor(w/2),-h,w,h)
    ctx.restore()
  }
  function post(x,h){
    slab(x-2,-h,5,h+1,timber,oak);box(x-1,1-h,1,h-2,oak)
    slab(x-3,-4,7,5,plum,oak)
  }
  function envelope(x,y){
    slab(x,y,10,7,ivory,'#fff')
    for(let k=0;k<3;k++){box(x+1+k,y+1+k,1,1,oak);box(x+8-k,y+1+k,1,1,oak)}
    box(x+4,y+3,2,2,scarlet)
  }
  function lamp(x,y,c,lit){
    slab(x-4,y-8,9,10,lit?c:navy,ivory)
    slab(x-5,y-9,11,4,plum,gold);box(x-2,y-11,5,2,ink)
    if(lit){box(x-2,y-5,3,5,'#fff');glow(x,y-3,21,c+'91')}
  }
  function bees(t,x,y){
    for(let n=0;n<4;n++){
      const a=t*2.3+n*4.7,u=x+Math.sin(a)*15,v=y+Math.cos(a*1.8)*6
      box(u,v,4,2,ink);box(u+1,v,2,2,gold);box(u+1,v-1,2,1,'#fff')
    }
  }
  function draw(o,now){
    const T=tileUnit,t=still.matches?0:now/1000,i=o.i,stage=phase(i),built=done(i)
    const dusk=almanac.hour()>=18||almanac.night()
    ctx.save()
    ctx.translate(Math.round(o.x/T)*T,Math.round(o.y/T)*T);ctx.scale(T,T)
    if(Math.abs(p.x-o.x)<41&&o.y>p.y&&o.y-p.y<84)ctx.globalAlpha*=.56
    const boatColor=p.neighbors[4]?.choice===1?glass:scarlet
    if(!['rope','trail','bees','ship','ada','mara','patrol','couple'].includes(o.storyArt))box(-7,-1,16,3,'#30203b4d')
    switch(o.storyArt){
      case 'mailCart':{
        // A striped canvas hood, brass hubs and the blue post pennant.
        box(-20,-1,42,4,'#21182f52')
        post(0,39)
        for(let x=1;x<15;x++){
          const y=-39+Math.round(Math.sin(x*.36+t*3))
          box(x,y,1,10-Math.floor(x/5),navy)
          box(x,y+1,1,8-Math.floor(x/5),blue)
          if(x>=4&&x<=8)box(x,y+3,1,3,ivory)
        }
        for(let k=0;k<9;k++){
          const w=9+Math.round(Math.sqrt(64-(8-k)**2))
          box(-w,-31+k,w*2+1,1,ink)
          if(k)for(let x=1-w;x<w;x++)box(x,-31+k,1,1,Math.abs(x)%10<5?ivory:scarlet)
        }
        slab(-17,-23,35,15,timber,oak);box(-14,-22,29,10,plum)
        slab(-12,-19,13,10,oak,gold);envelope(3,-18)
        slab(-18,-13,37,7,timber,oak)
        for(const x of [-12,12]){
          box(x-4,-10,9,11,ink);box(x-5,-9,11,9,ink)
          slab(x-4,-9,9,9,oak,gold);slab(x-2,-7,5,5,plum,oak)
          box(x,-5,1,1,ivory)
        }
        if(dusk)lamp(18,-14,gold,true)
        break
      }
      case 'parcels':{
        slab(-14,-11,29,12,timber,oak)
        for(let k=0;k<3;k++){
          const x=-12+8*k,y=k===1?-18:-12
          slab(x,y,10,8,k===1?scarlet:oak,ivory)
          box(x+4,y,2,8,ivory);box(x,y+3,10,1,ivory)
        }
        slab(-15,-6,31,6,plum,oak);envelope(-5,-8)
        break
      }
      case 'loaves':
        slab(-15,-9,30,10,timber,gold)
        for(let x=-12;x<=6;x+=6){
          slab(x,-15+x%4,6,13,oak,gold)
          for(let k=0;k<3;k++)box(x+1,-13+x%4+3*k,3,1,ivory)
        }
        slab(-16,-9,32,8,timber,oak);box(-15,-8,30,3,ivory)
        envelope(3,-9);break
      case 'wreath':
        for(let x=-17;x<=17;x++){
          const y=-5+Math.round(3*Math.cos(x*.13))
          box(x,y,1,4,leaf);box(x,y,1,1,lime)
          if(x%5===0)flower(x,y,x%2?scarlet:ivory)
        }
        break
      case 'post':
        post(0,18);slab(-9,-23,19,14,navy,blue);slab(-10,-25,21,5,blue,glass)
        box(-6,-18,13,3,ink);box(-6,-15,13,1,blue)
        slab(7,-31,3,17,oak,gold);slab(9,-31,8,6,stage>1?gold:scarlet,ivory)
        if(stage>1)envelope(-5,-15)
        break
      case 'shelf':
        slab(-13,-18,26,19,timber,oak)
        for(const y of [-16,-8]){
          box(-11,y,22,6,plum)
          envelope(y===-16?-10:0,y-1);slab(-14,y+5,28,4,timber,gold)
        }
        slab(-14,-21,28,5,navy,blue);break
      case 'rope':
        for(let y=0;y<110;y++){
          const x=stage===2?2*Math.sin(y*.16):0
          box(x,-y-20,2,1,ink);box(x,-y-20,1,1,gold)
          if(y%22===11){
            box(x-1,-y-21,4,5,ink);box(x,-y-20,2,3,boatColor)
          }
        }
        break
      case 'coil':case 'bell':{
        post(0,24)
        const tied=stage>(o.storyArt==='coil'?1:2)
        for(let x=0;x<14;x++){
          const y=tied?-20+2*Math.sin(x*.25):-20+x
          box(x,y,2,2,ink);box(x,y,1,1,gold)
        }
        if(o.storyArt==='bell'){
          slab(-6,-24,13,4,timber,oak)
          slab(-5,-18,11,10,oak,gold);slab(-7,-11,15,4,gold,ivory)
          box(-2,-7,5,2,plum);box(-3,-16,2,5,ivory)
        }else for(let y=-10;y<=-4;y+=3)slab(-5,y,11,4,oak,gold)
        if(tied)for(let x=0;x<11;x++)box(2+x,-24+Math.floor(x/4),1,8-Math.floor(x/2),x%5<2?ivory:boatColor)
        break
      }
      case 'trail':
        // Small groups grow denser toward the find. Avoid map icons and HUD pins.
        for(let n=0;n<o.density;n++){
          const x=(n%2?-1:1)*n*4,y=(n*7)%11
          if(i===0||i===4){
            slab(x-4,y-3,9,5,i===4?blue:ivory,i===4?glass:oak)
            box(x-1,y-2,2,3,i===4?ivory:scarlet)
          }else if(i===5||i===2){
            box(x,y-4,2,5,leaf);box(x+1,y-2,3,2,lime)
            flower(x,y-5,i===2?'#ff8ba0':gold)
          }else if(i===6||i===3){
            for(let j=0;j<3;j++)slab(x-5+j,y-4*j-4,11-2*j,5,i===6?navy:plum,i===6?glass:scarlet)
          }else if(i===7){
            slab(x-3,y-2,7,4,blue,glass);box(x-1,y-4,3,4,ivory)
          }else for(let j=0;j<4;j++)box(x+j*3,y+j%2*2,2,2,gold)
        }
        break
      case 'basket':case 'ada':
        actor('cottage',0,0,26,false,o.storyArt==='ada'&&walking&&t?1+Math.floor(t*6)%2:0)
        if(o.storyArt==='ada')bees(t,0,-22)
        break
      case 'hive':
        slab(-10,-4,21,6,timber,oak)
        for(let j=0;j<5;j++){const w=8-Math.floor(j*j/4);slab(-w,-7-j*3,w*2+1,5,oak,gold)}
        box(-2,-9,5,5,ink)
        if(stage>2){bees(t,1,-18);flower(8,-6,ivory)}
        break
      case 'bees':bees(t,0,-5);break
      case 'tools':
        slab(-9,-9,19,11,timber,oak);slab(-6,-16,5,12,oak,ivory);slab(1,-13,5,9,oak,ivory)
        slab(-10,-7,21,5,plum,gold);break
      case 'wheel':
        for(let j=0;j<24;j++){
          const x=9*Math.sin(j*Math.PI/12),y=9*Math.cos(j*Math.PI/12)-10
          box(x-1,y-1,4,4,ink);box(x,y,2,2,oak)
        }
        box(-8,-10,17,2,timber);box(-1,-18,3,17,timber)
        slab(-3,-12,7,7,stage>2?gold:plum,oak)
        if(stage===2)box(-1,-10,3,3,ink)
        break
      case 'bread':
        actor('courier',-7,0,18);actor('gleaner',10,2,19,true)
        slab(-2,-8,9,6,oak,gold);box(1,-7,2,2,ivory);break
      case 'briar':case 'pot':
        if(o.storyArt==='pot')slab(-6,-8,13,9,plum,oak)
        for(let x=-6;x<=6;x+=3){
          const h=6+(x*x%7)
          box(x,-h-4,2,h,leaf);box(x-3,-h-3,4,2,lime)
          if(o.storyArt==='pot'||stage>2)flower(x,-h-4,x%2?ivory:scarlet)
          else box(x-2,-h-2,6,3,plum)
        }
        break
      case 'arch':
        post(0,25);post(-39,25);slab(-42,-25,46,4,timber,oak)
        for(let x=-38;x<1;x++){
          const y=-24+Math.sin(-x/39*Math.PI)*6
          box(x,y,1,3,leaf)
          if(stage>3){
            box(x,y+3,1,2,ivory)
            if(x%5===0)flower(x,y,p.neighbors[2]?.choice?'#ffffff':'#ff95ba')
          }
        }
        break
      case 'couple':actor('inn',-7,0,23);actor('hut',9,1,24,true);flower(-2,-7,ivory);break
      case 'flask':case 'lens':
        slab(-7,-6,15,7,timber,oak);slab(-3,-18,7,8,blue,ivory)
        slab(-6,-14,13,11,o.storyArt==='lens'?glass:gold,ivory);box(-4,-12,2,5,'#fff')
        slab(-4,-20,9,4,plum,oak);break
      case 'watch':case 'signal':
        post(0,25);slab(-4,-27,16,4,timber,oak)
        lamp(8,-13,o.i===6?gold:glass,stage>2&&(dusk||i===7))
        if(i===6)box(-4,-28,15,2,'#edffff')
        break
      case 'ship':
        ctx.translate(0,Math.round(2*Math.sin(t*2+o.x)))
        box(-15,1,33,1,ivory);slab(-15,-6,31,7,timber,oak);slab(-11,-2,23,5,plum,oak)
        box(-2,-27,2,23,ink)
        for(let n=0;n<18;n++)box(0,n-26,2+Math.floor(n*.65),1,n%6<2?ivory:i===4?boatColor:blue)
        lamp(-8,-7,i===4?gold:glass,Math.sin(t*4+o.y)>.1||!t);break
      case 'station':{
        const ready=stage>jobs[3].steps.indexOf(o)+1
        post(0,29)
        for(let n=0;n<13;n++)box(n+2,-28+Math.sin(n*.35+t*3),1,ready?10:10-n%4,ready?blue:scarlet)
        slab(-7,-13,15,10,plum,oak);envelope(-5,-13)
        if(built)lamp(7,-16,gold,true)
        break
      }
      case 'mara':actor('lodge',0,0);break
      case 'patrol':actor('sentry',0,0,27,o.x>towns[3][0]);break
    }
    ctx.restore()
  }
  return {reset,invite,journal,bind,reach,use,tap,update,collect,draw,millFrame,home,memory,done,clue}
})()
