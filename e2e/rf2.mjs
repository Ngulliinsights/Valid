import { launch, newPage, click, audit, sleep, URL, finish } from './lib.mjs'
const b = await launch()
const named = { gaslighting: 3, 'love-bombing': 1, darvo: 1, contempt: 2, repair: 1, 'economic-control': 1 }
async function playCase(p, tag, title, flags, move, name) {
  await click(p, title, { wait: 500 })
  await audit(p, `${tag}-${name}-intro`)
  await click(p, 'open the file')
  for (let i = 0; i < 3; i++) {
    if (i === 0) await audit(p, `${tag}-${name}-beat`)
    await click(p, flags[i] + ' flag.', { wait: 500 })
    await audit(p, `${tag}-${name}-beatreveal${i}`)
    await click(p, i === 2 ? 'zoom out' : 'next moment')
  }
  await audit(p, `${tag}-${name}-zoom`)
  await click(p, 'choose your move'); await audit(p, `${tag}-${name}-move`)
  await click(p, move, { wait: 700 }); await audit(p, `${tag}-${name}-movereveal`)
  await click(p, 'another case')
}
for (const [tag, w, h] of [['d', 1280, 800], ['m', 390, 844]]) {
  const p = await newPage(b, w, h)
  await p.evaluateOnNewDocument((named) => localStorage.setItem('valid_redflags_v1', JSON.stringify({ v: 1, seen: [], named, games: 3, cases: { sunday: 7 } })), named)
  await p.goto(URL + '#redflags', { waitUntil: 'networkidle0' }); await sleep(900)
  await audit(p, `${tag}-c00-setup-quick`)
  await p.evaluate(() => [...document.querySelectorAll('label.rf-mode')][1].click()); await sleep(300)
  await audit(p, `${tag}-c01-setup-cases`)
  await click(p, 'choose a case'); await audit(p, `${tag}-c02-caselist`)
  await playCase(p, tag, 'the whirlwind', ['yellow', 'red', 'red'], 'sit amani down', 'whirl')   // risky -> red flood
  await playCase(p, tag, 'sunday lunch', ['green', 'green', 'red'], 'call your mother', 'sunday') // strong -> green flood, mixed reading
  await playCase(p, tag, 'moving deadline', ['green', 'yellow', 'red'], 'go to hr now', 'deadline') // workable -> yellow flood
  await click(p, 'back', { exact: true })
  await click(p, 'evidence'); await audit(p, `${tag}-c03-sources`); await click(p, 'back', { exact: true })
  await click(p, 'pattern dex'); await audit(p, `${tag}-c04-dex-evidence`)
  await p.close()
}
await finish(b)
