import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import '@fontsource/anton/400.css'
import '@fontsource-variable/space-grotesk/wght.css'
import './redflags.css'
import { useModal } from '../lib/useModal'
import type { Flag } from './data'

const FUSE_TICK_MS = 100
const GREEN = '#0F7B3A'

/** True while the Support dialog is open, so countdowns hold */
const PausedContext = createContext(false)

const PENNANT_BODY: Record<Flag, ReactNode> = {
  red: <path d="M12 6 L112 42 L12 78Z" />,
  yellow: <path d="M12 6 H112 L88 42 L112 78 H12Z" />,
  green: <rect x="12" y="6" width="100" height="72" />,
}

/** Pennant shapes — red: pointed, yellow: swallowtail, green: square with a tick. Colour is never the only cue. */
export function Pennant({ flag, size = 64, color = 'currentColor', stroke }: { flag: Flag; size?: number; color?: string; stroke?: string }) {
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 120 96" aria-hidden="true" fill={color} stroke={stroke} strokeWidth={stroke ? 4 : 0} strokeLinejoin="round">
      <rect x="4" y="0" width="8" height="96" />
      {PENNANT_BODY[flag]}
      {/* the tick turns white on a green pennant so it stays visible */}
      {flag === 'green' && <path d="M42 44 l15 15 l28 -30" fill="none" stroke={color === GREEN ? '#fff' : GREEN} strokeWidth="9" strokeLinecap="square" />}
    </svg>
  )
}

export function Fuse({ seconds, onExpire }: { seconds: number; onExpire: () => void }) {
  const duration = seconds * 1000
  const [left, setLeft] = useState(duration)
  const cb = useRef(onExpire)
  useEffect(() => { cb.current = onExpire })
  const paused = useContext(PausedContext)
  const remainingRef = useRef(duration)
  const expired = useRef(false)
  useEffect(() => {
    if (paused || expired.current) return
    const end = Date.now() + remainingRef.current
    const remaining = () => Math.max(0, end - Date.now())
    const timer = setInterval(() => {
      const ms = remaining()
      setLeft(ms)
      if (ms === 0) { clearInterval(timer); expired.current = true; cb.current() }
    }, FUSE_TICK_MS)
    return () => {
      clearInterval(timer)
      remainingRef.current = remaining() // keep what is left for when we resume
    }
  }, [paused])
  return (
    <div className="rf-fuse" aria-hidden="true"><span style={{ width: `${(left / duration) * 100}%` }} /></div>
  )
}

const SUPPORT = [
  { id: 'ke', label: 'Kenya', lines: [
    { name: 'National GBV helpline 1195', detail: 'Toll-free, 24/7. You can also call on behalf of a friend or family member.' },
    { name: 'Emergency services', detail: '999 or 112' },
    { name: 'National Child Helpline', detail: '116 · free · 24/7' } ] },
  { id: 'us', label: 'United States', lines: [
    { name: 'National Domestic Violence Hotline', detail: 'Call 1-800-799-7233, or text START to 88788' } ] },
  { id: 'world', label: 'Elsewhere', lines: [{ name: 'Find a Helpline', detail: 'findahelpline.com — lines by country' }] },
]

export function SupportPanel({ onClose }: { onClose: () => void }) {
  const [region, setRegion] = useState('ke')
  const box = useModal(onClose)
  const selected = SUPPORT.find((x) => x.id === region)!
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="rf-support-title" className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4" style={{ background: 'rgba(13,13,13,.7)' }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div ref={box} tabIndex={-1} className="max-w-md w-full outline-none" style={{ background: '#fff', color: '#0d0d0d', border: '4px solid #0d0d0d' }}>
        <div className="rf-tape" />
        <div className="p-6">
          <h2 id="rf-support-title" className="rf-display text-3xl mb-2">Worried about a relationship?</h2>
          <p className="mb-4" style={{ color: 'rgba(13,13,13,.75)' }}>Yours, or someone else’s. These lines are for talking it through. If anyone is in immediate danger, contact local emergency services.</p>
          <div className="flex flex-wrap gap-2 mb-4">
            {SUPPORT.map((x) => (
              <button key={x.id} type="button" aria-pressed={x.id === region} onClick={() => setRegion(x.id)} className="rf-chip" style={x.id === region ? { background: '#FFD21F' } : undefined}>{x.label}</button>
            ))}
          </div>
          <ul className="space-y-3 mb-6">{selected.lines.map((l) => <li key={l.name}><b className="block">{l.name}</b><span style={{ color: 'rgba(13,13,13,.75)' }}>{l.detail}</span></li>)}</ul>
          <button type="button" className="rf-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}

export function Shell({ children, flood, onExit, onDex, rightExtra }: {
  children: ReactNode; flood?: Flag; onExit: () => void; onDex?: () => void; rightExtra?: ReactNode
}) {
  const [support, setSupport] = useState(false)
  // Stable identity, so the dialog is not handed a new onClose on every render
  const closeSupport = useCallback(() => setSupport(false), [])
  return (
    <div className="rf" data-flag={flood}>
      <header className="max-w-[980px] mx-auto px-5 md:px-8 pt-5 pb-4 flex items-center justify-between gap-4 flex-wrap">
        <button type="button" onClick={onExit} aria-label="Red Flags — back to editions" className="flex items-center gap-3">
          <Pennant flag="red" size={40} color={flood === 'red' ? '#fff' : '#D61F26'} />
          <span className="rf-display text-[30px]">Red Flags</span>
          <span className="rf-label rf-sub hidden sm:inline">a VALID game</span>
        </button>
        <nav className="flex items-center gap-5 flex-wrap" aria-label="Game">
          {rightExtra}
          {onDex && <button type="button" onClick={onDex} className="rf-link">Pattern Dex</button>}
          <button type="button" onClick={() => setSupport(true)} className="rf-link">Support</button>
        </nav>
      </header>
      <div className="rf-tape" aria-hidden="true" />
      <PausedContext.Provider value={support}>
        <main className="max-w-[980px] mx-auto px-5 md:px-8 pt-10 pb-24">{children}</main>
      </PausedContext.Provider>
      {support && <SupportPanel onClose={closeSupport} />}
    </div>
  )
}

/** Moves keyboard/screen-reader focus to a stage's heading when it appears. */
export function Stage({ title, className = '', children }: { title: string; className?: string; children?: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => { ref.current?.focus() }, [])
  return <h1 ref={ref} tabIndex={-1} className={`rf-display outline-none ${className}`}>{title}{children}</h1>
}