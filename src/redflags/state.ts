import type { Flag, PatternId, RFCard } from './data'
import type { Player, Result } from './logic'

export type Phase =
  | 'setup' | 'handoff' | 'flag' | 'name' | 'reveal' | 'results' | 'dex' | 'sources'
  | 'cases' | 'case-intro' | 'beat' | 'beat-reveal' | 'zoom' | 'move' | 'move-reveal'

interface State {
  phase: Phase
  // Navigation: where Back returns to from the Dex or case list, and from Sources
  back: Phase
  sourceBack: Phase | null
  // Quick game
  players: Player[]
  cards: RFCard[]
  idx: number
  results: Result[]
  picked: Flag | null
  options: PatternId[]
  chosen: PatternId | null
  timer: boolean
  // Case mode
  caseId: string | null
  beatIdx: number
  beatPicks: Flag[]
  moveId: string | null
  prevBest: number
}

type Action =
  // Quick game
  | { type: 'START'; players: Player[]; cards: RFCard[]; timer: boolean }
  | { type: 'GO' }
  | { type: 'PICKED'; picked: Flag; options: PatternId[] }
  | { type: 'RESOLVE'; result: Result; chosen: PatternId | null }
  | { type: 'NEXT' }
  // Navigation
  | { type: 'DEX'; from: Phase }
  | { type: 'SOURCES'; from: Phase }
  | { type: 'BACK' }
  | { type: 'RESET' }
  // Case mode
  | { type: 'OPEN_CASES' }
  | { type: 'PICK_CASE'; id: string }
  | { type: 'CASE_BEGIN' }
  | { type: 'BEAT_PICK'; flag: Flag }
  | { type: 'BEAT_NEXT'; beats: number }
  | { type: 'TO_MOVE' }
  | { type: 'MOVE_PICK'; id: string; prevBest: number }

export const initialState: State = {
  phase: 'setup', back: 'setup', sourceBack: null,
  players: [], cards: [], idx: 0, results: [], picked: null, options: [], chosen: null, timer: true,
  caseId: null, beatIdx: 0, beatPicks: [], moveId: null, prevBest: 0,
}

/** With more than one player, each turn starts by passing the phone */
const turnPhase = (players: readonly Player[]): Phase => (players.length > 1 ? 'handoff' : 'flag')

export function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'START': return { ...initialState, phase: turnPhase(a.players), players: a.players, cards: a.cards, timer: a.timer }
    case 'GO': return { ...s, phase: 'flag' }
    case 'PICKED': return { ...s, phase: 'name', picked: a.picked, options: a.options }
    case 'RESOLVE': return { ...s, phase: 'reveal', results: [...s.results, a.result], chosen: a.chosen }
    case 'NEXT':
      return s.idx + 1 >= s.cards.length
        ? { ...s, phase: 'results' }
        : { ...s, idx: s.idx + 1, phase: turnPhase(s.players), picked: null, options: [], chosen: null }
    case 'DEX': return { ...s, phase: 'dex', back: a.from }
    case 'SOURCES': return { ...s, phase: 'sources', sourceBack: a.from }
    case 'BACK':
      return s.phase === 'sources'
        ? { ...s, phase: s.sourceBack ?? s.back, sourceBack: null }
        : { ...s, phase: s.back }
    case 'RESET': return initialState
    case 'OPEN_CASES': return { ...s, phase: 'cases', back: 'setup' }
    case 'PICK_CASE': return { ...s, phase: 'case-intro', caseId: a.id, beatIdx: 0, beatPicks: [], moveId: null, back: 'cases' }
    case 'CASE_BEGIN': return { ...s, phase: 'beat' }
    case 'BEAT_PICK': return { ...s, phase: 'beat-reveal', beatPicks: [...s.beatPicks, a.flag] }
    case 'BEAT_NEXT': return s.beatIdx + 1 < a.beats ? { ...s, phase: 'beat', beatIdx: s.beatIdx + 1 } : { ...s, phase: 'zoom' }
    case 'TO_MOVE': return { ...s, phase: 'move' }
    case 'MOVE_PICK': return { ...s, phase: 'move-reveal', moveId: a.id, prevBest: a.prevBest }
  }
}