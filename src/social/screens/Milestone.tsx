import { useMemo, useState } from 'react'
import { CEREMONY, MILESTONE_PROMPTS, PATHWAYS, PATHWAY_ORDER } from '../data/content'
import { coinPool, growth, topDogSuggestion } from '../lib/logic'
import { Btn, Chip, Coin, Heading, Shell } from '../ui'
import PilotFeedback from '../../pilot/PilotFeedback'
import type { Player, RoundRecord } from '../types'

const MAX_COINS_SHOWN = 24
const signed = (n: number) => `${n >= 0 ? '+' : ''}${n.toFixed(1)}`

export default function Milestone({ rounds, players, onKeepPlaying, onFinish, onExit }: {
  rounds: RoundRecord[]; players: Player[]; onKeepPlaying: () => void; onFinish: () => void; onExit: () => void
}) {
  const suggested = useMemo(() => topDogSuggestion(rounds), [rounds])
  const [pick, setPick] = useState<string | null>(suggested.length === 1 ? suggested[0] : null)
  const coins = coinPool(rounds)

  const growthById = useMemo(() => {
    const out: Record<string, number> = {}
    for (const p of players) {
      const g = rounds.flatMap((r) => r.players.filter((x) => x.playerId === p.id).map(growth))
      out[p.id] = g.length ? g.reduce((a, b) => a + b, 0) / g.length : 0
    }
    return out
  }, [rounds, players])

  const picked = players.find((p) => p.id === pick)
  const pathwayNames = PATHWAY_ORDER.map((p) => PATHWAYS[p].name).join(', ')
  const shown = Math.min(coins, MAX_COINS_SHOWN)

  return (
    <Shell onExit={onExit} tag="Connection Milestone">
      <Heading kicker="THE MILESTONE" title="You walked it together." sub={`${rounds.length} conversations across ${pathwayNames} — and ${coins} Connection Coins in the pool.`} />
      <div className="flex flex-wrap items-center gap-1 mb-10 max-w-xl" role="img" aria-label={`${coins} Connection Coins in the pool`}>
        {Array.from({ length: shown }, (_, i) => (
          <span key={i} aria-hidden="true" className="rt-pop inline-block" style={{ transform: `rotate(${(i * 37) % 40 - 20}deg)`, animationDelay: `${i * 40}ms` }}><Coin size={44} /></span>
        ))}
        {coins > shown && <span aria-hidden="true" className="rt-label rt-sub ml-2">+{coins - shown} more</span>}
      </div>

      <section className="rt-card p-6 mb-6">
        <h2 className="rt-display text-xl rt-ink mb-2">Talk it through</h2>
        <ul className="text-sm rt-sub space-y-2 list-disc pl-5">{MILESTONE_PROMPTS.map((p) => <li key={p}>{p}</li>)}</ul>
      </section>

      <section className="rt-card p-6 mb-8">
        <h2 className="rt-display text-2xl rt-accent mb-1">Top Dog!</h2>
        <p className="text-sm rt-sub mb-4">
          Not the highest score — the most honest distance between where someone started and where they arrived.
          {suggested.length === 0 && ' No one’s numbers show growth yet, so the table decides.'}
        </p>
        <div className="flex flex-wrap gap-2 mb-4">
          {players.map((player) => (
            <Chip key={player.id} active={pick === player.id} onClick={() => setPick(player.id)}>
              {player.name}{suggested.includes(player.id) ? ' ★' : ''} · {signed(growthById[player.id])}
            </Chip>
          ))}
        </div>
        {picked && (
          <div className="rt-sticky mt-2" style={{ background: 'var(--sun-t)' }}>
            <p className="rt-label rt-sub mb-1">Top Dog</p>
            <p className="rt-display text-4xl mb-3">{picked.name}</p>
            <p className="rt-hand text-2xl leading-snug">“{CEREMONY[rounds.length % CEREMONY.length]}”</p>
          </div>
        )}
      </section>

      <PilotFeedback edition="social" context={{ rounds: rounds.length }} variant="paper" />
      <div className="flex flex-wrap gap-3 mt-8">
        <Btn variant="ghost" onClick={onKeepPlaying}>Keep playing</Btn>
        <Btn onClick={onFinish}>Finish game</Btn>
      </div>
    </Shell>
  )
}
