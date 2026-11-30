import { useState } from 'react'
import { CEREMONY, MILESTONE_PROMPTS, PATHWAYS, PATHWAY_ORDER } from '../data/content'
import { coinPool, growth, topDogSuggestion } from '../lib/logic'
import { Btn, Chip, Coin, Heading, Shell } from '../ui'
import PilotFeedback from '../../pilot/PilotFeedback'
import type { Player, RoundRecord } from '../types'

export default function Milestone({ rounds, players, onKeepPlaying, onFinish, onExit }: {
  rounds: RoundRecord[]; players: Player[]; onKeepPlaying: () => void; onFinish: () => void; onExit: () => void
}) {
  const suggested = topDogSuggestion(rounds)
  const [pick, setPick] = useState<string | null>(suggested.length === 1 ? suggested[0] : null)
  const names = players.map((p) => p.name)
  const avg = (n: string) => {
    const g = rounds.flatMap((r) => r.players.filter((p) => p.name === n).map(growth))
    return g.length ? g.reduce((a, b) => a + b, 0) / g.length : 0
  }
  return (
    <Shell onExit={onExit} tag="Connection Milestone">
      <Heading kicker="THE MILESTONE" title="You walked it together." sub={`${rounds.length} conversations across ${PATHWAY_ORDER.map((p) => PATHWAYS[p].name).join(', ')} — and ${coinPool(rounds)} Connection Coins in the pool.`} />
      <div className="flex flex-wrap gap-1 mb-10 max-w-xl" role="img" aria-label={`${coinPool(rounds)} Connection Coins in the pool`}>
        {Array.from({ length: Math.min(coinPool(rounds), 24) }, (_, i) => (
          <span key={i} className="rt-pop inline-block" style={{ transform: `rotate(${(i * 37) % 40 - 20}deg)`, animationDelay: `${i * 40}ms` }}><Coin size={44} /></span>
        ))}
      </div>
      <section className={`rt-card p-6 mb-6`}>
        <h2 className="rt-display text-xl rt-ink mb-2">Talk it through</h2>
        <ul className=" text-sm rt-sub space-y-2 list-disc pl-5">{MILESTONE_PROMPTS.map((p) => <li key={p}>{p}</li>)}</ul>
      </section>
      <section className={`rt-card p-6 mb-8`}>
        <h2 className="rt-display text-2xl rt-accent mb-1">Top Dog!</h2>
        <p className=" text-sm rt-sub mb-4">
          Not the highest score — the most honest distance between where someone started and where they arrived.
          {suggested.length === 0 && ' No one’s numbers show growth yet, so the table decides.'}
        </p>
        <div className="flex flex-wrap gap-2 mb-4">
          {names.map((n) => (
            <Chip key={n} active={pick === n} onClick={() => setPick(n)}>
              {n}{suggested.includes(n) ? ' ★' : ''} · {avg(n) >= 0 ? '+' : ''}{avg(n).toFixed(1)}
            </Chip>
          ))}
        </div>
        {pick && (
          <div className="rt-sticky mt-2" style={{ background: 'var(--sun-t)' }}>
            <p className="rt-label rt-sub mb-1">Top Dog</p>
            <p className="rt-display text-4xl mb-3">{pick}</p>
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
