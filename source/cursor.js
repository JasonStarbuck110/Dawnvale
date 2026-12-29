// Native PNG cursors track the mouse between game frames. Their hotspots
// are in image pixels, independent of canvas scaling and camera projection.
const gameCursor=(()=>{
  const key='dawnvale.cursor'
  const arrow=[
    '##',
    '#w##',
    '#www##',
    '.#wwww##',
    '.#wwllww##',
    '..#wlgglww##',
    '..#wlgggglww##',
    '...#wlggggglww##',
    '...#wlgggggggaww##',
    '....#wlggggaaaaaa#',
    '....#wlgga########',
    '.....#wlga#wa#',
    '.....#wlga#gwg#',
    '......#wga##gwg#',
    '......#wga#.#gwg#',
    '.......#wa#..#ga##',
    '.......#wa#...##wc#',
    '........#a#....#cb#',
    '........###.....##'
  ]
  const hand=[
    '.......##',
    '....###ww#.##',
    '...#ww#wl##ww#',
    '...#wl#wl#wl#',
    '...#wl#wl#wl#.##',
    '....#l#ll#ll##ww#',
    '.##.#llllllllwl#',
    '#ww##lllllllll#',
    '#wlwllllllllll#',
    '.#wlllllllllla#',
    '..#wllllllllla#',
    '...#wllllllla#',
    '....#wlllllaa#',
    '.....########',
    '.....#ggwcgg#',
    '.....#aagbaa#',
    '.....########'
  ]
  const fist=[
    '','','','','',
    '.....##.##.##',
    '....#ww#ww#ww###',
    '....#wl#wl#wl#ww#',
    '..###ll#ll#ll#ll#',
    '.#www########la#',
    '.#lllwllallllla#',
    '..#lllllalllla#',
    '...#wllllllla#',
    '....#wllllaa#',
    '....#########',
    '....#gggwcgg#',
    '....#aaagbaa#',
    '....#########'
  ]
  const gold={'#':'#151127',w:'#ffffff',l:'#fffaab',g:'#ffce37',a:'#d66c20',c:'#46feff',b:'#1876da'}
  const blue={...gold,l:'#bfffff',g:'#27ebff',a:'#2383da',c:'#ffda39',b:'#e57725'}
  const glove={...gold,l:'#fff0cb',a:'#c48659'}
  let mode='Normal'
  const modes=['Normal','Large','System']
  function apply(name){
    mode=modes.includes(name)?name:'Normal'
    const scale=mode==='Large'?3:2
    function set(kind,rows,palette,x,y){
      const style=document.documentElement.style
      if(mode==='System'){
        style.removeProperty('--cursor-'+kind)
        return
      }
      const sprite=document.createElement('canvas')
      sprite.width=sprite.height=20*scale
      const g=sprite.getContext('2d')
      // Seal the diagonal gaps in the dark silhouette at either scale.
      g.fillStyle=palette['#']
      rows.forEach((row,j)=>[...row].forEach((pixel,i)=>{
        if(pixel!=='.'&&pixel!=='#')g.fillRect((i-1)*scale,(j-1)*scale,3*scale,3*scale)
      }))
      rows.forEach((row,j)=>[...row].forEach((pixel,i)=>{
        if(pixel==='.'||pixel==='#')return
        g.fillStyle=palette[pixel]
        g.fillRect(i*scale,j*scale,scale,scale)
      }))
      style.setProperty('--cursor-'+kind,'url('+sprite.toDataURL()+') '+(x*scale+1)+' '+(y*scale+1)+', '+kind)
    }
    try{
      set('default',arrow,gold,0,0)
      set('pointer',arrow,blue,0,0)
      set('grab',hand,glove,9,10)
      set('grabbing',fist,glove,9,10)
    }catch{
      // Some private browsing configurations block canvas export.
      if(mode!=='System')apply('System')
    }
  }
  function init(){
    if(!document.documentElement)return
    let saved
    try{saved=localStorage.getItem(key)}catch{}
    apply(saved)
  }
  function choose(button){
    apply(button.value)
    try{localStorage.setItem(key,mode)}catch{}
    for(const b of button.parentElement.querySelectorAll('button'))
      b.setAttribute('aria-pressed',b.value===mode)
  }
  function controls(){
    return '<fieldset class="camera cursor-options"><legend>Mouse cursor</legend>'+
      modes.map(m=>'<button value="'+m+'" aria-pressed="'+(mode===m)+'" onclick="gameCursor.choose(this)">'+m+'</button>').join('')+
      '</fieldset>'
  }
  return {init,choose,controls}
})()
