// Plays the whole game without a screen: node test.mjs
import fs from 'node:fs'
import assert from 'node:assert'
const js = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8').match(/<script>([\s\S]*)<\/script>/)[1]
function fresh() {
  const w = {}, doc = { getElementById: () => ({ getContext: () => ({}) }), addEventListener() {} }
  new Function('window', 'document', 'addEventListener', 'requestAnimationFrame', js)(w, doc, () => {}, () => {})
  return w.game
}
function play(every, limit) { // press every N seconds until one full loop
  const g = fresh(), at = {}; let next = 0
  for (let t = 0; t < limit; t += 1 / 60) {
    if (t >= next) { g.press(); next = t + every }
    g.step(1 / 60); const s = g.s; at[s.lv] ??= Math.round(t); if (s.loops) return { t: Math.round(t), at }
  }
  return { stuck: g.s }
}
for (const [name, every] of [['mashing', 0.12], ['steady', 1], ['slow', 3.1]]) {
  const r = play(every, 3600); console.log(name, JSON.stringify(r)); assert(r.t, name + ' never finished')
}
const g = fresh(); g.press(); for (let i = 0; i < 60 * 1800; i++) g.step(1 / 60)
assert.equal(g.s.lv, 0); console.log('idle 30 min ok', JSON.stringify(g.s))
