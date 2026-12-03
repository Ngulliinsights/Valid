import { useMemo } from 'react'
import { PATHWAYS, PATHWAY_ORDER, SCENARIOS } from '../data/content'
import { boardScenarios, coinPool, drawScenario, milestoneReady, spiralPath, spiralPoints, wildCard } from '../lib/logic'
import { Btn, Coin, Heading, Shell } from '../ui'
import type { Journal, PathwayKey, RoundRecord, SocialScenario } from '../types'

const INK = '#1E1A17'
const SIZE = 360

function PathIcon({ k }: { k: PathwayKey }) {
  const p = { width: 30, height: 30, viewBox: '0 0 32 32', fill: 'none', stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
  if (k === 'friend') return <svg {...p}><path d="M5 6h22v14H15l-6 6v-6H5z" /><circle cx="11" cy="13" r="1" fill={INK} /><circle cx="16" cy="13" r="1" fill={INK} /><circle cx="21" cy="13" r="1" fill={INK} /></svg>
  if (k === 'family') return <svg {...p}><path d="M4 15L16 5l12 10" /><path d="M7 13v14h18V13" /><path d="M14 27v-7h4v7" /></svg>
  if (k === 'work') return <svg {...p}><rect x="4" y="10" width="24" height="16" rx="2" /><path d="M12 10V6h8v4" /><path d="M4 17h24" /></svg>
  return <svg {...p}><rect x="9" y="3" width="14" height="26" rx="3" /><path d="M14 25h4" /></svg>
}

const TINT: Record<PathwayKey, string> = { friend: 'var(--sun)', family: 'var(--tomato)', work: 'var(--sky)', digital: 'var(--violet)' }

export default function Board({ rounds, journal, now, onPick, onMilestone, onExit, onJournal }: {
  rounds: RoundRecord[]; journal: Journal; now: number
  onPick: (s: SocialScenario) => void; onMilestone: () => void; onExit: () => void; onJournal: () => void
}) {
  const played = useMemo(() => rounds.map((r) => r.scenarioId), [rounds])
  const wild = useMemo(() => wildCard(), [])
  const nodes = useMemo(() => boardScenarios(), [])
  const pts = useMemo(() => spiralPoints(nodes.length, SIZE), [nodes.length])
  const trail = useMemo(() => spiralPath(SIZE), [])

  // Memoised so a pathway's drawn card stays stable between renders.
  const next = useMemo(
    () => Object.fromEntries(PATHWAY_ORDER.map((p) => [p, drawScenario(p, played, journal, now)])) as Record<PathwayKey, ReturnType<typeof drawScenario>>,
    [played, journal, now],
  )
  const left = useMemo(
    () => Object.fromEntries(PATHWAY_ORDER.map((p) => [p, SCENARIOS.filter((s) => s.pathway === p && s.register !== 'wild' && !played.includes(s.id)).length])) as Record<PathwayKey, number>,
    [played],
  )

  const wildUsed = !!wild && played.includes(wild.id)
  const ready = milestoneReady(rounds)
  const done = nodes.filter((n) => played.includes(n.id)).length

  return (
    <Shell onExit={onExit} onJournal={onJournal} coins={coinPool(rounds)}>
      <Heading kicker="the real walk" title="Where do you want to practise first?" sub="Pick the relationship where you most want to be ready. Cards get more intense as you go deeper." />
      <div className="grid md:grid-cols-[minmax(0,380px)_1fr] gap-10 items-start">
        <div className="rt-card p-4 md:rotate-[-1.5deg]" style={{ background: 'var(--cream)' }}>
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`Spiral board: ${done} of ${nodes.length} steps walked`} className="w-full">
            <path d={trail} fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeDasharray="0.1 11" />
            {nodes.map((n, i) => {
              const { x, y } = pts[i]
              const d = played.includes(n.id)
              return (
                <g key={n.id}>
                  <circle cx={x + 2.5} cy={y + 2.5} r="12" fill={INK} />
                  <circle cx={x} cy={y} r="12" fill={TINT[n.pathway]} fillOpacity={d ? 1 : 0.3} stroke={INK} strokeWidth="2.5" />
                  {d && <path d={`M${x - 5} ${y} l3.6 3.8 l6.6 -7.4`} fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />}
                </g>
              )
            })}
            <text x="180" y="176" textAnchor="middle" fontFamily="Fraunces Variable, serif" fontWeight="700" fontSize="22" fill={INK}>together</text>
            <text x="180" y="198" textAnchor="middle" fontFamily="Caveat, cursive" fontWeight="700" fontSize="20" fill="#E5532D">{done} / {nodes.length}</text>
          </svg>
        </div>

        <div className="space-y-4">
          {PATHWAY_ORDER.map((p, i) => {
            const card = next[p]
            const n = left[p]
            return (
              <button
                key={p} type="button" disabled={!card} onClick={() => card && onPick(card)}
                className={`rt-card w-full text-left flex items-center gap-4 p-4 pr-5 transition-transform motion-reduce:transition-none hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 disabled:opacity-50 ${i % 2 ? 'md:ml-6' : ''}`}
              >
                <span className="shrink-0 w-14 h-14 rounded-2xl border-[2.5px] border-[var(--ink)] grid place-items-center" style={{ background: TINT[p] }} aria-hidden="true"><PathIcon k={p} /></span>
                <span>
                  <span className="rt-display text-xl block">{PATHWAYS[p].name}</span>
                  <span className="rt-sub text-sm block">{PATHWAYS[p].blurb}</span>
                  <span className="rt-label rt-faint block mt-1">{card ? `${n} card${n === 1 ? '' : 's'} left` : 'All cards walked'}</span>
                </span>
              </button>
            )
          })}
          {wild && !wildUsed && (
            <button type="button" onClick={() => onPick(wild)} className="rt-card-flat w-full text-left p-4 flex items-center gap-4 hover:bg-[var(--sun-t)] transition-colors">
              <span className="rt-hand text-4xl rt-accent rotate-6" aria-hidden="true">?!</span>
              <span><span className="rt-display text-xl block">Wild Card</span><span className="rt-sub text-sm">One per game. Draw it when the room needs to exhale.</span></span>
            </button>
          )}
        </div>
      </div>

      {ready && (
        <div className="rt-card p-6 mt-12 flex items-center gap-5 flex-wrap" style={{ background: 'var(--sun-t)' }}>
          <Coin size={44} />
          <div className="flex-1 min-w-[220px]">
            <h2 className="rt-display text-2xl">Connection Milestone reached</h2>
            <p className="rt-sub">Every pathway has been walked. Gather for the closing conversation — or keep playing first.</p>
          </div>
          <Btn onClick={onMilestone}>Open the Milestone →</Btn>
        </div>
      )}
    </Shell>
  )
}
