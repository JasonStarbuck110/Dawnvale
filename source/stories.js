// The quest has already saved before a scene opens. A replay only borrows
// the current hero's appearance and never invokes the quest or payment code.
const stories=(()=>{
  const episodes=[
    {name:'A letter at sunrise',theme:'briarbrook',lines:[
      ['Father','There you are. Let me see your hand.'],
      ['You','It doesn’t hurt. It feels like holding a little bit of sunshine.'],
      ['Father','Your mother drew that very mark on this letter. She made me promise to keep it until today.'],
      ['Father','Take this letter to Elder Mira. The rains have flooded the road to Mossport. A beaver dam is holding back the water.'],
      ['Father','The sewer crew lost an iron hook to the Sluice Hydra. Bring it home and I’ll tie on a rope so you can open the dam.']
    ]},
    {name:'The sun mark',theme:'sunmill',lines:[
      ['Elder Mira','I know that handwriting. Your mother and I once stood watch together at Nightspire.'],
      ['You','The seal… it’s shining through the paper!'],
      ['Elder Mira','The sun has chosen you. Look through its light. What do you see?'],
      ['You','A castle. Someone on the tower. He’s looking right at me.'],
      ['Elder Mira','The Demon Lord. His spell binds even the little slimes outside town. Start with them.'],
      ['Elder Mira','Free four of them and come back to me. A hero’s first task is to help someone.']
    ]}
  ]
  const box=$('storyScene'),stage=$('storyStage'),next=$('nextScene')
  const still=matchMedia('(prefers-reduced-motion: reduce)')
  let episode=-1,beat=0,began=0,changed=0,last=0,focus
  const active=()=>episode>=0
  const vision=()=>episode===1&&beat===3
  function close(){
    if(!active())return
    episode=-1
    box.hidden=true
    panel.hidden=false
    focus?.focus()
    focus=null
  }
  function advance(){
    const lines=episodes[episode].lines
    if(++beat>=lines.length)return close()
    changed=performance.now()
    last=-Infinity
    const [speaker,text]=lines[beat]
    $('storySpeaker').textContent=speaker
    $('storyLine').textContent=text
    next.textContent=beat===lines.length-1?'Finish':'Next'
    if(episode===1&&beat===1)sound.fx('spell')
    if(episode===1&&beat===2)sound.fx('quest')
    if(episode===0&&beat===2)sound.fx('chest')
    draw(changed)
  }
  function play(i){
    if(!p||overlay.hidden||!episodes[i]||p.q<=i)return
    focus=panel.contains(document.activeElement)?document.activeElement:panel.querySelector('button')
    episode=i;beat=-1;began=performance.now()
    panel.hidden=true
    box.hidden=false
    $('storyTitle').textContent=episodes[i].name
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
    show('Memories',episodes.slice(0,p.q).map((e,i)=>
      '<button class="wide" onclick="stories.play('+i+')">'+pic(locals[i])+
      '<span>'+e.name+'<small>'+towns[i][2]+' · '+towns[i][3]+'</small></span></button>'
    ).join(''),'pause()')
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
    const dark=vision(),wind=episode===1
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
    const sky=art[dark?'gloom':wind?'fields':'valley']
    const scale=Math.max((w+15)/sky.width,(ground+4)/sky.height)
    const wide=Math.ceil(sky.width*scale)
    c.drawImage(sky,Math.floor((w-wide)*(dark ? .91 : .5)+pan*.25),0,wide,Math.ceil(sky.height*scale))
    if(dark){
      dot(0,0,'#2d143267',w,h)
      sprite('keep',mid,h-6,Math.round(h*.86))
      sprite('demon',mid,h*.60,45+Math.round(Math.min(s,2)*6))
      for(let k=0;k<48;k++)dot((k*71+Math.sin(k+t)*7)%w,h-(t*25+k*21)%h,'#ffac41',1,2)
    }else{
      dot(0,ground,'#749832',w,h-ground)
      dot(0,ground+3,'#a8d644',w,h-ground)
      for(let j=0;j<h-ground;j++){
        const edge=Math.round(w*.12+j*2.4+Math.sin(j*.6)*2)
        dot(mid-edge+pan,ground+j,'#f3c377',edge*2)
      }
      for(let k=0;k<w;k++){
        const x=(k*139+pan)%w,y=ground+(k*83)%(h-ground)
        const road=Math.abs(x-mid-pan)<w*.12+(y-ground)*2.4
        dot(x,y,road?(k%2?'#e2a45e':'#ffda8e'):(k%2?'#88bb37':'#d3ed66'),k%3+1)
      }
      const mill=Math.floor(t*10)%16
      sprite(wind?'mill'+(mill||''):'cottage',mid-w*.29+pan*.5,ground+4,Math.min(85,ground-3))
      if(!wind)sprite('well',mid+w*.29+pan*.5,ground+7,45)
      for(let side of [-1,1]){
        sprite(wind?'oak':'blossom',mid+side*(mid-4)+pan*.7,ground+10,74)
        sprite('oak',mid+side*(mid+14)+pan,ground+29,75)
      }
      // The actor poses and equipment come from the live character renderer.
      for(const x of [hero,npc]){
        dot(x-15,foot-3,'#bd844e',31,5);dot(x-11,foot-4,'#bd844e',23,7)
      }
      const step=walk<1?[4,5,3,6][Math.floor(t*10)%4]:4
      const bounce=Math.round(Math.sin(t*3))
      c.drawImage(heroMotionFrame('Right',step),hero-60,foot-76+bounce,122,108)
      const actor=people.idle(locals[episode],t*1000,episode)
      c.drawImage(actor,npc-25,foot-56,50,56)
      if((!wind&&beat>=2)||(wind&&beat<=1)){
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
      for(const side of [-1,1])for(let k=0;k<15;k++){
        const x=mid+side*(mid-((k*37)%Math.floor(w*.32)))+pan
        const y=h-1-(k*17)%10
        dot(x-3,y,'#47712d',8,10)
        dot(x-2,y-2,'#9acc33',4,6)
        if(k%3===0){dot(x-2,y-2,'#fff2ba',5,3);dot(x,y-1,'#ff992f')}
      }
      for(let i=0;i<19;i++){
        const x=(w+((i*211+t*13)%w)+5*Math.sin(t+i))%w,y=(i*31+t*10)%h
        dot(x,y,i%2?'#fff48c':'#ffb4ac',2)
      }
    }
    if(!still.matches&&(dark||wind&&beat===4)&&s<.55){
      c.globalAlpha=1-s/.55;dot(0,0,'#fff6b6',w,h);c.globalAlpha=1
    }
  }
  return {play,close,draw,active,menu,memories,music:()=>vision()?'castle':episodes[episode].theme}
})()
