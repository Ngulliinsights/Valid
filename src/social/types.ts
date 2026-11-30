import type { ResponseType } from '../types/response'

export type PathwayKey = 'friend' | 'family' | 'work' | 'digital'
export type RegisterKey = 'anxiety' | 'depression' | 'altered' | 'wild'

export interface SocialResponse {
  type: ResponseType
  text: string
  /** Plain-language reason it lands the way it does */
  why: string
}

export interface SocialScenario {
  id: string
  pathway: PathwayKey
  register: RegisterKey
  text: string
  /** Shown before the card is read so anyone can pass without explanation */
  contentNote?: string
  responses: SocialResponse[]
  /** "Sounds supportive, but…" lines */
  mistakes: string[]
}

export interface Player {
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

export interface CoinAward {
  to: string | 'table'
  reason: string
}

export interface RoundRecord {
  id: string
  at: number
  scenarioId: string
  pathway: PathwayKey
  players: Array<PlayerRound & { name: string }>
  coins: CoinAward[]
}

export interface Commitment {
  id: string
  roundId: string
  playerName: string
  scenarioId: string
  text: string
  status: 'open' | 'tried' | 'skipped'
  at: number
}

export interface ReviewState {
  box: number
  due: number
}

export interface Journal {
  v: 1
  rounds: RoundRecord[]
  commitments: Commitment[]
  review: Record<string, ReviewState>
}
