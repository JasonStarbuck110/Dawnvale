// Local stories share the town clock and scenery, but have no effect on
// passage flags, paid contracts or combat progression. Stages survive travel.
const townStories=(()=>{
  const still=comfort.motion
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
    if(i===3&&done(i)&&found(byTown.get(i)))text+='<br><br>“'+byTown.get(i).reply+'”'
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

  // First marks are small landmarks. The last mark sits beside the existing
  // chest or cave. Keep the route on the north bank of the Mossport inlet.
  const trails=[
    {i:0,id:0,title:'The red seal',who:'Kit',
      hint:'Look by the east road just below the shop. My satchel caught on a nail and the wind took the letters.',
      field:'A red thread still hangs from the buckle. More red seals lie downhill to the east.',
      end:'The last letter is tucked under the lid of a box. Someone has written “For the post” on the back.',
      reply:'Nell left a button in that box. I stitched it over the tear. Here, try pulling it loose!',
      call:'Mind the mail!',after:'All stitched up!',
      path:[[4802,10648],[4923,10604],[5016,10594],[5108,10584],[5162,10535]]},
    {i:4,id:20,title:'Bram’s net',who:'Bram',
      hint:'Our net came apart on the road east of town. The blue floats run along the north bank.',
      field:'Each cork bears a tiny carved boat. The line runs east along the bank, then south around the water.',
      end:'A knot of blue cord catches on the rocks. The rest of the line is wound around a box just uphill.',
      reply:'I spliced the old cord back in. My sister carved those little boats the winter I was laid up with a broken foot.',
      call:'Blue corks adrift!',after:'The net holds!',
      path:[[4130,16093],[4313,16107],[4510,16175],[4650,16365],[4800,16502],[4975,16616],[5176,16617],[5368,16719],[5560,16710],[5696,16696],[5822,16804],[5942,16963],[5942,17148],[5941,17333],[5965,17391],[6055,17400],[6136,17372],[6137,17280]]},
    {i:5,id:9,title:'A spoonful of amber',who:'Perrin',
      hint:'The bees fly past the north roofs every morning. Look for little amber flowers by the trees.',
      field:'The spoon smells of honey. Bees drift east between the roofs, then climb north through the yellow flowers.',
      end:'The bees turn west here. A drop of honey shines on the wood beside the last bloom.',
      reply:'Ada tried to pay me for that spoon. It was the first thing I ever carved. I’d rather she kept filling it.',
      call:'Follow the bees!',after:'Honey’s in!',
      path:[[5850,3654],[5996,3576],[6210,3648],[6312,3576],[6377,3319],[6480,3288],[6648,3192],[6713,3002],[6713,2816],[6713,2671],[6487,2585],[6344,2504]]},
    {i:1,id:1,title:'Gran’s hiding place',who:'May',
      hint:'Gran’s grain sack split just southwest of the square. The hens got there before I did.',
      field:'There’s a trail of grain and a single white feather. The little tracks head west into the wheat.',
      end:'The peck marks stop at a wooden lid. A hen has scratched a nest into the grass beside it.',
      reply:'Gran says that hen is the only one in the family who can keep a secret. We’ve had three eggs from her hiding place.',
      call:'There goes a hen!',after:'Three eggs today!',
      path:[[12060,8610],[12004,8586],[11950,8556]]},
    {i:2,id:30,title:'The bell roses',who:'Lark',
      hint:'Look northwest of the square for a rose tied with white ribbon. Its sisters grow near a cave.',
      field:'The white ribbon twitches in a cold draft. Wild pink roses lead northwest, toward the rock face.',
      end:'The wind comes from the cave. A little brass bell is scratched into the stone by the entrance.',
      reply:'Ivo used to ring a tiny bell in that cave and wait for the echo. I tied his ribbon where he could find the way back.',
      call:'Roses in the wind!',after:'Hear that echo?',
      path:[[18588,10650],[18525,10555],[18395,10545],[18344,10472],[18213,10341],[18081,10209],[18055,9968],[18001,9957]]},
    {i:6,id:11,title:'The mitten cairn',who:'Mina',
      hint:'I left a red mitten on the blue stones north of the square. Look northeast for the other one.',
      field:'A knitted cuff sticks out from under the top stone. Smaller stacks climb the northeast ridge.',
      end:'Both mittens have the same crooked thumb. There’s room for a whole patrol’s gloves in the chest beyond.',
      reply:'Hal knit the first pair himself. The watch still calls this the year of the two left thumbs.',
      call:'Lost a mitten?',after:'Warm hands!',
      path:[[15912,2520],[16105,2470],[16265,2309],[16425,2214],[16584,2119],[16640,2083]]},
    {i:7,id:29,title:'The shell chimes',who:'Vela',
      hint:'South of the market, the wind plays a tune on my shell chimes. See where the loose shells went.',
      field:'One string has snapped. The shells run south through the grass and bend east at the rocks.',
      end:'A soft whistle comes from a hole in the cliff to the east. The shells are caught in the draft.',
      reply:'I added a glass bead between each shell. Now the chimes sound like rain on the roof of a boat.',
      call:'Hear the shells?',after:'Like summer rain!',
      path:[[23560,15937],[23580,16087],[23600,16261],[23618,16415],[23639,16588],[23654,16761],[23668,16947],[23670,17144],[23693,17208]]},
    {i:3,id:15,title:'The watch ration',who:'Mara',
      hint:'The watch piled red stones on the west side of the court. There might still be supplies there.',
      field:'Twelve short tally cuts and a longer one. Someone has set a red stone on each step southwest.',
      end:'The last stone props up a box. A child drew a loaf with thirteen slices in the dust.',
      reply:'I was the one who drew the loaf. We always saved a slice for whoever came through the gate last.',
      path:[[25787,3253],[25720,3317],[25664,3357]]}
  ]
  for(const trail of trails){
    trail.marks=trail.path.map(([x,y],n)=>({x,y,i:trail.i,storyArt:'trail',n,last:n===trail.path.length-1}))
  }
  const byTown=new Map(trails.map(t=>[t.i,t]))
  const found=t=>p.loot.includes(t.id)
  const visibleTrail=t=>t&&!passages.locked(t.marks[0])
  const noticed=t=>(p.calendar.trails||0)&(1<<t.i)
  function clue(i){
    const t=byTown.get(i)
    return visibleTrail(t)&&!found(t)?t.hint:''
  }
  function trailCall(o){
    const t=byTown.get(o.i)
    if(!visibleTrail(t)||t.who!==o.name)return
    if(found(t))return t.after
    if(!noticed(t))return t.call
  }
  function account(o){
    const t=byTown.get(o.i)
    if(!visibleTrail(t)||t.who!==o.name)return ''
    return found(t)?t.reply:t.hint
  }
  const canRead=mark=>nearby(mark)&&clearLine(p,mark)
  function nearbyMark(){
    let best,range=64
    for(const t of trails){
      if(!visibleTrail(t)||found(t))continue
      for(const mark of t.marks){
        const d=dist(p,mark)
        if(d<range&&canRead(mark)){best=mark;range=d}
      }
    }
    return best
  }
  function observation(mark,t){
    if(mark.last)return t.end
    const n=mark.n
    if(!n)return t.field
    if(t.i===4){
      if(n>=16)return 'A twist of cord is snagged on a stone. The loose end points uphill to the north.'
      if(n>=13)return 'The bank turns east here. There are blue flecks in the grass beyond the bend.'
      if(n>=10)return 'A cork has split along the grain. There’s another one farther south, on this side of the water.'
      return 'A strand of wet hemp clings to the grass. The next float lies east along the shore.'
    }
    if(t.i===5){
      if(n>=9)return 'The bees turn northwest. Here and there a wing brushes the petals.'
      if(n>=6)return 'A bee vanishes into the flower. When it emerges, it makes straight for the north.'
      if(n>=3)return 'Clouds of pollen hang in the air. The flowers climb the slope to the northeast.'
      return 'The yellow pollen on these petals is still fresh. More flowers grow along the road to the east.'
    }
    if(t.i===2&&n>=5)return 'A petal tumbles south in a gust of cold air. The opening must be farther north.'
    if(t.i===7)return 'Sand still fills the grooves of this shell. Another glints in the grass to the south.'
    if(t.i===0)return 'The rain has blurred the address. A flake of red wax lies in the grass to the east.'
    if(t.i===6)return 'A strand of red wool is caught between two stones. There’s another stack to the northeast.'
    return t.field
  }
  function study(mark){
    const t=byTown.get(mark.i)
    if(!t||t.marks[mark.n]!==mark||inside||delve||downed||!overlay.hidden||!visibleTrail(t)||found(t)||!canRead(mark))return
    target=null
    p.calendar.trails=(p.calendar.trails||0)|(1<<t.i)
    save()
    show(t.title,illustration(t)+'<small>'+towns[t.i][2]+'</small><p>'+observation(mark,t)+'</p><button id="openNotes">Field notes</button>')
    panel.classList.add('calendar','trail-page')
    $('openNotes').onclick=()=>notes(true)
  }
  function tapMark(point){
    for(const t of trails){
      if(!visibleTrail(t)||found(t))continue
      const mark=t.marks.find(o=>{
        const dy=projectedY(point.x,point.y)-projectedY(o.x,o.y)
        return Math.abs(point.x-o.x)<34&&dy<=18&&dy>-(o.n?41:64)
      })
      if(mark){
        if(canRead(mark))study(mark)
        else headFor(mark,()=>study(mark))
        return true
      }
    }
    return false
  }
  const sketches=new Map()
  function illustration(t){
    if(!sketches.has(t.i)){
      const c=document.createElement('canvas')
      c.width=48;c.height=38
      const g=c.getContext('2d')
      g.translate(24,31)
      trailArt(g,t.marks[0],0,false)
      sketches.set(t.i,c.toDataURL())
    }
    return '<img alt="" class="trail-sketch" src="'+sketches.get(t.i)+'">'
  }
  function notes(fromField=false){
    const known=trails.filter(t=>visibleTrail(t)&&(found(t)||noticed(t)))
    const rows=known.map(t=>{
      const recovered=found(t),anonymous=t.i===3&&!done(3)
      return '<article class="entry">'+illustration(t)+'<div><small>'+towns[t.i][2]+(recovered?' · Found':'')+'</small><h2>'+t.title+'</h2><p>'+
        (recovered?(anonymous?t.end:'“'+t.reply+'” — '+t.who):t.field)+'</p></div></article>'
    })
    show('Field notes',rows.join('')||'<p>Examine small finds along the roads to sketch them here. Ask a neighbor for a local tip.</p>',fromField?'resume()':'almanac.open()')
    panel.classList.add('calendar','trail-page')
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
      if(!visibleTrail(trail))continue
      if(found(trail))add(trail.marks[0])
      else for(const mark of trail.marks)add(mark)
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
  // The same pixel drawings are used on the ground and in the field book.
  function trailArt(g,o,t,settled){
    const i=o.i,first=!o.n
    const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
    const frame=(x,y,w,h,c,l)=>{
      r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,c);r(x+1,y+1,w-2,1,l)
    }
    const shine=(x,y)=>{r(x-1,y,3,1,ivory);r(x,y-1,1,3,'#fffefa')}
    function letter(x,y){
      frame(x,y,12,8,ivory,'#ffffff')
      for(let j=0;j<4;j++){r(x+j+1,y+j+1,2,1,oak);r(x+9-j,y+j+1,2,1,oak)}
      r(x+5,y+3,3,3,plum);r(x+5,y+3,2,2,scarlet)
    }
    function cork(x,y){
      frame(x-4,y-5,9,6,navy,blue);r(x-3,y-5,7,1,ink)
      r(x-3,y-4,6,2,blue);r(x-2,y-4,2,1,glass);r(x+1,y-4,1,4,ivory)
    }
    function bloom(x,y){
      const pink=i===2
      r(x-1,y-5,2,6,leaf);r(x-4,y-3,3,2,leaf);r(x+1,y-5,3,2,leaf);r(x+2,y-5,2,1,lime)
      r(x-3,y-10,6,6,plum);r(x-4,y-9,8,4,plum)
      r(x-3,y-8,6,2,pink?scarlet:oak);r(x-2,y-10,4,5,pink?'#ff91ad':gold)
      r(x-3,y-9,2,2,pink?'#ffc5d8':ivory);r(x-1,y-8,2,2,pink?plum:timber)
    }
    function shell(x,y){
      for(let k=-4;k<=4;k++){
        const h=7-Math.abs(k)
        r(x+k,y-h,1,h,navy);r(x+k,y-h+1,1,h-2,k%2?ivory:'#ffa496')
      }
      r(x-2,y-1,5,2,plum);r(x-1,y-1,3,1,ivory)
    }
    function stones(x,y,n){
      for(let k=0;k<n;k++){
        const w=6-k,c=i===6?navy:plum
        r(x-w,y-4,2*w+1,4,ink);r(x-w+1,y-5,w*2-1,4,c)
        r(x-w+1,y-4,w*2-2,2,i===6?blue:scarlet);r(x-w+2,y-5,w+1,1,i===6?glass:oak)
        y-=4
      }
    }
    function grain(x,y){
      for(const [u,v] of [[0,0],[5,-2],[-3,-4],[1,-6]]){
        r(x+u,y+v,3,2,timber);r(x+u,y+v-1,3,2,gold);r(x+u,y+v-1,1,1,ivory)
      }
    }
    const wobble=t?Math.round(Math.sin(t*2.4+o.x)):0
    const shadow=first?11:o.last?9:6
    r(-shadow,0,shadow*2,2,'#28203855');r(2-shadow,2,shadow*2-4,1,'#28203833')
    if(first){
      if(i===0){
        frame(-8,-17,12,9,timber,oak);r(-6,-15,8,5,'#583538')
        frame(-12,-12,20,13,plum,timber);letter(-7,-16)
        frame(-12,-10,20,7,timber,oak);frame(-4,-7,5,5,gold,ivory)
        if(!settled)letter(3,-5)
      }else if(i===4){
        frame(-10,-19,4,20,timber,oak);frame(-11,-21,6,4,timber,ivory)
        for(let j=0;j<13;j++){
          const y=-13+Math.floor(j*.54)
          r(-7+j,y,1,2,ink);r(-7+j,y,1,1,ivory)
          if(j%3===0)r(-7+j,y+2,1,4,oak)
        }
        cork(-7,-8);cork(2,-4);cork(9,0)
      }else if(i===1){
        frame(-9,-6,16,7,'#b16a34',gold);frame(-8,-12,14,9,'#dc944c',ivory)
        r(-6,-11,10,2,gold);frame(-7,-16,12,5,oak,ivory);r(-7,-12,12,2,plum)
        if(!settled)grain(6,1)
        r(-3,-9,2,5,ivory);r(-2,-8,4,1,ivory)
      }else if(i===7){
        frame(-10,-24,4,25,timber,oak);frame(-12,-25,24,4,timber,ivory)
        for(const [x,len] of [[-2,9],[4,16],[10,11]]){
          r(x,-21,1,len,ink);shell(x+wobble,-18+len)
        }
      }else if(i===2||i===5){
        bloom(-8,1);bloom(7,-1);bloom(0,2)
        if(i===2){
          r(-2,-19,3,20,timber);r(-2,-19,1,18,oak)
          for(let x=0;x<12;x++)r(x,-18+Math.sin(t*2+x*.5),1,3,ivory)
          r(-4,-18,6,5,plum);r(-3,-17,4,3,'#ff94ba')
        }else{
          r(-2,-17,3,14,plum);r(-1,-17,1,12,oak)
          frame(-4,-21,7,9,timber,ivory);r(-2,-19,3,5,gold)
        }
      }else{
        stones(-2,0,4)
        if(i===6){
          frame(-4,-22,8,9,scarlet,'#ff9972');r(2,-18,4,4,plum);r(3,-18,2,3,scarlet)
          r(-4,-15,8,2,ivory)
        }else{
          frame(-11,-11,21,9,timber,oak)
          for(let j=0;j<13;j++)r(-10+j+Math.floor(j/3),-9,1,j===12?6:3,ivory)
        }
      }
      if(settled){
        r(7,-10,2,11,leaf);r(4,-6,6,2,lime);r(5,-12,6,5,plum)
        r(6,-12,4,5,ivory);r(5,-11,6,3,ivory);r(7,-11,2,2,gold)
      }
    }else{
      const count=o.last?3:2
      for(let j=0;j<count;j++){
        const x=[-4,4,0][j],y=[-3,1,-10][j]
        if(i===0)letter(x-5,y-6)
        if(i===1)grain(x,y)
        if(i===2||i===5)bloom(x,y)
        if(i===4)cork(x,y)
        if(i===7)shell(x,y)
        if(i===3||i===6)stones(x,y,j?1:o.last?3:2)
      }
    }
    if(i===5&&t){
      const x=8*Math.cos(t*2),y=-17+Math.sin(t*4)*3
      r(x,y,4,3,ink);r(x+1,y,2,2,gold);r(x+1,y-2,2,2,ivory)
    }
    if(!settled&&t&&(first||o.last)&&Math.sin(t*2+o.x)>.87)shine(8,-18+wobble)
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
        trailArt(ctx,o,t,found(byTown.get(i)))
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
  return {reset,invite,journal,bind,reach,use,tap,update,collect,draw,millFrame,home,memory,done,clue,trailCall,account,nearbyMark,study,tapMark,notes}
})()
