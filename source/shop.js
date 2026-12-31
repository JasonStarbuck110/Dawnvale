  // Part of the inventory closure. Only food counts are added to the save.
  const foods=[
    ['Orchard apple',10,3,[
      '.......ggg','.....bggg','.....b.g','..rrr.brrr',
      '.rwwrrrrrrr','rwwrrrprrrrp','rwrrrrrrrrrp','rrrrrrrrrrrp',
      'rrrrrrrrrrpp','.rrrrrrrrpp','.prrrrrrppp','..ppprrppp','...pp..pp'
    ]],
    ['Honey bun',15,4,[
      '....yyyyy','..yywwoowyw','.ywwoyyyooyy','yywooywwyooyy',
      'yyooyyooyyoyy','oyoyyooyoyyyo','ooyyoyyooyyoo','.ooyyyoyyyoob',
      '.booyyyyooob','..bbooooobb','....bbbbb'
    ]],
    ['Berry tart',19,5,[
      '.....g.gg','...rrgggpp','..rwrpppvvl','.llppvrwpvlp',
      '.vvlpprrplvp','yppvrvvplvppy','oyyyppvvppyyo','booyyyyyyyoob',
      '.boyooyoooyb','.boyooyoooyb','..bbooooobb','....bbbbb'
    ]],
    ['Smoked fish',23,6,[
      '.......bb','......boo','b...bboooobb','ob.byyoyyyyob',
      'yobyyowyowyyob','.boyowyowyywkob','..booyoooyyyyo','.booboooooyyyb',
      'oob.bbyyyyybb','ob....bbbbbb','b......boob','........bb'
    ]],
    ['Spiced stew',27,7,[
      '....w..w','...w....w','....w..w','..bbbbbbbbb',
      '.byyggryyyob','byroggoyyyrgb','boryyyorggorb','llbbbbbbbbblv',
      'vllwwllllllvv','.vlwwlllllvv','.vlllllllvvv','..vvvvvvvvv','...bbbbbbb'
    ]],
    ['Plum cake',30,8,[
      '.......gg','.....pvgg','....pvvlp','...yppvpyy','..ywwppwwyy',
      '.ywwwwwwwwyy','wwwwwwwwwwwww','yywwwyywwwyyy','oyywyoyywyoyo',
      'ppppppppppppp','vvvvvvppvvvpv','yyyyyyyyyyyyy','ooooooooooooo'
    ]],
    ['Amber honey',18,5,[
      '...bbbbbbb','...byyyoyb','....bwwob','..bbwwwwobb',
      '.bwwyyyyyyob','.bwyoyyyyyob','.bwyyooooyob','.byyowwwwoob',
      '.boyyooooyob','.booooooooob','..bbbbbbbbb'
    ]]
  ].map(([name,heal,cost,pixels])=>({name,heal,cost,pixels}))
  const foodColors={r:'#ff4b4f',p:'#a82153',g:'#8ddd40',w:'#fffad5',y:'#ffd56b',o:'#e88535',
    b:'#803943',l:'#93bffd',v:'#6752b5',k:'#271c32'}
  function foodImage(food){
    if(!food.art)food.art=relicCanvas(({R})=>{
      const left=Math.floor((16-Math.max(...food.pixels.map(r=>r.length)))/2)
      const top=Math.floor((16-food.pixels.length)/2)
      food.pixels.forEach((row,y)=>[...row].forEach((c,x)=>{
        if(foodColors[c])R(x+left,y+top,1,1,foodColors[c])
      }))
    })
    return spriteTag(food.art)
  }
  const foodCount=i=>p.bag.food?.[i]||0
  function foodRows(){
    return foods.map((f,i)=>foodCount(i)?row(foodImage(f),f.name+' ×'+foodCount(i),
      'Restores '+f.heal+' HP · Shares potion cooldown',button('eat-'+i,'Eat',p.hp<stats()[1])):'').join('')
  }

  // Stall name, two recipes, two common materials (the first discounted)
  // and two local dungeon ingredients. Each supplier carries only one
  // half of a refining recipe. The rare and boss slots never enter stock.
  const townShops=[
    ['Orchard Goods',[0,1],[0,1],[0,7]],
    ['Mill & Bakery',[1,2],[2,0],[5,3]],
    ['Rose Petal Pantry',[2,5],[1,2],[10,1]],
    null, // Nightspire
    ['Harbor Market',[3,4],[1,0],[6,16]],
    ['Emberleaf Forge',[0,4],[3,2],[4,8]],
    ['Highland Outfitters',[4,1],[3,1],[12,13]],
    ['Royal Provisions',[3,5],[2,3],[9,15]]
  ]
  const roadShops=[
    ['Trail Provisions',[0,2],[0,2],[2,0]],
    ['Hunter’s Packs',[1,3],[1,2],[7,5]],
    ['Miner’s Goods',[1,4],[3,0],[8,11]],
    ['Wildwood Forage',[2,4],[2,1],[3,10]],
    ['Coastal Supplies',[3,0],[0,3],[16,6]],
    ['Caravan Kitchen',[5,1],[1,3],[14,9]],
    ['Frostbound Goods',[4,5],[3,2],[13,12]],
    ['Fireside Fare',[4,3],[2,0],[17,4]],
    ['Moonlit Market',[5,0],[0,1],[18,1]],
    ['Citadel Supplies',[5,3],[3,1],[19,15]]
  ]
  // Later caravans take different routes. Mix their supply and ingredient
  // sources deterministically so reopening the cart never rerolls prices.
  function cartStock(index){
    const route=Math.floor(index/roadShops.length)
    const pick=offset=>roadShops[(index+offset*route)%roadShops.length]
    const [name,meals]=pick(0)
    return [name,meals,pick(1)[2],pick(3)[3]]
  }
  function saleStock(){
    const stock=materials.map(([name,,price],index)=>({name,price,image:icon('material',index),stock:p.bag.stock,index}))
    return stock.concat(relicGoods()).filter(o=>o.stock[o.index]>0).map(({image,name,stock,index,price})=>({
      image,name,cost:price,tag:'×'+stock[index],info:'Sell one · In bag '+stock[index],
      lock:()=>stock[index]<=0?'Sold out':'',trade:()=>stock[index]--
    }))
  }
  function shopStock([,meals,goods,sources]){
    const stock=[]
    for(const n of [1,3]){
      const bottle=pic('potion')
      const image=n===1?bottle:'<span class="trio">'+bottle.repeat(3)+'</span>'
      stock.push({image,name:n===1?'Health potion':'Potion trio',cost:n===1?8:22,
        tag:n===3?'×3':'',info:(n===3?'3 potions · ':'')+'Restores '+potionHeal()+' HP'+(n===3?' each':''),
        lock:()=>p.pots+n>POTION_CAP?(p.pots>=POTION_CAP?'Bag full':'Needs 3 slots'):'',trade:()=>gainPotions(n)})
    }
    for(const i of meals){
      const f=foods[i]
      stock.push({image:foodImage(f),name:f.name,cost:f.cost,
        info:'Eat for '+f.heal+' HP · In bag '+foodCount(i),
        lock:()=>foodCount(i)>=5?'Limit 5':'',trade:()=>{p.bag.food??=foods.map(()=>0);p.bag.food[i]=foodCount(i)+1}})
    }
    goods.forEach((i,j)=>{
      stock.push({image:icon('material',i),name:materials[i][0],cost:[4,9,7,12][i]-(j?0:1),tag:j?'':'Deal',
        info:['Brew potions','Craft armor','Craft weapons','Forge gear'][i]+' · In bag '+p.bag.stock[i],
        lock:()=>'',trade:()=>p.bag.stock[i]++})
    })
    sources.forEach((id,index)=>{
      const site=dungeons[id].name
      stock.push({image:spriteTag(materialSprite(id,index)),name:ingredientName(id,index),cost:index?9:7,
        tag:p.visits[id]?'':'Visit',info:p.visits[id]?'Relics · In bag '+(p.relics.items[id]?.stock[index]||0):'Visit '+site+' first',
        lock:()=>p.visits[id]?'':'Locked',trade:()=>takeRelics({id,rolls:[[index,1]]})})
    })
    for(const slot of [0,1]){
      const owns=()=>p.bag.owned[slot].includes(1)
      stock.push({image:itemIcon(slot,1),weapon:!slot,name:gear(slot,1),cost:slot?85:90,
        tag:owns()?'Owned':p.l<5?'Lv 5':'',info:bonus(slot,1)+' · '+(owns()?'Owned':p.l<5?'Requires Lv 5':'Equips if stronger'),
        lock:()=>owns()?'Owned':p.l<5?'Lv 5':'',trade:()=>{
          p.bag.owned[slot].push(1)
          if(p.gear[slot]<1)p.gear[slot]=1
          applyGear()
        }})
    }
    return stock
  }

  function shop(trader=false,tab='buy',message='',scroll=0,selection=0){
    if(!atMerchant(trader))return
    const seller=inside
    let stall=trader?cartStock(traders.indexOf(trader)):townShops[seller.i]
    if(!trader&&seller.i===1&&townStories.done(5)){
      const [name,meals,goods,sources]=stall
      stall=[name,[...meals,6],goods,sources]
    }
    if(!stall)return
    const title=trader?trader.name+'’s Cart':towns[seller.i][2]+' Shop'
    const selling=tab==='sell',verb=selling?'Sell':'Buy'
    const offers=selling?saleStock():shopStock(stall)
    const coin=pic('coin')
    const cards=offers.map(({image,name,cost,tag,weapon},i)=>
      '<button class="ware'+(weapon?' weapon':'')+'" data-item="'+i+'" aria-label="'+name+', '+cost+' gold">'+
      (tag?'<span class="stamp'+(tag==='Deal'?' deal':'')+'">'+tag+'</span>':'')+
      image+'<span class="ware-name">'+name+'</span><span class="price">'+coin+cost+'</span></button>'
    ).join('')
    const merchant=trader?spriteTag(people.trader(trader,0)):spriteTag(seller.host)
    show(title,
      '<div class="awning"></div><div class="counter">'+merchant+'<div class="sign"><span>'+stall[0]+'</span></div>'+
      '<div class="till"><span>'+coin+p.gold+'</span><span>'+pic('potion')+p.pots+'/'+POTION_CAP+'</span></div>'+
      '<button data-tab="back" aria-label="Close shop">×</button></div>'+
      '<div class="market-nav"><button data-tab="buy" aria-pressed="'+!selling+'">Buy</button>'+
      '<button data-tab="sell" aria-pressed="'+selling+'">Sell</button>'+
      '<button data-tab="inventory">'+pic('bag')+'Inventory</button></div>'+
      '<div class="shelves">'+(cards||'<div class="bare">No materials to sell yet.<br>Collect loot from enemies first.</div>')+'</div>'+
      '<div class="receipt"><div role="status"></div><button class="gold"></button></div>','')
    panel.className='market'
    panel.querySelector('.sign').prepend(panel.querySelector('h1'))
    const list=panel.querySelector('.shelves'),status=panel.querySelector('[role=status]')
    const confirm=panel.querySelector('.receipt button')
    function select(i,feedback=''){
      selection=i
      const offer=offers[i]
      for(const card of list.children)card.setAttribute('aria-pressed',String(+card.dataset.item===i))
      const lock=offer&&(offer.lock()||(!selling&&p.gold<offer.cost?'Need '+(offer.cost-p.gold)+' gold':''))
      status.innerHTML='<strong>'+(feedback||offer?.name||'Sell materials')+'</strong>'+
        (offer?.info||(offers.length?'Choose another item.':'Equipment stays in your bag.'))
      confirm.hidden=!offer
      confirm.disabled=!offer||!!lock
      confirm.innerHTML=offer?(lock||verb+' '+coin+offer.cost):''
    }
    select(Math.min(selection,offers.length-1),message)
    list.scrollTop=scroll
    list.onclick=e=>{
      const card=e.target.closest('[data-item]')
      if(card)select(+card.dataset.item)
    }
    panel.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{
      const next=b.dataset.tab
      if(next==='back')return resume()
      if(next==='inventory')return inventory()
      shop(trader,next)
    })
    confirm.onclick=()=>{
      if(!atMerchant(trader)||inside!==seller)return resume()
      const o=offers[selection]
      if(!o||o.lock()||(!selling&&p.gold<o.cost))return
      o.trade()
      sound.fx('coin')
      p.gold+=selling?o.cost:-o.cost
      save()
      const feedback=(selling?'Sold ':'Bought ')+o.name
      shop(trader,tab,feedback,list.scrollTop,selling&&o.lock()?-1:selection)
    }
  }
