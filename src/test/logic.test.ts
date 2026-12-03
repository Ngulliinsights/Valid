import { describe, expect, it } from 'vitest'
import { analyzeResponseType } from '../lib/responseAnalysis'
import { TIER_STYLES } from '../config/cardStyles'
import { SCENARIOS } from '../data/scenarios'
import { SCENARIOS as SOCIAL } from '../social/data/content'
import { initialState as initialRedFlagsState, reducer as redFlagsReducer } from '../redflags/state'
import {
  DAY, applyRound, boardScenarios, coinPool, drawScenario, dueIds, emptyJournal, growth,
  loadJournal, milestoneReady, nextReview, saveJournal, spiralPoints, topDogSuggestion,
} from '../social/lib/logic'
import type { RoundRecord, ScoreKey } from '../social/types'

describe('classifier', () => {
  const t = (s: string) => analyzeResponseType(s).primaryType
  it('does not flag "Why don\'t we sit down together?" as antagonising', () => {
    expect(t("Why don't we sit down together?")).not.toBe('invalidating-antagonising')
  })
  it('"what do you need" is validating, and "you need" is not surfaced as a keyword', () => {
    const r = analyzeResponseType("I'm here with you. What do you need right now?")
    expect(r.primaryType).toBe('validating')
    expect(r.keywords).not.toContain('you need')
    expect(r.keywords).toContain('what do you need')
  })
  it('"you need to…" is still antagonising', () => {
    expect(analyzeResponseType('You need to stop this.').primaryType).toBe('invalidating-antagonising')
  })
  it('antagonising', () => {
    expect(t('Just calm down, you need to stop being so dramatic.')).toBe('invalidating-antagonising')
  })
  it('enabling', () => {
    expect(t("Of course you're right to worry, I'd feel exactly the same.")).toBe('invalidating-enabling')
  })
  it('acknowledgement + but is partial', () => {
    expect(t("I hear you, but you should try to talk to someone.")).toBe('partial')
  })
  it('validating', () => {
    expect(t("That sounds exhausting. I'm here with you — what do you need?")).toBe('validating')
  })
  it('empty and no-match fall back to low-confidence partial', () => {
    expect(analyzeResponseType('')).toMatchObject({ primaryType: 'partial', confidence: 'low' })
    expect(analyzeResponseType('banana')).toMatchObject({ confidence: 'low', keywords: [] })
  })
})

describe('professional tier binding (regression)', () => {
  it('each tier\'s style matches what its data actually is', () => {
    expect(TIER_STYLES.tier1.responseType).toBe('invalidating-antagonising')
    expect(TIER_STYLES.tier2.responseType).toBe('partial')
    expect(TIER_STYLES.tier3.responseType).toBe('validating')
    for (const cat of Object.values(SCENARIOS)) for (const sc of Object.values(cat)) {
      expect(sc.responses.tier2.sublabel).toMatch(/PARTIAL/)
      expect(sc.responses.tier3.sublabel).toMatch(/VALIDATING/)
    }
  })
})

describe('social content integrity', () => {
  it('every scenario has exactly one validating card and unique types', () => {
    for (const s of SOCIAL) {
      const types = s.responses.map((r) => r.type)
      expect(types.filter((x) => x === 'validating')).toHaveLength(1)
      expect(new Set(types).size).toBe(types.length)
      expect(s.responses.length).toBeGreaterThanOrEqual(3)
    }
  })
  it('altered-perception scenarios include an enabling card', () => {
    for (const s of SOCIAL.filter((x) => x.register === 'altered'))
      expect(s.responses.some((r) => r.type === 'invalidating-enabling')).toBe(true)
  })
  it('covers every pathway × register once, plus one wild card', () => {
    expect(boardScenarios()).toHaveLength(12)
    expect(SOCIAL.filter((s) => s.register === 'wild')).toHaveLength(1)
    expect(new Set(SOCIAL.map((s) => s.id)).size).toBe(SOCIAL.length)
  })
})

const checks = (n: number): ScoreKey[] => (['emotion', 'validate', 'nofix', 'curious', 'norescue'] as ScoreKey[]).slice(0, n)
const round = (id: string, scenarioId: string, pathway: RoundRecord['pathway'], players: Array<[string, number, number]>): RoundRecord => ({
  id, at: 1_000, scenarioId, pathway, coins: [{ to: 'table', reason: 'x' }],
  players: players.map(([name, i, c], k) => ({
    playerId: `p${k}`, name, instinct: 'x', hint: 'partial', selfType: 'partial',
    instinctChecks: checks(i), reflection: '', commitment: 'Next time I will stay and ask', commitChecks: checks(c),
  })),
})

describe('social logic', () => {
  it('spiral points are finite, in-bounds and distinct', () => {
    const pts = spiralPoints(13, 360)
    expect(pts).toHaveLength(13)
    for (const p of pts) { expect(p.x).toBeGreaterThan(0); expect(p.x).toBeLessThan(360); expect(p.y).toBeGreaterThan(0); expect(p.y).toBeLessThan(360) }
    expect(new Set(pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)).size).toBe(13)
  })
  it('leitner: strong scores advance, weak scores reset', () => {
    expect(nextReview(undefined, 5, 0)).toEqual({ box: 1, due: 3 * DAY })
    expect(nextReview({ box: 4, due: 0 }, 5, 0).box).toBe(4)
    expect(nextReview({ box: 3, due: 0 }, 2, 0)).toEqual({ box: 0, due: DAY })
  })
  it('applyRound records commitments and schedules review using the weakest player', () => {
    const j = applyRound(emptyJournal(), round('r1', 'friend-anxiety', 'friend', [['Ann', 5, 5], ['Bo', 1, 4]]))
    expect(j.commitments).toHaveLength(2)
    expect(j.review['friend-anxiety'].box).toBe(0)
    expect(dueIds(j, 1_000 + DAY)).toEqual(['friend-anxiety'])
    expect(dueIds(j, 1_000)).toEqual([])
  })
  it('wild card does not enter the review schedule', () => {
    expect(applyRound(emptyJournal(), round('r', 'wild-voicenote', 'digital', [['Ann', 2, 4]])).review).toEqual({})
  })
  it('drawScenario: unseen first in register order; due reviews jump the queue; no repeats in a game', () => {
    const j = emptyJournal()
    expect(drawScenario('friend', [], j, 0)?.id).toBe('friend-anxiety')
    expect(drawScenario('friend', ['friend-anxiety'], j, 0)?.id).toBe('friend-depression')
    const seen = { ...j, review: { 'friend-altered': { box: 0, due: 5 }, 'friend-anxiety': { box: 2, due: 9e12 } } }
    expect(drawScenario('friend', [], seen, 10)?.id).toBe('friend-altered')
    expect(drawScenario('friend', ['friend-anxiety', 'friend-depression', 'friend-altered'], j, 0)).toBeNull()
  })
  it('milestone needs all four pathways; wild card does not count', () => {
    const rs = [round('1', 'friend-anxiety', 'friend', [['A', 1, 2]]), round('2', 'family-anxiety', 'family', [['A', 1, 2]]), round('3', 'work-anxiety', 'work', [['A', 1, 2]])]
    expect(milestoneReady(rs)).toBe(false)
    expect(milestoneReady([...rs, round('4', 'wild-voicenote', 'digital', [['A', 1, 2]])])).toBe(false)
    expect(milestoneReady([...rs, round('4', 'digital-anxiety', 'digital', [['A', 1, 2]])])).toBe(true)
  })
  it('coin pool pools table coins; top dog = biggest positive growth, ties shared, none if no growth', () => {
    const rs = [round('1', 'friend-anxiety', 'friend', [['Ann', 0, 4], ['Bo', 3, 4], ['Cy', 5, 5]])]
    expect(coinPool(rs)).toBe(2)
    expect(growth(rs[0].players[0])).toBe(4)
    expect(topDogSuggestion(rs)).toEqual(['p0'])
    expect(topDogSuggestion([round('2', 'a', 'friend', [['X', 2, 2], ['Y', 3, 1]])])).toEqual([])
    expect(topDogSuggestion([round('3', 'a', 'friend', [['X', 1, 3], ['Y', 0, 2]])]).sort()).toEqual(['p0', 'p1'])
  })
  it('keeps Top Dog players with identical names separate by player id', () => {
    expect(topDogSuggestion([round('same-name', 'friend-anxiety', 'friend', [['Ann', 0, 4], ['Ann', 3, 4]])])).toEqual(['p0'])
  })
  it('journal survives corrupt or hostile storage and storage failure', () => {
    localStorage.setItem('valid_social_journal_v1', '{not json')
    expect(loadJournal()).toEqual(emptyJournal())
    expect(localStorage.getItem('valid_social_journal_v1')).toBe(JSON.stringify(emptyJournal()))
    localStorage.setItem('valid_social_journal_v1', JSON.stringify({ v: 1, rounds: 'x' }))
    expect(loadJournal()).toEqual(emptyJournal())
    const orig = Storage.prototype.setItem
    Storage.prototype.setItem = () => { throw new Error('quota') }
    expect(saveJournal(emptyJournal())).toBe(false)
    Storage.prototype.setItem = orig
    expect(saveJournal(emptyJournal())).toBe(true)
  })
  it('drops malformed nested journal records and persists only valid records', () => {
    const valid = round('valid', 'friend-anxiety', 'friend', [['Ann', 1, 3]])
    const invalid = { ...valid, players: [{ ...valid.players[0], instinctChecks: ['unknown'] }] }
    const commitment = { id: 'c1', roundId: 'valid', playerName: 'Ann', scenarioId: 'friend-anxiety', text: 'Ask first', status: 'open', at: 1_000 }
    localStorage.setItem('valid_social_journal_v1', JSON.stringify({
      v: 1,
      rounds: [valid, invalid],
      commitments: [commitment, { ...commitment, status: 'unknown' }],
      review: { 'friend-anxiety': { box: 0, due: 2_000 }, invalid: { box: 9, due: 'soon' } },
    }))

    const loaded = loadJournal()
    expect(loaded.rounds).toEqual([valid])
    expect(loaded.commitments).toEqual([commitment])
    expect(loaded.review).toEqual({ 'friend-anxiety': { box: 0, due: 2_000 } })
    expect(JSON.parse(localStorage.getItem('valid_social_journal_v1')!)).toEqual(loaded)
  })
  it('returns from Evidence to Dex and then to the original screen', () => {
    const dex = redFlagsReducer(initialRedFlagsState, { type: 'DEX', from: 'setup' })
    const evidence = redFlagsReducer(dex, { type: 'SOURCES', from: 'dex' })
    const backToDex = redFlagsReducer(evidence, { type: 'BACK' })
    const backToSetup = redFlagsReducer(backToDex, { type: 'BACK' })
    expect(backToDex.phase).toBe('dex')
    expect(backToSetup.phase).toBe('setup')
  })
})
