// Browser test harness: headless Chromium + axe-core accessibility audit on every screen.
import chromium from '@sparticuz/chromium'
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const axeSrc = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')
export const URL = process.env.E2E_URL || 'http://localhost:4173/'
export const SHOTS = process.env.E2E_SHOTS || path.join(os.tmpdir(), 'valid-e2e')
fs.mkdirSync(SHOTS, { recursive: true })
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
export const findings = []
export const errs = []

export async function launch() {
  const windowsBrowser = process.env.E2E_BROWSER_PATH || (process.platform === 'win32' && [
    path.join(process.env.PROGRAMFILES || 'C:\\Program Files', 'Google', 'Chrome', 'Application', 'chrome.exe'),
    path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    path.join(process.env.LOCALAPPDATA || '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
  ].find(fs.existsSync))
  const executablePath = windowsBrowser || await chromium.executablePath()
  return puppeteer.launch({
    args: windowsBrowser ? ['--no-sandbox', '--disable-setuid-sandbox'] : chromium.args,
    executablePath,
    headless: windowsBrowser ? true : 'shell',
  })
}

/** @param {{briefed?: boolean}} opts  briefed=false to test the first-visit briefing */
export async function newPage(b, w, h, { briefed = true } = {}) {
  const p = await b.newPage()
  await p.setViewport({ width: w, height: h })
  if (briefed) await p.evaluateOnNewDocument(() => sessionStorage.setItem('valid_briefed', '1'))
  p.on('pageerror', (e) => errs.push('PAGEERROR ' + e))
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errs.push(m.type() + ': ' + m.text()) })
  p.on('requestfailed', (r) => { if (!r.url().includes('google.com')) errs.push('REQFAIL ' + r.url()) })
  return p
}

export const click = async (p, t, opt = {}) => {
  const ok = await p.evaluate((t, exact) => {
    const els = [...document.querySelectorAll('button,[role=button],a')].filter((b) => !b.disabled)
    const el = els.find((b) => {
      const x = (b.getAttribute('aria-label') || b.textContent).trim().toLowerCase()
      return exact ? x === t.toLowerCase() : x.includes(t.toLowerCase())
    })
    if (!el) return false
    el.click()
    return true
  }, t, !!opt.exact)
  if (!ok) {
    const btns = await p.evaluate(() => [...document.querySelectorAll('button')].map((b) => b.textContent.trim().slice(0, 40)))
    throw new Error(`no button "${t}"; have: ${JSON.stringify(btns)}`)
  }
  await sleep(opt.wait ?? 450)
}
export const typeIn = async (p, sel, t) => { await p.click(sel); await p.type(sel, t) }

export async function audit(p, name) {
  await sleep(500)
  const ov = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  if (ov > 0) findings.push(`[${name}] horizontal overflow ${ov}px`)
  await p.evaluate(axeSrc)
  const r = await p.evaluate(async () => await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] }))
  for (const v of r.violations) findings.push(`[${name}] axe ${v.impact} ${v.id}: ${v.help} (${v.nodes.length}) e.g. ${v.nodes[0].target.join(' ').slice(0, 90)}`)
  await p.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: true })
}

/** Print the summary and exit non-zero if anything failed. */
export async function finish(b, extraFailures = []) {
  const e = [...new Set(errs)], f = [...new Set(findings)], x = extraFailures
  console.log('\n=== CONSOLE/PAGE ERRORS ===\n' + (e.length ? e.join('\n') : 'none'))
  console.log('\n=== FINDINGS ===\n' + (f.length ? f.join('\n') : 'none'))
  if (x.length) console.log('\n=== FAILED CHECKS ===\n' + x.join('\n'))
  await b.close()
  process.exit(e.length || f.length || x.length ? 1 : 0)
}
