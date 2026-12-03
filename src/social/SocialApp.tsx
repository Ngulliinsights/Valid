import { useCallback, useMemo, useReducer, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import ScreenInputGuard from '../components/ScreenInputGuard'
import { recordEvent } from '../pilot/events'
import { applyRound, clearJournal, dueIds, emptyJournal, loadJournal, saveJournal, score } from './lib/logic'
import { initialState, reducer } from './lib/session'
import type { Phase } from './lib/session'
import Setup from './screens/Setup'
import Board from './screens/Board'
import { FeelingFirst, Shuffle, MakeItPersonal, Coins } from './screens/Round'
import Milestone from './screens/Milestone'
import JournalView from './screens/JournalView'
import type { CoinAward, Journal, Player, PlayerRound, RoundRecord, SocialScenario } from './types'

/** Phases that only make sense while a scenario is in play */
const ROUND_PHASES: ReadonlySet<Phase> = new Set<Phase>(['p1', 'p2', 'p3', 'coins'])

const avg1 = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : 0)

export default function SocialApp({ onExit }: { onExit: () => void }) {
  const [s, dispatch] = useReducer(reducer, initialState)
  const [journal, setJournal] = useState<Journal>(loadJournal)
  const [saveFailed, setSaveFailed] = useState(false)
  const [now] = useState(() => Date.now())
  const [back, setBack] = useState<'setup' | 'board'>('setup')
  // Blocks a double-click on "Finish round" from recording the round twice
  const roundFinished = useRef(false)

  const dueCount = useMemo(() => dueIds(journal, now).length, [journal, now])

  const commit = useCallback((next: Journal) => {
    setJournal(next)
    setSaveFailed(!saveJournal(next))
  }, [])

  const goto = (phase: Phase) => dispatch({ type: 'GOTO', phase })
  const openJournal = (from: 'setup' | 'board') => { setBack(from); goto('journal') }
  const leaveGame = () => {
    if (s.rounds.length === 0 || window.confirm('Leave this game? Finished rounds are already saved to your journal.')) onExit()
  }
  const pick = (scenario: SocialScenario) => { roundFinished.current = false; dispatch({ type: 'PICK', scenario }) }

  const finishRound = (awards: CoinAward[]) => {
    const scenario = s.scenario
    if (!scenario || roundFinished.current) return
    const players = s.players.flatMap((p) => {
      const entry = s.entries[p.id]
      return entry ? [{ ...entry, name: p.name }] : []
    })
    if (players.length === 0) return
    roundFinished.current = true

    const at = Date.now()
    const rec: RoundRecord = {
      id: `${at}-${Math.random().toString(36).slice(2, 8)}`, at,
      scenarioId: scenario.id, pathway: scenario.pathway, coins: awards, players,
    }
    recordEvent('social', 'session', {
      scenario: rec.scenarioId, pathway: rec.pathway, players: players.length,
      instinctAvg: avg1(players.map((p) => score(p.instinctChecks))),
      commitAvg: avg1(players.map((p) => score(p.commitChecks))),
      coins: awards.length,
    })
    commit(applyRound(journal, rec))
    dispatch({ type: 'FINISH_ROUND', record: rec })
  }

  const screen = `${s.phase}:${s.scenario?.id ?? ''}:${s.rounds.length}`
  const guarded = (content: ReactNode) => <ScreenInputGuard screen={screen}>{content}</ScreenInputGuard>

  // A round screen without a scenario can't render; fall back to the board instead of crashing.
  const scenario = s.scenario
  const phase: Phase = ROUND_PHASES.has(s.phase) && !scenario ? 'board' : s.phase
  const common = { scenario: scenario as SocialScenario, players: s.players, onExit: leaveGame }
  const setEntry = (entry: PlayerRound) => dispatch({ type: 'SET_ENTRY', entry })

  switch (phase) {
    case 'setup':
      return guarded(<Setup onStart={(p: Player[]) => dispatch({ type: 'START', players: p })} onExit={onExit} onJournal={() => openJournal('setup')} dueCount={dueCount} />)
    case 'board':
      return guarded(<Board rounds={s.rounds} journal={journal} now={now} onPick={pick}
        onMilestone={() => goto('milestone')} onExit={leaveGame} onJournal={() => openJournal('board')} />)
    case 'p1':
      return guarded(<FeelingFirst {...common} onEntry={setEntry} onDone={() => goto('p2')} onPass={() => dispatch({ type: 'ABANDON_ROUND' })} />)
    case 'p2':
      return guarded(<Shuffle {...common} entries={s.entries} onNext={() => goto('p3')} />)
    case 'p3':
      return guarded(<MakeItPersonal {...common} entries={s.entries} onEntry={setEntry} onDone={() => goto('coins')} />)
    case 'coins':
      return guarded(<Coins {...common} onFinish={finishRound} />)
    case 'milestone':
      return guarded(<Milestone rounds={s.rounds} players={s.players} onKeepPlaying={() => goto('board')} onFinish={onExit} onExit={leaveGame} />)
    case 'journal':
      return guarded(<JournalView journal={journal} now={now} saveFailed={saveFailed} onExit={onExit}
        onBack={() => goto(s.players.length ? 'board' : back)}
        onClear={() => { clearJournal(); commit(emptyJournal()) }}
        onSetStatus={(id, status) => commit({ ...journal, commitments: journal.commitments.map((c) => (c.id === id ? { ...c, status } : c)) })} />)
    default: {
      const unhandled: never = phase
      return unhandled
    }
  }
}