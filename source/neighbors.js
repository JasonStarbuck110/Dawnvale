// Two people share a small piece of each town. Either can introduce the
// project. The other finishes it in person, even if the hero visits years later.
const neighborhood=(()=>{
  const townsfolk={
    0:{
      project:'A light for home',choices:['Honey gold','Lake blue'],colors:['#ffbd37','#39d9ef'],
      ask:'We’re hanging lights between the lamps by the inn. What color would you like to see on your way home?',
      finish:'Hold the ladder steady. There! You can see them all the way down the south steps.',
      after:['I slipped a light into your father’s parcel. He put it in the window before I’d even left.','Your father sat under those lights peeling apples. He saved you the longest curl of peel.'],
      note:'Your father came in for one little pie. Stayed to help roll out six. There’s flour on the tip of his nose and nobody’s going to tell him.  — Nell',
      spot:[0,4.62],art:'lights',pet:['cat',-4.9,.64,-2.85,.64],
      pair:[
        ['courier','Kit','Courier','I used to race you down to the mill. I still think you took a shortcut.','The road is finally dry. Now we can take the mail all the way to Mossport.','Mind the ink!','Mail for home!'],
        ['baker','Nell','Baker','Sit here a minute. Your mother used to eat the crust first, too.','Old Bram sent up a jar of salt from Mossport. Try the crust now.','Hot pies!','Saved you one!']
      ],
      second:[-5.55,-.66,-3.1,-.66],stop:[-4.5,-1.5],site:'mill',
      memory:'Did the wheel still squeak on the third turn? We used to count it from bed.'
    },
    4:{
      project:'The little fleet',choices:['Red sails','Striped sails'],colors:['#f45640','#38c6cd'],
      ask:'We carve toy boats from the driftwood. Which sails should we stitch for the little fleet?',
      finish:'A tug on the string and off they go. See the crooked one? That’s mine.',
      after:['I tell the children the smallest one carries the mail. Kit insists it needs a proper satchel.','I caught a perch this long under your fleet. All right, half this long.'],
      note:'Your little ships are still afloat. A gull took a ride on one this morning. To hear Bram tell it, we’ve just appointed our first admiral.  — Oren',
      spot:[-8.75,3.76],art:'boats',pet:['gull',-8.7,-.45,-6.08,-.45],
      pair:[
        ['sailor','Oren','Deckhand','Hear how quiet it is? We’ve had to count the boats by hand since the harbor bell went missing.','When Marin rang the bell I heard my brother’s boat answer from the bend.','Slack tide!','All aboard!'],
        ['angler','Bram','Fisherman','Nell sent me a pie from Briarbrook. By the time it got here it was mostly crumbs. Good crumbs.','That bell wakes the fish. I missed it more than I thought.','Got a bite…','Look at this!']
      ],
      second:[-7.11,6.94,-9.58,6.94],stop:[-6.6,6.24],site:'bell',
      memory:'You made it up Bell Hill! When the wind’s right, you can hear both bells from here.'
    },
    5:{
      project:'The promise tree',choices:['Scarlet silk','Violet silk'],colors:['#ff4567','#ad75ff'],
      ask:'Every traveler can tie a promise to the guardian oak. Pick a ribbon. You can keep the promise to yourself.',
      finish:'I’ve tied yours low enough to touch. Pull the loose end if you ever need to change your promise.',
      after:['I know that knot. Even in a gale I can pick yours out from the rest.','I carved a little bird to guard your ribbon. It looks a bit like a pear.'],
      note:'A wren has taken two threads from your ribbon for her nest. I’ve left the frayed end alone in case she needs a third.  — Sella',
      spot:[5,-2.12],art:'ribbons',pet:['cat',-7.85,2.3,-7.85,5.86],
      pair:[
        ['weaver','Sella','Weaver','As a girl I tied my wish so high I had to climb the oak to remember what it was.','The first new leaf unfurled this morning. Rowan slept under it all night.','Mind the thread!','There you are!'],
        ['carver','Perrin','Woodcarver','I can mend the bridge timbers, but nobody’s cutting this tree.','I left a little acorn carved into the new bridge. Look for it when you cross.','Nearly done…','Come see!']
      ],
      second:[4.7,.35,8.86,.35],stop:[6.55,-.83],site:'dial',
      memory:'You’ve seen the rings at Willow Lake? I’ve spent three winters trying to make a wooden one turn like that.'
    },
    1:{
      project:'The harvest table',choices:['Plum loaves','Apple loaves'],colors:['#b56ed7','#f75b38'],
      ask:'The first batch always goes out by the flour cart for anyone passing through. What should we bake into it?',
      finish:'I’ve set out the loaves by the cart. Take the heel while it’s still warm. That’s the best bit.',
      after:['I told Gran you chose the filling. She’s asked if you’re free to help with the kneading.','I keep making two extra loaves. Somehow there’s never any left for the crows.'],
      note:'A few loaves made their way to Frostwatch. Their cook sent the basket back full of snow. We had a snowball fight in the wheat field.  — May',
      spot:[-4.06,6.4],art:'bread',pet:['hen',-7.55,.07,-4.08,.07],
      pair:[
        ['gleaner','May','Gleaner','Gran taught me to whistle into a stalk of wheat. The little slimes whistle back.','The slimes are back in the stubble. Listen. They’re trying to whistle in tune.','Last sheaf!','Hear them?'],
        ['millhand','Jory','Miller’s son','I sleep through the sails turning. It’s when they stop that I wake up.','I slept till noon. Didn’t hear the mill stop once.','Flour again!','Fresh today!']
      ],
      second:[4.12,.15,8.48,.15],stop:[7.9,-.76],site:'mill',
      memory:'A waterwheel in Briar Meadows and sails here. One day I’ll build a mill that works both ways.'
    },
    2:{
      project:'The chapel garden',choices:['Sun roses','Snow roses'],colors:['#ffb827','#fffee4'],
      ask:'Fern gave us two cuttings from her first rose. Which should we plant along the garden fence?',
      finish:'Pat the earth down with your palm. There. Your hands are warm enough to wake the buds!',
      after:['Someone took a cutting north. Imagine our little garden in the snow.','I wear one of our blooms when I ring the chapel bell. It helps with the nerves.'],
      note:'I rang the chapel bell on my own today. I missed the rope the first time. Lark pretended to be very interested in the roses.  — Ivo',
      spot:[-4.6,7.55],art:'roses',pet:['cat',3.8,4.38,6.93,4.38],
      pair:[
        ['florist','Lark','Gardener','Captain Fern planted the first rose after the siege. She came every morning with a cup of water.','The shrine flame warmed the soil overnight. Even the old stump has buds.','Easy, thorns!','Smell that?'],
        ['novice','Ivo','Bell keeper','I need both hands to pull the bell rope. Fern can do it with one.','Travelers have started coming down from the pass again. I ring them in.','One more try…','Good to see you!']
      ],
      second:[4.35,.7,8.63,.7],stop:[6.75,.13],site:'petal',
      memory:'Keep your wish at Petal Gate a secret. I told Lark mine and now she brings me a puppy every spring.'
    },
    6:{
      project:'The night watch',choices:['Copper fires','Starblue fires'],colors:['#ff8727','#68dcff'],
      ask:'We light two braziers by the gate for the last patrol. What color should we mix into the fire tonight?',
      finish:'That’s both alight. Go on, warm your hands. I’ll keep an eye on the soup.',
      after:['I used to count my steps on the way home. Now I just look for your fires.','The patrol came in early. I caught them warming their socks over the coals.'],
      note:'I nodded off beside your fire. Cook put a blanket around my shoulders and stood my watch. If anyone asks, I was inspecting the inside of my eyelids.  — Hal',
      spot:[0,6.15],art:'fires',pet:['dog',-5.9,-.18,-3.5,-.18],
      pair:[
        ['sentry','Hal','Watchman','My boy left for the coast last spring. I’ve worn a groove in the snow watching for him.','The first boat got through! My boy sent me a seashell. I keep it in my glove.','All quiet.','Back safe!'],
        ['cook','Mina','Camp cook','I tell Hal the broth needs tasting. It’s the only way to get him out of the cold.','Fresh salt from the coast! It’s been months since we had a proper stew.','Soup’s up!','Bowl for you!']
      ],
      second:[3.18,.52,7.55,.52],stop:[5.52,1.56],site:'wolf',
      memory:'That spring on the pass runs even in deep winter. Hal swears there’s a sleeping wolf keeping it warm.'
    },
    7:{
      project:'A sky for sailors',choices:['Sea glass','Amber glass'],colors:['#38ebe3','#ffbe42'],
      ask:'We hang little glass stars above the market. Which glass would you like us to use this year?',
      finish:'Look up from the stalls. When the breeze catches them, it’s like sailing through the night sky.',
      after:['I found a tiny bubble in your star. Tilt it just right and you can see the whole square.','I sent my father a drawing of those stars. He says the fires in Frostwatch look just like them.'],
      note:'I walked home through the market at dawn. Every star was pointing north, straight at Frostwatch. I think it’s time I went home for a spell.  — Finn',
      spot:[0,8],art:'stars',pet:['gull',-6,4.8,-2.3,4.8],
      pair:[
        ['jeweler','Vela','Glassworker','My first pair of earrings didn’t match. The prince wore them anyway.','With the ward down we can get obsidian again. It makes a lovely mirror.','Careful, hot!','Look closer!'],
        ['diver','Finn','Pearl diver','I sent my father a seashell for his watch up in Frostwatch. Hope it got there.','Even with the northern road open, I still haven’t worked up the nerve to go home.','Good diving!','Over here!']
      ],
      second:[-7.55,1.33,-4.97,1.33],stop:[-5.6,3.15],site:'light',
      memory:'You’ve been to Glasswater Light! I can see its beam through the water when I dive.'
    }
  }

  const families=[],animals=[],decor=[]
  const still=comfort.motion
  const petNames={0:'Crumb',1:'Buttercup',2:'Briar',4:'Skipper',5:'Clove',6:'Boots',7:'Penny'}
  const loc=(i,u,v)=>({x:towns[i][0]+u*lot,y:towns[i][1]+v*lot})
  function install(){
    for(const i of passages.order){
      const t=townsfolk[i]
      if(!t)continue
      const first=neighbors.find(o=>o.i===i),[u,v,a,b]=t.second
      const second={i,imgName:t.pair[1][0],home:loc(i,u,v),end:loc(i,a,b)}
      neighbors.push(second)
      const [species,l,j,r,k]=t.pet
      const pet={i,home:loc(i,l,j),end:loc(i,r,k),species,localArt:'pet'}
      animals.push(pet)
      for(const [slot,o] of [first,second,pet].entries()){
        o.slot=slot
        o.name=o.species?petNames[i]:t.pair[slot][1]
        // Retrace the lane on the walk back. Keep pauses at the workbench
        // and the roadside long enough for someone to catch up and chat.
        o.path=[o.home,o.end]
        if(o===second)o.path.push(loc(i,...t.stop),o.end)
        families.push(o)
      }
      decor.push({i,...loc(i,...t.spot),localArt:t.art})
    }
  }
  let bubble=null,quiet=0
  function load(){
    townStories.reset()
    p.neighbors??={}
    quiet=0;bubble=null
    for(const o of families){
      Object.assign(o,o.home,{next:1,pause:.6+o.slot*1.9,walking:false,left:o.end.x<o.home.x,heart:0})
    }
  }
  const familiar=o=>p.neighbors[o.i]?.met[o.slot]
  const nearby=(o,r)=>dist(p,o)<r&&clearLine(p,o)
  function closest(){
    let best=null,d=86
    for(const o of neighbors){
      const gap=dist(p,o)
      if(gap<d&&clearLine(p,o)){best=o;d=gap}
    }
    return best
  }
  function update(dt){
    townStories.update(dt)
    quiet-=dt
    if(bubble&&(bubble.time-=dt)<=0)bubble=null
    for(const item of decor){
      const record=p.neighbors[item.i]
      if(!record?.done||record.read)continue
      // A trip out of town, not a countdown or a reload, brings a reply.
      const distance=dist(p,at(towns[item.i]))
      if(distance>930)record.away=true
      if(record.away&&!record.mail&&distance<465){
        record.mail=true
        note('A letter from '+towns[item.i][2]+' · Journal')
      }
    }
    for(const o of families){
      const gap=dist(p,o)
      if(gap>1100)continue
      if(!o.species&&gap<237&&gap>82&&quiet<=0&&clearLine(p,o)){
        bubble={o,time:2.55};quiet=12
      }
      if(gap<(o.species?49:78)||target?.citizen===o){
        if(o.species&&p.neighbors[o.i]?.pet&&o.walking)o.heart=performance.now()+1250
        o.walking=false
        o.left=p.x<o.x
        continue
      }
      // Finish the current stretch before returning home. Keep every
      // waypoint on the same surveyed lanes, even after skipping time.
      const resting=almanac.resting(o)
      if(resting&&dist(o,o.home)<1){o.walking=false;o.next=1;continue}
      if((o.pause-=dt)>0)continue
      const next=o.path[o.next],d=dist(o,next)
      const step=dt*(o.species?84:o.slot?48:58)
      if(d<=step){
        Object.assign(o,next)
        o.walking=false
        o.pause=resting?0:almanac.breakTime(o)
        o.next=(o.next+1)%o.path.length
      }else{
        o.walking=true
        if(Math.abs(next.x-o.x)>1)o.left=next.x<o.x
        o.x+=(next.x-o.x)*step/d;o.y+=(next.y-o.y)*step/d
      }
    }
  }
  function approach(o){
    const act=()=>o.species?pet(o):chat(o)
    if(nearby(o,78)){target=null;act();return}
    if(passages.deny(o))return
    const point=freePosition({x:o.x,y:o.y+39})
    headFor(clearLine(point,o)?point:{x:o.x,y:o.y},act)
    if(target)target.citizen=o
  }
  const mate=o=>neighbors.find(n=>n.i===o.i&&n.slot!==o.slot)
  function pet(o){
    if(!nearby(o,88))return
    const state=recordFor(o.i)
    state.pet=true
    o.heart=performance.now()+1700
    note(petNames[o.i]+({cat:' purrs against your boots.',dog:' leans into your hand.',hen:' settles down beside you.',gull:' gives a satisfied squawk.'})[o.species])
    save()
  }
  function recordFor(i){
    return p.neighbors[i]??={met:[0,0]}
  }
  function line(o,r){
    const t=townsfolk[o.i],person=t.pair[o.slot]
    if(o.imgName==='sentry'&&r.reply)return 'Mina’s putting a second bowl out for Finn. We haven’t had a flake of snow yet, but I don’t have the heart to put it away.'
    if(o.imgName==='diver'&&p.neighbors[6]?.reply)return 'He kept my mittens? I thought I lost those when I was nine.'
    if(o.imgName==='sentry'&&p.neighbors[7]?.met[1])return 'You’ve spoken to Finn? Still wears that green ribbon? I tied it myself the day he sailed.'
    if(o.imgName==='diver'&&p.neighbors[6]?.met[0])return 'You know my father? I bet he showed you that shell. I tried a dozen before I found one that sounded like the sea.'
    if(o.imgName==='angler'&&p.neighbors[0]?.met[1])return 'So you know Nell! That pie of hers got me through the whole night the river rose.'
    if(o.imgName==='courier'&&!p.passage&&p.bag.ironHook)return 'You found the crew’s hook! I’d better get the mail sorted. There’s a whole winter’s worth for Mossport.'
    if(p.q===5&&o.imgName==='courier')return 'They’re asking me to deliver a letter to the hero of Dawnvale. Imagine their faces when I tell them we used to race to the mill.'
    if(r.met[o.slot]>1&&p.sites?.[t.site]&&r.met[o.slot]%3===0)return t.memory
    return person[p.passage>passages.order.indexOf(o.i)?4:3]
  }
  function chat(o){
    if(!nearby(o,90)||inside||delve)return
    const i=o.i,t=townsfolk[i],r=recordFor(i),person=t.pair[o.slot]
    const other=mate(o),name=t.pair[other.slot][1]
    bubble=null;quiet=8
    r.met[o.slot]++
    const memory=townStories.memory(o)
    const intro=line(o,r)+almanac.story(o)+(memory?'<br><br>'+memory:'')
    function display(text,controls=''){
      show(person[1]+' · '+person[2],pic(o.imgName,'portrait')+'<small>'+towns[i][2]+'</small><p>'+text+'</p>'+controls)
      panel.classList.add('neighbor-talk')
      save()
    }
    function follow(){
      display('I’ll get my part ready. Tell '+name+' in '+towns[i][2]+' we’re going with '+t.choices[r.choice].toLowerCase()+'.',
        '<button class="gold" id="visitFriend">Find '+name+'</button>')
      $('visitFriend').onclick=()=>{resume();approach(other)}
    }
    if(r.done){
      display(intro,'<button id="remember">'+t.project+'</button>')
      $('remember').onclick=()=>display(t.after[o.slot]+'<br><small>'+t.choices[r.choice]+'</small>')
    }else if(r.choice==null){
      display(intro+'<br><br>'+t.ask,t.choices.map(c=>'<button class="choice">'+c+'</button>').join(''))
      panel.querySelectorAll('.choice').forEach((btn,j)=>btn.onclick=()=>{
        r.choice=j;r.started=o.slot
        follow()
      })
    }else if(r.started===o.slot)follow()
    else{
      display(intro+'<br><br>'+name+' told me you picked '+t.choices[r.choice].toLowerCase()+'. Ready to help?',
        '<button class="gold" id="finishTown">'+t.project+'</button>')
      $('finishTown').onclick=()=>{
        r.done=true
        sound.fx('quest',1,0,.5)
        display(t.finish+'<br><small>'+t.choices[r.choice]+' · '+towns[i][2]+'</small>',
          '<button class="gold" id="seeTown">Take a look</button>')
        $('seeTown').onclick=()=>{
          resume()
          // View from the street or pier. Never route the player into a prop.
          const [u,v]={0:[0,3.48],1:[-2.85,5.85],2:[-4.6,5.4],4:[-6.95,4.45],
            5:[5,0],6:[0,5.4],7:[0,6.55]}[i]
          headFor(loc(i,u,v),()=>note(t.project+' · '+t.choices[r.choice]))
        }
      }
    }
    if(o.imgName==='diver'&&p.neighbors[6]?.met[0]&&!r.sent){
      panel.insertAdjacentHTML('beforeend','<button id="sendWord">Take a message to Hal</button>')
      $('sendWord').onclick=()=>{
        r.sent=true
        display('Tell him I can still tie the knot he taught me. And that I’ll come home with the first snow. He’ll know I mean it this time.')
      }
    }
    if(o.imgName==='sentry'&&p.neighbors[7]?.sent&&!r.reply){
      panel.insertAdjacentHTML('beforeend','<button id="tellHal" class="gold">Give Finn’s message</button>')
      $('tellHal').onclick=()=>{
        r.reply=true
        display('The first snow? I’d better find that other mitten. He’s grown a foot since he left, but his hands are still smaller than mine.')
      }
    }
    townStories.invite(o)
    if(p.q===5){
      const news={
        May:'Gran’s sending bread up to Nightspire on the blue mail cart. She said to pack a dozen. I caught her slipping in a thirteenth, just in case.',
        Jory:'Gran sent a note with May’s bread. The reply came back covered in little floury handprints. We’ve pinned it to the mill door.',
        Finn:'The blue cart came right down to the pier! Dad sent me a parcel with one mitten in it. He says I can come fetch the other one.',
        Hal:p.neighbors[6]?.reply?'Finn’s letter came this morning. He drew a little snowflake where his name should be. I’ll meet him halfway.':
          'I used to stand watch all night and wonder where Finn was. Now the post comes twice a week. He draws a different fish on every envelope.'
      }[o.name]
      if(news){
        const btn=document.createElement('button')
        btn.id='bluePost';btn.textContent='The blue post'
        btn.onclick=()=>display(news)
        panel.insertBefore(btn,panel.querySelector('button[onclick="resume()"]')?.parentElement||null)
      }
    }
    almanac.invite(o)
    const trail=townStories.account(o)
    if(o.speech||trail){
      panel.insertAdjacentHTML('beforeend','<button id="localTip">Local tip</button>')
      const tip=trail||townStories.clue(i)
      if(trail&&!townStories.clue(i))$('localTip').textContent='About your find'
      $('localTip').onclick=()=>display([o.speech,tip].filter(Boolean).join('<br><br>'))
    }
  }
  function hearth(i,kind){
    const r=p.neighbors[i]
    if(!r?.done)return
    const t=townsfolk[i]
    if(i===0&&kind==='inn')return 'I leave the curtain open now. Your father likes to sit by the window where he can see those '+t.choices[r.choice].toLowerCase()+' lights.'
    if(i===1&&kind==='mill')return 'I could smell the '+t.choices[r.choice].toLowerCase()+' from the top floor. I sent the miller down for a slice.'
    if(i===2&&kind==='shrine')return 'Ivo brought some '+t.choices[r.choice].toLowerCase()+' in for the chapel. They’ve lasted a whole week.'
    if(i===4&&kind==='inn')return 'The sailors are taking bets on which little boat will get loose first.'
    if(i===5&&kind==='inn')return 'I folded the shutters back. See your ribbon from here?'
    if(i===6&&kind==='lodge')return 'Hal’s taken to leaving a kettle over the fires for the early patrol.'
    if(i===7&&kind==='inn')return 'Our last guest came in just to draw the stars over the market.'
  }
  function book(){
    const rows=[]
    for(const i of passages.order){
      const r=p.neighbors[i],t=townsfolk[i]
      if(!t||!r||!r.met.some(Boolean))continue
      const names=t.pair.filter((v,j)=>r.met[j]).map(v=>v[1]).join(' & ')
      const msg=r.done?t.choices[r.choice]:r.choice==null?'A conversation to finish':'Find '+t.pair[1-r.started][1]
      const stamp=r.mail?(r.read?'Letter':'New letter'):''
      rows.push('<button class="wide" data-town="'+i+'">'+pic(t.pair[r.met[0]?0:1][0])+'<span>'+towns[i][2]+' · '+names+'<small>'+t.project+' · '+msg+'</small></span><em>'+stamp+'</em></button>')
    }
    const message=p.neighbors[7]?.sent&&!p.neighbors[6]?.reply?'<p>Finn’s message · Find Hal by the Frostwatch gate.</p>':''
    show('Neighbors',message+rows.join('')+townStories.journal()||'<p>Chat with the people in town. Start with Kit by the shop or Nell by the cottage in Briarbrook.</p>','journal()')
    townStories.bind()
    panel.querySelectorAll('[data-town]').forEach(btn=>btn.onclick=()=>{
      const i=+btn.dataset.town,r=p.neighbors[i],t=townsfolk[i],who=r.choice==null?(r.met[0]?0:1):1-r.started
      const person=neighbors.find(o=>o.i===i&&o.slot===who)
      const author=r.mail?t.pair.find(v=>t.note.endsWith(v[1])):null
      const canFind=!inside&&(currentDistrict(p)===i||dist(p,at(towns[i]))<600)
      if(r.mail){r.read=true;save()}
      show(t.project,pic(author?.[0]||person.imgName,'portrait')+'<small>'+towns[i][2]+'</small><p>'+
        (r.mail?t.note:r.done?t.finish:r.choice==null?t.ask:'You chose '+t.choices[r.choice].toLowerCase()+'. Find '+t.pair[who][1]+' in '+towns[i][2]+'.')+
        '</p>'+(canFind?'<button class="gold" id="visitFriend">Find '+t.pair[who][1]+'</button>':''),'neighborhood.book()')
      if(canFind)$('visitFriend').onclick=()=>{resume();approach(person)}
    })
  }

  // Let the town's host acknowledge the work on a later visit.
  function home(i){
    const local=townStories.home(i)
    if(!p.neighbors[i]?.done)return local||''
    return [local,[
      'I leave the shutters open so I can see your lights. Your mother would have liked them.',
      'May left a loaf on my desk. The crumbs are all over my charts.',
      'Your roses have taken root. I think I’ll leave my sword inside and tend them today.',
      '',
      'I nearly saluted one of your little boats from the jetty.',
      'When the wind blows I can tell your ribbon from all the others.',
      'I saw your fires from the ridge. Hal said you’d picked the color.',
      'I’ve been taking the long way home through the market just to see the stars.'
    ][i]].filter(Boolean).join(' ')
  }
  function collect(items,visible){
    for(const o of animals)if(visible(o.x,o.y))items.push(o)
    for(const o of decor)if(p.neighbors[o.i]?.done&&visible(o.x,o.y))items.push(o)
  }
  function greet(now){
    if(!bubble)return
    const {o}=bubble
    if(dist(o,p)>340)return
    const person=townsfolk[o.i].pair[o.slot]
    anchor(o)
    signText(o.x,o.y-103,almanac.call(o)||townStories.trailCall(o)||person[familiar(o)?6:5])
  }
  function critter(o,t,box){
    const bird=o.species==='gull'||o.species==='hen',dog=o.species==='dog'
    const edge='#422534',coat=bird?'#fff8d1':dog?'#ab623d':o.i===2?'#685674':'#f09638'
    const shade=bird?'#98adbd':dog?'#793829':o.i===2?'#473553':'#ba5726'
    const step=o.walking?Math.round(Math.sin(t*16)*2):0
    const bob=step>0?-1:0
    ctx.scale(o.left?-1:1,1)
    for(const x of [-4,3]){
      box(x+(x>0?step:-step),-3+bob,3,4,edge)
      box(x+(x>0?step:-step)+1,-2+bob,2,2,bird?'#ed962d':coat)
    }
    ctx.translate(0,bob)
    if(bird){
      box(-8,-9,6,4,edge);box(-7,-8,5,2,shade)
      box(-6,-8,11,6,edge);box(-5,-7,10,4,coat)
      box(-5,-7,6,3,shade);box(-3,-7,4,1,coat)
      ctx.translate(0,!o.walking&&Math.sin(t*3)>.7?3:0)
      box(1,-12,6,8,edge);box(2,-11,4,7,coat);box(4,-10,1,2,edge)
      box(6,-9,3,2,'#ff922e')
      if(o.species==='hen'){box(2,-13,4,2,'#c6372c');box(3,-14,2,2,'#ee4644')}
    }else{
      const wag=Math.round(Math.sin(t*(dog?9:3))*2)
      box(-8,-9,13,7,edge);box(-7,-8,11,5,coat);box(-7,-5,11,2,shade)
      box(-10,-10+wag,4,4,edge);box(-11,-14+wag,3,6,edge);box(-10,-12+wag,1,4,coat);box(-10,-14+wag,2,2,'#fff2be')
      box(0,-13,9,9,edge);box(1,-12,7,7,coat)
      for(const x of [0,6]){
        box(x,-15,3,4,edge);box(x+1,-14,1,3,'#f79778')
        box(x+2,-10,1,2,edge)
      }
      if(dog){box(-1,-13,4,6,edge);box(0,-12,2,4,shade)}
      box(4,-8,4,3,'#fff2be');box(6,-8,1,1,edge)
      box(1,-5,6,2,'#ad2235');box(4,-5,2,2,'#ffe067')
      if(!dog)for(const x of [-6,-3,0])box(x,-8,1,3,shade)
    }
  }
  function draw(o,now){
    const T=tileUnit,t=still.matches?0:now*.001,edge='#462737',gold='#ffce63'
    const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
    function shine(x,y,r,color){
      const grad=ctx.createRadialGradient(x,y,0,x,y,r)
      grad.addColorStop(0,color+'b0');grad.addColorStop(1,color+'00')
      ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,r*2,r*2)
    }
    if(o.species)groundShadow(o.x,o.y,26)
    ctx.save()
    if(!o.species&&Math.abs(p.x-o.x)<lot*3&&o.y>p.y&&o.y-p.y<120)ctx.globalAlpha*=.6
    ctx.translate(Math.round(o.x/T)*T,Math.round(o.y/T)*T);ctx.scale(T,T)
    if(o.species){
      if(o.heart>now){
        const y=-28+Math.round((o.heart-now)/260)
        for(const [j,s] of ['.xx.xx.','xxxxxxx','xxxxxxx','.xxxxx.','..xxx..','...x...'].entries())
          for(let u=0;u<s.length;u++)if(s[u]==='x')box(u-3,y+j,1,1,'#ed3654')
        box(-2,y+1,2,1,'#fff')
      }
      critter(o,t,box);ctx.restore();return
    }
    const r=p.neighbors[o.i],c=townsfolk[o.i].colors[r.choice]
    if(o.localArt==='lights'||o.localArt==='stars'){
      const stars=o.localArt==='stars',w=stars?43:24,y=stars?-15:-29
      for(let x=-w;x<=w;x++){
        const a=y+5*(1-(x/w)**2)
        box(x,a,1,2,edge);box(x,a,1,1,'#c58442')
        if(x%(stars?12:10))continue
        const v=a+Math.sin(t*2+x)*.75
        box(x,a,1,5,edge)
        if(stars){
          for(let j=-5;j<=5;j++){
            const k=j===0?5:Math.abs(j)<3?2:0
            box(x-k,v+j+6,2*k+1,1,c)
          }
          box(x-1,v+5,3,3,'#fffeed')
        }else{
          box(x-3,v+3,7,8,edge);box(x-2,v+4,5,6,c)
          box(x-1,v+4,2,5,'#fffce6');box(x-1,v+11,3,2,gold)
        }
        shine(x,v+7,10+Math.cos(t*3+x)*2,c)
      }
    }else if(o.localArt==='boats'){
      for(let j=0;j<3;j++){
        const x=-14+14*j,y=6*Math.cos(j*3)+Math.sin(t*2+j)
        box(x-6,y+2,13,1,'#b6ffff');box(x-7,y-2,15,3,edge);box(x-5,y,11,2,edge)
        box(x-5,y-1,11,2,'#d78540');box(x,y-14,1,12,edge)
        for(let k=0;k<11;k++)box(x+1,y-14+k,1+(k>>1),1,r.choice&&k%4<2?'#fff6cb':c)
        box(x-3,y-14,3,2,gold)
      }
    }else if(o.localArt==='ribbons'){
      for(let j=-3;j<=3;j++){
        const x=9*j,y=-32+Math.round(3*Math.cos(j*2))
        for(let k=0;k<13;k++){
          const a=x+k*.34+Math.sin(t*3+k*.45+j)*1.35
          box(a,y+k,3,1,edge);box(a,y+k,2,1,c)
        }
        box(x-2,y,6,3,c);box(x,y,2,2,gold)
      }
    }else if(o.localArt==='fires'){
      for(const x of [-46,46]){
        box(x-7,0,16,2,'#22203c66');box(x-5,-9,11,10,edge)
        box(x-4,-8,8,7,'#66617d');box(x-3,-7,2,5,'#b7c8e1')
        box(x-8,-13,17,5,edge);box(x-7,-12,15,2,gold)
        for(let j=-2;j<=2;j++){
          const h=8+Math.round(Math.sin(j*7+t*8)*3)-Math.abs(j)
          box(x+j*2-1,-13-h,3,h,c);box(x+j*2,-13-h*.55,2,Math.ceil(h*.55),'#fffbd8')
        }
        shine(x,-16,19,c)
      }
    }else if(o.localArt==='roses'){
      for(let j=-4;j<=4;j++){
        const x=j*8,y=-6-4*Math.cos(j*5)
        box(x-1,y,2,10,'#1b623b');box(x-4,y+3,4,2,'#388944')
        box(x-3,y-2,7,5,'#983849');box(x-2,y-3,5,7,c)
        box(x-3,y-1,7,3,c);box(x-1,y-1,3,3,gold);box(x-2,y-2,2,2,'#fff4d2')
      }
    }else{
      box(-14,-2,30,4,'#53302355')
      for(const x of [-11,8])box(x,-8,4,9,edge)
      box(-14,-10,28,6,edge);box(-13,-9,26,3,'#fee1ac')
      for(let j=-1;j<=1;j++){
        const x=j*8
        box(x-3,-14,7,6,'#7e3928');box(x-2,-15,5,6,'#ffb854');box(x-2,-13,5,2,c)
        box(x-2,-15,3,1,'#fff4bf')
      }
    }
    ctx.restore()
  }
  const animal=()=>animals.find(o=>nearby(o,65))
  function tap(q){
    const o=animals.find(o=>Math.abs(o.x-q.x)<34&&q.y-o.y>=-52&&q.y-o.y<9)
    if(!o)return false
    approach(o);return true
  }
  function souvenir(){
    for(const i of passages.order){
      const r=p.neighbors[i],project=townsfolk[i]
      if(!project||!r?.done||!project.choices[r.choice])continue
      const pick=project.choices[r.choice].toLowerCase()
      return [
        'I saw the '+pick+' lights all the way down the hill.',
        'I brought some '+pick+' from Sunmill. I may have eaten one.',
        'We should try growing '+pick+' here, like the ones at the chapel.',
        '',
        'You should see the little fleet at Mossport. I picked the '+pick+'.',
        'We tied '+pick+' to the oak. It’s probably still fluttering.',
        'I can still see those '+pick+' in the snow when I close my eyes.',
        'I picked '+pick+' for the lights at Tidefall. I thought you’d like it.'
      ][i]
    }
  }
  return {souvenir,install,load,update,closest,approach,chat,pet,animal,tap,book,home,hearth,collect,draw,greet}
})()
