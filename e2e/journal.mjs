import { launch, newPage, click, audit, sleep, URL, finish } from './lib.mjs'
const b = await launch()
const mk = (id, at, i, c) => ({ id, at, scenarioId: 'friend-anxiety', pathway: 'friend', coins: [], players: [{ playerId: 'p0', name: 'Ann', instinct: 'x', hint: 'partial', selfType: 'partial', instinctChecks: ['emotion','validate','nofix','curious','norescue'].slice(0,i), reflection: '', commitment: 'Ask what they need first', commitChecks: ['emotion','validate','nofix','curious','norescue'].slice(0,c) }] })
const day = 864e5, now = Date.now()
const j = { v: 1, rounds: [mk('a', now - 3*day, 1, 3), mk('b', now - 2*day, 2, 4), mk('c', now - day, 3, 5)], commitments: [{ id: 'a-0', roundId: 'a', playerName: 'Ann', scenarioId: 'friend-anxiety', text: 'Ask what they need first', status: 'tried', at: now }], review: { 'friend-anxiety': { box: 1, due: now + 2*day } } }
for (const [tag, w, h] of [['d', 1280, 800], ['m', 390, 844]]) {
  const p = await newPage(b, w, h)
  await p.evaluateOnNewDocument((j) => localStorage.setItem('valid_social_journal_v1', JSON.stringify(j)), j)
  await p.goto(URL + '#social', { waitUntil: 'networkidle0' }); await sleep(800)
  await click(p, 'journal'); await audit(p, `${tag}-journal-seeded`); await p.close()
}
await finish(b)
