// Each memory reads an existing milestone. Only optional visits need new flags.
// Play and replay are presentation only, even if interrupted between lines.
const stories=(()=>{
  const episodes={
    letter:{name:'A letter at sunrise',theme:'briarbrook',person:'father',ready:()=>p.q>0,lines:[
      ['Father','There you are. Let me see your hand.'],
      ['You','It doesn’t hurt. It feels like holding a little bit of sunshine.'],
      ['Father','Your mother drew that sun on this letter. She made me promise to give it to you the day it appeared on your hand.','chest'],
      ['Father','She sealed it with Elder Mira in Sunmill. Only Mira can open it safely, and she will know what the mark means.'],
      ['You','Then I’ll go to Sunmill today.'],
      ['Father','The south road is under water. The rains flooded the valley, and a beaver dam is holding most of it back.'],
      ['Father','The sewer crew lost an iron hook to the Sluice Hydra. It’s the only tool that can pull that dam apart. Bring it home and I’ll tie on a rope.']
    ]},
    post:{name:'Dry feet',theme:'meadows',place:'Beaver Pond',person:'courier',sky:'valley',prop:'reeds',ready:()=>p.southRoad,lines:[
      ['Kit','Look at my boots! Dry all the way across. I can finally get the post down to Mossport.','stepWood'],
      ['Kit','That little girl by the pond asked me to listen at her door. The bell swings, but it makes no sound.'],
      ['You','I heard a bell the morning I got this mark. Just once. It came from my hand.','spell']
    ]},
    bell:{name:'Three strokes',theme:'mossport',person:'trader',sky:'coast',prop:'boat',ready:()=>p.side[0]===3,lines:[
      ['Marin','Easy with that clapper! My brother’s boat is still out in the fog.','castWater'],
      ['You','Three little cuts inside the rim. Mother carved those on our door.'],
      ['Marin','She taught us the call. Three strokes to ask, “Are you there?” Listen.','quest'],
      ['You','Two back. I see his sail!']
    ]},
    oak:{name:'Under the bark',theme:'emberleaf',person:'rowan',sky:'amber',prop:'restoredOak',ready:()=>p.side[1]===3,lines:[
      ['Rowan','Leave the seed here. I won’t let the bridge crew cut a living limb off this oak.'],
      ['You','There’s a mark under the bark. Mother’s three cuts. What if I knock?','stepWood'],
      ['Rowan','Two taps from the roots! The old tree remembers her.','castNature'],
      ['Rowan','Look there. It’s pushed a whole fallen bough clear of the moss. That’ll do for the mill bridges.']
    ]},
    sun:{name:'The sun mark',theme:'sunmill',person:'mira',ready:()=>p.q>=2,lines:[
      ['Elder Mira','I know that handwriting. Your mother and I stood watch together at Nightspire.'],
      ['You','The seal… it’s shining through the paper!','spell'],
      ['Elder Mira','A stolen sound slipped through the seal. That woke the mark on your hand. The sun has chosen you. Look.','quest'],
      ['You','A castle. Someone on the tower. He’s looking right at me.'],
      ['Elder Mira','The Demon Lord. He hides stolen sounds in little creatures. See that slime tremble with every chime?'],
      ['Elder Mira','Free four wild slimes and return to me. Rest if your hand grows cold. Each sound costs a little warmth.']
    ]},
    promise:{name:'At the kitchen door',theme:'briarbrook',person:'father',ready:()=>p.q>=2&&!p.promises[0],lines:[
      ['Father','I’ve nearly opened that letter a hundred times.'],
      ['You','Why did she make you wait?'],
      ['Father','Until the seal cracked you could grow up here. She wanted you to have every morning you could.'],
      ['Father','You used to knock three times on the kitchen door. Even when it was wide open.','stepWood'],
      ['You','You always answered twice.']
    ]},
    trial:{name:'Four little voices',theme:'sunmill',person:'mira',sky:'fields',prop:'mill',ready:()=>p.q>=3,lines:[
      ['You','I heard a kettle, a whistle, a baby laughing… and a little doorbell. My fingers went numb.'],
      ['Elder Mira','Here. Wrap both hands round this cup. By now that bell will be ringing at home.','castHeal'],
      ['Elder Mira','Your mother died holding the tower door for us. She put her last words in the seal.'],
      ['Elder Mira','One day you can open it. That will cost all the light in your mark. Take my seal to Captain Fern.']
    ]},
    well:{name:'The silent fountain',theme:'rosehaven',person:'fern',sky:'pink',prop:'fountain',ready:()=>p.q>=4,lines:[
      ['Captain Fern','Mira carried me down the steps of Nightspire. For a year I couldn’t hear my own footsteps.'],
      ['You','Captain? The fountain’s still running. Why can’t I hear it?','castShadow'],
      ['Demon Lord','Each sound buys me another moment of sunrise. Give me your mother’s voice and the sun will never leave my tower.'],
      ['You','She’d have hated that. She loved the stars.'],
      ['Captain Fern','The flame of Moonpetal Shrine can drive him out of the water and melt the frozen pass.']
    ]},
    beacon:{name:'Through the snow',theme:'frostwatch',person:'una',sky:'winter',prop:'tower',ready:()=>p.side[2]===3,lines:[
      ['Una','Hold the sunstone up. A little higher. There! The bridge crew can see the shore.','castFire'],
      ['You','There’s a door in the beam. High up on the tower.'],
      ['Una','It’s beyond the tide ward. Find Prince Dorian in Tidefall. Tell him we’ve lit the way.']
    ]},
    key:{name:'The last crossing',theme:'tidefall',person:'prince',sky:'coast',prop:'palace',ready:()=>p.side[3]===3,lines:[
      ['Prince Dorian','The tide key turns twice. Once to close our sea gates. Once to open the northern road.','chest'],
      ['Prince Dorian','That breaks the outer ward. Only your mark can open the seal inside Demon Castle. Reach level 60 first.'],
      ['You','There’s time to see Father before I go.']
    ]},
    farewell:{name:'A pocketful of crusts',theme:'briarbrook',person:'father',ready:()=>p.farewell,lines:[
      ['Father','Nell sent bread for the road. I cut the crusts off.'],
      ['You','Those are my favorite part!'],
      ['Father','I know. They’re in your other pocket.','chest'],
      ['You','When I come back the mark will be gone.'],
      ['Father','Then knock. I’ll know it’s you.']
    ]},
    door:{name:'The last morning',theme:'castle',place:'Nightspire',person:'demon',sky:'gloom',prop:'keep',ready:()=>p.towerVisit||p.q===5,lines:[
      ['Demon Lord','Your mother’s voice is caught in the seal. Leave it closed and I will let you hear her every morning.','castShadow'],
      ['You','And everyone else? The little girl by the pond?'],
      ['Demon Lord','Let them have the silence. Let me keep the dawn.'],
      ['You','I’ll spend every bit of light I have to open that door. Stand aside.','castHoly']
    ]},
    dawn:{name:'The answer',theme:'nightspire',person:'mother',sky:'gloom',prop:'keep',ready:()=>p.q===5,lines:[
      ['You','My hand is cold. One spark left.','spell'],
      ['You','Three knocks. Are you there?','stepWood'],
      ['Mother’s echo','Two for yes, little one. I left these words for the day the door opens.','castHoly'],
      ['Mother’s echo','When I held the door I could hear every family running down the stairs. I counted until they were safe.'],
      ['Mother’s echo','There’s one pair of feet left to listen for. Go on. Your father’s waiting.'],
      ['You','The mark’s gone. I can hear the whole valley waking up.','castHeal']
    ]},
    supper:{name:'A light in the kitchen',theme:'briarbrook',person:'father',ready:()=>p.supper,lines:[
      ['You',()=>p.supper.knock?'Three knocks on the kitchen door. Even though it’s wide open.':'I’m home! I can hear you moving about in there.','stepWood'],
      ['Father',()=>p.supper.knock?'Two for yes. Come in, son.':'I was trying to get the flour off my hands. Come in, son.'],
      ['Father',()=>['A mage in my kitchen. See if you can persuade that kettle to boil.','Our swordsman’s home. Think you can cut two even slices this time?','An archer who can hit a moving target. Catch!'][p.i]],
      ['You',()=>p.supper.project||'You left the shutters open. I could see the light from the road.'],
      ['Father',()=>p.supper.festival||'I’ve been setting out two cups every morning. Today I get to fill them both.'],
      ['You','Pass me the crusts, Dad. I’ve got a story to tell you.','quest']
    ]}
  }
  const box=$('storyScene'),stage=$('storyStage'),next=$('nextScene')
  const still=comfort.motion
  let episode=null,beat=0,began=0,changed=0,last=0,focus
  const active=()=>episode!==null
  const vision=()=>episode==='sun'&&beat===3
  const shadow=()=>episode==='well'&&beat>=1&&beat<=3
  function close(){
    if(!active())return
    episode=null
    box.hidden=true
    panel.hidden=false
    focus?.focus()
    focus=null
  }
  function advance(){
    if(!active())return
    const lines=episodes[episode].lines
    if(++beat>=lines.length)return close()
    changed=performance.now()
    last=-Infinity
    const [speaker,text,fx]=lines[beat]
    $('storySpeaker').textContent=speaker+'   ·   '+(beat+1)+' / '+lines.length
    $('storyLine').textContent=typeof text==='function'?text():text
    next.textContent=beat===lines.length-1?'Finish':'Next'
    if(fx)sound.fx(fx)
    draw(changed)
  }
  function play(id){
    const scene=episodes[id]
    if(!p||active()||overlay.hidden||!scene?.ready())return
    focus=panel.contains(document.activeElement)?document.activeElement:panel.querySelector('button')
    episode=id;beat=-1;began=performance.now()
    panel.hidden=true
    box.hidden=false
    $('storyTitle').textContent=scene.name
    advance()
    next.focus({preventScroll:true})
  }
  next.onclick=stage.onclick=advance
  $('skipScene').onclick=close
  document.addEventListener('keydown',e=>{
    if(!active()||!['Escape','Enter',' ','ArrowRight'].includes(e.key))return
    // Native buttons synthesize a click on Enter or Space.
    if((e.key==='Enter'||e.key===' ')&&box.contains(e.target)&&e.target.tagName==='BUTTON'){
      if(e.repeat)e.preventDefault()
      e.stopPropagation()
      return
    }
    e.preventDefault()
    e.stopPropagation()
    if(e.repeat)return
    if(e.key==='Escape')close()
    else advance()
  },true)
  function menu(){
    return p.q>0?'<button onclick="stories.memories()">Memories</button>':''
  }
  function memories(){
    const rows=Object.entries(episodes).filter(([,e])=>e.ready()).map(([id,e])=>
      '<button class="wide" onclick="stories.play(\''+id+'\')">'+pic(e.person)+
      '<span>'+e.name+'<small>'+(e.place||musicCatalog[e.theme].location)+' · '+e.lines[0][0]+'</small></span></button>'
    )
    if(p.supper)rows.push('<button onclick="stories.credits()">Credits</button>')
    show('Memories',rows.join(''),'pause()')
  }
  function credits(){
    if(!p.supper)return
    show('Dawnvale','<h2>The sound of home</h2>'+pic(heroNames[p.i],'portrait')+
      '<p>You as the '+classes[p.i]+' of Briarbrook</p><small>With Father, Mother, Kit, Marin, Rowan, Elder Mira, Captain Fern, Una, Prince Dorian and the people of the valley</small>'+
      '<h2>Music from the journey</h2><p>'+[...new Set(Object.values(episodes).map(e=>e.theme))].map(k=>musicCatalog[k].title).join(' · ')+'</p>'+
      '<p>Thank you for bringing him home.</p><button class="gold" onclick="resume()">Keep exploring</button><button onclick="stories.memories()">Memories</button>','')
  }
  function welcome(){
    if(p.q!==5||p.promises[2]||p.supper)return ''
    return '<button class="gold" onclick="stories.home(true)">Knock three times</button><button onclick="stories.home(false)">Call out to Father</button>'
  }
  function home(knock){
    if(!welcome()||inside||delve||dist(p,npcAt(0))>=165)return
    // Keep the original ending even if the player takes on more work later.
    p.supper={knock,project:neighborhood.souvenir(),festival:almanac.souvenir()}
    delete p.trackHome
    save()
    credits()
    play('supper')
  }
  function draw(now){
    if(!active()||now-last<40)return
    last=now
    const ratio=stage.clientWidth/Math.max(1,stage.clientHeight)
    const h=Math.max(130,Math.round(178/ratio)),w=Math.round(h*ratio)
    if(!w)return
    if(stage.width!==w||stage.height!==h){stage.width=w;stage.height=h}
    const c=stage.getContext('2d')
    c.imageSmoothingEnabled=false
    const t=still.matches?4:(now-began)/1000,s=still.matches?4:(now-changed)/1000
    const mid=Math.round(w/2),ground=Math.round(h*.62),foot=Math.round(h*.83)
    const walk=beat===0?Math.min(1,t/1.35):1
    const pan=Math.round((1-walk)*18)
    const hero=mid-36-Math.round((1-walk)*54)+pan,npc=mid+37+pan
    const scene=episodes[episode],dark=vision(),wind=episode==='sun'
    const dawn=episode==='dawn',lift=dawn&&beat>=2
    const tower=episode==='door'||dawn
    const shore=['post','key','bell'].includes(episode),snow=episode==='beacon'
    const garden=episode==='well',home=scene.person==='father'
    function dot(x,y,col,a=1,b=1){
      c.fillStyle=col
      c.fillRect(Math.round(x),Math.round(y),a,b)
    }
    function sprite(key,x,y,height){
      const a=art[key],width=Math.round(a.width*height/a.height)
      c.drawImage(a,Math.round(x-width/2),Math.round(y-height),width,height)
    }
    function spark(x,y,r){
      dot(x-r,y,'#ffe965',r*2+1)
      dot(x,y-r,'#fff9af',1,r*2+1)
      dot(x,y,'white')
    }
    function shine(x,y,r){
      const g=c.createRadialGradient(x,y,1,x,y,r)
      g.addColorStop(0,'#fff9a5');g.addColorStop(.45,'#ffcf4277');g.addColorStop(1,'#ff991100')
      c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
    }
    const sky=art[dark?'gloom':lift?'valley':wind?'fields':scene.sky||'valley']
    const scale=Math.max((w+15)/sky.width,(ground+4)/sky.height)
    const wide=Math.ceil(sky.width*scale)
    c.drawImage(sky,Math.floor((w-wide)*(dark ? .91 : .5)+pan*.25),0,wide,Math.ceil(sky.height*scale))
    if(dark){
      dot(0,0,'#2d143267',w,h)
      sprite('keep',mid,h-6,Math.round(h*.86))
      sprite('demon',mid,h*.60,45+Math.round(Math.min(s,2)*6))
      for(let k=0;k<48;k++)dot((k*71+Math.sin(k+t)*7)%w,h-(t*25+k*21)%h,'#ffac41',1,2)
    }else{
      const turf=snow?'#dfedff':tower&&!lift?'#383353':episode==='oak'?'#e8a842':'#a8d644'
      const lane=snow?'#b2caea':tower?'#6c6584':garden?'#e6ada0':'#f3c377'
      dot(0,ground,'#526839',w,h-ground)
      dot(0,ground+3,turf,w,h-ground)
      for(let j=0;j<h-ground;j++){
        const edge=Math.round(w*.12+j*2.4+Math.sin(j*.6)*2)
        dot(mid-edge+pan,ground+j,lane,edge*2)
      }
      for(let k=0;k<w;k++){
        const x=(k*139+pan)%w,y=ground+(k*83)%(h-ground)
        dot(x,y,k%2?'#ffffff47':'#46164e26',k%3+1)
      }
      if(shore){
        dot(0,ground-13,'#54cde4',w,17)
        for(let k=0;k<55;k++)dot((17*k+t*10)%w,ground-13+k*11%16,'#c0f8ff',3+k%5)
      }
      const mill=Math.floor(t*10)%16,prop=scene.prop||(wind?'mill':'cottage')
      sprite(prop==='mill'?'mill'+(mill||''):prop,mid-w*.29+pan*.5,ground+4,
        prop==='reeds'?30:prop==='boat'?35:garden?51:Math.min(85,ground-3))
      if(home)sprite('well',mid+w*.29+pan*.5,ground+7,45)
      const tree=tower?'obsidian':snow?'fir':garden||home?'blossom':episode==='oak'?'autumn':'oak'
      for(let side of [-1,1]){
        sprite(tree,mid+side*(mid-4)+pan*.7,ground+10,74)
        sprite(tree,mid+side*(mid+14)+pan,ground+29,75)
      }
      if(tower||shadow()||episode==='supper'){
        dot(0,0,lift?'#ffbe5154':shadow()?'#240f51ad':'#1a134672',w,h)
        for(let j=0;j<22;j++)spark((73*j)%w,(j*17+h-t*6%h)%h,1)
      }
      if(shadow())sprite('demon',mid-w*.29,ground-25+Math.sin(t*2)*2,45)
      if(snow)shine(mid-w*.29,ground-58,24)
      if(episode==='supper')shine(mid-w*.29,ground-20,32)
      // The actor poses and equipment come from the live character renderer.
      for(const x of [hero,npc]){
        dot(x-15,foot-3,'#341b465e',31,5)
      }
      const step=walk<1?[4,5,3,6][Math.floor(t*10)%4]:4
      const bounce=Math.round(Math.sin(t*3))
      c.drawImage(heroMotionFrame('Right',step),hero-60,foot-76+bounce,122,108)
      if(episode==='door')sprite('demon',npc,foot+Math.sin(t*2)*2,69)
      else if(dawn&&(!lift||beat===5)){
        if(!lift){shine(npc,foot-27,23);spark(npc,foot-27,5)}
      }else{
        if(dawn){shine(npc,foot-31,49);c.globalAlpha=.81}
        const actor=people.idle(scene.person,t*1000,7)
        c.drawImage(actor,npc-25,foot-56,50,56)
        c.globalAlpha=1
      }
      if(episode==='trial')for(let j=0;j<4;j++)sprite('slime',mid-24+16*j,foot+14-Math.round(4*Math.abs(Math.sin(t*3+j))),15)
      if(episode==='bell'||episode==='oak'||episode==='supper'&&p.supper.knock){
        const count=(episode==='supper'?beat>0:beat>=(episode==='bell'?3:2))?2:3
        for(let k=0;k<count;k++)spark(mid-8*(count-1)+16*k,foot-56+Math.sin(t*4+k)*2,2)
      }
      if((episode==='letter'&&beat>=2)||(wind&&beat<=1)){
        const u=!wind?(beat===2?Math.min(1,s/1.1):1):0
        const x=mid+16-29*u,y=foot-26-12*Math.sin(Math.PI*u)
        dot(x-7,y-5,'#7f4234',15,11);dot(x-6,y-4,'#fff4be',13,9)
        for(let i=0;i<6;i++)dot(x-5+i*2,y-3+Math.min(i,5-i),'#bd824d',2)
        dot(x-1,y-1,'#ce3629',3,3);dot(x,y-1,'#ffb77b')
      }
      if(wind&&(beat===1||beat===2)){
        const u=beat===2?1:Math.min(1,s/1.45)
        const x=mid+16*(1-u),y=foot-26-u*42
        shine(x,y,14+18*u)
        for(let i=0;i<12;i++){
          const a=i*Math.PI/6+t*.42
          spark(x+Math.cos(a)*18*u,y+Math.sin(a)*18*u,i%2?1:2)
        }
        for(let j=-9;j<=9;j++){
          const r=Math.round(Math.sqrt(81-j*j))
          dot(x-r,y+j,'#ee8c21',r*2+1)
          if(r>1)dot(x-r+2,y+j,'#ffdf4b',r*2-3)
        }
        spark(x,y,6)
      }
      if(wind&&beat>=4)sprite('slime',mid,foot+4-Math.round(7*Math.abs(Math.sin(t*3))),21)
      if(!tower&&!snow)for(const side of [-1,1])for(let k=0;k<15;k++){
        const x=mid+side*(mid-((k*37)%Math.floor(w*.32)))+pan
        const y=h-1-(k*17)%10
        dot(x-3,y,'#47712d',8,10)
        dot(x-2,y-2,'#9acc33',4,6)
        if(k%3===0){dot(x-2,y-2,'#fff2ba',5,3);dot(x,y-1,'#ff992f')}
      }
      for(let i=0;i<19;i++){
        const x=(w+((i*211+t*13)%w)+5*Math.sin(t+i))%w,y=(i*31+t*10)%h
        dot(x,y,snow?'white':tower&&!lift?'#ee6e3c':i%2?'#fff48c':'#ffb4ac',2)
      }
    }
    if(!still.matches&&(dark||wind&&beat===4)&&s<.55){
      c.globalAlpha=1-s/.55;dot(0,0,'#fff6b6',w,h);c.globalAlpha=1
    }
  }
  return {play,close,draw,active,menu,memories,welcome,home,credits,
    music:()=>vision()?'castle':shadow()?'demonlord':episode==='dawn'&&beat>=2?'briarbrook':episodes[episode].theme}
})()
