import type { ResponseType } from '../types/response'

// ── Content ─────────────────────────────────────────────────────────────────
export type PathwayKey = 'friend' | 'family' | 'work' | 'digital'
export type RegisterKey = 'anxiety' | 'depression' | 'altered' | 'wild'
/** Registers that appear on the board's spiral (everything except the Wild Card) */
export type PlayableRegister = Exclude<RegisterKey, 'wild'>

export interface SocialResponse {
  type: ResponseType
  text: string
  /** Plain-language reason it lands the way it does */
  why: string
}

/** Scenario content is static, so its arrays are read-only. */
export interface SocialScenario {
  /** Unique and stable: stored in journals. Wild cards start with "wild". */
  id: string
  pathway: PathwayKey
  register: RegisterKey
  text: string
  /** Shown before the card is read so anyone can pass without explanation */
  contentNote?: string
  /** Must include a 'validating' response; each type at most once */
  responses: readonly SocialResponse[]
  /** "Sounds supportive, but…" lines */
  mistakes: readonly string[]
}

// ── Players & rounds ────────────────────────────────────────────────────────
export interface Player {
  /** Unique within a game (e.g. "p0") */
  id: string
  name: string
}

/** The five-element Validation Scorecard (self-assessed, 0–5) */
export type ScoreKey = 'emotion' | 'validate' | 'nofix' | 'curious' | 'norescue'

export interface PlayerRound {
  playerId: string
  instinct: string
  /** Heuristic read of the instinct text — a hint only */
  hint: ResponseType
  /** What the player says their instinct was closest to (overrides the hint) */
  selfType: ResponseType
  instinctChecks: ScoreKey[]
  reflection: string
  commitment: string
  commitChecks: ScoreKey[]
}

/** A player's round as saved: their entry plus the name they played under */
export type RoundPlayer = PlayerRound & { name: string }

export interface CoinAward {
  /** A player id, or the sentinel "table" for the whole table */
  to: string
  reason: string
}

export interface RoundRecord {
  id: string
  /** Epoch milliseconds */
  at: number
  scenarioId: string
  pathway: PathwayKey
  players: RoundPlayer[]
  coins: CoinAward[]
}

// ── Journal ─────────────────────────────────────────────────────────────────
export type CommitmentStatus = 'open' | 'tried' | 'skipped'
/** What a player can mark an open commitment as */
export type ResolvedStatus = Exclude<CommitmentStatus, 'open'>

export interface Commitment {
  id: string
  roundId: string
  playerName: string
  scenarioId: string
  text: string
  status: CommitmentStatus
  /** Epoch milliseconds */
  at: number
}

export interface ReviewState {
  /** Leitner box, 0 to REVIEW_DAYS.length - 1 */
  box: number
  /** Epoch milliseconds when the scenario is next due */
  due: number
}

/** Persisted shape. If this changes, bump `v` and add a migration in loadJournal. */
export interface Journal {
  v: 1
  rounds: RoundRecord[]
  commitments: Commitment[]
  /** Keyed by scenario id */
  review: Record<string, ReviewState>
}