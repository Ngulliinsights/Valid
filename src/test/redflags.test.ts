import { describe, expect, it } from 'vitest'
import { CARDS, PATTERNS, patternById } from '../redflags/data'
import { applyCase, applyGame, cardsPerPlayer, scoreCase, dealCards, emptyStore, loadStore, saveStore, scoreCard, standings, winnerIds } from '../redflags/logic'
import type { Result } from '../redflags/logic'
import { CASES } from '../redflags/cases'

describe('red flags content integrity', () => {
  it('unique ids; every pattern id resolves; decoys are two distinct wrong patterns', () => {
    expect(new Set(CARDS.map((c) => c.id)).size).toBe(CARDS.length)
    for (const c of CARDS) {
      expect(patternById(c.pattern)).toBeTruthy()
      expect(new Set([c.pattern, ...c.decoys]).size).toBe(3)
      c.decoys.forEach((d) => expect(patternById(d)).toBeTruthy())
      expect(c.text.length).toBeLessThan(260)
    }
  })
  it('every pattern appears on at least one card; greens are never a red-toned pattern', () => {
    for (const p of PATTERNS) expect(CARDS.some((c) => c.pattern === p.id)).toBe(true)
    for (const c of CARDS.filter((x) => x.flag === 'green')) expect(patternById(c.pattern).tone).toBe('green')
  })
  it('the deck is balanced: reds do not dominate, greens are well represented', () => {
    const n = (f: string) => CARDS.filter((c) => c.flag === f).length
    expect(n('red')).toBeLessThanOrEqual(CARDS.length * 0.45)
    expect(n('green')).toBeGreaterThanOrEqual(CARDS.length * 0.3)
    expect(n('yellow')).toBeGreaterThanOrEqual(5)
  })
})

describe('scoring', () => {
  it('exact 2, adjacent 1, opposite 0, no answer 0; naming adds 1', () => {
    expect(scoreCard('red', 'red', true).total).toBe(3)
    expect(scoreCard('red', 'yellow', false).flagPts).toBe(1)
    expect(scoreCard('yellow', 'green', false).flagPts).toBe(1)
    expect(scoreCard('green', 'red', true)).toEqual({ flagPts: 0, namePts: 1, total: 1 })
    expect(scoreCard('red', null, false).total).toBe(0)
  })
})

describe('dealing', () => {
  it('deals unique cards with a balanced mix', () => {
    for (const n of [4, 8, 10, 24]) {
      const d = dealCards(n, [])
      expect(d).toHaveLength(n)
      expect(new Set(d.map((c) => c.id)).size).toBe(n)
      expect(d.filter((c) => c.flag === 'green').length).toBeGreaterThanOrEqual(Math.floor(n * 0.25))
    }
  })
  it('prefers unseen cards within each flag colour, and caps at deck size', () => {
    const seen = CARDS.filter((_, i) => i % 3 === 0).map((c) => c.id)
    const d = dealCards(8, seen)
    expect(d.filter((c) => seen.includes(c.id))).toHaveLength(0)
    expect(dealCards(CARDS.length + 5, seen)).toHaveLength(CARDS.length)
  })
  it('keeps the mix balanced even when a whole colour has been seen (re-deals reds rather than going all green)', () => {
    const seen = CARDS.filter((c) => c.flag === 'red').map((c) => c.id)
    const d = dealCards(10, seen)
    expect(d.filter((c) => c.flag === 'red')).toHaveLength(4)
    expect(d.filter((c) => c.flag === 'green').length).toBeGreaterThanOrEqual(3)
    expect(d.filter((c) => c.flag !== 'red' && seen.includes(c.id))).toHaveLength(0)
  })
  it('cards per player fits the deck for 1–6 players', () => {
    for (let p = 1; p <= 6; p++) expect(cardsPerPlayer(p) * p).toBeLessThanOrEqual(CARDS.length)
  })
})

const res = (cardId: string, playerId: string, total: number): Result => ({ cardId, playerId, picked: 'red', named: total === 3, flagPts: Math.min(2, total), namePts: total === 3 ? 1 : 0, total })
describe('standings and persistence', () => {
  const players = [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }]
  it('ranks, computes accuracy, shares ties, no winner at zero', () => {
    const st = standings(players, [res('lb-1', 'a', 3), res('gl-1', 'a', 1), res('gl-2', 'b', 2), res('gt-1', 'b', 2)])
    expect(st[0].total).toBe(4); expect(st[0].accuracy).toBe(67)
    expect(winnerIds(st).sort()).toEqual(['a', 'b'])
    expect(winnerIds(standings(players, [res('lb-1', 'a', 0)]))).toEqual([])
  })
  it('applyGame records seen cards and learned patterns; resets the cycle when the deck is exhausted', () => {
    const s = applyGame(emptyStore(), [res('gl-1', 'a', 3), res('lb-1', 'a', 1)])
    expect(s.seen.sort()).toEqual(['gl-1', 'lb-1']); expect(s.named.gaslighting).toBe(1); expect(s.named['love-bombing']).toBeUndefined(); expect(s.games).toBe(1)
    const all = applyGame(emptyStore(), CARDS.map((c) => res(c.id, 'a', 3)))
    expect(all.seen).toEqual([])
  })
  it('survives corrupt storage and storage failure', () => {
    localStorage.setItem('valid_redflags_v1', '{nope'); expect(loadStore()).toEqual(emptyStore())
    const orig = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new Error('quota') }
    expect(saveStore(emptyStore())).toBe(false); Storage.prototype.setItem = orig
    expect(saveStore(emptyStore())).toBe(true)
  })
})

describe('nuance layer: every card carries a lens and every pattern an honest evidence label', () => {
  it('cards have a substantive "what would change the call" lens', () => {
    for (const c of CARDS) expect(c.lens.length).toBeGreaterThan(40)
  })
  it('every pattern names its source and an evidence level; contested terms carry a caveat', () => {
    for (const p of PATTERNS) { expect(['research', 'practice', 'popular']).toContain(p.basis.level); expect(p.basis.source.length).toBeGreaterThan(5) }
    for (const id of ['gaslighting', 'love-bombing', 'darvo'] as const) expect(patternById(id).note?.length).toBeGreaterThan(30)
    expect(patternById('gaslighting').basis.level).not.toBe('research')
    expect(patternById('love-bombing').basis.level).not.toBe('research')
  })
  it('the deck stays balanced after expansion', () => {
    expect(CARDS.length).toBeGreaterThanOrEqual(36)
    const n = (f: string) => CARDS.filter((c) => c.flag === f).length
    expect(n('red') / CARDS.length).toBeLessThanOrEqual(0.45)
    expect(n('green') / CARDS.length).toBeGreaterThanOrEqual(0.3)
  })
})

describe('case files: integrity and safety rules', () => {
  it('every case has 3 beats, unique ids, >=4 moves, a strong move, and a non-strong move', () => {
    expect(new Set(CASES.map((c) => c.id)).size).toBe(CASES.length)
    for (const c of CASES) {
      expect(c.beats).toHaveLength(3)
      expect(c.moves.length).toBeGreaterThanOrEqual(4)
      expect(new Set(c.moves.map((m) => m.id)).size).toBe(c.moves.length)
      expect(c.moves.some((m) => m.rating === 'strong')).toBe(true)
      expect(c.moves.some((m) => m.rating !== 'strong')).toBe(true)
      for (const m of c.moves) expect(m.why.length).toBeGreaterThan(30)
      expect(c.trajectory.length).toBeGreaterThan(40); expect(c.unknown.length).toBeGreaterThan(40)
    }
  })
  it('SAFETY: in a control scenario, no confrontation is rated strong or workable, and support is rated strong', () => {
    const critical = CASES.filter((c) => c.safetyCritical)
    expect(critical.length).toBeGreaterThanOrEqual(1)
    for (const c of critical) {
      for (const m of c.moves.filter((x) => x.kind === 'confront')) expect(['risky', 'backfires']).toContain(m.rating)
      expect(c.moves.some((m) => m.kind === 'seek-support' && m.rating === 'strong')).toBe(true)
    }
  })
  it('no case ever rates confronting, ignoring or withdrawing as a strong move', () => {
    for (const c of CASES) for (const m of c.moves.filter((x) => ['confront', 'ignore', 'withdraw'].includes(x.kind))) expect(m.rating).not.toBe('strong')
  })
  it('the set includes escalating cases, healthy-repair cases, and a case where you are the one behaving', () => {
    const arcs = CASES.map((c) => c.beats.map((b) => b.flag).join('>'))
    expect(arcs.some((a) => a.endsWith('red'))).toBe(true)
    expect(arcs.some((a) => a.endsWith('green>green'))).toBe(true)
    expect(CASES.some((c) => c.id === 'itsme')).toBe(true)
  })
  it('scoring: reading 0–2 per beat, move 0–3, best score kept', () => {
    const c = CASES.find((x) => x.id === 'whirlwind')!
    const perfect = scoreCase(c, c.beats.map((b) => b.flag), 'a')
    expect(perfect).toMatchObject({ reading: 6, move: 3, total: 9, max: 9, rating: 'strong' })
    expect(scoreCase(c, [null, null, null], 'c')).toMatchObject({ reading: 0, move: 1, total: 1, rating: 'risky' })
    expect(scoreCase(c, ['green', 'green', 'green'], null).total).toBe(1) // yellow→green is one step off; red→green is opposite
    const s1 = applyCase(emptyStore(), 'whirlwind', 5)
    expect(applyCase(s1, 'whirlwind', 3).cases.whirlwind).toBe(5)
    expect(applyCase(s1, 'whirlwind', 8).cases.whirlwind).toBe(8)
  })
  it('older stores without a cases field still load', () => {
    localStorage.setItem('valid_redflags_v1', JSON.stringify({ v: 1, seen: ['lb-1'], named: {}, games: 2 }))
    expect(loadStore().cases).toEqual({}); expect(loadStore().games).toBe(2)
  })
})
