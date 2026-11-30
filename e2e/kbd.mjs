// Keyboard-only: visible focus on every tab stop, and a proper modal Support dialog.
import { launch, newPage, sleep, URL, finish } from './lib.mjs'
const b = await launch(); const p = await newPage(b, 1280, 800)
const fails = []
const focusInfo = () => p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const c = getComputedStyle(e)
  return { name: (e.getAttribute('aria-label') || e.textContent || e.id).trim().slice(0, 28), outline: c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0, shadow: c.boxShadow !== 'none' } })
async function tabAll(label, n) {
  for (let i = 0; i < n; i++) { await p.keyboard.press('Tab'); const f = await focusInfo(); if (f && !f.outline && !f.shadow) fails.push(`${label}: no visible focus on "${f.name}"`) }
}
await p.goto(URL, { waitUntil: 'networkidle0' }); await tabAll('chooser', 8)
await p.goto(URL + '#social', { waitUntil: 'networkidle0' }); await sleep(900); await tabAll('social setup', 8)
await p.goto(URL + '#social', { waitUntil: 'networkidle0' }); await sleep(900)
await p.evaluate(() => [...document.querySelectorAll('button')].find((b) => /^support$/i.test(b.textContent.trim())).focus())
await p.keyboard.press('Enter'); await sleep(400)
if (!(await p.evaluate(() => !!document.querySelector('[role=dialog]')))) fails.push('support dialog did not open')
if (!(await p.evaluate(() => !!document.activeElement.closest('[role=dialog]')))) fails.push('focus did not move into dialog')
await p.keyboard.press('Escape'); await sleep(300)
if (!(await p.evaluate(() => !document.querySelector('[role=dialog]')))) fails.push('Escape did not close dialog')
await finish(b, fails)
