import { launch, newPage, click, typeIn, audit, sleep, URL, finish } from './lib.mjs'

const b = await launch()
const ui = (p) => p.evaluate(() => ({
  h: document.querySelector('h1,h2')?.textContent.trim().slice(0, 60),
  btn: [...document.querySelectorAll('button')].filter((x) => !x.disabled).map((x) => (x.getAttribute('aria-label') || x.textContent).trim().slice(0, 40)).filter(Boolean),
  ta: [...document.querySelectorAll('textarea')].map((t) => t.id || t.placeholder?.slice(0, 30)),
}))

for (const [tag, w, h] of [['d', 1280, 800], ['m', 390, 844]]) {
  const p = await newPage(b, w, h)
  p.on('dialog', (d) => d.accept())
  try {
    await p.goto(URL, { waitUntil: 'networkidle0' })
    await click(p, 'open professional', { wait: 1000 })
    await audit(p, `${tag}-p00-landing`)
    await click(p, 'begin session', { wait: 900 })
    await audit(p, `${tag}-p01-select`)

    // targeted register path as well as random
    await click(p, 'select clinical register', { wait: 600 })
    await audit(p, `${tag}-p02-register-open`)
    await p.keyboard.press('Escape'); await sleep(200)
    await click(p, 'random scenario', { wait: 1100 })
    await audit(p, `${tag}-p03-phase1`)
    await click(p, 'flip to card back'); await audit(p, `${tag}-p04-phase1-cardback`)
    await click(p, 'flip to card front').catch(() => click(p, 'card', { wait: 300 })).catch(() => {})
    await typeIn(p, '#instinct-input', "I'm here with you. That sounds exhausting — what do you need right now?")
    await sleep(300)
    await audit(p, `${tag}-p05-phase1-typed`)
    await click(p, 'reveal response options', { wait: 1400 })
    await audit(p, `${tag}-p06-phase2-blind`)

    // choose the validating card (find by distinct text via aria/role) then confirm
    const picked = await p.evaluate(() => {
      const cards = [...document.querySelectorAll('[role=button],button,[role=radio]')].filter((e) => e.textContent.length > 60)
      if (!cards.length) return 0
      cards[cards.length - 1].click(); return cards.length
    })
    await sleep(700)
    if (!picked) console.log(`[${tag}] could not find response cards`, JSON.stringify(await ui(p)))
    await audit(p, `${tag}-p07-phase2-selected`)
    await click(p, 'confirm', { wait: 1400 })
    await audit(p, `${tag}-p08-phase2-revealed`)
    // Phase 3: fill every reflection field
    const tas = await p.$$('textarea')
    for (const t of tas) { await t.click(); await t.type('I would stay with the feeling first, then check safety and collaborate on next steps.') }
    await sleep(400); await audit(p, `${tag}-p09-phase3-filled`)
    console.log(`[${tag}] phase3 buttons`, JSON.stringify(await ui(p)))
    await click(p, 'complete', { wait: 1500 })
    await audit(p, `${tag}-p10-complete`)
    console.log(`[${tag}] complete buttons`, JSON.stringify(await ui(p)))
    await click(p, 'save to practice journal', { wait: 600 })
    await audit(p, `${tag}-p11-saved`)
    await click(p, 'view history', { wait: 1000 })
    await audit(p, `${tag}-p12-history`)
    console.log(`[${tag}] history`, JSON.stringify(await ui(p)))
    await click(p, 'practice another', { wait: 900 }).catch(() => {})
    // export + delete controls on history
    await p.goto(URL + '#professional', { waitUntil: 'networkidle0' })
  } catch (e) {
    console.log(`[${tag}] STOPPED: ${e.message}`)
    console.log(JSON.stringify(await ui(p)))
  }
  await p.close()
}
await finish(b)
