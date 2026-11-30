import { useCallback, useReducer, useState } from 'react'
import { applyRound, clearJournal, dueIds, emptyJournal, loadJournal, saveJournal } from './lib/logic'
import { initialState, reducer } from './lib/session'
import Setup from './screens/Setup'
import Board from './screens/Board'
import { FeelingFirst, Shuffle, MakeItPersonal, Coins } from './screens/Round'
import Milestone from './screens/Milestone'
import JournalView from './screens/JournalView'
import type { CoinAward, Journal, Player, RoundRecord, SocialScenario } from './types'
import { recordEvent } from '../pilot/events'
import { score } from './lib/logic'

export default function SocialApp({ onExit }: { onExit: () => void }) {
  const [s, dispatch] = useReducer(reducer, initialState)
  const [journal, setJournal] = useState<Journal>(loadJournal)
  const [saveFailed, setSaveFailed] = useState(false)
  const [now] = useState(() => Date.now())
  const [back, setBack] = useState<'setup' | 'board'>('setup')

  const commit = useCallback((next: Journal) => {
    setJournal(next)
    setSaveFailed(!saveJournal(next))
  }, [])

  const openJournal = (from: 'setup' | 'board') => { setBack(from); dispatch({ type: 'GOTO', phase: 'journal' }) }
  const leaveGame = () => { if (s.rounds.length === 0 || window.confirm('Leave this game? Finished rounds are already saved to your journal.')) onExit() }

  const finishRound = (awards: CoinAward[]) => {
    if (!s.scenario) return
    const now = Date.now()
    const rec: RoundRecord = {
      id: `${now}-${Math.random().toString(36).slice(2, 8)}`, at: now,
      scenarioId: s.scenario.id, pathway: s.scenario.pathway, coins: awards,
      players: s.players.map((p) => ({ ...s.entries[p.id], name: p.name })),
    }
    const avg = (xs: number[]) => Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10
    recordEvent('social', 'session', {
      scenario: rec.scenarioId, pathway: rec.pathway, players: rec.players.length,
      instinctAvg: avg(rec.players.map((p) => score(p.instinctChecks))), commitAvg: avg(rec.players.map((p) => score(p.commitChecks))), coins: awards.length,
    })
    commit(applyRound(journal, rec))
    dispatch({ type: 'FINISH_ROUND', record: rec })
  }

  const common = { scenario: s.scenario as SocialScenario, players: s.players, onExit: leaveGame }

  switch (s.phase) {
    case 'setup':
      return <Setup onStart={(p: Player[]) => dispatch({ type: 'START', players: p })} onExit={onExit} onJournal={() => openJournal('setup')} dueCount={dueIds(journal, now).length} />
    case 'board':
      return <Board rounds={s.rounds} journal={journal} now={now} onPick={(sc) => dispatch({ type: 'PICK', scenario: sc })}
        onMilestone={() => dispatch({ type: 'GOTO', phase: 'milestone' })} onExit={leaveGame} onJournal={() => openJournal('board')} />
    case 'p1':
      return <FeelingFirst {...common} onEntry={(entry) => dispatch({ type: 'SET_ENTRY', entry })}
        onDone={() => dispatch({ type: 'GOTO', phase: 'p2' })} onPass={() => dispatch({ type: 'ABANDON_ROUND' })} />
    case 'p2':
      return <Shuffle {...common} entries={s.entries} onNext={() => dispatch({ type: 'GOTO', phase: 'p3' })} />
    case 'p3':
      return <MakeItPersonal {...common} entries={s.entries} onEntry={(entry) => dispatch({ type: 'SET_ENTRY', entry })}
        onDone={() => dispatch({ type: 'GOTO', phase: 'coins' })} />
    case 'coins':
      return <Coins {...common} onFinish={finishRound} />
    case 'milestone':
      return <Milestone rounds={s.rounds} players={s.players} onKeepPlaying={() => dispatch({ type: 'GOTO', phase: 'board' })} onFinish={onExit} onExit={leaveGame} />
    case 'journal':
      return <JournalView journal={journal} now={now} saveFailed={saveFailed} onExit={onExit}
        onBack={() => dispatch({ type: 'GOTO', phase: s.players.length ? 'board' : back })}
        onClear={() => { clearJournal(); commit(emptyJournal()) }}
        onSetStatus={(id, status) => commit({ ...journal, commitments: journal.commitments.map((c) => (c.id === id ? { ...c, status } : c)) })} />
  }
}
