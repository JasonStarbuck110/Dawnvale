// Height field in world units. Each cross section is monotone in projected
// depth (screen Y = Y - Z), so both cameras and taps can use the same mesh.
const relief=(()=>{
  const landforms=[],lakes=[],bins=new Map(),cache=new Map(),steps=[],barriers=[]
  const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
  const T=tileUnit,floor=Math.floor,round=Math.round
  const seals=[
    [6,'Saltwind','The harbor bell will calm the tide.','The tide has receded at Saltwind Grotto.'],
    [4,'Ember','Only the guardian oak can draw back these roots.','The roots have drawn back from Ember Burrows.'],
    [12,'Glacier','Light the watchtower beacon to melt the ice.','The ice at Glacier Hall has melted.'],
    [14,'Mirage','The tide key will lower these stones.','The stones at Mirage Tomb have fallen.']
  ]
  const passes=[
    // Name, west end, east end, trail height, rise behind trail, offset of stairs.
    ['Briar Ridge',5240,10650,6410,10650,106,135,5960],
    ['Reedbank Bluff',7870,9510,8610,9510,82,0,8310],
    ['Millstone Rise',10220,8340,11290,8340,99,151,10790],
    ['Wheatcrest',12860,8340,13950,8340,94,133,13350],
    ['Rosecut Pass',16710,10830,17800,10830,137,215,17130],
    ['Blackrock Shelf',20510,7200,21130,7200,121,191],
    ['Cinder Road',24200,5543,25430,5433,127,119,24930],
    ['Gullstone',4700,16080,6540,16080,132,182,5380],
    ['Willow Steps',8920,14910,9750,14910,102,120,9420],
    ['Amber Cut',4180,1500,6690,1500,130,224,5220],
    ['Sawmill Bluff',8820,4650,9660,4650,97,152],
    ['Frostfang Pass',16560,2760,17390,2760,145,237,17030],
    ['Icewind Ridge',19970,4470,20790,4470,93,142],
    ['Flint Scar',7700,1270,9000,1270,141,212,8390],
    ['Snowcrest Pass',18240,1220,19210,1220,108,135],
    ['Tanglewood',10560,11680,12460,11680,139,211,11280],
    ['Fernbank Rise',13850,12500,15070,12500,90,0,14500],
    ['Sunset Bluff',19030,11820,20010,11820,105,96,19490],
    ['Fallen Star',22540,11060,23760,11060,105,0,23200],
    ['Tidal Steps',21570,15766,22730,15766,110,118,22100],
    ['Shell Ridge',24300,15766,25390,15766,111,173,24800],
    ['Heron Ridge',9000,18090,9820,18090,103,121],
    ['Rootbound Way',13750,18280,16260,18280,100,110,14920],
    ['Wyrmback',23000,17410,24360,17410,74,0,23700],
    ['East Cape',25690,15766,26300,15766,85,0],
    ['Northwind',22200,1220,22580,1220,60,0],
    ['Vesper Pass',21800,4470,22620,4470,120,159,22240],
    ['Mistcut',15200,9830,15780,9830,70,0],
    ['Silver Pass',24050,3240,24990,3240,128,208,24600],
    ['The Long Mile',7690,12420,8240,12420,76,88],
    ['Copper Rise',10390,14910,11480,14910,119,182,11070],
    ['Saltwind Heights',18320,16680,19530,16680,127,158,18820],
    ['Lookout Point',2200,6760,3040,6760,78,0,2730]
  ]
  // Narrow north-south saddles. These have a gentle far slope and a stone
  // stair on the near side. The road can drift sideways as it climbs.
  const saddles=[
    ['Mill Hill',4500,9100,4500,9850],['Orchard Hill',4500,11690,4500,12220],
    ['Bell Hill',3900,14480,3900,15200],['The North Road',5820,4760,5820,5580],
    ['Fox Run',4150,8020,4470,8925],['Winding Stair',7400,10072,7740,9606],
    ['Sunmill Steps',12090,7000,12090,7550],['Beacon Hill',15810,3590,15810,4440],
    ['Warden Hill',18600,9220,18600,10020],['Castle Ascent',25800,4020,25800,5260],
    ['Lantern Steps',14130,8560,14130,9910],['Ashen Stair',27440,6260,27440,7680],
    ['Quartz Hill',18600,11640,18600,12300],['Coastal Ascent',25560,14310,25560,15420],
    ['Hollow Hill',19755,8235,19880,7280],['South Fork',6550,10918,6690,11669],
    ['Bramble Tor',15180,12637,15620,13836],['Fern Hill',11190,13582,11540,14716],
    ['Old Quarry',7090,2830,7080,3730],['Cairn Stair',2160,3010,2790,2490],
    ['High Road',11310,4890,11950,5752],['Windlass',26020,10280,26250,11844],
    ['Lighthouse Hill',6790,16560,6870,17150],['Ember Rise',4990,6915,5680,5855],
    ['Briar Switchback',9560,9384,10130,8482],['Crown Hill',15940,9926,16510,10707],
    ['Honey Ridge',14530,9055,14915,9690],['Gloam Stair',26970,8670,26260,9308]
  ]
  // Terraced bays above the water, with T-shaped fishing piers.
  const basins=[
    ['Willow Lake',5640,11285,525,304],['Mirror Tarn',16610,4030,343,492],
    ['Petal Lake',17100,11380,440,255],['Glasswater',24450,16310,406,277],
    ['Alder Pool',4870,3740,330,315],['Heron Mere',10570,15480,345,285],
    ['Moonwell',25580,7520,363,350],['Fernwater',12710,12360,410,320]
  ]
  // Follow the foot of the escarpment, then turn out onto the timber.
  const shorePaths=[
    [[5960,10650],[5960,10846],[5890,10891],[5720,10891],[5640,10912],[5640,10958]],
    [[17030,2760],[17030,2960],[16980,3055],[16870,3110],[16790,3260],[16610,3420],[16610,3510]],
    [[17130,10830],[17130,11041],[17100,11092]],
    [[24800,15766],[24800,15955],[24630,15956],[24500,15955],[24450,15972],[24450,16012]],
    [[4870,3230],[4870,3398]],
    [[11070,14910],[11070,15096],[10920,15128],[10650,15117],[10570,15163]],
    [[25580,7025],[25580,7140]],
    [[12640,11732],[12640,11900],[12710,11940],[12710,12014]]
  ]
  const approaches=segments([...shorePaths,[[5744,10650],[5744,10236],[5830,10148],[6032,10148],[6032,10050]]])
  const stone=[
    ['#23313c','#4d4340','#75584a','#a57b54','#d8a76a'],
    ['#5a3431','#915033','#bc7039','#e29b4f','#ffce7a'],
    ['#502d36','#834338','#b35836','#d98146','#ffbd68'],
    ['#29325b','#454c7b','#657aa2','#94add3','#d4edff'],
    ['#663942','#95543e','#be7647','#df9b60','#ffdd90'],
    ['#4c3147','#764053','#a95759','#cc7a66','#ffb288'],
    ['#211937','#392851','#553b6e','#775795','#ac82b6'],
    ['#492d35','#754133','#a65b39','#d88748','#ffbf6c']
  ]
  const roadY=(s,x)=>s.y+(x-s.x)*s.slope
  const roadX=(s,y)=>s.x+(y-s.y)*s.slope
  function bevel(x,a,b,w){
    return Math.max(0,Math.min(w,x-a,b-x))
  }
  function rear(s,x){
    const y=roadY(s,x)
    if(s.alcove){
      const u=x-s.gate.x
      if(s.stair)return y-bevel(u,282,502,51)+bevel(u,525,785,44)
      return y-bevel(Math.abs(u),122,306,39)
    }
    if(s.name==='Briar Ridge')return y-65-bevel(x,5430,6030,134)-bevel(x,6080,6720,54)
    const width=s.r-s.l
    const offset=width>1280?bevel(x,s.l+width*.34,s.l+width*.81,86):0
    return y-39-bevel(x,s.l-22,s.r+27,Math.min(130,width*.19))+offset
  }
  const backedByLake=s=>[5960,17030,17130,24800,11070].includes(s.stair)
  function edge(s,x){
    if(s.alcove)return s.y
    if(s.name==='Briar Ridge')return s.y+bevel(x,5330,5720,88)+bevel(x,6060,6370,60)
    const k=Number.isFinite(s.stair)?smooth((Math.abs(x-s.stair)-68)/146):1
    return roadY(s,x)+k*bevel(x,s.l+60,s.r-60,backedByLake(s)?21:54)
  }
  const ascent=(s,x)=>s.name==='Briar Ridge'&&Math.abs(x-5744)<58
  function add(s,reserve){
    landforms.push(s)
    const {l,r,t,b}=s
    reserve?.((l+r)/2,(t+b)/2,(r-l)/2+24,(b-t)/2+27)
    for(let i=floor(l/CHUNK);i<=floor(r/CHUNK);i++)
      for(let j=floor(t/CHUNK);j<=floor(b/CHUNK);j++){
        const k=chunkKey(i,j)
        if(!bins.has(k))bins.set(k,[])
        bins.get(k).push(s)
      }
  }
  function wall(x0,y0,x1,y1,kind){
    const block={x0,x1,y0,y1,terrain:true,kind}
    townBlocks.push(block)
    return block
  }
  function build(reserve){
    for(const [name,x,y,end,last,h,back,stair] of passes){
      const s={name,x,y,l:x,r:end,t:Math.min(y,last)-365-2*(h*.78+back*.56),b:Math.max(y,last)+252,
        slope:(last-y)/(end-x),h:h*.78,back:back*.56,stair,run:Math.min(198,(end-x)*.29)}
      add(s,reserve)
      // Each strip follows the same irregular lip as the rendered outcrop.
      for(let a=x+56;a<end-56;){
        const b=Math.min(a+28,end-56,stair&&a<stair-58?stair-58:Infinity,
          name==='Briar Ridge'&&a<5686?5686:Infinity)
        const yy=edge(s,(a+b)/2)
        const reach=smooth(Math.min(b-x,end-a)/125)
        const cliff=rear(s,(a+b)/2)-95
        if(back&&!ascent(s,(a+b)/2))wall(a-1,cliff-27*reach,b+1,cliff+27*reach,'face')
        if(!stair||b<=stair-58||a>=stair+58)wall(a-1,yy+110-29*reach,b+1,yy+110+29*reach,'drop')
        a=b
      }
      if(stair)steps.push({x:stair,y:edge(s,stair)+110})
      if(name==='Briar Ridge')steps.push({x:5744,y:rear(s,5744)-97})
    }
    for(let [name,x,y,u,v] of saddles){
      if(y>v){[x,u]=[u,x];[y,v]=[v,y]}
      const s={name,x,y,t:y,b:v,l:Math.min(x,u)-330,r:Math.max(x,u)+330,
        slope:(u-x)/(v-y),h:Math.min(149,(v-y)*.208),vertical:true}
      add(s,reserve)
      const sy=v-115,cx=roadX(s,sy)
      steps.push({x:cx,y:sy})
      for(const side of [-1,1]){
        const sx=cx+side*142
        wall(sx-58,sy-35,sx+58,sy+35,'drop')
      }
    }
    gateSegments.push(...approaches)
    for(const s of approaches){
      reserve(s.x+s.dx/2,s.y+s.dy/2,Math.abs(s.dx)/2+44,Math.abs(s.dy)/2+44)
    }
    for(const [name,x,y,w,h] of basins){
      const lake={name,x,y,w,h,l:x-w-72,r:x+w+72,t:y-h-72,b:y+h+72}
      lakes.push(lake)
      reserve(x,y,w+64,h+64)
      const a=round(x/T),b=round((y-h-50)/T),len=round((h+60)/T)
      docks.push([(a-15)*T,b*T,30,len],[(a-41)*T,(b+len-6)*T,82,29])
      for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
        const u=x+w*i*.3,v=y+h*j*.3
        if(Math.abs(i)*w*.3>210||j>1)riverSparkles.push([u,v,53*i+95*j])
      }
      for(const i of [-1,1]){
        prop('lantern',x+i*64,y-h-43,0)
        prop('reeds',x+i*w*.79,y+h*.51,0)
      }
    }
    // The south bank carries Briarbrook from the square to the stairs.
    // The quays and the bottom of the outfall stay at river level.
    for(const d of dungeons){
      if(d.id===19)continue // Nightspire has its own curtain wall.
      if(d.id===16){
        // Use a real dock so the gangway stays walkable above the tidal inlet.
        docks.push([(round(d.x/T)-14)*T,round(d.y/T)*T,28,36])
        continue
      }
      const {x,y}=d,town=d.id===0
      const s={x,y:y+52,l:x-325,r:x+325,t:y-460,b:y+82,
        slope:0,h:0,back:112,run:178,alcove:true,gate:d}
      if(town)Object.assign(s,{l:4100,r:5160,t:9870,back:96,run:92,stair:4500,name:'Briarbrook'})
      if(d.id===5)s.l=x-249
      if(d.id===12)s.r=x+266
      add(s,town?null:reserve)
      if(town){
        reserve(4560,11320,460,192)
        steps.push({x:s.stair,y:rear(s,s.stair)-97})
      }
      // Match each section of the lip, leaving the street open.
      for(let a=s.l+54;a<s.r-54;){
        const b=Math.min(s.r-54,a+24,a<s.stair-58?s.stair-58:Infinity)
        const mid=(a+b)/2,cy=rear(s,mid)-97
        if(!s.stair||Math.abs(mid-s.stair)>=58)wall(a-1,cy-33,b+1,cy+33,'face')
        a=b
      }
    }
    for(const [i,[id]] of seals.entries()){
      const d=dungeons[id]
      const block=wall(d.x-114,d.y-9,d.x+114,d.y+132,'seal')
      barriers.push({d,i,block})
    }
  }
  function section(s,x,y){
    if(s.vertical){
      // The crest broadens around diagonal approaches. Limit the rate at
      // which its outside bank rises to keep taps on the visible surface.
      const end=roadX(s,s.b-115),other=roadX(s,s.t)
      const side=Math.max(0,x-Math.max(end,other),Math.min(end,other)-x)
      const width=153+Math.min(80,Math.abs(end-other)*.18)
      const broad=smooth(1-(side-90)/width)
      const narrow=smooth((254-Math.abs(x-end))/149)
      const k=narrow+(broad-narrow)*smooth((s.b-y-176)/200)
      return k*s.h*smooth((y-s.t)/(s.h*2.37))*smooth((s.b-y-54)/122)
    }
    if(s.alcove&&s.stair){
      const k=smooth((x-s.l)/s.run)*smooth((s.r-x)/275)
      return k*s.back*smooth((y-s.t)/248)*smooth((rear(s,x)-63-y)/68)
    }
    const k=smooth(Math.min(x-s.l,s.r-x)/s.run)
    const d=y-edge(s,x)
    return k*(s.h*smooth((161-d)/88)+s.back*smooth((rear(s,x)-63-y)/68))*
      smooth((y-s.t)/((s.h+s.back)*1.93))
  }
  function z(x,y,list=bins.get(cell(x,y))){
    let highest=country.lift(x,y)
    if(list)for(const s of list)if(x>=s.l&&x<=s.r&&y>=s.t&&y<=s.b)
      highest=Math.max(highest,section(s,x,y))
    return highest
  }
  function inverse(x,v){
    // No point lifts more than 420 units. Binary search also resolves the
    // steep scree between a cliff's cap and its foot.
    let a=v,b=v+420
    for(let i=0;i<16;i++){
      const mid=(a+b)/2
      if(mid-z(x,mid)<v)a=mid
      else b=mid
    }
    return (a+b)/2
  }
  function bank(o,x,y){
    const a=(x-o.x)/o.w,b=(y-o.y)/o.h
    return (Math.sqrt(a*a+b*b)-1+.045*Math.sin(8*a+4*b)+.026*Math.cos(9*b-6*a))*Math.min(o.w,o.h)
  }
  function depth(x,y){
    for(const o of lakes)if(x>o.l&&x<o.r&&y>o.t&&y<o.b)return bank(o,x,y)
    return country.depth(x,y)
  }
  // Rasterize a vertical edge at the native pixel scale. Broad bands follow
  // the exposed bedding, with short overhangs, cracks and hanging vegetation.
  function rock(X,a,b,put,zone,stairs,side){
    const [dark,dim,base,mid,light]=stone[zone],grass=regionColors[zone]
    const len=b-a
    if(len<3)return
    if(stairs){
      // Fit complete risers between two thresholds, even on short shelves.
      // Outside the rails the terrain remains visible through the worn apron.
      const u=round(side/T),r=Math.abs(u),steps=Math.max(2,round(len/6))
      // Small worn flagstones and a contact shadow at both landings.
      for(const sign of [-1,1]){
        const edge=sign<0?a-3:b+2
        for(let j=1;j<=8;j++){
          const v=edge+sign*j
          const chip=groundHash(X,v,44)
          if(r+j>20)break
          if(j<3||chip%11>=j-1)put(v,j<3?dim:base,j<2?.46:.23)
          if(j>5&&chip%6===0)put(v,light,.6)
          const joint=r<5?0:1
          const depth=joint?4:6
          if(r===5||r>12||j>depth||j===depth&&[4,6,12].includes(r))continue
          put(v,j===depth?(sign>0?dim:light):j===1?(sign>0?light:dim):mid,.89)
        }
      }
      for(let j=-3;j<len+3;j++){
        const step=floor(j*steps/len),k=j-Math.ceil(step*len/steps)
        const last=Math.ceil((step+1)*len/steps)-j
        const end=j<0||j>=len
        let c=k===0?'#ffe59c':last===1?dark:last===2?'#a05d42':'#e2a25f'
        if(k===1&&(u+21+step*7)%17<6)c='#ffcf7d'
        if(r>=14)c=r>=17||last===1?dark:r===15?light:mid
        else if(r>=12)c=k===0?mid:dim
        if(end){
          const v=j<0?j+3:j-len
          c=v===0?light:v===1?mid:dim
          if(r>=16)c=dark
          if(r>=14&&v===1)c=base
        }
        put(a+j,c)
      }
      return
    }
    const hash=(u,v)=>groundHash(u,v,853)
    const cut=hash(floor(X/7),1),lip=2+cut%3
    for(let j=-4;j<len+7;j++){
      const n=a+j
      if(j>=len){
        if(j<len+3)put(n,dark,.45)
        else put(n,dark,.18)
        continue
      }
      if(j<lip){
        const k=j+4
        put(n,k===0?grass[2]:k===1?grass[0]:k===2?grass[1]:j<1?grass[3]:j===1?dim:dark)
        continue
      }
      const line=j+round(1.8*Math.sin(X*.109)+1.3*Math.cos(X*.22))
      const row=floor(line/15),col=X+(row%2)*13
      const block=floor(col/26),f=hash(block,row),u=col-block*26
      const k=line-row*15
      const seam=1+(f%5),crack=u===seam+floor((15-k)/6)
      const shade=u<seam+5||u>=23
      let c=k===14?dim:k===0?light:k<4?mid:k<11?base:dim
      if(k>0&&k<12){
        if(shade)c=k<4?base:dim
        else if(u<12+f%7&&k<7+f%4)c=k<3?light:mid
        if(crack&&k>6)c=dark
        if(k===7&&u>9&&u<14&&f%3===0)c=light
      }
      if(j<lip+3)c=dim
      if(j===lip+3)c=base
      if(j>len-6)c=j>=len-2?dark:dim
      put(n,c)
    }
    // Tufts break up the skyline, with ice in the high passes.
    const u=X%37,reach=hash(floor(X/37),2)%18
    if(reach&&u<8){
      const d=round(Math.min(len*.68,(reach+4)*(1-Math.abs(3-u)*.24)))
      for(let j=-2;j<d;j++)put(a+j,u===0||u===7||j===d-1?grass[3]:u<3&&j%6<4?grass[2]:j%5<3?grass[0]:grass[1])
    }
  }
  // Project the ground once per visible chunk. Each source column is walked
  // back to front. The same displacement is used for sprites and picking.
  function project(i,j,raw){
    const key=chunkKey(i,j)
    if(cache.has(key))return cache.get(key)
    const size=round(CHUNK/T),x0=i*size,v0=j*size
    const here=bins.get(key),below=bins.get(chunkKey(i,j+1))
    if(!here&&!below&&!country.heights.has(key))return raw(i,j)
    const list=[...new Set([...(here||[]),...(below||[])])]
    const src=raw(i,j),next=raw(i,j+1)
    const read=c=>new Uint32Array(c.getContext('2d').getImageData(0,0,size,size).data.buffer)
    const top=read(src),bottom=read(next)
    const tile=document.createElement('canvas')
    tile.width=tile.height=size
    const g=tile.getContext('2d'),data=g.createImageData(size,size),pixels=new Uint32Array(data.data.buffer)
    const inks=new Map()
    const plateaus=country.heights.has(key)
    for(let dx=0;dx<size;dx++){
      const X=dx+x0,x=X*T,local=list.filter(s=>x>=s.l&&x<=s.r)
      const put=(v,c,mix=1)=>{
        if(v<v0||v>=v0+size)return
        const n=(v-v0)*size+dx
        if(!inks.has(c))inks.set(c,shade(c))
        pixels[n]=mix===1?inks.get(c):tint(pixels[n],inks.get(c),mix)
      }
      let row=0
      for(let dy=0;dy<size+134&&row<size;dy++){
        const y=(v0+dy)*T,lift=z(x,y,local)
        const end=round(dy-lift/T)
        if(end<row)continue
        const c=dy<size?top[dy*size+dx]:bottom[(dy-size)*size+dx]
        while(row<=end&&row<size)pixels[row++*size+dx]=c
      }
      if(plateaus)country.contour(X,v0,size,put)
      function face(y1,y2,stairs=false,side=0){
        const a=round((y1-z(x,y1,local))/T),b=round((y2-z(x,y2,local))/T)
        if(a>v0+size+11||b<v0-11)return
        let zone=region(x,y1)
        if(zone<0)zone=7
        rock(X,a,b,put,zone,stairs,side)
      }
      for(const s of local){
        if(s.vertical){
          const cy=s.b-115,side=x-roadX(s,cy),r=Math.abs(side)
          if(r<222){
            const f=smooth((222-r)/93)
            face(cy-60*f,cy+61*f,r<58,side)
          }
          continue
        }
        const yy=edge(s,x),k=smooth(Math.min(x-s.l,s.r-x)/s.run)
        const fade=smooth(k*4)
        if(fade<.01)continue
        if(s.back){
          const cliff=rear(s,x)-97
          if(s.alcove&&Math.abs(x-s.stair)<58)face(cliff-34,cliff+34,true,x-s.stair)
          else face(cliff-34*fade,cliff+34*fade,ascent(s,x),x-5744)
        }
        if(s.h){
          const side=x-s.stair
          if(Math.abs(side)<58){
            const center=edge(s,s.stair)
            face(center+70,center+163,true,side)
          }else face(yy+117-44*fade,yy+117+44*fade)
        }
      }
    }
    g.putImageData(data,0,0)
    // Imprint the masonry on the projected rock, before any actors or trees.
    for(const s of list)if(s.gate)portal(g,s.gate,x0,v0,size)
    cache.set(key,tile)
    if(cache.size>40)cache.delete(cache.keys().next().value)
    return tile
  }
  // Both gate jambs extend into the retaining wall. Relative coordinates
  // are native pixels measured from the sill, also used for tap targeting.
  function portal(g,d,x0,v0,size){
    const x=round(d.x/T)-x0,y=round(projectedY(d.x,d.y)/T)-v0
    if(x<-74||x>size+74||y<-22||y>size+70)return
    const palette=stone[region(d.x,d.y)]||stone[7]
    const slate=['#2b2339','#4b425c','#736786','#aba1a2','#eddaab']
    const foundation=d.id===0?slate:palette
    const [ink,shade,base,mid,light]=foundation
    const box=(u,v,w,h,c)=>{g.fillStyle=c;g.fillRect(x+u,y+v,w,h)}
    const masonry=[0,1,2,3,9,10,11,12,13,14,15,17].includes(d.id)
    for(const side of [-1,1]){
      const block=(u,v,w,h,c)=>box(side<0?-u-w:u,v,w,h,c)
      for(let i=0;i<3;i++){
        const h=(masonry?32:20)-i*7
        const u=23+i*9
        block(u,-h+1,12,h+2,'#23192f66')
        if(!masonry)continue
        block(u,-h,10,h,ink)
        for(let j=0;j<h-1;j+=6){
          block(u+1,-h+j+1,8,5,shade)
          block(u+1,-h+j+1,7,4,base)
          block(u+1,-h+j+1,7,1,mid)
        }
        block(u-1,-h-2,12,4,ink);block(u,-h-1,10,2,mid);block(u,-h-1,10,1,light)
      }
      // Rubble and chipped footing fade into the grass, snow or sand.
      for(let i=0;i<16;i++){
        const seed=groundHash(i,side,d.id+55),u=16+seed%39,v=(seed>>8)%10
        const w=2+seed%5
        block(u,v,w,2,ink+'66')
        block(u,v-1,w-1,1,i%3?mid:light)
      }
    }
    for(let j=0;j<3;j++){
      const w=14+j*2
      box(-w,j*3,w*2,4,ink)
      box(1-w,j*3,w*2-2,2,base)
      box(1-w,j*3,w*2-2,1,light)
      box(4-w+j*9,j*3,1,2,shade)
    }
    for(let j=0;j<3;j++)for(let i=-1;i<=1;i++){
      const seed=groundHash(i,j,d.id)
      if((seed%4)<j)continue
      const a=i*10-4+seed%3,b=11+j*4+seed%2
      box(a,b,8,3,ink+'66');box(a,b-1,7,2,light+'be')
    }
    g.drawImage(art['gate'+d.id],x-40,y-64)
  }
  // The wreck is half-buried at the end of a scoured tidal channel.
  function blackwake(box,outside,g){
    const d=dungeons[16],u=round(d.x/T),v=round(d.y/T)
    if(outside(u-61,v-64,122,72))return
    for(const side of [-1,1]){
      for(let j=0;j<3;j++){
        const x=u+side*(39+5*j),y=v+1-j*7
        box(x-6,y,14,2,'#9effef');box(x-2,y-11,5,12,'#4e2d36')
        box(x-1,y-10,2,10,'#b6693e');box(x-2,y-11,5,2,'#fcd287')
        box(x-3,y-7,7,1,'#ffcf82')
      }
    }
    g.drawImage(art.gate16,u-40,v-64)
  }
  function portcullises(){
    for(const d of dungeons){
      if(isFound(d.id)||Math.abs(d.x-p.x)>W+140||Math.abs(d.y-p.y)>groundEnd+front+420)continue
      anchor(d)
      const rect=(x,y,w,h,c)=>{
        ctx.fillStyle=c
        ctx.fillRect(d.x+x*T,d.y+y*T,w*T,h*T)
      }
      rect(-9,-18,18,13,'#17142b')
      for(let i=-7;i<=7;i+=4){
        rect(i,-20,3,15,'#24233b')
        rect(i,-20,1,14,'#80869b')
      }
      rect(-10,-12,20,4,'#252438')
      rect(-9,-12,18,1,'#a1a1af')
      rect(-3,-13,6,6,'#6c3931');rect(-2,-13,4,4,'#ffcc68')
      rect(-1,-12,2,2,'#6c3931')
    }
  }
  // Roots, sea rocks and ice plug the entrance until its town errand
  // is turned in. A previous trip always preserves the route back.
  function locked(id){
    const i=seals.findIndex(s=>s[0]===id)
    return i>=0&&p.side[i]!==3&&!p.visits[id]&&!p.clears[id]&&p.run?.id!==id
  }
  function sync(){
    let changed=false
    for(const {d,block} of barriers){
      const n=townBlocks.indexOf(block)
      if(locked(d.id)===(n>=0))continue
      if(n===-1)townBlocks.push(block)
      else townBlocks.splice(n,1)
      changed=true
    }
    if(changed){
      obstacles.clear()
      indexLand()
    }
  }
  function inspect(id){
    const i=seals.findIndex(row=>row[0]===id)
    if(!locked(id))return
    const giver=towns[i+4]
    const next=p.side[i]===1?errands[i][4]:(p.side[i]===2?'Return to ':'Speak to ')+giver[3]+' in '+giver[2]+'.'
    show(seals[i][1]+' · Passage blocked','<p>'+seals[i][2]+'</p><p>'+next+'</p><button class="gold" onclick="relief.guide('+i+')">Track errand</button>')
  }
  function guide(i){
    p.track=i;p.route=p.seek=p.expedition.tracking=-1;save();resume()
  }
  function blockedNear(){
    return barriers.find(({d})=>Math.abs(p.x-d.x)<151&&p.y>=d.y&&p.y<d.y+220&&locked(d.id))
  }
  function sealsAt(){
    for(const {d,i} of barriers){
      if(dist(d,p)>1500||!locked(d.id))continue
      const img=['rocks','oak','crystal','rocks'][i]
      anchor(d)
      for(let n=-1;n<=1;n++)stampImage(img,d.x+n*74,d.y+104+Math.abs(n)*13,i===1?148:i===2?107:77,n>0)
      if(dist(d,p)<330)signText(d.x,d.y+129,'Blocked · '+towns[i+4][3])
    }
  }
  function label(o){
    const lake=lakes.find(s=>o.x>s.l&&o.x<s.r&&o.y>s.t&&o.y<s.b)
    if(lake)return lake.name
    return bins.get(cell(o.x,o.y))?.find(s=>s.name&&o.x>s.l&&o.x<s.r&&o.y>s.t&&o.y<s.b&&section(s,o.x,o.y)>12)?.name
  }
  function moorings(box,outside){
    for(const {x,y,h} of lakes){
      const u=round(x/T),v=round((y-h-50)/T)+round((h+60)/T)
      if(outside(u-100,v-128,200,185))continue
      const paint=(a,b,c,d,ink)=>box(u+a,v+b,c,d,ink)
      for(const side of [-1,1]){
        // Reflections and rope lashings below the outer pair of posts.
        for(let j=0;j<4;j++){
          const a=side*37+(j%2)*2
          paint(a-4,27+j*3,8-j,2,'#174c868c')
          paint(a-6,28+j*3,5+j,1,'#93edee94')
        }
        for(let j=-30;j>-h/T+7;j-=32){
          const a=side*14
          paint(a-3,j+1,7,5,'#3335507a')
          paint(a-3,j-8,7,11,'#532e36')
          paint(a-2,j-6,5,8,'#975233')
          paint(a-2,j-7,5,3,'#ffcf7b')
          paint(a-1,j-6,3,1,'#cd854a')
          paint(a-3,j-3,7,1,'#ffe59c')
        }
      }
      // Rope coiled next to the right-hand mooring.
      for(const [a,b,c] of [[21,6,8],[19,7,12],[18,9,14],[18,11,14],[19,13,12],[21,15,8]]){
        paint(a,b,c,2,'#894730')
        paint(a+1,b,c-2,1,'#fff0aa')
      }
      paint(22,9,6,4,'#b47140')
      paint(29,15,8,1,'#ffe596')
      paint(35,16,2,5,'#ffe596')
    }
  }
  function chart(g){
    for(const o of lakes){
      for(const [c,d] of [['#865440',50],['#fdda82',31],['#6de2e0',0],['#3696c7',-65]]){
        g.fillStyle=c;g.beginPath();g.ellipse(o.x,o.y,o.w+d,o.h+d,0,0,TAU);g.fill()
      }
      g.fillStyle='#935c40';g.fillRect(o.x-40,o.y-o.h-34,80,o.h+93);g.fillRect(o.x-145,o.y,290,80)
    }
  }
  // Staggered tree lines on the high side of the road, stone outcrops on
  // the low side. Small bushes, flowers and pebbles remain walkable.
  const planted=new Map()
  function occupied(x,y,r=92){
    const i=floor(x/CHUNK),j=floor(y/CHUNK)
    for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)
      if(planted.get(chunkKey(a,b))?.some(o=>Math.abs(o.x-x)<r&&Math.abs(o.y-y)<r))return true
    return false
  }
  function solid(o){
    if(['flowers','bush','wheat','reeds','crystal'].includes(o.img))return
    const width=o.img==='rocks'?o.h*.51:o.img==='peak'?82:o.h*.205
    wall(o.x-width,o.y-o.h*(o.img==='rocks'?.68:.17)-5,o.x+width,o.y+9,'wood').plant=o
  }
  function plant(){
    const rnd=randomStream(2568)
    function grow(x,y,kind,size,space=76){
      if(country.at(x,y)||country.landing(x,y)||occupied(x,y,space)||depth(x,y)<36||shore(x,y)<140||waterways.bank(x,y)<46||
         distanceTo(roads,x,y)<100||closestLine(gateSegments,x,y)*T<65)return
      if(towns.some(t=>Math.abs(t[0]-x)<750&&Math.abs(t[1]-y)<647)||
        [...outposts,...expeditionBosses,...grottos].some(o=>Math.abs(o.x-x)<200&&Math.abs(o.y-y)<160)||
        [...errands,...ruins,...treasures].some(([a,b])=>Math.abs(a-x)<139&&Math.abs(b-y)<120)||
        steps.some(o=>Math.abs(o.x-x)<140&&Math.abs(o.y-y)<195)||
        setPieces.some(o=>Math.abs(o.x-x)<o.rx+75&&Math.abs(o.y-y)<o.ry+88)||
        dungeons.some(o=>Math.abs(o.x-x)<173&&Math.abs(o.y-y)<168))return
      if(terraces.some(([a,b,w,h])=>x>a-70&&x<a+w*T+70&&y>b-56&&y<b+h*T+115)||
         terrainPools.some(o=>Math.abs(o.x-x)<o.w*T/2+48&&Math.abs(o.y-y)<o.h*T/2+55))return
      const zone=region(x,y)
      const img=kind||(woods[zone]||woods[7])[0]
      const o=prop(img,x,y,size||T*(42+floor(rnd()*16)),0,rnd()<.5)
      if(!planted.has(cell(x,y)))planted.set(cell(x,y),[])
      planted.get(cell(x,y)).push(o)
      solid(o)
    }
    for(const s of landforms){
      if(s.alcove&&s.stair)continue
      if(s.vertical){
        for(const sign of [-1,1])for(let y=s.t+100;y<s.b-120;y+=84+rnd()*84){
          const x=roadX(s,y)+sign*(123+rnd()*68)
          if(rnd()<.31)grow(x,y,'rocks',T*(17+floor(rnd()*14)))
          else grow(x,y)
        }
      }else{
        for(let x=s.l+62;x<s.r-53;x+=79+rnd()*56){
          const y=edge(s,x)
          if(rnd()<.79)grow(x,rear(s,x)-164-rnd()*56)
          if(rnd()<.24)grow(x,y+212+rnd()*61,'rocks',T*(16+floor(rnd()*13)))
          if(!s.alcove&&s.back&&rnd()<.52)grow(x,rear(s,x)-31,'bush',T*16)
        }
      }
    }
    for(const o of lakes)for(let j=0;j<33;j++){
      const a=j*TAU/33
      if(Math.abs(Math.cos(a))<.39)continue
      const x=o.x+Math.cos(a)*(o.w+80),y=o.y+Math.sin(a)*(o.h+70)
      if(j%5===0)grow(x,y,'rocks',T*18)
      else grow(x,y)
    }
    for(const {x,y,id} of dungeons){
      if(id===19)continue
      for(const side of [-1,1]){
        grow(x+side*183,y+21,null,T*58)
        grow(x+side*221,y+92,'rocks',T*23)
        grow(x+side*263,y-38)
        grow(x+side*307,y+54)
        grow(x+side*166,y+166,null,T*45)
      }
    }
    // Irregular groves follow the trail instead of isolated random props.
    for(const s of trailSegments){
      const len=1/Math.sqrt(s.k),ux=s.dx/len,uy=s.dy/len
      for(let i=150;i<len-115;i+=435+rnd()*350){
        const side=rnd()<.5?1:-1
        for(let j=0;j<6;j++){
          const d=i+(j%3)*83,r=side*(102+floor(j/3)*91+30*rnd())
          const x=s.x+d*ux-r*uy,y=s.y+d*uy+r*ux
          if(bins.get(cell(x,y))?.some(b=>x>b.l&&x<b.r&&y>b.t&&y<b.b))continue
          if(j===2&&rnd()<.64)grow(x,y,'rocks',T*23)
          else if(rnd()<.81)grow(x,y)
        }
      }
    }
  }
  return {invalidate:()=>cache.clear(),stone,rock,blackwake,portcullises,moorings,shorePaths,plant,occupied,solid,build,z,inverse,project,depth,bank,lakes,landforms,steps,label,chart,seals,barriers,locked,sync,inspect,guide,blockedNear,sealsAt}
})()
