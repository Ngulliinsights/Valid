import { getItem, removeItem, setItem } from '../lib/storage'
import { CARDS } from './data'
import type { Flag, PatternId, RFCard } from './data'
import { MOVE_POINTS } from './cases'
import type { CaseFile, MoveRating } from './cases'

export interface Player { id: string; name: string }
export interface Result {
  cardId: string; playerId: string
  picked: Flag | null
  /** null = naming round never reached */
  named: boolean | null
  flagPts: number; namePts: number; total: number
}

const ORDER: Flag[] = ['red', 'yellow', 'green']
/** Points for an exact flag, and for naming the pattern */
const FLAG_MAX = 2
const NAME_POINTS = 1
export const MAX_PER_CARD = FLAG_MAX + NAME_POINTS
const MOVE_MAX = 3
const CARD_BY_ID = new Map(CARDS.map((c) => [c.id, c]))

/** Exact flag = 2, one step away (red↔yellow, yellow↔green) = 1, opposite or no answer = 0. Naming = +1. */
export function scoreCard(actual: Flag, picked: Flag | null, named: boolean): { flagPts: number; namePts: number; total: number } {
  const flagPts = picked === null ? 0 : Math.max(0, FLAG_MAX - Math.abs(ORDER.indexOf(actual) - ORDER.indexOf(picked)))
  const namePts = named ? NAME_POINTS : 0
  return { flagPts, namePts, total: flagPts + namePts }
}

export function shuffle<T>(a: readonly T[], rng: () => number = Math.random): T[] {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] }
  return r
}

export const cardsPerPlayer = (players: number) => (players <= 1 ? 10 : Math.max(1, Math.min(4, Math.floor(CARDS.length / players))))
export const playerIndexFor = (cardIndex: number, players: number) => cardIndex % players

/**
 * Deal n unique cards with a balanced mix (~40% red, 28% yellow, 32% green) so the game
 * never teaches that everything is a red flag. Unseen cards come first.
 */
export function dealCards(n: number, seen: readonly string[], rng: () => number = Math.random, missed: readonly string[] = []): RFCard[] {
  const want = Math.min(n, CARDS.length)
  const red = Math.round(want * 0.4), yellow = Math.round(want * 0.28)
  const quota: Record<Flag, number> = { red, yellow, green: want - red - yellow }
  const seenIds = new Set(seen)
  const missedIds = new Set(missed)
  const used = new Set<string>()
  const pick = (pool: RFCard[], k: number) => {
    // spaced review: unseen first, then cards you missed, then everything else
    const fresh: RFCard[] = [], weak: RFCard[] = [], rest: RFCard[] = []
    for (const c of pool) {
      if (used.has(c.id)) continue
      if (!seenIds.has(c.id)) fresh.push(c)
      else if (missedIds.has(c.id)) weak.push(c)
      else rest.push(c)
    }
    // shuffle order matters: it fixes the sequence of rng calls
    const ranked = [...shuffle(fresh, rng), ...shuffle(weak, rng), ...shuffle(rest, rng)]
    for (const c of ranked.slice(0, k)) used.add(c.id)
  }
  for (const f of ORDER) pick(CARDS.filter((c) => c.flag === f), quota[f])
  if (used.size < want) pick(CARDS, want - used.size)
  return shuffle(CARDS.filter((c) => used.has(c.id)), rng)
}

export function standings(players: readonly Player[], results: readonly Result[]) {
  return players
    .map((p) => {
      const mine = results.filter((r) => r.playerId === p.id)
      const total = mine.reduce((s, r) => s + r.total, 0)
      const max = mine.length * MAX_PER_CARD
      return { player: p, total, cards: mine.length, accuracy: max ? Math.round((total / max) * 100) : 0 }
    })
    .sort((a, b) => b.total - a.total)
}

export const winnerIds = (st: ReturnType<typeof standings>) =>
  st.length && st[0].total > 0 ? st.filter((s) => s.total === st[0].total).map((s) => s.player.id) : []

// ── Persistence (device-only) ───────────────────────────────────────────────
export interface Store { v: 1; seen: string[]; named: Partial<Record<PatternId, number>>; games: number; /** best total per case id */ cases: Record<string, number>; /** card ids not yet called exactly; they return first next cycle */ missed: string[] }
const KEY = 'valid_redflags_v1'
export const emptyStore = (): Store => ({ v: 1, seen: [], named: {}, games: 0, cases: {}, missed: [] })

export function loadStore(): Store {
  try {
    const j = JSON.parse(getItem(KEY) ?? 'null') as Partial<Store> | null
    if (!j || j.v !== 1 || !Array.isArray(j.seen) || typeof j.named !== 'object' || !j.named || typeof j.games !== 'number') return emptyStore()
    return { ...(j as Store), cases: j.cases && typeof j.cases === 'object' ? j.cases : {}, missed: Array.isArray(j.missed) ? j.missed : [] }
  } catch { return emptyStore() }
}
export function saveStore(s: Store): boolean {
  return setItem(KEY, JSON.stringify(s))
}
export function clearStore() { removeItem(KEY) }

/** Pure: fold a finished game into the store. A pattern counts as learned when named correctly. */
export function applyGame(s: Store, results: readonly Result[]): Store {
  const seen = new Set(s.seen)
  const named = { ...s.named }
  const missed = new Set(s.missed)
  for (const r of results) {
    seen.add(r.cardId)
    if (r.flagPts < FLAG_MAX) missed.add(r.cardId)
    else if (r.named) missed.delete(r.cardId)
    if (r.named) {
      const pid = CARD_BY_ID.get(r.cardId)!.pattern
      named[pid] = (named[pid] ?? 0) + 1
    }
  }
  // once every card has been seen, start a fresh cycle
  const all = seen.size >= CARDS.length
  return { v: 1, seen: all ? [] : [...seen], named, games: s.games + 1, cases: s.cases, missed: [...missed] }
}

// ── Case Files ──────────────────────────────────────────────────────────────
export const CASE_READING_MAX = 6
export interface CaseScore { reading: number; readingMax: number; move: number; moveMax: number; total: number; max: number; rating: MoveRating | null }

/** Highest total a case can score */
export const caseMaxScore = (c: CaseFile) => c.beats.length * FLAG_MAX + MOVE_MAX

/** Reading: each beat scored like a quick flag (0–2). Move: strong 3 · workable 2 · risky 1 · backfires 0. */
export function scoreCase(c: CaseFile, picks: ReadonlyArray<Flag | null>, moveId: string | null): CaseScore {
  const reading = c.beats.reduce((n, b, i) => n + scoreCard(b.flag, picks[i] ?? null, false).flagPts, 0)
  const mv = c.moves.find((m) => m.id === moveId)
  const move = mv ? MOVE_POINTS[mv.rating] : 0
  const readingMax = c.beats.length * FLAG_MAX
  return { reading, readingMax, move, moveMax: MOVE_MAX, total: reading + move, max: caseMaxScore(c), rating: mv?.rating ?? null }
}

/** Pure: keep the best total per case. */
export function applyCase(s: Store, caseId: string, total: number): Store {
  return { ...s, cases: { ...s.cases, [caseId]: Math.max(s.cases[caseId] ?? 0, total) } }
}

const RATING_FLOOD: Record<MoveRating, Flag> = { strong: 'green', workable: 'yellow', risky: 'red', backfires: 'red' }
/** Reveal-screen colour for a chosen move. Words are always shown too, so colour is never the only cue. */
export const ratingFlood = (r: MoveRating | null): Flag | undefined => (r ? RATING_FLOOD[r] : undefined)