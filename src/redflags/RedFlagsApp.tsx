import { useReducer, useState } from 'react'
import type { Flag, PatternId } from './data'
import { caseById } from './cases'
import { applyCase, applyGame, cardsPerPlayer, dealCards, loadStore, MAX_PER_CARD, playerIndexFor, ratingFlood, saveStore, scoreCase, scoreCard, shuffle } from './logic'
import type { Player, Store } from './logic'
import {
  BeatFlag, BeatReveal, CaseIntro, CaseList, Dex, FlagStage, Handoff, MoveChoice, MoveReveal, NameStage, Results, Reveal, Setup, Sources, Zoom,
} from './screens'
import { Shell } from './ui'
import { recordEvent } from '../pilot/events'
import ScreenInputGuard from '../components/ScreenInputGuard'
import { initialState, reducer } from './state'
import type { Phase } from './state'

/** Phases with no game in progress, so leaving needs no confirmation. */
const IDLE_PHASES: ReadonlySet<Phase> = new Set<Phase>(['setup', 'results', 'dex', 'sources', 'cases', 'case-intro', 'move-reveal'])

export default function RedFlagsApp({ onExit, onNext }: { onExit: () => void; onNext: () => void }) {
  const [s, dispatch] = useReducer(reducer, initialState)
  const [store, setStore] = useState<Store>(loadStore)

  // card and player are only meaningful during a quick game; kase only during a case.
  const card = s.cards[s.idx]
  const player = s.players[playerIndexFor(s.idx, s.players.length || 1)]
  const kase = s.caseId ? caseById(s.caseId) : undefined
  const isLastCard = s.idx + 1 >= s.cards.length

  const persist = (updated: Store) => {
    saveStore(updated)
    setStore(updated)
  }

  // Quick game

  const start = (players: Player[], timer: boolean) => {
    const count = players.length * cardsPerPlayer(players.length)
    dispatch({ type: 'START', players, timer, cards: dealCards(count, store.seen, Math.random, store.missed) })
  }

  const pickFlag = (picked: Flag | null) => {
    if (picked === null) resolve(null, null, null)
    else dispatch({ type: 'PICKED', picked, options: shuffle([card.pattern, ...card.decoys]) })
  }

  const resolve = (picked: Flag | null, chosen: PatternId | null, named: boolean | null) => {
    const score = scoreCard(card.flag, picked, named === true)
    dispatch({ type: 'RESOLVE', chosen, result: { cardId: card.id, playerId: player.id, picked, named, ...score } })
  }

  const finishGame = () => {
    persist(applyGame(store, s.results))
    const score = s.results.reduce((sum, r) => sum + r.total, 0)
    const max = s.cards.length * MAX_PER_CARD
    recordEvent('redflags', 'session', { mode: 'quick', players: s.players.length, cards: s.cards.length, score, max, accuracy: Math.round((score / max) * 100) })
  }

  const nextCard = () => {
    if (isLastCard) finishGame()
    dispatch({ type: 'NEXT' })
  }

  // Case mode

  const pickMove = (id: string) => {
    if (!kase) return
    const { reading, move, total, max, rating } = scoreCase(kase, s.beatPicks, id)
    recordEvent('redflags', 'session', { mode: 'case', case: kase.id, reading, move, total, max, rating: rating ?? '' })
    const prevBest = store.cases[kase.id] ?? 0
    persist(applyCase(store, kase.id, total))
    dispatch({ type: 'MOVE_PICK', id, prevBest })
  }

  // Navigation

  const reset = () => dispatch({ type: 'RESET' })
  const back = () => dispatch({ type: 'BACK' })
  const openCases = () => dispatch({ type: 'OPEN_CASES' })
  const pickCase = (id: string) => dispatch({ type: 'PICK_CASE', id })
  const openSources = (from: Phase) => () => dispatch({ type: 'SOURCES', from })

  const exitHome = () => {
    if (IDLE_PHASES.has(s.phase) || window.confirm('Leave this game?')) onExit()
  }

  let flood: Flag | undefined
  if (s.phase === 'reveal') flood = card.flag
  else if (s.phase === 'beat-reveal' && kase) flood = kase.beats[s.beatIdx].flag
  else if (s.phase === 'move-reveal' && kase) flood = ratingFlood(scoreCase(kase, s.beatPicks, s.moveId).rating)

  const renderScreen = () => {
    switch (s.phase) {
      case 'setup':
        return <Setup store={store} onStart={start} onCases={openCases} onSources={openSources('setup')} />
      case 'handoff':
        return <Handoff player={player} n={s.idx + 1} total={s.cards.length} onGo={() => dispatch({ type: 'GO' })} />
      case 'flag':
        return <FlagStage key={card.id} card={card} player={player} n={s.idx + 1} total={s.cards.length} timer={s.timer} showName={s.players.length > 1} onPick={pickFlag} />
      case 'name':
        return s.picked && (
          <NameStage key={card.id} card={card} picked={s.picked} options={s.options} timer={s.timer}
            onName={(id) => resolve(s.picked, id, id !== null && id === card.pattern)} />
        )
      case 'reveal':
        return <Reveal key={card.id} card={card} result={s.results[s.results.length - 1]} chosen={s.chosen} last={isLastCard} onNext={nextCard} />
      case 'results':
        return <Results players={s.players} results={s.results} onAgain={reset} onDex={() => dispatch({ type: 'DEX', from: 'results' })} onNext={onNext} />
      case 'dex':
        return <Dex store={store} onBack={back} onSources={openSources('dex')} />
      case 'sources':
        return <Sources onBack={back} />
      case 'cases':
        return <CaseList store={store} onPick={pickCase} onBack={reset} />
      case 'case-intro':
        return kase && <CaseIntro key={kase.id} c={kase} onStart={() => dispatch({ type: 'CASE_BEGIN' })} />
      case 'beat':
        return kase && <BeatFlag key={`${kase.id}-${s.beatIdx}`} c={kase} i={s.beatIdx} onPick={(flag) => dispatch({ type: 'BEAT_PICK', flag })} />
      case 'beat-reveal':
        return kase && (
          <BeatReveal key={`${kase.id}-r${s.beatIdx}`} c={kase} i={s.beatIdx} picked={s.beatPicks[s.beatIdx]}
            onNext={() => dispatch({ type: 'BEAT_NEXT', beats: kase.beats.length })} />
        )
      case 'zoom':
        return kase && <Zoom key={kase.id} c={kase} picks={s.beatPicks} onNext={() => dispatch({ type: 'TO_MOVE' })} />
      case 'move':
        return kase && <MoveChoice key={kase.id} c={kase} onPick={pickMove} />
      case 'move-reveal':
        return kase && s.moveId && (
          <MoveReveal key={kase.id} c={kase} moveId={s.moveId} picks={s.beatPicks} best={Math.max(s.prevBest, 0)}
            onList={openCases} onAgain={() => pickCase(kase.id)} />
        )
    }
  }

  return (
    <ScreenInputGuard screen={`${s.phase}:${s.idx}:${s.caseId ?? ''}:${s.beatIdx}`}>
      <Shell flood={flood} onExit={exitHome} onDex={s.phase === 'setup' ? () => dispatch({ type: 'DEX', from: 'setup' }) : undefined}>
        {renderScreen()}
      </Shell>
    </ScreenInputGuard>
  )
}