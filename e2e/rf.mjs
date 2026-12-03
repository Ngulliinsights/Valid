import { launch, newPage, click, typeIn, audit, sleep, URL, finish } from './lib.mjs'
const b = await launch()
const flagsSeen = new Set()
const cycle = ['red', 'yellow', 'green']
async function playCards(p, tag, total, multi, name) {
  for (let i = 0; i < total; i++) {
    if (multi) await click(p, 'show me')
    if (i === 0) await audit(p, `${tag}-${name}-flag`)
    await click(p, cycle[i % 3] + ' flag.', { wait: 400 })
    if (i === 0) await audit(p, `${tag}-${name}-name`)
    await p.evaluate(() => document.querySelector('.rf-opt')?.click()); await sleep(600)
    const f = await p.evaluate(() => document.querySelector('.rf')?.getAttribute('data-flag'))
    if (f && !flagsSeen.has(f + tag)) { flagsSeen.add(f + tag); await audit(p, `${tag}-${name}-reveal-${f}`) }
    await click(p, i === total - 1 ? 'see the score' : 'next card', { wait: 400 })
  }
}
for (const [tag, w, h] of [['d', 1280, 800], ['m', 320, 844]]) {
  const p = await newPage(b, w, h)
  await p.goto(URL, { waitUntil: 'networkidle0' }); await audit(p, `${tag}-r00-chooser`)
  await click(p, 'flag some flags', { wait: 900 }); await audit(p, `${tag}-r01-setup`)
  await click(p, 'support'); await audit(p, `${tag}-r02-support`); await p.keyboard.press('Escape'); await sleep(300)
  await click(p, 'pattern dex'); await audit(p, `${tag}-r03-dex-empty`); await click(p, 'back', { exact: true })
  await click(p, 'add a player')
  const ins = await p.$$('input[id^=rf-name-]'); await ins[0].type('AnnVeryLongUnbrokenName'); await ins[1].type('Bo')
  await p.evaluate(() => document.querySelector('input[type=checkbox]').click())   // no timer
  await click(p, 'deal the flags'); await audit(p, `${tag}-r04-handoff`)
  await playCards(p, tag, 8, true, 'r05')
  await audit(p, `${tag}-r06-results`)
  await click(p, 'pattern dex'); await audit(p, `${tag}-r07-dex-unlocked`); await click(p, 'back', { exact: true })
  await p.close()
}
// timed solo: let the fuse run out
{
  const p = await newPage(b, 390, 844)
  await p.goto(URL + '#redflags', { waitUntil: 'networkidle0' }); await sleep(900)
  await click(p, 'deal the flags'); await audit(p, 'timed-flag-with-fuse')
  await sleep(12500)
  const txt = await p.evaluate(() => document.body.innerText)
  console.log('timeout reveal shows "ran out of time":', /ran out of time/i.test(txt), '| naming skipped:', /naming round skipped/i.test(txt))
  await audit(p, 'timed-timeout-reveal'); await p.close()
}
await finish(b)
