import { useState } from 'react'
import { Btn, Heading, Shell } from '../ui'
import type { Player } from '../types'

const MAX = 6

export default function Setup({ onStart, onExit, onJournal, dueCount }: {
  onStart: (p: Player[]) => void; onExit: () => void; onJournal: () => void; dueCount: number
}) {
  const [names, setNames] = useState<string[]>([''])
  const set = (i: number, v: string) => setNames((n) => n.map((x, k) => (k === i ? v.slice(0, 24) : x)))
  const start = () =>
    onStart(names.map((n, i) => ({ id: `p${i}`, name: n.trim() || `Player ${i + 1}` })))
  return (
    <Shell onExit={onExit} onJournal={onJournal}>
      <Heading
        kicker="REAL TALK · SET THE TABLE"
        title="Who’s playing?"
        sub="Play together at one table, passing the device — or alone first. Everyone moves forward together; there’s no winner."
      />
      <div className={`rt-card p-6 mb-6`}>
        <ul className="space-y-3">
          {names.map((n, i) => (
            <li key={i} className="flex gap-3 items-center">
              <label className="sr-only" htmlFor={`name-${i}`}>Player {i + 1} name</label>
              <input
                id={`name-${i}`} value={n} onChange={(e) => set(i, e.target.value)} placeholder={`Player ${i + 1}`}
                className="flex-1 rt-input  rt-ink "
              />
              {names.length > 1 && (
                <button type="button" aria-label={`Remove player ${i + 1}`} onClick={() => setNames((x) => x.filter((_, k) => k !== i))} className="rt-sub hover:rt-ink px-2">✕</button>
              )}
            </li>
          ))}
        </ul>
        {names.length < MAX && (
          <button type="button" onClick={() => setNames((x) => [...x, ''])} className="mt-4  text-sm rt-accent ">+ Add a player</button>
        )}
      </div>
      <div className={`rt-card p-6 mb-8`}>
        <h2 className="rt-display text-xl rt-ink mb-2">Opening circle</h2>
        <p className=" text-sm rt-sub leading-relaxed">
          Before the first card, each person shares one real memory of trying to support someone — no judgment, just honesty about what happened. Laughter is welcome. Some cards touch on hard topics; anyone can pass on any card, any time, no explanation needed.
        </p>
      </div>
      {dueCount > 0 && (
        <p className=" text-sm rt-accent mb-6">{dueCount} conversation{dueCount > 1 ? 's' : ''} ready to revisit — they’ll come up first on their pathway.</p>
      )}
      <Btn onClick={start}>Start Real Walk →</Btn>
    </Shell>
  )
}
