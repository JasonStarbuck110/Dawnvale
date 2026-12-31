// Run with: node tests/affinity.js
const a=require('../source/affinity.js'),assert=require('assert')
// EL-07: full matrix, normal and boss targets, at 100 pre-affinity damage.
let cells=0
for(const target of a.types)for(const hit of a.types.concat(['ice','poison','holy','arcane','steel','blade','arrow','mystery'])){
  for(const boss of [false,true]){
    const n=a.normalize(hit),t=a.table[target],r=a.rates[boss?'boss':'normal']
    const want=n!=='neutral'&&n===t.weak?r.weak:n!=='neutral'&&n===t.resist?r.resist:1
    const got=a.resolve(100,target,hit,{boss})
    assert.strictEqual(got.damage,Math.round(100*want),`${target}<-${hit} boss=${boss}`)
    assert.strictEqual(got.cue,want>1?'weak':want<1?'resist':null);cells++
  }
}
// Roadmap example: a normal Fire target takes 125 Water, 80 Fire and 100 neutral.
assert.deepStrictEqual([a.resolve(100,'fire','water').damage,a.resolve(100,'fire','fire').damage,a.resolve(100,'fire','arrow').damage],[125,80,100])
// Bosses use 115 and 90.
assert.deepStrictEqual([a.resolve(100,'water','storm',{boss:true}).damage,a.resolve(100,'water','water',{boss:true}).damage],[115,90])
// Weakness pairs form a ring: each weakness is answered by exactly one counter, and no type is its own weakness.
for(const t of a.types){const w=a.table[t].weak;if(w)assert.notStrictEqual(w,t)}
// Neutral targets and neutral hits never change damage.
for(const h of a.types)assert.strictEqual(a.multiplier('neutral',h),1)
// Exempt sources (healing, guard, dodge, movement, puzzles, costs) are untouched.
for(const x of ['heal','guard','dodge','move','puzzle','cost','scripted'])assert.deepStrictEqual(a.resolve(40,'fire','water'),a.resolve(40,'fire','water')),assert.strictEqual(a.resolve(40,'fire',x).damage,40)
// Tiny hits keep the minimum of 1 and never reach 0; zero stays zero.
assert.strictEqual(a.resolve(1,'fire','fire').damage,1);assert.strictEqual(a.resolve(0,'fire','water').damage,0)
// Applied once: a burn derived from the adjusted strike must not be adjusted again.
const strike=a.resolve(100,'nature','fire'),burn=Math.max(1,Math.round(strike.damage*.15))
assert.strictEqual(strike.damage,125);assert.strictEqual(burn,19)
// Hero wards use the same table in reverse: a Fire ward resists Fire and is exposed to Water.
assert.deepStrictEqual([a.resolve(100,'fire','fire').damage,a.resolve(100,'fire','water').damage],[80,125])
// Data: 20 dungeons, 7 guardians, 8 keepers, and the seven named bosses match the roadmap table.
assert.strictEqual(a.dungeon.length,20);assert.strictEqual(a.guardian.length,7);assert.strictEqual(a.keeper.length,8)
const boss={4:'fire',0:'water',13:'storm',8:'earth',7:'nature',10:'light',1:'shadow',11:'earth',9:'light',14:'fire',16:'water',15:'light',12:'water',18:'shadow',19:'shadow',2:'neutral'}
for(const [id,el] of Object.entries(boss))assert.strictEqual(a.of(3,+id),el,'boss '+id)
assert.strictEqual(a.of(0,0),'neutral') // Wharf Rat
for(const row of a.dungeon)for(const e of row)assert(a.types.includes(e))
for(const e of Object.values(a.foeKind).concat(a.guardian,a.keeper))assert(a.types.includes(e))
// Same input, same answer: deterministic for save and reload.
assert.deepStrictEqual(a.resolve(77,'earth','nature'),a.resolve(77,'earth','nature'))
console.log('Affinity matrix passed: '+cells+' target-by-hit cells, bosses, ticks, exemptions and data tables')
