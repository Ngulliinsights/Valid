import type { CSSProperties, ReactNode } from 'react'
import '@fontsource-variable/fraunces/full.css'
import '@fontsource-variable/bricolage-grotesque/wght.css'
import '@fontsource/caveat/700.css'
import './social.css'
import type { ResponseType } from '../types/response'
import { PATHWAYS } from './data/content'
import type { PathwayKey } from './types'

const INK = '#1E1A17'
const cssVars = (vars: Record<string, string>) => vars as CSSProperties

const BUBBLE: Record<PathwayKey, string> = {
  friend: 'var(--sun-t)', family: 'var(--tomato-t)', work: 'var(--sky-t)', digital: 'var(--violet-t)',
}

export function Glyph({ type, size = 28 }: { type: ResponseType; size?: number }) {
  const p = { width: size, height: size, viewBox: '0 0 32 32', fill: 'none', stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const, 'aria-hidden': true as const }
  switch (type) {
    case 'invalidating-antagonising': // the Wall
      return <svg {...p}><rect x="3" y="5" width="12" height="7" /><rect x="17" y="5" width="12" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="12" y="14" width="8" height="7" /><rect x="22" y="14" width="7" height="7" /><rect x="3" y="23" width="12" height="5" /><rect x="17" y="23" width="12" height="5" /></svg>
    case 'invalidating-enabling': // the Echo
      return <svg {...p}><circle cx="8" cy="16" r="3" fill={INK} /><path d="M14 9a10 10 0 0 1 0 14" /><path d="M20 5a16 16 0 0 1 0 22" /><path d="M26 2a22 22 0 0 1 0 28" /></svg>
    case 'partial': // the Bridge — an arch with a gap
      return <svg {...p}><path d="M3 26V16a9 9 0 0 1 12-8.4" /><path d="M29 26V16a9 9 0 0 0-5-8" strokeDasharray="1 5" /><path d="M2 26h28" /></svg>
    case 'validating': // the Reach — two close circles
      return <svg {...p}><circle cx="11" cy="16" r="8" /><circle cx="21" cy="16" r="8" fill="#B4D8B6" /><circle cx="16" cy="16" r="1.6" fill={INK} /></svg>
    default: {
      const unhandled: never = type
      return unhandled
    }
  }
}

export function Coin({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="13" fill="#F4B73F" stroke={INK} strokeWidth="2.5" />
      <circle cx="16" cy="16" r="8.5" fill="none" stroke={INK} strokeWidth="1.6" strokeDasharray="2 2.4" />
      <path d="M11.5 12.5l4.5 8 4.5-8" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Btn({ children, onClick, disabled, variant = 'primary', type = 'button' }: {
  children: ReactNode; onClick?: () => void; disabled?: boolean; variant?: 'primary' | 'ghost'; type?: 'button' | 'submit'
}) {
  return <button type={type} onClick={onClick} disabled={disabled} className={`rt-btn ${variant === 'ghost' ? 'rt-btn-ghost' : ''}`}>{children}</button>
}

export function Chip({ active, onClick, children, color }: { active?: boolean; onClick?: () => void; children: ReactNode; color?: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={!!active} className="rt-chip" style={color ? cssVars({ '--chip': color }) : undefined}>
      {children}
    </button>
  )
}

const PHASES = ['Feeling first', 'Shuffle', 'Make it personal'] as const
const STEPS = [1, 2, 3] as const

export function Shell({ children, onExit, phase, tag, coins, onJournal }: {
  children: ReactNode; onExit: () => void; phase?: 1 | 2 | 3; tag?: string; coins?: number; onJournal?: () => void
}) {
  return (
    <div className="rt">
      <header className="max-w-[1040px] mx-auto px-5 md:px-8 pt-6 pb-2 flex items-center justify-between gap-4 flex-wrap">
        <button type="button" onClick={onExit} className="flex items-baseline gap-2 text-left" aria-label="Real Talk — back to editions">
          <span className="rt-display text-[28px]">Real Talk</span>
          <span className="rt-hand text-lg rt-accent -rotate-3">by VALID</span>
        </button>
        <nav className="flex items-center gap-4 flex-wrap" aria-label="Game">
          {phase && (
            <>
              <span className="sr-only">Phase {phase} of 3: {PHASES[phase - 1]}</span>
              <ol className="rt-stepper" aria-hidden="true">
                {STEPS.map((n, i) => (
                  <li key={n} className="flex items-center gap-1.5">
                    {i > 0 && <span className="rt-bar" />}
                    <span className="rt-step" data-on={n === phase} data-done={n < phase}>{n}</span>
                  </li>
                ))}
              </ol>
            </>
          )}
          {tag && <span className="rt-label rt-sub hidden sm:inline">{tag}</span>}
          {coins !== undefined && (
            <span className="inline-flex items-center gap-1.5 rt-card px-3 py-1" style={{ boxShadow: '3px 3px 0 var(--ink)', borderRadius: 999 }}>
              <Coin size={22} /><b aria-hidden="true">{coins}</b><span className="sr-only">{coins} Connection Coins</span>
            </span>
          )}
          {onJournal && <button type="button" onClick={onJournal} className="rt-link rt-label">Journal</button>}
        </nav>
      </header>
      <main className="max-w-[1040px] mx-auto px-5 md:px-8 pt-8 pb-24 rt-pop">{children}</main>
    </div>
  )
}

export function Heading({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  return (
    <div className="mb-10 max-w-2xl">
      <span className="rt-hand text-2xl rt-accent block -rotate-1 mb-1">{kicker}</span>
      <h1 className="rt-display text-4xl md:text-5xl mb-3"><span className="rt-mark">{title}</span></h1>
      {sub && <p className="rt-sub text-lg leading-snug">{sub}</p>}
    </div>
  )
}

export function ScenarioCard({ text, note, pathway = 'friend' }: { text: string; note?: string; pathway?: PathwayKey }) {
  return (
    <div className="pt-6 pb-8">
      <div className="rt-bubble" style={cssVars({ '--bubble': BUBBLE[pathway] })}>
        <span className="rt-label block mb-2 rt-sub">{PATHWAYS[pathway].name}</span>
        <p>{text}</p>
      </div>
      {note && <p className="rt-hand text-xl mt-8 rt-sub -rotate-1">✎ Content note: {note}</p>}
    </div>
  )
}