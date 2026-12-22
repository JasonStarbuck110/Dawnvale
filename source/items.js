// The pack, workshop and ground renderer all use the same pixel art.
const spriteTags=new WeakMap()
function spriteTag(canvas){
  if(!spriteTags.has(canvas))spriteTags.set(canvas,'<img alt="" src="'+canvas.toDataURL()+'">')
  return spriteTags.get(canvas)
}

// Rows follow each dungeon's material slots in the relic catalog.
const materialStyles=[
  ['whisker:e2c298','vial:86dc51','fang:f9ae27','scale:34d9ae'],
  ['bone:ebd7b7','dust:7fc6ff','bar:b8ccf3','flame:50c5ff'],
  ['cloth:c38152','coil:e6bc88','bar:ecac41','fang:efdbb2'],
  ['jelly:68dc4a','vial:5cc4fa','jelly:b882fb','jelly:f8af26'],
  ['fang:f36832','thread:fba16b','eye:ff5028','fang:fca936'],
  ['wax:f5bd35','fang:a99256','gem:ef8d22','vial:ffa825'],
  ['shell:ff7650','vial:94dfff','pearl:ffd6da','vial:6352a9'],
  ['pelt:988d90','seed:a2d63f','antler:ffc844','log:ca7135'],
  ['shard:99adc8','dust:e5ccff','gem:ad62f6','geode:b172ff'],
  ['coil:9861ce','shard:f9b743','bar:44c2d6','pearl:51dbe8'],
  ['pelt:ef803e','thread:eed5ff','clover:40db83','petal:ff93cd'],
  ['cog:ef9d43','coil:ff814b','coil:61ccef','heart:f0a528'],
  ['pelt:b5def2','feather:c6f1ff','fang:a1c3df','shard:59d9ff'],
  ['wool:f0e0fd','feather:7975ea','feather:f7bd43','scale:a398ff'],
  ['shell:e8bc65','vial:b8ee36','gem:f93255','scarab:ffb427'],
  ['cloth:efd6a5','dust:f9d248','shard:aa8dfa','pearl:bc96ff'],
  ['coil:c6b597','dust:625979','seal:55dacc','seal:8a61c9'],
  ['fang:99a5b1','dust:f46122','scale:ff6726','geode:f74923'],
  ['thread:d54edb','tear:8843d9','cloth:a354ce','gem:5277ee'],
  ['chain:97a3c9','dust:e83c54','blade:f8cc61','heart:ef244f']
]
// h highlight, l light, m midtone, s shadow, d deep shade, g gold trim.
const materialPixels={
  whisker:['l    l    l',' l   h   l',' hl  l  hl','  m  m  l','  sl m lm','   m m m','   slmls','    ggg','    sgs','   m m m','  s  s  s'],
  vial:['   gggg','   sssg','   l sm','   l sm','  hl  sm',' l    lsm',' lmmmmlsm','hhlmmlmmss','hlmmmmmssd','lmmmmssssd',' smmsssssd','  sddddd'],
  fang:['   lllmmss','  hhlmmmssd','  hllmmmssd','   llmmsssd','    lmmsdd','    lmmsdd','   hlmssd','   lmssd','  lmssd',' lmssd','lms'],
  scale:['     h','   hhlml',' hhlllmmms','hlllmmmsssd','hllmmssmmmd','llmssmlllms',' lmmlhlmms',' slhlmmssd','  smmmmss','   ssssd','     d'],
  bone:['       hl','      hlls','      lmmhl','     lmmmls','    lmmsss','   lmms',' hlmms','hllms','slmml',' ssll','   s'],
  dust:['      h','  l   l  m','    m','        l',' h   lhl','   hllmm m','  llmlmmlms',' lmlmssmmss','lmssmsmmsssd',' sssssssssd'],
  bar:['    hllllll','   hlllllmm','  hlllllmmm',' hlllllmmss','hlllllmmss','lmmmmsmss','lmmmmsss','msssssd'],
  flame:['      l','     lm','    llm  l','  m lmm ll',' lmlmms lm',' lmmsmmlms','lmsmlmmmsm','lmmlllmmsm','smllhlmmss',' smmllmss','  ssmssd','    dd'],
  cloth:['  hllllllms','  lmmmshhls','  lmmlmssms',' hlmmlsmms',' llmmlmmss',' lmlmlmsms',' hlmmlmmss',' lmhlmmsms','llmmlmsmms','lmmsmmsms','s  s ss s'],
  coil:['   hllllm','  hlmmssms',' lms    sms','hlm hllm ms','lm hlmsmsms','lm lm  ssms','lm lm  lmms','sm smmlmms',' sm  sss   m','  smmmmmmmm','    ssssss'],
  jelly:['    hllm','  hllllmm',' hhllmmmms',' hlmmmmmms',' lmlmmmmsms','lmmlmmsmmms','lmmmssmmmmsd',' smmmmmmssd','  sssssssd'],
  eye:['   ssssss',' ssmmlmmmss','smmlhlmmmmss','smlldddmmmss','smlldddmmssd','smmlldmmsmsd',' ssmmmmsssd','   sssssd'],
  wax:['  hllll',' hlmmmml',' lmmsssmlml',' slmlmlmhmls','  shllllmsms',' hlmmmmmlms',' lmmmssmms',' smmmssmsd','  ssssssd'],
  gem:['  hllllllm',' hhlmmmmmls','hllmmmmmmlls','lllhlllllmms',' mlmmmmlmss',' slmmmmlmsd','  smmmmlsd','   smmmsd','    smsd','     ss'],
  shell:['    llmm','  hlmlmlms',' hlmlmlmlms','hlmlmlmlmlms','llmlmlmlmmss','smlmlmlmssms',' slmlmlmsss','  smlllssd','   lmmmm','  smssssm'],
  pearl:['   llll','  lhhlmm',' lhhlmmms','lhhlmmmmms','llmmmmmmms','lmmmmmmsss',' mmmmmssl','  sssssl','   sssd'],
  pelt:['hl        lm','llm      lms',' lhlmmmmmls','  lllmmmsd','  hlmlmmsd','  lmmlmmsd',' lmmlmmmms','hllmmmmmmsm','lmsmsmmssms','ms  sss  sd','     s'],
  seed:['     lm hllm','     lmllms','      lms','   hllms','  hhlmmms','  llmmssm',' hlmmssms',' lmsssmm',' smmmss',' ssss'],
  antler:['         l','     h  hl','     l  lm',' l   lmlm',' lm  sml',' lml lms','  lllms  l','   lmmslls','    lmms','    lms','   lms','   ss'],
  log:['      ssss','    sllhlms','  sllmmssls',' sllmmssmsd','glllssmmsd','ggggmssmd','gssggmsd','gsgsgsd','ggsggd',' sssd'],
  shard:['       h','      hll','    hhllm','   hlllmm','  hhlmlms','  lllmmss',' llmmmlss',' llmmmls',' lhmmlss','lmmsms','msss','ss'],
  geode:['   sssss','  sdlllmd',' sdlmmmsmd','sdllhlmmmsd','sdmlmlmsssd','sdlmlhlmmsd',' sdlmmmssd','  sddssdd','    ddd'],
  clover:['  hl  hl',' lhmlhlms',' lmmllmms','  smmlss','  lhlmlm',' hllmmmls',' lmsmlmss','  ss mss','     m','    lm','    s'],
  petal:['        hll','      hllmm','    hlllmlm','   hlllmmms','  hllmmmms','  llmmmlms',' llmmllms',' lmlmlms',' mlmss',' lms',' s'],
  cog:['    ll',' l lllm l','hlmmmmmlls',' lmsddsms','llms  smms','lmms  smms',' smmssmms','mlmmmmmsss',' s smms s','    ss'],
  heart:['  lll  llm',' hlllmlmlms','hhllmmmmmmss','hlmmmmmmmmss','lmmmlmlmmssd',' smmmmmmmss','  smmmmmss','   ssmmss','    ssss','     ss'],
  feather:['        lhl','      hllms','    hlhlmss','    llmlms','  hllmlm','   llmlmss',' hllmlmss',' lmlmlms',' lmlms',' lms','lm','s'],
  wool:['   hlll',' hlhllmm','hllllmmllm','lllmmlhllms',' mlhllllmms','hlhllmmssms','lllmmlmlms',' ssmmlmss','   ssss'],
  scarab:['l   gg   l',' l gggg l',' lssssssl',' hllsmlms','hlmlsmmmss',' lmmsmmss','llmmsmmssl',' smmsmmss',' lsmssmsl',' m ssss m','s        s'],
  seal:['   llll','  hlmmml',' hlmssmml','hlmsllmsms','lmslllmmsm','lmmslmmsms',' smmsmsms','  smmmss','   ssss'],
  thread:[' hhhhhhh',' ggggggg','  mlmls',' hllmlms',' hlmlmms',' lmlmmss',' llmlmms',' lmmlmss','  mmmss',' ggggggg',' sssssss'],
  tear:['     l','    hl','    llm','   hlmm','   lmmms','  lhllmms',' hllmmmms',' hlmmmmms',' lmmmmsss','  mmssss','   ssss'],
  chain:['      hllm','     hl  ms','     lm  ss','    lhllms','   hl sss','   lm  ms','  hllmms',' hl sss',' lm  ms','  mmms'],
  blade:['       hll','      hlms','     hlms','    hlms','  m hlms','  gm ms','   ggg','   sggg','  gs   g',' gs','gg']
}
const materialCache=new Map()
function materialSprite(id,index){
  const style=materialStyles[id][index]
  if(!materialCache.has(style)){
    const [shape,hex]=style.split(':'),rows=materialPixels[shape]
    const k=ramp('#'+hex),palette={h:k.hi,l:k.lt,m:k.md,s:k.sh,d:k.dk,g:'#f6b34b'}
    const x0=Math.floor((16-Math.max(...rows.map(row=>row.length)))/2)
    const y0=Math.floor((16-rows.length)/2)
    materialCache.set(style,relicCanvas(({R})=>{
      rows.forEach((row,y)=>[...row].forEach((pixel,x)=>{
        if(palette[pixel])R(x0+x,y0+y,1,1,palette[pixel])
      }))
    }))
  }
  return materialCache.get(style)
}
