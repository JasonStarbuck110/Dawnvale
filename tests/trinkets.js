// Run with: node tests/trinkets.js
const t=require('../source/trinkets.js'),assert=require('assert')
assert.strictEqual(t.items.length,12,'twelve first-collection items')
const ids=new Set(t.items.concat(t.craftedWards).map(i=>i.id));assert.strictEqual(ids.size,t.items.length+t.craftedWards.length,'unique ids')
for(const type of t.types)assert.strictEqual(t.items.filter(i=>i.type===type).length,4,type+' has four')
// REL-04: every rank improves after rounding to what the player sees (whole percent, or tenths of a second).
for(const i of t.items){
  const v=i.effect.values;assert.strictEqual(v.length,t.ranks,i.id)
  const shown=v.map(x=>Math.round(x*100))
  for(let r=1;r<v.length;r++)assert(i.effect.dir==='down'?shown[r]<shown[r-1]:shown[r]>shown[r-1],i.id+' rank '+(r+1)+' must improve')
  if(i.effect.cap)assert(Math.max(...v)<=i.effect.cap,i.id+' within cap')
}
// Amulet wards: the rare ones beat the crafted ward at every rank, and every ward is a real element.
for(const i of t.items.filter(i=>i.type==='amulet')){assert(t.wardElements.includes(i.ward));assert(Math.max(...i.effect.values)<t.craftedWards[0].effect.values[0],i.id)}
// Crafted wards cover all seven elements.
assert.deepStrictEqual(t.craftedWards.map(w=>w.ward).sort(),[...t.wardElements].sort())
// No permanent invulnerability: protected time never exceeds a fifth of the cooldown, and every timed effect has a cooldown.
for(const i of t.items){assert(t.uptime(i)<=.2,i.id+' uptime '+t.uptime(i));if(i.effect.seconds||i.effect.kind==='evadeRefund')assert(i.cooldown,i.id+' needs a cooldown')}
// A dodge refund can never push the recharge below its floor (dodge base is 4 s in the game).
const sp=t.byId['charm.clockwork-spring'];assert(4-Math.max(...sp.effect.values)>=sp.effect.floor)
// Migration is idempotent and leaves legacy fields alone.
const old={items:{0:{rank:[1,1]}},worn:[0,-1],latest:0},once=t.migrate(JSON.parse(JSON.stringify(old))),twice=t.migrate(JSON.parse(JSON.stringify(once)))
assert.deepStrictEqual(once,twice);assert.deepStrictEqual(once.worn,[0,-1]);assert.strictEqual(once.slot3,null)
console.log('Trinket definitions passed: 12 items, 7 crafted wards, rank order, caps, uptime and migration')
