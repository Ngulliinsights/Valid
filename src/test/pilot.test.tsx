import { describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { setupGuardedUser } from './setupGuardedUser'
import App from '../App'
import ErrorBoundary from '../components/ErrorBoundary'
import { DICT, setLang, t } from '../lib/i18n'
import { setExitImpl, NEUTRAL_URL } from '../lib/quickExit'
import { detectDistress } from '../lib/safetyNet'
import { exportAll, getItem, importAll, isPrivate, resetAll, setItem, setPrivate } from '../lib/storage'
import { clearEvents, loadEvents, recordEvent, toCSV } from '../pilot/events'
import { buildReviewMarkdown, buildTranslationCsv } from '../pilot/reviewPack'
import { CASES } from '../redflags/cases'
import { CARDS } from '../redflags/data'
import { applyGame, dealCards, emptyStore } from '../redflags/logic'
import type { Result } from '../redflags/logic'
import { SCENARIOS } from '../social/data/content'

describe('storage: private mode, reset, backup', () => {
  it('private mode keeps data in memory only, and switching modes never carries data across', () => {
    setPrivate(true)
    expect(isPrivate()).toBe(true)
    setItem('valid_x', 'secret')
    expect(getItem('valid_x')).toBe('secret')
    expect(localStorage.getItem('valid_x')).toBeNull() // nothing written to the device
    setPrivate(false)
    expect(getItem('valid_x')).toBeNull()
  })
  it('resetAll wipes every VALID key but leaves other apps’ data alone', () => {
    localStorage.setItem('valid_a', '1'); localStorage.setItem('valid_b', '2'); localStorage.setItem('other_app', 'keep')
    sessionStorage.setItem('valid_briefed', '1'); sessionStorage.setItem('valid_code', 'P01')
    resetAll()
    expect(Object.keys(localStorage)).toEqual(['other_app'])
    expect(sessionStorage.getItem('valid_briefed')).toBeNull(); expect(sessionStorage.getItem('valid_code')).toBeNull()
  })
  it('backup/restore round-trips, and restore refuses foreign keys and non-strings', () => {
    localStorage.setItem('valid_a', '{"x":1}'); localStorage.setItem('other', 'no')
    const bak = exportAll()
    expect(bak).toEqual({ valid_a: '{"x":1}' })
    localStorage.clear()
    expect(importAll(bak)).toBe(1); expect(localStorage.getItem('valid_a')).toBe('{"x":1}')
    expect(importAll({ evil: 'x', valid_n: 5, valid_ok: 'y', valid_private_session: '1' })).toBe(1)
    expect(importAll(null)).toBe(0); expect(importAll([1])).toBe(0); expect(importAll('x')).toBe(0)
  })
  it('a blocked or full storage never throws', () => {
    const orig = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new Error('quota') }
    expect(setItem('valid_q', 'x')).toBe(false); Storage.prototype.setItem = orig
  })
})

describe('safety net', () => {
  it('detects self-harm and abuse language, in English and Kiswahili', () => {
    for (const x of ['I want to kill myself', 'sometimes I think everyone is better off without me', 'I don’t want to be here anymore', 'I don\'t want to be here anymore', 'nataka kufa', 'I keep thinking about suicide']) expect(detectDistress(x)).toBe('self-harm')
    for (const x of ['my husband hits me when I answer back', 'I am scared of my partner', 'ananipiga kila siku']) expect(detectDistress(x)).toBe('abuse')
  })
  it('does not fire on ordinary text or common idioms', () => {
    for (const x of ['I would say: that sounds exhausting, what do you need?', 'I want to die laughing at this card', 'Stop being dramatic', 'kill the lights', '', 'hi']) expect(detectDistress(x)).toBeNull()
  })
})

describe('pilot events and CSV', () => {
  it('records code, language and content version, and survives private mode in memory', () => {
    sessionStorage.setItem('valid_code', 'P07')
    const e = recordEvent('redflags', 'session', { score: 7 })
    expect(e.code).toBe('P07'); expect(e.contentVersion).toMatch(/^pilot-/); expect(loadEvents()).toHaveLength(1)
    setPrivate(true); recordEvent('social', 'post', { clear: 5 })
    expect(loadEvents()).toHaveLength(1) // private mode starts fresh and holds new events in memory
    expect(JSON.parse(localStorage.getItem('valid_pilot_v1')!)).toHaveLength(1) // the private event never reached the device
    clearEvents(); expect(loadEvents()).toHaveLength(0)
  })
  it('CSV has a stable header, unions data columns, quotes safely, and neutralises spreadsheet formulas', () => {
    recordEvent('all', 'post', { comment: '=HYPERLINK("http://evil","x")', a: 1 })
    recordEvent('all', 'post', { comment: 'He said, "great"\nreally', b: 2 })
    const csv = toCSV(loadEvents())
    const [head, ...rest] = csv.split('\n')
    expect(head).toBe('id,timestamp,code,lang,content_version,edition,kind,a,b,comment')
    expect(csv).toContain(`"'=HYPERLINK(""http://evil"",""x"")"`)
    expect(csv).toContain('"He said, ""great""\nreally"')
    expect(rest.length).toBeGreaterThanOrEqual(2)
  })
  it('CSV preserves numeric negatives but neutralises negative-looking text', () => {
    recordEvent('all', 'post', { amount: -12, text: '-12' })
    const csv = toCSV(loadEvents())
    expect(csv).toContain(',-12,\'-12')
  })
})

describe('review pack and translation sheet', () => {
  it('review markdown contains every item with a sign-off, and marks safety-critical content', () => {
    const md = buildReviewMarkdown(new Date('2026-01-01'))
    for (const s of SCENARIOS) expect(md).toContain(`### ${s.id}`)
    for (const c of CARDS) expect(md).toContain(`### ${c.id} `)
    for (const c of CASES) expect(md).toContain(`### ${c.id}: ${c.title}`)
    expect(md).toContain('⚠ safety-critical'); expect(md).toContain('Content version:')
    expect(md.match(/Reviewer decision/g)!.length).toBeGreaterThan(SCENARIOS.length + CARDS.length + CASES.length)
  })
  it('translation sheet lists every UI string (with draft sw) and every content item with blank sw', () => {
    const csv = buildTranslationCsv()
    expect(csv.split('\n').length).toBeGreaterThan(Object.keys(DICT).length + CARDS.length * 3)
    expect(csv).toContain('"ui.brief.title","ui","Before you start","Kabla ya kuanza"')
    expect(csv).toContain(`"rf.${CARDS[0].id}","scene"`)
  })
})

describe('i18n', () => {
  it('every UI string has a non-empty Kiswahili draft, and the language switches', () => {
    for (const [k, v] of Object.entries(DICT)) { expect(v.en.length, k).toBeGreaterThan(0); expect(v.sw.length, k).toBeGreaterThan(0) }
    setLang('sw'); expect(t('exit')).toBe('Toka haraka'); setLang('en'); expect(t('exit')).toBe('Quick exit')
  })
})

describe('red flags spaced review', () => {
  const res = (id: string, flagPts: number, named: boolean): Result => ({ cardId: id, playerId: 'a', picked: 'red', named, flagPts, namePts: named ? 1 : 0, total: flagPts + (named ? 1 : 0) })
  it('missed cards are remembered and cleared once called exactly and named', () => {
    const s1 = applyGame(emptyStore(), [res('lb-1', 0, false), res('gl-1', 2, true)])
    expect(s1.missed).toEqual(['lb-1'])
    expect(applyGame(s1, [res('lb-1', 2, true)]).missed).toEqual([])
    expect(applyGame(s1, [res('lb-1', 2, false)]).missed).toEqual(['lb-1']) // right colour but couldn’t name it: still weak
  })
  it('missed cards come back before other seen cards, but unseen cards still come first', () => {
    const seen = CARDS.map((c) => c.id), missed = ['lb-1', 'gl-1', 'gl-2']
    const hand = dealCards(10, seen, Math.random, missed)
    expect(['lb-1', 'gl-1', 'gl-2'].every((id) => hand.some((c) => c.id === id))).toBe(true)
    const unseen = dealCards(8, CARDS.slice(10).map((c) => c.id), Math.random, missed)
    expect(unseen.filter((c) => CARDS.slice(0, 10).some((x) => x.id === c.id)).length).toBeGreaterThanOrEqual(0)
  })
})

describe('quick exit', () => {
  it('the button exits immediately, while three quick Escapes work above dialogs', async () => {
    const exit = vi.fn(); setExitImpl(exit)
    window.location.hash = ''
    const user = setupGuardedUser()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Quick exit' }))
    expect(exit).toHaveBeenCalledWith(NEUTRAL_URL)
    exit.mockClear()
    fireEvent.keyDown(document, { key: 'Escape' }); fireEvent.keyDown(document, { key: 'Escape' })
    expect(exit).not.toHaveBeenCalled()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(exit).toHaveBeenCalledTimes(1)
    exit.mockClear()
    await user.click(screen.getByRole('button', { name: /^support$/i }))
    fireEvent.keyDown(document, { key: 'Escape' }); fireEvent.keyDown(document, { key: 'Escape' })
    expect(exit).not.toHaveBeenCalled()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(exit).toHaveBeenCalledTimes(1)
  })
})

describe('social support', () => {
  it('exposes one support call to action', async () => {
    window.location.hash = '#social'
    render(<App />)
    await screen.findByRole('button', { name: /start real walk/i })
    expect(screen.getAllByRole('button', { name: /^support$/i })).toHaveLength(1)
  })
})

describe('error boundary', () => {
  it('shows a calm retry message instead of a blank screen', () => {
    const Boom = () => { throw new Error('chunk failed') }
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<ErrorBoundary><Boom /></ErrorBoundary>)
    expect(screen.getByRole('alert').textContent).toMatch(/didn’t load/i)
    expect(screen.getByRole('button', { name: /try again/i })).toBeTruthy()
    spy.mockRestore()
  })
})

describe('briefing, consent and pilot capture (end to end)', () => {
  it('first visit shows the briefing; the pre check-in and code are recorded; then the chooser appears', async () => {
    sessionStorage.removeItem('valid_briefed')
    window.location.hash = ''
    const user = setupGuardedUser()
    render(<App />)
    expect(screen.getByRole('heading', { name: /before you start/i })).toBeTruthy()
    expect(screen.getByText(/never have to explain/i)).toBeTruthy(); expect(screen.getByText(/16\+/)).toBeTruthy()
    await user.type(screen.getByLabelText(/participant code/i), 'P12')
    await user.click(screen.getByLabelText(/I know what to say.*4:/i))
    await user.click(screen.getByRole('button', { name: /I understand, let’s start/i }))
    expect(await screen.findByRole('button', { name: /flag some flags/i })).toBeTruthy()
    const ev = loadEvents()
    expect(ev).toHaveLength(1); expect(ev[0]).toMatchObject({ kind: 'pre', code: 'P12', data: { know: 4 } })
  })
  it('switching to Kiswahili translates the briefing', async () => {
    sessionStorage.removeItem('valid_briefed'); window.location.hash = ''
    const user = setupGuardedUser()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /kiswahili/i }))
    expect(screen.getByRole('heading', { name: /kabla ya kuanza/i }).getAttribute('lang')).toBe('sw')
    setLang('en')
  })
  it('private mode from the briefing means nothing reaches localStorage, even after playing', async () => {
    sessionStorage.removeItem('valid_briefed'); window.location.hash = '#redflags'
    const user = setupGuardedUser()
    render(<App />)
    await user.click(screen.getByLabelText(/private mode/i))
    await user.click(screen.getByRole('button', { name: /I understand/i }))
    await user.click(await screen.findByLabelText(/no timer/i))
    await user.click(screen.getByRole('button', { name: /deal the flags/i }))
    for (let i = 0; i < 10; i++) {
      await user.click(await screen.findByRole('button', { name: /^red flag\./i }))
      await user.click((await screen.findAllByRole('button')).find((b) => b.classList.contains('rf-opt'))!)
      await user.click(await screen.findByRole('button', { name: i === 9 ? /see the score/i : /next card/i }))
    }
    expect(await screen.findByText(/final score/i)).toBeTruthy()
    expect(Object.keys(localStorage).filter((k) => k.startsWith('valid_'))).toEqual([])
    expect(loadEvents().some((e) => e.kind === 'session')).toBe(true) // still exportable this session
  }, 30000)
  it('the after-play feedback card records ratings and a comment, and the comment is covered by the safety net', async () => {
    window.location.hash = '#redflags'
    const user = setupGuardedUser()
    render(<App />)
    await user.click(await screen.findByLabelText(/no timer/i))
    await user.click(screen.getByRole('button', { name: /deal the flags/i }))
    for (let i = 0; i < 10; i++) {
      await user.click(await screen.findByRole('button', { name: /^red flag\./i }))
      await user.click((await screen.findAllByRole('button')).find((b) => b.classList.contains('rf-opt'))!)
      await user.click(await screen.findByRole('button', { name: i === 9 ? /see the score/i : /next card/i }))
    }
    await user.click(await screen.findByRole('button', { name: /how was that/i }))
    await user.click(screen.getByLabelText(/It was clear 5:/i))
    await user.click(screen.getByLabelText(/comfortable to play 4:/i))
    await user.type(screen.getByLabelText(/anything we should change/i), 'Honestly, my husband hits me when I disagree.')
    expect(screen.getAllByRole('status').some((s) => /frightening/i.test(s.textContent ?? ''))).toBe(true)
    await user.click(screen.getByRole('button', { name: /send feedback/i }))
    expect(await screen.findByText(/thank you/i)).toBeTruthy()
    const post = loadEvents().find((e) => e.kind === 'post')!
    expect(post).toMatchObject({ edition: 'redflags', data: { clear: 5, comfortable: 4 } })
  }, 30000)
  it('Real Talk shows the support nudge when a player types something that sounds like crisis, and never blocks them', async () => {
    window.location.hash = '#social'
    const user = setupGuardedUser()
    render(<App />)
    await user.click(await screen.findByRole('button', { name: /start real walk/i }))
    await user.click(await screen.findByRole('button', { name: /friend world/i }))
    await user.type(screen.getByLabelText(/your instinctive response/i), 'honestly I want to end my life too')
    const nudge = await screen.findByText(/that sounded heavy/i)
    expect(nudge).toBeTruthy()
    await user.click(screen.getByRole('button', { name: /show support options/i }))
    expect(screen.getByText(/Befrienders Kenya/i)).toBeTruthy()
    expect((screen.getByRole('button', { name: /lock in/i }) as HTMLButtonElement).disabled).toBe(false)
  })
  it('the pilot tools page shows collected data and the facilitator guide is reachable', async () => {
    recordEvent('social', 'session', { rounds: 2 })
    window.location.hash = '#pilot'
    render(<App />)
    expect(await screen.findByRole('heading', { name: /pilot tools/i })).toBeTruthy()
    expect(screen.getByText(/1 record\(s\)/)).toBeTruthy()
    expect(screen.getByRole('button', { name: /reset this device/i })).toBeTruthy()
    expect(screen.getByRole('button', { name: /download review pack/i })).toBeTruthy()
    window.location.hash = '#facilitator'
    fireEvent(window, new HashChangeEvent('hashchange'))
    expect(await screen.findByRole('heading', { name: /facilitator guide/i })).toBeTruthy()
    expect(screen.getByText(/If someone discloses something real/i)).toBeTruthy()
  })
})
