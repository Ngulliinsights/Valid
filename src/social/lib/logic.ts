import { getItem, removeItem, setItem } from '../../lib/storage'
import { PATHWAY_ORDER, REGISTER_ORDER, SCENARIOS } from '../data/content'
import type {
  CoinAward, Journal, PathwayKey, PlayerRound, ReviewState, RoundRecord, SocialScenario,
} from '../types'

export const DAY = 24 * 60 * 60 * 1000
/** Days until a scenario returns, by Leitner box 0…4 */
export const REVIEW_DAYS = [1, 3, 7, 21, 60] as const

export const score = (checks: readonly string[]) => new Set(checks).size

/** Growth = commitment score − instinct score. Can be ≤ 0; that is data, not failure. */
export const growth = (p: Pick<PlayerRound, 'instinctChecks' | 'commitChecks'>) =>
  score(p.commitChecks) - score(p.instinctChecks)

// ── Spiral board ────────────────────────────────────────────────────────────
const SPIRAL_TURNS = 2
const spiralAt = (t: number, size: number) => {
  const a = -Math.PI / 2 + t * SPIRAL_TURNS * 2 * Math.PI
  const r = size * 0.15 + t * size * 0.3
  return { x: size / 2 + r * Math.cos(a), y: size / 2 + r * Math.sin(a) }
}

/** Node positions along the spiral */
export function spiralPoints(n: number, size = 360): Array<{ x: number; y: number }> {
  return Array.from({ length: n }, (_, i) => spiralAt(n === 1 ? 1 : i / (n - 1), size))
}

/** Densely sampled path so the spiral draws as a smooth curve, not a polygon */
export function spiralPath(size = 360, samples = 180): string {
  return Array.from({ length: samples + 1 }, (_, i) => {
    const { x, y } = spiralAt(i / samples, size)
    return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`
  }).join(' ')
}

/** Board order: walk each register across the four pathways (familiar → intense) */
export const boardScenarios = (): SocialScenario[] =>
  REGISTER_ORDER.flatMap((reg) =>
    PATHWAY_ORDER.map((p) => SCENARIOS.find((s) => s.pathway === p && s.register === reg)).filter(
      (s): s is SocialScenario => !!s,
    ),
  )

export const wildCard = () => SCENARIOS.find((s) => s.register === 'wild')

// ── Review scheduling (Leitner) ─────────────────────────────────────────────
export function nextReview(prev: ReviewState | undefined, lowestScore: number, now: number): ReviewState {
  const box = lowestScore >= 4 ? Math.min((prev?.box ?? 0) + 1, REVIEW_DAYS.length - 1) : 0
  return { box, due: now + REVIEW_DAYS[box] * DAY }
}

export const dueIds = (j: Journal, now: number) =>
  Object.entries(j.review)
    .filter(([, r]) => r.due <= now)
    .sort((a, b) => a[1].due - b[1].due)
    .map(([id]) => id)

/**
 * Pick the next scenario in a pathway: due-for-review first, then never-seen
 * (in escalating register order), then the least-recently-due. Skips anything
 * already played in the current game and the Wild Card.
 */
export function drawScenario(
  pathway: PathwayKey, playedThisGame: readonly string[], j: Journal, now: number,
): SocialScenario | null {
  const pool = SCENARIOS.filter(
    (s) => s.pathway === pathway && s.register !== 'wild' && !playedThisGame.includes(s.id),
  )
  const rank = (s: SocialScenario) => {
    const r = j.review[s.id]
    const reg = REGISTER_ORDER.indexOf(s.register as never)
    if (r && r.due <= now) return [0, r.due]
    if (!r) return [1, reg]
    return [2, r.due]
  }
  return [...pool].sort((a, b) => {
    const [ga, ka] = rank(a), [gb, kb] = rank(b)
    return ga - gb || ka - kb
  })[0] ?? null
}

// ── Game progress ───────────────────────────────────────────────────────────
export const pathwaysTouched = (rounds: readonly RoundRecord[]) =>
  new Set(rounds.filter((r) => r.scenarioId && !r.scenarioId.startsWith('wild')).map((r) => r.pathway))

/** Milestone unlocks once every pathway has been walked at least once */
export const milestoneReady = (rounds: readonly RoundRecord[]) =>
  PATHWAY_ORDER.every((p) => pathwaysTouched(rounds).has(p))

/** Pooled team coins: one per completed round plus every coin the table awards */
export const coinPool = (rounds: readonly RoundRecord[]) =>
  rounds.reduce((n, r) => n + 1 + r.coins.length, 0)

/** Suggest Top Dog: biggest average growth (> 0). Ties return everyone — the table decides. */
export function topDogSuggestion(rounds: readonly RoundRecord[]): string[] {
  const acc = new Map<string, number[]>()
  for (const r of rounds) for (const p of r.players) {
    acc.set(p.name, [...(acc.get(p.name) ?? []), growth(p)])
  }
  const avg = [...acc].map(([name, g]) => [name, g.reduce((a, b) => a + b, 0) / g.length] as const)
  const best = Math.max(0, ...avg.map(([, v]) => v))
  return best > 0 ? avg.filter(([, v]) => v === best).map(([n]) => n) : []
}

export const coinsFor = (awards: readonly CoinAward[], id: string) => awards.filter((a) => a.to === id).length

// ── Journal ─────────────────────────────────────────────────────────────────
export const emptyJournal = (): Journal => ({ v: 1, rounds: [], commitments: [], review: {} })

/** Pure: fold a finished round into the journal (rounds, commitments, review schedule) */
export function applyRound(j: Journal, rec: RoundRecord): Journal {
  const lowest = Math.min(...rec.players.map((p) => score(p.instinctChecks)))
  return {
    ...j,
    rounds: [...j.rounds, rec],
    commitments: [
      ...j.commitments,
      ...rec.players
        .filter((p) => p.commitment.trim())
        .map((p, i) => ({
          id: `${rec.id}-${i}`, roundId: rec.id, playerName: p.name, scenarioId: rec.scenarioId,
          text: p.commitment.trim(), status: 'open' as const, at: rec.at,
        })),
    ],
    review: rec.scenarioId.startsWith('wild')
      ? j.review
      : { ...j.review, [rec.scenarioId]: nextReview(j.review[rec.scenarioId], lowest, rec.at) },
  }
}

const KEY = 'valid_social_journal_v1'

export function loadJournal(): Journal {
  try {
    const raw = getItem(KEY)
    if (!raw) return emptyJournal()
    const j = JSON.parse(raw) as Partial<Journal>
    if (j?.v !== 1 || !Array.isArray(j.rounds) || !Array.isArray(j.commitments) || typeof j.review !== 'object' || !j.review)
      return emptyJournal()
    return j as Journal
  } catch {
    return emptyJournal()
  }
}

/** @returns false if storage is unavailable or full */
export function saveJournal(j: Journal): boolean {
  try {
    return setItem(KEY, JSON.stringify(j))
  } catch {
    return false
  }
}

export function clearJournal() {
  removeItem(KEY)
}
