import type { Player, PlayerRound, RoundRecord, SocialScenario } from '../types'

export type Phase = 'setup' | 'board' | 'p1' | 'p2' | 'p3' | 'coins' | 'milestone' | 'journal'

export interface State {
  phase: Phase
  players: Player[]
  rounds: RoundRecord[]
  scenario: SocialScenario | null
  entries: Record<string, PlayerRound>
}

export type Action =
  | { type: 'START'; players: Player[] }
  | { type: 'PICK'; scenario: SocialScenario }
  | { type: 'SET_ENTRY'; entry: PlayerRound }
  | { type: 'GOTO'; phase: Phase }
  | { type: 'FINISH_ROUND'; record: RoundRecord }
  | { type: 'ABANDON_ROUND' }
  | { type: 'RESET' }

export const initialState: State = { phase: 'setup', players: [], rounds: [], scenario: null, entries: {} }

export function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'START': return { ...initialState, phase: 'board', players: a.players }
    case 'PICK': return { ...s, phase: 'p1', scenario: a.scenario, entries: {} }
    case 'SET_ENTRY': return { ...s, entries: { ...s.entries, [a.entry.playerId]: a.entry } }
    case 'GOTO': return { ...s, phase: a.phase }
    case 'FINISH_ROUND': return { ...s, phase: 'board', rounds: [...s.rounds, a.record], scenario: null, entries: {} }
    case 'ABANDON_ROUND': return { ...s, phase: 'board', scenario: null, entries: {} }
    case 'RESET': return initialState
  }
}
