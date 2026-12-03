import { getItem, removeItem, setItem } from '../../lib/storage'
import { PATHWAY_ORDER, REGISTER_ORDER, SCENARIOS, SCORE_ITEMS } from '../data/content'
import type {
  CoinAward, Journal, PathwayKey, PlayerRound, ReviewState, RoundRecord, SocialScenario,
} from '../types'

export const DAY = 24 * 60 * 60 * 1000
/** Days until a scenario returns, by Leitner box 0…4 */
export const REVIEW_DAYS = [1, 3, 7, 21, 60] as const
/** Lowest instinct score at which a scenario moves up a Leitner box */
const PROMOTE_SCORE = 4
/** Tolerance when comparing averaged growth values */
const EPSILON = 1e-9

const WILD_IDS = new Set(SCENARIOS.filter((s) => s.register === 'wild').map((s) => s.id))
const isWildId = (scenarioId: string) => WILD_IDS.has(scenarioId) || scenarioId.startsWith('wild')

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
  const box = lowestScore >= PROMOTE_SCORE ? Math.min((prev?.box ?? 0) + 1, REVIEW_DAYS.length - 1) : 0
  return { box, due: now + REVIEW_DAYS[box] * DAY }
}

export const dueIds = (j: Journal, now: number) =>
  Object.entries(j.review)
    .filter(([, r]) => r.due <= now)
    .sort((a, b) => a[1].due - b[1].due)
    .map(([id]) => id)

const REGISTER_RANK = new Map<string, number>(REGISTER_ORDER.map((r, i) => [r as string, i]))
const registerRank = (register: string) => REGISTER_RANK.get(register) ?? REGISTER_ORDER.length

type Rank = readonly [group: number, order: number]
const GROUP_DUE = 0
const GROUP_NEW = 1
const GROUP_WAITING = 2

/** Sort key as [group, order within group]; lower is drawn sooner */
function drawRank(s: SocialScenario, j: Journal, now: number): Rank {
  const r = j.review[s.id]
  if (!r) return [GROUP_NEW, registerRank(s.register)]
  return [r.due <= now ? GROUP_DUE : GROUP_WAITING, r.due]
}

const isBetter = (a: Rank, b: Rank) => (a[0] !== b[0] ? a[0] < b[0] : a[1] < b[1])

/**
 * Pick the next scenario in a pathway: due-for-review first, then never-seen
 * (in escalating register order), then the least-recently-due. Skips anything
 * already played in the current game and the Wild Card.
 */
export function drawScenario(
  pathway: PathwayKey, playedThisGame: readonly string[], j: Journal, now: number,
): SocialScenario | null {
  const played = new Set(playedThisGame)
  let best: SocialScenario | null = null
  let bestRank: Rank | null = null
  for (const s of SCENARIOS) {
    if (s.pathway !== pathway || s.register === 'wild' || played.has(s.id)) continue
    const rank = drawRank(s, j, now)
    // Strict comparison, so ties go to the earlier scenario
    if (!bestRank || isBetter(rank, bestRank)) {
      best = s
      bestRank = rank
    }
  }
  return best
}

// ── Game progress ───────────────────────────────────────────────────────────
export const pathwaysTouched = (rounds: readonly RoundRecord[]) =>
  new Set(rounds.filter((r) => r.scenarioId && !isWildId(r.scenarioId)).map((r) => r.pathway))

/** Milestone unlocks once every pathway has been walked at least once */
export const milestoneReady = (rounds: readonly RoundRecord[]) => {
  const touched = pathwaysTouched(rounds)
  return PATHWAY_ORDER.every((p) => touched.has(p))
}

/** Pooled team coins: one per completed round plus every coin the table awards */
export const coinPool = (rounds: readonly RoundRecord[]) =>
  rounds.reduce((n, r) => n + 1 + r.coins.length, 0)

/** Return player IDs with the biggest average growth (> 0). Ties return everyone. */
export function topDogSuggestion(rounds: readonly RoundRecord[]): string[] {
  const growthById = new Map<string, number[]>()
  for (const r of rounds) {
    for (const p of r.players) {
      const values = growthById.get(p.playerId)
      if (values) values.push(growth(p))
      else growthById.set(p.playerId, [growth(p)])
    }
  }
  const averages = [...growthById].map(([id, g]) => [id, g.reduce((a, b) => a + b, 0) / g.length] as const)
  const best = Math.max(0, ...averages.map(([, value]) => value))
  return best > EPSILON ? averages.filter(([, value]) => Math.abs(value - best) < EPSILON).map(([id]) => id) : []
}

export const coinsFor = (awards: readonly CoinAward[], id: string) => awards.filter((a) => a.to === id).length

// ── Journal ─────────────────────────────────────────────────────────────────
export const emptyJournal = (): Journal => ({ v: 1, rounds: [], commitments: [], review: {} })

/** Pure: fold a finished round into the journal (rounds, commitments, review schedule) */
export function applyRound(j: Journal, rec: RoundRecord): Journal {
  const commitments = rec.players
    .filter((p) => p.commitment.trim())
    .map((p) => ({
      id: `${rec.id}-${p.playerId}`, roundId: rec.id, playerName: p.name, scenarioId: rec.scenarioId,
      text: p.commitment.trim(), status: 'open' as const, at: rec.at,
    }))

  let review = j.review
  if (!isWildId(rec.scenarioId) && rec.players.length > 0) {
    const lowest = Math.min(...rec.players.map((p) => score(p.instinctChecks)))
    review = { ...j.review, [rec.scenarioId]: nextReview(j.review[rec.scenarioId], lowest, rec.at) }
  }

  return { ...j, rounds: [...j.rounds, rec], commitments: [...j.commitments, ...commitments], review }
}

const KEY = 'valid_social_journal_v1'
const BACKUP_KEY = `${KEY}_backup`

// Derived from the UI's own item list so validation can't drift from what the app writes.
const SCORE_CHECKS: readonly unknown[] = SCORE_ITEMS.map((item) => item.key)
const RESPONSE_TYPES: readonly unknown[] = ['invalidating-antagonising', 'invalidating-enabling', 'partial', 'validating']
const COMMITMENT_STATUSES: readonly unknown[] = ['open', 'tried', 'skipped']

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value)

const isString = (value: unknown): value is string => typeof value === 'string'
const isFiniteNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
const isScoreChecks = (value: unknown): value is PlayerRound['instinctChecks'] =>
  Array.isArray(value) && value.every((check) => SCORE_CHECKS.includes(check))
const isResponseType = (value: unknown): boolean => RESPONSE_TYPES.includes(value)

function isPlayerRound(value: unknown): value is RoundRecord['players'][number] {
  if (!isRecord(value)) return false
  return isString(value.playerId) && isString(value.name) && isString(value.instinct) &&
    isResponseType(value.hint) && isResponseType(value.selfType) &&
    isScoreChecks(value.instinctChecks) && isString(value.reflection) && isString(value.commitment) &&
    isScoreChecks(value.commitChecks)
}

function isRoundRecord(value: unknown): value is RoundRecord {
  if (!isRecord(value)) return false
  return isString(value.id) && isFiniteNumber(value.at) && isString(value.scenarioId) &&
    PATHWAY_ORDER.includes(value.pathway as PathwayKey) &&
    Array.isArray(value.coins) && value.coins.every((coin) =>
      isRecord(coin) && isString(coin.to) && isString(coin.reason)) &&
    Array.isArray(value.players) && value.players.length > 0 && value.players.every(isPlayerRound)
}

function isCommitment(value: unknown): value is Journal['commitments'][number] {
  if (!isRecord(value)) return false
  return isString(value.id) && isString(value.roundId) && isString(value.playerName) &&
    isString(value.scenarioId) && isString(value.text) &&
    COMMITMENT_STATUSES.includes(value.status) && isFiniteNumber(value.at)
}

function isReviewState(value: unknown): value is ReviewState {
  return isRecord(value) && typeof value.box === 'number' && Number.isInteger(value.box) &&
    value.box >= 0 && value.box < REVIEW_DAYS.length && isFiniteNumber(value.due)
}

/** Start fresh, but keep the unreadable original under a backup key rather than destroying it. */
function resetJournal(raw?: string | null): Journal {
  if (raw) {
    try { setItem(BACKUP_KEY, raw) } catch { /* best effort */ }
  }
  const empty = emptyJournal()
  saveJournal(empty)
  return empty
}

export function loadJournal(): Journal {
  let raw: string | null = null
  try {
    raw = getItem(KEY)
    if (!raw) return emptyJournal()
    const stored: unknown = JSON.parse(raw)
    if (!isRecord(stored) || stored.v !== 1) return resetJournal(raw)

    const rounds = Array.isArray(stored.rounds) ? stored.rounds.filter(isRoundRecord) : []
    const commitments = Array.isArray(stored.commitments) ? stored.commitments.filter(isCommitment) : []
    const review: Journal['review'] = {}
    if (isRecord(stored.review)) {
      for (const [id, value] of Object.entries(stored.review)) {
        if (isReviewState(value)) review[id] = value
      }
    }
    const clean: Journal = { v: 1, rounds, commitments, review }
    if (JSON.stringify(clean) !== JSON.stringify(stored)) saveJournal(clean)
    return clean
  } catch {
    return resetJournal(raw)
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

/** Removes the journal and any recovery backup from this device. */
export function clearJournal() {
  removeItem(KEY)
  removeItem(BACKUP_KEY)
}