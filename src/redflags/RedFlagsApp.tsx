import { useReducer, useState } from 'react'
import type { Flag, PatternId, RFCard } from './data'
import { caseById } from './cases'
import { applyCase, applyGame, cardsPerPlayer, dealCards, loadStore, playerIndexFor, ratingFlood, saveStore, scoreCase, scoreCard, shuffle } from './logic'
import type { Player, Result, Store } from './logic'
import {
  BeatFlag, BeatReveal, CaseIntro, CaseList, Dex, FlagStage, Handoff, MoveChoice, MoveReveal, NameStage, Results, Reveal, Setup, Sources, Zoom,
} from './screens'
import { Shell } from './ui'
import { recordEvent } from '../pilot/events'

type Phase =
  | 'setup' | 'handoff' | 'flag' | 'name' | 'reveal' | 'results' | 'dex' | 'sources'
  | 'cases' | 'case-intro' | 'beat' | 'beat-reveal' | 'zoom' | 'move' | 'move-reveal'

interface State {
  phase: Phase; back: Phase; players: Player[]; cards: RFCard[]; idx: number; results: Result[]
  picked: Flag | null; options: PatternId[]; chosen: PatternId | null; timer: boolean
  caseId: string | null; beatIdx: number; beatPicks: Flag[]; moveId: string | null; prevBest: number
}
type Action =
  | { type: 'START'; players: Player[]; cards: RFCard[]; timer: boolean }
  | { type: 'GO' } | { type: 'PICKED'; picked: Flag; options: PatternId[] }
  | { type: 'RESOLVE'; result: Result; chosen: PatternId | null } | { type: 'NEXT' }
  | { type: 'DEX'; from: Phase } | { type: 'SOURCES'; from: Phase } | { type: 'BACK' } | { type: 'RESET' }
  | { type: 'OPEN_CASES' } | { type: 'PICK_CASE'; id: string } | { type: 'CASE_BEGIN' }
  | { type: 'BEAT_PICK'; flag: Flag } | { type: 'BEAT_NEXT'; beats: number } | { type: 'TO_MOVE' }
  | { type: 'MOVE_PICK'; id: string; prevBest: number }

const init: State = {
  phase: 'setup', back: 'setup', players: [], cards: [], idx: 0, results: [], picked: null, options: [], chosen: null, timer: true,
  caseId: null, beatIdx: 0, beatPicks: [], moveId: null, prevBest: 0,
}

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'START': return { ...init, phase: a.players.length > 1 ? 'handoff' : 'flag', players: a.players, cards: a.cards, timer: a.timer }
    case 'GO': return { ...s, phase: 'flag' }
    case 'PICKED': return { ...s, phase: 'name', picked: a.picked, options: a.options }
    case 'RESOLVE': return { ...s, phase: 'reveal', results: [...s.results, a.result], chosen: a.chosen }
    case 'NEXT':
      return s.idx + 1 >= s.cards.length
        ? { ...s, phase: 'results' }
        : { ...s, idx: s.idx + 1, phase: s.players.length > 1 ? 'handoff' : 'flag', picked: null, options: [], chosen: null }
    case 'DEX': return { ...s, phase: 'dex', back: a.from }
    case 'SOURCES': return { ...s, phase: 'sources', back: a.from }
    case 'BACK': return { ...s, phase: s.back }
    case 'RESET': return init
    case 'OPEN_CASES': return { ...s, phase: 'cases', back: 'setup' }
    case 'PICK_CASE': return { ...s, phase: 'case-intro', caseId: a.id, beatIdx: 0, beatPicks: [], moveId: null, back: 'cases' }
    case 'CASE_BEGIN': return { ...s, phase: 'beat' }
    case 'BEAT_PICK': return { ...s, phase: 'beat-reveal', beatPicks: [...s.beatPicks, a.flag] }
    case 'BEAT_NEXT': return a.beats > s.beatIdx + 1 ? { ...s, phase: 'beat', beatIdx: s.beatIdx + 1 } : { ...s, phase: 'zoom' }
    case 'TO_MOVE': return { ...s, phase: 'move' }
    case 'MOVE_PICK': return { ...s, phase: 'move-reveal', moveId: a.id, prevBest: a.prevBest }
  }
}

export default function RedFlagsApp({ onExit, onNext }: { onExit: () => void; onNext: () => void }) {
  const [s, dispatch] = useReducer(reducer, init)
  const [store, setStore] = useState<Store>(loadStore)
  const card = s.cards[s.idx]
  const player = s.players[playerIndexFor(s.idx, s.players.length || 1)]
  const multi = s.players.length > 1
  const kase = s.caseId ? caseById(s.caseId) : undefined

  const start = (players: Player[], timer: boolean) =>
    dispatch({ type: 'START', players, timer, cards: dealCards(players.length * cardsPerPlayer(players.length), store.seen, Math.random, store.missed) })

  const resolve = (picked: Flag | null, chosen: PatternId | null, named: boolean | null) => {
    const sc = scoreCard(card.flag, picked, named === true)
    dispatch({ type: 'RESOLVE', chosen, result: { cardId: card.id, playerId: player.id, picked, named, ...sc } })
  }

  const next = () => {
    if (s.idx + 1 >= s.cards.length) {
      const updated = applyGame(store, s.results)
      saveStore(updated); setStore(updated)
      const total = s.results.reduce((n, r) => n + r.total, 0)
      recordEvent('redflags', 'session', { mode: 'quick', players: s.players.length, cards: s.cards.length, score: total, max: s.cards.length * 3, accuracy: Math.round((total / (s.cards.length * 3)) * 100) })
    }
    dispatch({ type: 'NEXT' })
  }

  const pickMove = (id: string) => {
    if (!kase) return
    const sc = scoreCase(kase, s.beatPicks, id)
    const total = sc.total
    recordEvent('redflags', 'session', { mode: 'case', case: kase.id, reading: sc.reading, move: sc.move, total, max: sc.max, rating: sc.rating ?? '' })
    const prevBest = store.cases[kase.id] ?? 0
    const updated = applyCase(store, kase.id, total)
    saveStore(updated); setStore(updated)
    dispatch({ type: 'MOVE_PICK', id, prevBest })
  }

  const idle = ['setup', 'results', 'dex', 'sources', 'cases', 'case-intro', 'move-reveal'].includes(s.phase)
  const exitHome = () => { if (idle || window.confirm('Leave this game?')) onExit() }

  let flood: Flag | undefined
  if (s.phase === 'reveal') flood = card.flag
  else if (s.phase === 'beat-reveal' && kase) flood = kase.beats[s.beatIdx].flag
  else if (s.phase === 'move-reveal' && kase) flood = ratingFlood(scoreCase(kase, s.beatPicks, s.moveId).rating)

  const dexBtn = s.phase === 'setup' ? () => dispatch({ type: 'DEX', from: 'setup' }) : undefined
  const sources = (from: Phase) => () => dispatch({ type: 'SOURCES', from })

  return (
    <Shell flood={flood} onExit={exitHome} onDex={dexBtn}>
      {s.phase === 'setup' && <Setup store={store} onStart={start} onCases={() => dispatch({ type: 'OPEN_CASES' })} onSources={sources('setup')} />}
      {s.phase === 'handoff' && <Handoff player={player} n={s.idx + 1} total={s.cards.length} onGo={() => dispatch({ type: 'GO' })} />}
      {s.phase === 'flag' && (
        <FlagStage key={card.id} card={card} player={player} n={s.idx + 1} total={s.cards.length} timer={s.timer} showName={multi}
          onPick={(f) => (f === null ? resolve(null, null, null) : dispatch({ type: 'PICKED', picked: f, options: shuffle([card.pattern, ...card.decoys]) }))} />
      )}
      {s.phase === 'name' && s.picked && (
        <NameStage key={card.id} card={card} picked={s.picked} options={s.options} timer={s.timer}
          onName={(id) => resolve(s.picked, id, id !== null && id === card.pattern)} />
      )}
      {s.phase === 'reveal' && <Reveal key={card.id} card={card} result={s.results[s.results.length - 1]} chosen={s.chosen} last={s.idx + 1 >= s.cards.length} onNext={next} />}
      {s.phase === 'results' && <Results players={s.players} results={s.results} onAgain={() => dispatch({ type: 'RESET' })} onDex={() => dispatch({ type: 'DEX', from: 'results' })} onNext={onNext} />}
      {s.phase === 'dex' && <Dex store={store} onBack={() => dispatch({ type: 'BACK' })} onSources={sources('dex')} />}
      {s.phase === 'sources' && <Sources onBack={() => dispatch({ type: 'BACK' })} />}

      {s.phase === 'cases' && <CaseList store={store} onPick={(id) => dispatch({ type: 'PICK_CASE', id })} onBack={() => dispatch({ type: 'RESET' })} />}
      {kase && s.phase === 'case-intro' && <CaseIntro key={kase.id} c={kase} onStart={() => dispatch({ type: 'CASE_BEGIN' })} />}
      {kase && s.phase === 'beat' && <BeatFlag key={`${kase.id}-${s.beatIdx}`} c={kase} i={s.beatIdx} onPick={(flag) => dispatch({ type: 'BEAT_PICK', flag })} />}
      {kase && s.phase === 'beat-reveal' && <BeatReveal key={`${kase.id}-r${s.beatIdx}`} c={kase} i={s.beatIdx} picked={s.beatPicks[s.beatIdx]} onNext={() => dispatch({ type: 'BEAT_NEXT', beats: kase.beats.length })} />}
      {kase && s.phase === 'zoom' && <Zoom key={kase.id} c={kase} picks={s.beatPicks} onNext={() => dispatch({ type: 'TO_MOVE' })} />}
      {kase && s.phase === 'move' && <MoveChoice key={kase.id} c={kase} onPick={pickMove} />}
      {kase && s.phase === 'move-reveal' && s.moveId && (
        <MoveReveal key={kase.id} c={kase} moveId={s.moveId} picks={s.beatPicks} best={Math.max(s.prevBest, 0)}
          onList={() => dispatch({ type: 'OPEN_CASES' })} onAgain={() => dispatch({ type: 'PICK_CASE', id: kase.id })} />
      )}
    </Shell>
  )
}

