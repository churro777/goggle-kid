// Plays the whole game without a screen: node test.mjs
import fs from 'node:fs'
import assert from 'node:assert'
const js = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8').match(/<script>([\s\S]*)<\/script>/)[1]
function fresh() {
  const w = {}, doc = { getElementById: () => ({ getContext: () => ({}) }), addEventListener() {} }
  new Function('window', 'document', 'addEventListener', 'requestAnimationFrame', js)(w, doc, () => {}, () => {})
  return w.game
}
// Seeded Math.random, so a failing run can be repeated.
const seed = n => { Math.random = () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
function play(n, every, limit) { // press every N seconds until one full loop
  seed(n); const g = fresh(), first = g.s.order, team = g.s.team; let next = 0, plan
  for (let t = 0; t < limit; t += 1 / 60) {
    if (t >= next) { g.press(); next = t + every }
    g.step(1 / 60); plan ??= g.s.mode == 'travel' ? g.s.plan : undefined
    if (g.s.loops) { for (let k = 0; k < 6; k++) assert.notEqual(g.s.team[k], team[k], 'villain repeated in the next run') }
    if (g.s.loops) return { team, t: Math.round(t), order: first, plan }
  }
  assert.fail(`seed ${n}, every ${every}s: stuck at ${JSON.stringify(g.s)}`)
}
const plans = new Set(), orders = new Set(), teams = new Set(), seen = new Set()
for (const [name, every] of [['mashing', 0.12], ['steady', 1], ['slow', 3.1]]) {
  const runs = Array.from({ length: 40 }, (_, n) => play(n, every, 3600)), ts = runs.map(r => r.t).sort((a, b) => a - b)
  runs.forEach(r => { plans.add(r.plan); orders.add(r.order); teams.add(r.team); [...r.team].forEach((w, k) => seen.add(k + w)) })
  console.log(name, `40 random runs, all finish: ${ts[0]}s to ${ts[39]}s, middle ${ts[20]}s`)
}
console.log(plans.size, 'different first levels,', orders.size, 'different level orders'); assert(plans.size > 30 && orders.size > 20)
console.log(teams.size, 'different teams,', seen.size, 'of 20 villains met'); assert.equal(seen.size, 20)
seed(1); const g = fresh(); g.press(); for (let i = 0; i < 60 * 1800; i++) g.step(1 / 60)
assert.equal(g.s.stage, 0); assert.equal(g.s.plan.length < 40, true); console.log('idle 30 min ok')
