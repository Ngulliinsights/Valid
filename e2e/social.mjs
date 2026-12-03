import { launch, newPage, click, typeIn, audit, sleep, URL, finish } from './lib.mjs'

const b = await launch()
const log = (...a) => console.log(...a)

async function checkbox(p, label, idx) {
  const ok = await p.evaluate((label, idx) => {
    const labs = [...document.querySelectorAll('label')].filter((l) => l.textContent.toLowerCase().includes(label.toLowerCase()))
    const inp = labs[idx]?.querySelector('input'); if (!inp) return false; inp.click(); return true
  }, label, idx)
  if (!ok) throw new Error('no checkbox ' + label + idx)
}

async function round(p, tag, pathway, players, instincts, { auditAll = false, audits = {} } = {}) {
  await click(p, pathway)
  if (auditAll || audits.p1) await audit(p, `${tag}-p1-handoff-or-write`)
  for (let i = 0; i < players; i++) {
    if (players > 1) await click(p, 'show me')
    if (auditAll && i === 0) await audit(p, `${tag}-p1-write`)
    await typeIn(p, '#instinct', instincts[i])
    await click(p, 'lock in')
  }
  if (auditAll) await audit(p, `${tag}-p2-blind`)
  await click(p, 'reveal labels', { wait: 700 })
  if (players > 1) await click(p, 'show what i wrote')
  if (auditAll) await audit(p, `${tag}-p2-revealed`)
  await click(p, 'make it personal')
  for (let i = 0; i < players; i++) {
    await checkbox(p, 'Named the feeling', 0); await checkbox(p, 'Named the feeling', 1); await checkbox(p, 'Said the feeling makes sense', 1)
    await typeIn(p, '#commit', 'Name the feeling first and ask what they need')
    await typeIn(p, '#reflect', 'I wanted to fix it because I was uncomfortable.')
    if (auditAll && i === 0) await audit(p, `${tag}-p3`)
    await click(p, 'save')
  }
  if (auditAll) await audit(p, `${tag}-coins`)
  if (players > 1) {   await click(p, 'Ann'); await click(p, 'award coin'); if (auditAll) await audit(p, `${tag}-coins-awarded`) }
  await click(p, 'finish round')
}

for (const [tag, w, h] of [['d', 1280, 800], ['m', 320, 844]]) {
  const p = await newPage(b, w, h)
  p.on('dialog', (d) => d.accept())
  await p.goto(URL, { waitUntil: 'networkidle0' })
  await audit(p, `${tag}-s00-chooser`)
  await click(p, 'play real talk', { wait: 900 })
  await audit(p, `${tag}-s01-setup`)
  await click(p, 'add a player')
  const ins = await p.$$('input[id^=name-]'); await ins[0].type('AnnVeryLongUnbrokenName'); await ins[1].type('Bo')
  await click(p, 'support'); await audit(p, `${tag}-s02-support`)
  await click(p, 'Elsewhere'); await click(p, 'United States'); await click(p, 'Kenya'); await click(p, 'close')
  await click(p, 'start real walk')
  await audit(p, `${tag}-s03-board-empty`)

  await round(p, `${tag}-s04`, 'friend world', 2, ['Just stop worrying and sleep.', "That sounds exhausting. I'm here with you."], { auditAll: true })
  await audit(p, `${tag}-s05-board-after1`)

  // content-note card (friend depression) + pass
  await click(p, 'friend world'); await audit(p, `${tag}-s06-contentnote-handoff`)
  await click(p, 'pass on this card'); await sleep(300)

  // walk the remaining pathways to unlock milestone
  for (const pw of ['family circle', 'work world', 'digital space'])
    await round(p, `${tag}-r`, pw, 2, ['You need to calm down', 'I hear you, but you should try to talk to someone'])
  await audit(p, `${tag}-s07-board-milestone`)
  await click(p, 'open the milestone'); await audit(p, `${tag}-s08-milestone`)
  await click(p, 'Bo'); await audit(p, `${tag}-s09-topdog`)
  await click(p, 'keep playing')

  // wild card (solo-ish: full round w/ 2 players)
  await click(p, 'wild card'); await audit(p, `${tag}-s10-wild-handoff`)
  await click(p, 'pass on this card')

  // journal
  await click(p, 'journal'); await sleep(300)
  await audit(p, `${tag}-s11-journal`)
  await click(p, 'i tried it')
  await audit(p, `${tag}-s12-journal-after-tried`)
  await click(p, 'clear journal'); await audit(p, `${tag}-s13-journal-cleared`)
  await p.close()
}

// Solo mode path + exit
{
  const p = await newPage(b, 390, 844); p.on('dialog', (d) => d.accept())
  await p.goto(URL + '#social', { waitUntil: 'networkidle0' }); await sleep(800)
  await click(p, 'start real walk')
  await round(p, 'solo', 'digital space', 1, ['Calm down, stop texting me.'], { auditAll: true })
  await click(p, 'digital space'); await audit(p, 'solo-digital-depression-contentnote')
  await p.close()
}

await finish(b)
