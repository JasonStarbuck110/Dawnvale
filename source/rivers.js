// Knots are [world x, world y, channel radius]. Narrow necks coincide with
// bridge abutments. Keep the quay side of each town close to its old pilings.
const waterways=(()=>{
  const courses=[
    [[9600,0,179],[9390,700,94],[9349,1270,101],[9140,2060,156],[9150,2560,118],
     [9590,3090,87],[9740,3630,163],[10035,4150,116],[10050,4650,109],[10010,5130,83],
     [9480,5520,140],[9100,6140,89],[8300,7000,154],[8610,7710,108],[8690,8290,193],
     [9000,8900,91],[9000,9510,106],[9010,10030,116],[8580,10500,173],[8540,10960,91],
     [8090,11670,151],[8560,12100,95],[8636,12420,99],[8700,12780,111],[9290,13140,175],
     [9660,13820,95],[10060,14190,115],[10110,14910,109],[10010,15580,93],[9540,16230,197],
     [8990,16590,117],[8530,17490,145],[8673,18090,104],[9010,18800,185],[8970,19200,236]],
    [[21900,0,168],[21580,560,121],[21432,1220,101],[21160,1840,139],[21290,2470,97],
     [21005,3240,183],[21210,3830,129],[21140,4470,105],[21180,5180,91],[21460,5710,151],
     [21370,6270,121],[21510,7200,99],[21490,7880,126],[21900,8510,97],[21965,9140,186],
     [22540,9880,128],[22275,10560,101],[22192,11060,98],[22070,11640,149],[21610,12500,90],
     [21630,13380,104],[21580,13920,109],[20810,14240,174],[20410,14870,89],[19820,15360,147],
     [19675,15900,135],[19814,16680,102],[19760,17340,123],[20030,17900,178],[19860,18500,94],[19950,19200,220]],
    [[0,8280,200],[630,8540,142],[1370,8470,100],[2010,8660,182],[2510,9090,99],
     [3260,9270,139],[3880,9700,118],[3998,10140,99],[3998,10650,110],[3990,11090,117],
     [3940,11400,151],[3700,11690,103],[3270,11810,154],[2940,12120,98],[2890,12360,103],
     [2910,12750,85],[2680,13430,175],[2880,13990,136],[3420,14510,104],[3430,15200,107],
     [3425,15630,108],[3430,16080,110],[3430,16480,110],[3270,16940,186],[2700,17210,125],
     [2310,17800,96],[1780,18200,159],[1650,19200,223]],
    // Outfall below the western sluice and the inlet around Blackwake Hold.
    [[4210,11455,13],[4177,11485,17],[4130,11490,24],[4055,11525,39],[3960,11528,64]],
    [[22548,17695,65],[22451,17700,112],[22333,17744,87],[22293,17849,63],[22360,18025,138]]
  ]
  // In wider pools the flow splits around a low grassy bar.
  const islands=[[8684,8280,51,111],[9565,16215,59,82],[21005,3230,52,96],
                 [21973,9130,53,112],[2010,8650,94,42],[2680,13420,42,83],[3270,16940,62,60]]
  const bins=new Map(),reaches=[],lakes=[],T=tileUnit
  const {round,floor,sqrt,min,max,abs,sin,cos}=Math
  function spline(a,b,c,d,t){
    return b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a)))
  }
  function bucket(key){
    if(!bins.has(key))bins.set(key,{links:[],bars:[],details:[],lakes:[]})
    return bins.get(key)
  }
  function index(x,y,w,h,field,obj){
    for(let i=floor((x-w)/CHUNK);i<=floor((x+w)/CHUNK);i++)
      for(let j=floor((y-h)/CHUNK);j<=floor((y+h)/CHUNK);j++)
        bucket(chunkKey(i,j))[field].push(obj)
  }
  for(const [id,knots] of courses.entries()){
    const line=[knots[0]]
    for(let i=1;i<knots.length;i++){
      const a=knots[max(i-2,0)],b=knots[i-1],c=knots[i],d=knots[min(i+1,knots.length-1)]
      const n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/74)
      for(let j=1;j<=n;j++)line.push(b.map((v,k)=>spline(a[k],v,c[k],d[k],j/n)))
    }
    const chain=segments([line])
    chain.forEach((s,i)=>{
      const radius=line[i][2],delta=line[i+1][2]-radius
      const reach=max(radius,radius+delta)+55
      Object.assign(s,{radius,delta,id})
      index(s.x+s.dx/2,s.y+s.dy/2,abs(s.dx)/2+reach,abs(s.dy)/2+reach,'links',s)
    })
    reaches.push(...chain)
  }
  // The submerged shelf extends farther along an island's long axis.
  // Keep it in neighboring chunks until even the deepest bed wins.
  for(const o of islands){
    const scale=1+240/min(o[2],o[3])
    index(o[0],o[1],o[2]*scale,o[3]*scale,'bars',o)
  }

  // Signed shore distance in world units. The same value drives water
  // contact, wading depth, planting clearance and the cached terrain.
  function addLake(site,depth){
    const lake={...site,depth}
    lakes.push(lake)
    index(site.x,site.y,site.rx+85,site.ry+85,'lakes',lake)
  }
  function bank(x,y,list=bins.get(cell(x,y))){
    if(!list)return Infinity
    let best=Infinity
    for(const s of list.links){
      const u=x-s.x,v=y-s.y,t=clamp((u*s.dx+v*s.dy)*s.k,0,1)
      const dx=u-t*s.dx,dy=v-t*s.dy
      best=min(best,sqrt(dx*dx+dy*dy)-s.radius-s.delta*t)
    }
    if(list.lakes)for(const lake of list.lakes)best=min(best,lake.depth(x-lake.x,y-lake.y))
    if(best>49)return best
    for(const [a,b,w,h] of list.bars){
      const u=(x-a)/w,v=(y-b)/h
      best=max(best,(1-sqrt(u*u+v*v))*min(w,h))
    }
    // Irregular shelves and tiny scallops on both banks.
    return best+sin(x*.031+y*.017)*5+sin(y*.038-x*.009)*4+cos(x*.014-y*.012)*6
  }
  // Chunks contain just enough river for rasterizing the shore. Large
  // placement queries (trees, traders, etc.) also need more distant reaches.
  function clearance(x,y){
    return bank(x,y,{links:reaches,bars:[],lakes})
  }
  function chart(g){
    // Sample the same shoreline at atlas resolution, leaving the island dry.
    for(const {x,y,rx,ry,depth} of lakes){
      for(let v=-ry;v<ry;v+=12)for(let u=-rx;u<rx;u+=12){
        const d=depth(u,v)
        if(d>10)continue
        g.fillStyle=d>0?'#fede98':d>-30?'#4cc8cf':'#3398c0'
        g.fillRect(x+u-6,y+v-6,13,13)
      }
    }
    for(const [extra,ink] of [[31,'#916547'],[19,'#fede98'],[4,'#d6fff5'],[-7,'#4cc8cf'],[-46,'#3398c0']]){
      g.strokeStyle=ink
      for(const s of reaches){
        g.lineWidth=max(2,2*(s.radius+s.delta*.5+extra))
        g.beginPath();g.moveTo(s.x,s.y);g.lineTo(s.x+s.dx,s.y+s.dy);g.stroke()
      }
    }
    for(const [x,y,w,h] of islands){
      g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fillStyle='#8ade76'
      g.strokeStyle='#ffe295';g.lineWidth=16;g.stroke();g.fill()
    }
  }
  // Seed small groups along the water's edge. Sample the actual shoreline
  // so the plants stay in the shallows even around tight bends.
  const ripples=[]
  function add(kind,x,y){
    const u=round(x/T),v=round(y/T)
    const seed=groundHash(u,v,741)
    index(u*T,v*T,90,80,'details',{kind,u,v,seed})
  }
  function dress(){
    const rand=randomStream(6845)
    for(const s of reaches){
      const f=sqrt(s.k),a=s.dx*f,b=s.dy*f
      const {x,y,radius:r}=s
      if(s.id===3){
        ripples.push({x,y,a,b})
        continue
      }
      if(s.id===4||shore(x,y)<70)continue
      if(bank(x,y)<-23)riverSparkles.push([x,y,rand()*TAU,a,b])
      if(rand()<.36)continue
      const side=rand()<.5?1:-1
      const u=x-b*side*r,v=y+a*side*r
      const d=bank(u,v)
      if(abs(d)>39||distanceTo(roads,u,v)<110||docks.some(([l,t,w,h])=>
        u>l-70&&u<l+w*T+70&&v>t-80&&v<t+h*T+65))continue
      const zone=region(u,v),roll=rand()
      const stone=zone===3||zone===6||zone===4
      const kind=roll<(stone?.52:.24)?'rocks':roll<.61?'reed':roll<.88?'pads':'gravel'
      const offset=d+(kind==='pads'?42:kind==='rocks'?26:kind==='reed'?7:-9)
      const px=u+side*b*offset,py=v-side*a*offset
      if(kind==='reed'){
        prop('reeds',px,py,43+floor(rand()*23),0,side<0)
        if(rand()<.42)prop('reeds',px+a*32,py+b*32,37,0,side>0)
      }else if(kind==='pads'){
        if(!stone&&bank(px,py)<-22)add(kind,px,py)
      }else add(kind,px,py)
      // Occasional midstream stones split the current into white ripples.
      if(kind==='rocks'&&r>115&&rand()<.58){
        const rx=x-b*side*52,ry=y+a*side*52
        if(bank(rx,ry)<-42){
          add('rocks',rx,ry)
          ripples.push({x:rx,y:ry,a,b})
        }
      }
    }
    for(const [a,b] of islands){
      const z=region(a,b)
      prop(z===3?'fir':z===6?'haunted':z===4?'palm':'bush',a,b,z===3||z===6||z===4?95:54)
      prop('reeds',a+22,b+34,47)
      add('rocks',a-39,b+6)
    }
  }
  function paint(list,box){
    if(!list)return
    for(const {kind,u,v,seed} of list.details){
      const rand=randomStream(seed),snow=region(u*T,v*T)===3
      const dot=(x,y,w,h,c)=>box(u+x,v+y,w,h,c)
      function oval(x,y,w,h,c){
        for(let j=-h;j<=h;j++){
          const m=round(w*sqrt(1-(j/(h+.19))**2))
          dot(x-m,y+j,m*2+1,1,c)
        }
      }
      if(kind==='pads'){
        for(let n=0;n<5;n++){
          const x=n?floor(rand()*23)-11:0,y=n?floor(rand()*15)-7:0
          const r=n?2+floor(rand()*3):5
          if(bank((u+x)*T,(v+y)*T)>-12)continue
          oval(x,y+1,r,2,'#206282')
          oval(x,y,r,2,'#1c8769');oval(x-1,y-1,r-1,1,'#6ccd59')
          dot(x-r+1,y-2,r-1,1,'#ceec70')
          dot(x,y,r,1,'#258e8b')
          if(!n&&seed%3){
            dot(x-2,y-4,5,3,'#dc4c75');dot(x-3,y-5,2,2,'#ff9faa')
            dot(x+1,y-5,2,2,'#ffd8d4');dot(x-1,y-6,2,3,'#fff1df');dot(x-1,y-3,2,1,'#ffd56e')
          }
        }
      }else if(kind==='rocks'){
        for(let n=0;n<3;n++){
          const x=n?floor(rand()*23)-11:0,y=n?floor(rand()*12)-4:0
          const w=n?2+floor(rand()*3):5+seed%5
          const wet=bank((u+x)*T,(v+y)*T)<-5
          const h=round(w*.58)
          oval(x,y+1,w+1,2,wet?'#1e699e':'#24564f6a')
          oval(x,y-h+1,w,h,'#334663')
          oval(x,y-h,w-1,h-1,'#577783')
          oval(x-1,y-h-1,w-2,max(0,h-2),snow?'#d6efff':'#8ea99d')
          dot(x-w+2,y-h*2+1,w,1,snow?'#ffffff':'#dae3be')
          if(wet){
            dot(x-w-2,y,3,1,'#e8ffff');dot(x+w-1,y,4,1,'#bcfaff')
            dot(x-2,y+2,w,1,'#73dfea')
          }
        }
      }else{
        for(let n=0;n<14;n++){
          const x=floor(rand()*30)-15,y=floor(rand()*15)-7,w=1+floor(rand()*3)
          const d=bank((u+x)*T,(v+y)*T)
          if(abs(d)>23)continue
          dot(x,y,w+1,2,d<0?'#368ea9':'#967253')
          dot(x,y,w,1,d<0?'#8adfd6':'#ffe9a6')
        }
      }
    }
  }
  function rapids(now){
    for(const o of ripples){
      if(abs(o.x-p.x)>W||abs(o.y-p.y)>groundEnd+front)continue
      anchor(o)
      for(let i=0;i<5;i++){
        const t=(now/1250+i*.2)%1,side=(i%2?1:-1)*(18+t*17)
        const x=o.x+o.a*t*52-o.b*side,y=o.y+o.b*t*52+o.a*side
        if(!overWater(x,y))continue
        ctx.fillStyle=t<.5?'#d6fff6':'#8fe8ef'
        ctx.fillRect(x,y,12-t*9,T)
      }
    }
  }
  return {bank,chart,dress,addLake,add,paint,rapids,bins,clearance,reaches,islands}
})()
