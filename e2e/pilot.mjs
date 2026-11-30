// Pilot safeguards: briefing, language, quick exit, safety net, private mode, tool pages, and OFFLINE use.
import { launch, newPage, click, typeIn, audit, sleep, URL, finish } from './lib.mjs'
const b = await launch(); const fails = []
const expect = (ok, msg) => { if (!ok) fails.push(msg) }

for (const [tag, w, h] of [['d', 1280, 800], ['m', 390, 844]]) {
  // Briefing (first visit), language switch, pre check-in
  let p = await newPage(b, w, h, { briefed: false })
  await p.goto(URL, { waitUntil: 'networkidle0' }); await sleep(600)
  await audit(p, `${tag}-pl01-briefing`)
  await click(p, 'kiswahili'); expect(await p.evaluate(() => /Kabla ya kuanza/.test(document.body.innerText)), `${tag}: briefing not translated`)
  await audit(p, `${tag}-pl02-briefing-sw`)
  await click(p, 'english')
  await typeIn(p, '#pcode', 'P01')
  await p.evaluate(() => document.querySelector('input[name="pre-know"][aria-label*=" 4:"]').click())
  await click(p, 'i understand'); await sleep(500)
  expect(await p.evaluate(() => /flag some flags/i.test(document.body.innerText)), `${tag}: chooser not shown after briefing`)
  await audit(p, `${tag}-pl03-chooser`)
  await p.close()

  // Quick exit leaves for a neutral page (network intercepted so the test needs no internet)
  p = await newPage(b, w, h)
  await p.setRequestInterception(true)
  p.on('request', (r) => (r.url().startsWith('https://www.google.com') ? r.respond({ status: 200, contentType: 'text/html', body: '<title>neutral</title>' }) : r.continue()))
  await p.goto(URL + '#redflags', { waitUntil: 'networkidle0' }); await sleep(700)
  await click(p, 'quick exit', { wait: 900 })
  expect(p.url().startsWith('https://www.google.com'), `${tag}: quick exit did not leave (at ${p.url()})`)
  await p.close()

  // Safety net in Real Talk, with a phone-style curly apostrophe
  p = await newPage(b, w, h)
  await p.goto(URL + '#social', { waitUntil: 'networkidle0' }); await sleep(800)
  await click(p, 'start real walk'); await click(p, 'friend world')
  await typeIn(p, '#instinct', 'honestly I don’t want to be here anymore')
  await sleep(300)
  expect(await p.evaluate(() => /sounded heavy/i.test(document.body.innerText)), `${tag}: safety nudge did not appear for curly apostrophe`)
  await click(p, 'show support options'); await audit(p, `${tag}-pl04-nudge`)
  expect(await p.evaluate(() => !document.querySelector('button.rt-btn:disabled')), `${tag}: nudge blocked the player`)
  await click(p, 'support', { exact: true }); await audit(p, `${tag}-pl05-global-support`)
  await p.close()

  // Tool pages
  p = await newPage(b, w, h)
  await p.goto(URL + '#facilitator', { waitUntil: 'networkidle0' }); await sleep(600); await audit(p, `${tag}-pl06-facilitator`)
  await p.goto(URL + '#pilot', { waitUntil: 'networkidle0' }); await sleep(600); await audit(p, `${tag}-pl07-pilot-tools`)
  await p.close()
}

// Private mode writes nothing to the device
{
  const p = await newPage(b, 390, 844, { briefed: false })
  await p.evaluateOnNewDocument(() => localStorage.clear()) // localStorage is shared across pages in one browser; start clean
  await p.goto(URL, { waitUntil: 'networkidle0' }); await sleep(600)
  await p.evaluate(() => document.querySelector('input[type=checkbox]').click())
  await click(p, 'i understand'); await click(p, 'play real talk', { wait: 900 })
  await click(p, 'start real walk'); await click(p, 'friend world')
  await typeIn(p, '#instinct', 'Just calm down'); await click(p, 'lock in')
  const keys = await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('valid_')))
  expect(keys.length === 0, `private mode wrote to localStorage: ${JSON.stringify(keys)}`)
  await p.close()
}

// Offline: after one online visit, every edition still opens with the network off
{
  const p = await newPage(b, 390, 844)
  await p.goto(URL, { waitUntil: 'networkidle0' })
  const ready = await p.evaluate(async () => { try { const r = await Promise.race([navigator.serviceWorker.ready, new Promise((_, x) => setTimeout(() => x(), 8000))]); return !!r.active } catch { return false } })
  expect(ready, 'service worker did not become active')
  await sleep(2500) // let precache finish
  await p.setOfflineMode(true)
  await p.reload({ waitUntil: 'domcontentloaded' }); await sleep(1200)
  expect(await p.evaluate(() => /flag some flags/i.test(document.body.innerText)), 'offline: chooser did not load from cache')
  for (const [btn, probe] of [['play real talk', /who’s playing/i], ['flag some flags', /Spot it/i]]) {
    await click(p, btn, { wait: 1200 })
    expect(await p.evaluate((s) => new RegExp(s, 'i').test(document.body.innerText), probe.source), `offline: "${btn}" edition did not open`)
    await p.evaluate(() => { history.replaceState(null, '', location.pathname); location.reload() }); await sleep(1200)
  }
  await p.evaluate(() => { location.hash = 'professional'; location.reload() }); await sleep(1500)
  expect(await p.evaluate(() => /begin session/i.test(document.body.innerText)), 'offline: professional edition did not open')
  await p.setOfflineMode(false)
  await p.close()
}
await finish(b, fails)
