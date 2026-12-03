import { useState } from 'react'
import { CARDS, FLAG_LABEL, PATTERNS, SETTING_LABEL, VALID_LINK, patternById } from './data'
import { CASES, MOVE_LABEL } from './cases'
import type { CaseFile } from './cases'
import type { Flag, PatternId, RFCard } from './data'
import { caseMaxScore, MAX_PER_CARD, scoreCase, standings, winnerIds } from './logic'
import type { CaseScore, Player, Result, Store } from './logic'
import { Fuse, Pennant, Stage } from './ui'
import PilotFeedback from '../pilot/PilotFeedback'

export const FLAG_SECONDS = 12
export const NAME_SECONDS = 8

const MAX_PLAYERS = 6
const MAX_NAME_LENGTH = 20
const FLAGS: readonly Flag[] = ['red', 'yellow', 'green']

const HOW_TO_PLAY = [
  ['1', 'Read it', 'A text, a dinner, a meeting. Twelve seconds.'],
  ['2', 'Flag it', 'Red, yellow, or green. Green counts too.'],
  ['3', 'Name it', 'Gaslighting? Guilt-trip? Real repair?'],
] as const

const MODES = [
  ['quick', 'Quick Flags', 'Fast and funny. Read, flag, name. Solo or 2–6 players, timed or not.'],
  ['cases', 'Case Files', 'Slower and strategic. Follow a story as it unfolds, read the pattern, then choose your move.'],
] as const

type Mode = (typeof MODES)[number][0]

// ── Shared pieces ───────────────────────────────────────────────────────────
function Scene({ setting, text }: { setting: RFCard['setting']; text: string }) {
  return (
    <div className="rf-scene mt-8">
      <span className="rf-tag rf-label">{SETTING_LABEL[setting]}</span>
      <p>{text}</p>
    </div>
  )
}

function FlagButtons({ onPick }: { onPick: (f: Flag) => void }) {
  return (
    <div className="rf-flags">
      {FLAGS.map((f) => (
        <button key={f} type="button" className="rf-flagbtn" data-f={f} aria-label={`${FLAG_LABEL[f].word}. ${FLAG_LABEL[f].sub}`} onClick={() => onPick(f)}>
          <Pennant flag={f} size={68} />
          <span><span className="rf-display block">{FLAG_LABEL[f].word}</span><small>{FLAG_LABEL[f].sub}</small></span>
        </button>
      ))}
    </div>
  )
}

// ── Setup ───────────────────────────────────────────────────────────────────
export function Setup({ store, onStart, onCases, onSources }: { store: Store; onStart: (p: Player[], timer: boolean) => void; onCases: () => void; onSources: () => void }) {
  const [mode, setMode] = useState<Mode>('quick')
  const [names, setNames] = useState<string[]>([''])
  const [timer, setTimer] = useState(true)
  const setName = (i: number, v: string) => setNames((list) => list.map((x, k) => (k === i ? v.slice(0, MAX_NAME_LENGTH) : x)))
  const addPlayer = () => setNames((list) => [...list, ''])
  const removePlayer = (i: number) => setNames((list) => list.filter((_, k) => k !== i))
  const deal = () => onStart(names.map((n, i) => ({ id: `p${i}`, name: n.trim() || `Player ${i + 1}` })), timer)
  return (
    <div>
      <p className="rf-label mb-4" style={{ color: '#D61F26' }}>A VALID game · the on-ramp</p>
      <Stage title="Spot it. Flag it. Name it." className="text-[clamp(52px,11vw,132px)] mb-8" />
      <p className="text-xl max-w-xl mb-10 rf-sub">Read a moment from a relationship. Call it red, yellow or green. Then name the pattern. Fast, funny, and a little humbling.</p>
      <ol className="grid sm:grid-cols-3 gap-4 mb-12">
        {HOW_TO_PLAY.map(([n, t, d]) => (
          <li key={n} className="rf-panel"><span className="rf-display text-5xl block" style={{ color: '#D61F26' }}>{n}</span><b className="block text-xl">{t}</b><span className="rf-sub">{d}</span></li>
        ))}
      </ol>
      <fieldset className="mb-6">
        <legend className="rf-display text-3xl mb-3">How do you want to play?</legend>
        <div className="grid sm:grid-cols-2 gap-4">
          {MODES.map(([id, t, d]) => (
            <label key={id} className="rf-mode" data-on={mode === id}>
              <input type="radio" name="rf-mode" className="sr-only" checked={mode === id} onChange={() => setMode(id)} />
              <span className="rf-display text-3xl block">{t}</span>
              <span className="block mt-1" style={{ color: 'rgba(13,13,13,.75)' }}>{d}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {mode === 'quick' && (
      <div className="rf-panel mb-6">
        <h2 className="rf-display text-3xl mb-3">Who’s playing?</h2>
        <p className="rf-sub mb-4">Solo, or pass the phone around: each person takes turns.</p>
        <ul className="space-y-3 mb-4">
          {names.map((n, i) => (
            <li key={i} className="flex gap-3">
              <label className="sr-only" htmlFor={`rf-name-${i}`}>Player {i + 1} name</label>
              <input id={`rf-name-${i}`} value={n} onChange={(e) => setName(i, e.target.value)} placeholder={`Player ${i + 1}`}
                className="flex-1 px-4 py-3 text-lg bg-white" style={{ border: '4px solid #0d0d0d', color: '#0d0d0d' }} />
              {names.length > 1 && <button type="button" aria-label={`Remove player ${i + 1}`} className="rf-link" onClick={() => removePlayer(i)}>Remove</button>}
            </li>
          ))}
        </ul>
        {names.length < MAX_PLAYERS && <button type="button" className="rf-link" onClick={addPlayer}>+ Add a player</button>}
        <label className="flex items-center gap-3 mt-6 cursor-pointer">
          <input type="checkbox" checked={!timer} onChange={(e) => setTimer(!e.target.checked)} style={{ width: 22, height: 22, accentColor: '#0d0d0d' }} />
          <span><b>No timer</b> <span className="rf-sub">— take all the time you want</span></span>
        </label>
      </div>
      )}
      {mode === 'quick'
        ? <button type="button" className="rf-btn" onClick={deal}>Deal the flags →</button>
        : <button type="button" className="rf-btn" onClick={onCases}>Choose a case →</button>}
      <p className="mt-6"><button type="button" className="rf-link" onClick={onSources}>Evidence &amp; limits: how this game was built</button></p>
      <p className="mt-6 max-w-lg rf-sub"><b>A flag is a reason to look closer, not a verdict on a person.</b>{store.games > 0 && ` You’ve played ${store.games} game${store.games > 1 ? 's' : ''} on this device.`}</p>
    </div>
  )
}

// ── Hand-off ────────────────────────────────────────────────────────────────
export function Handoff({ player, n, total, onGo }: { player: Player; n: number; total: number; onGo: () => void }) {
  return (
    <div>
      <p className="rf-label mb-3 rf-sub">Card {n} of {total}</p>
      <Stage title={`Pass it to ${player.name}`} className="text-[clamp(44px,9vw,110px)] mb-8" />
      <button type="button" className="rf-btn" onClick={onGo}>I’m {player.name} — show me</button>
    </div>
  )
}

// ── Flag it ─────────────────────────────────────────────────────────────────
export function FlagStage({ card, player, n, total, timer, showName, onPick }: {
  card: RFCard; player: Player; n: number; total: number; timer: boolean; showName: boolean; onPick: (f: Flag | null) => void
}) {
  return (
    <div>
      <div className="flex justify-between gap-4 rf-label mb-3"><span>{showName ? `${player.name} · ` : ''}Card {n} of {total}</span><span>Step 1 of 2</span></div>
      {timer && <Fuse key={card.id + 'f'} seconds={FLAG_SECONDS} onExpire={() => onPick(null)} />}
      <Stage title="Flag it." className="text-[clamp(44px,8vw,88px)] mt-6" />
      <Scene setting={card.setting} text={card.text} />
      <FlagButtons onPick={onPick} />
    </div>
  )
}

// ── Name it ─────────────────────────────────────────────────────────────────
export function NameStage({ card, picked, options, timer, onName }: {
  card: RFCard; picked: Flag; options: PatternId[]; timer: boolean; onName: (id: PatternId | null) => void
}) {
  return (
    <div>
      <div className="flex justify-between gap-4 rf-label mb-3"><span>You flagged it {picked}</span><span>Step 2 of 2</span></div>
      {timer && <Fuse key={card.id + 'n'} seconds={NAME_SECONDS} onExpire={() => onName(null)} />}
      <Stage title="Now name it." className="text-[clamp(44px,8vw,88px)] mt-6 mb-8" />
      <div className="space-y-3">
        {options.map((id) => (
          <button key={id} type="button" className="rf-opt" onClick={() => onName(id)}>
            <span className="rf-display block">{patternById(id).name}</span>
            <span className="text-sm" style={{ color: 'rgba(13,13,13,.72)' }}>{patternById(id).def}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

// ── Reveal ──────────────────────────────────────────────────────────────────
export function Reveal({ card, result, chosen, last, onNext }: {
  card: RFCard; result: Result; chosen: PatternId | null; last: boolean; onNext: () => void
}) {
  const pat = patternById(card.pattern)
  const verdict = result.picked === null ? 'You ran out of time.' : result.picked === card.flag ? 'You called it.' : `You said ${result.picked}.`
  return (
    <div>
      <div className="mb-8"><Stage title={FLAG_LABEL[card.flag].word} className="rf-stamp" /></div>
      <div className="rf-rise" style={{ animationDelay: '.35s' }}>
        <p className="text-2xl font-bold mb-1">{verdict}</p>
        <p className="mb-6 rf-sub">
          {result.picked !== null && (<>Flag <b>+{result.flagPts}</b>{result.named !== null && <> · Name <b>+{result.namePts}</b></>}. </>)}
          {result.named === null ? 'Naming round skipped.' : result.named ? 'You named it.' : chosen ? `You said ${patternById(chosen).name}.` : 'Time ran out on the name.'}
        </p>
        <div className="rf-panel mb-6">
          <span className="rf-label rf-sub block mb-1">The pattern</span>
          <b className="rf-display text-4xl block mb-1">{pat.name}</b>
          <p className="mb-3 rf-sub">{pat.def}</p>
          <p className="text-xl font-semibold">{card.why}</p>
          <p className="mt-4 text-[15px]"><b>What would change the call:</b> <span className="rf-sub">{card.lens}</span></p>
          {card.valid && <p className="mt-3 rf-sub text-[15px]">{VALID_LINK[card.valid]}</p>}
        </div>
        <button type="button" className="rf-btn" onClick={onNext}>{last ? 'See the score →' : 'Next card →'}</button>
      </div>
    </div>
  )
}

// ── Results ─────────────────────────────────────────────────────────────────
const PATTERN_BY_CARD = new Map(CARDS.map((c) => [c.id, c.pattern]))

const soloMessage = (accuracy: number) => {
  if (accuracy >= 80) return 'Eagle eye. Not much gets past you.'
  if (accuracy >= 50) return 'Getting warm. The patterns are starting to show.'
  return 'Plenty to notice, and that’s the point. Play again and watch the names stick.'
}

export function Results({ players, results, onAgain, onDex, onNext }: {
  players: Player[]; results: Result[]; onAgain: () => void; onDex: () => void; onNext: () => void
}) {
  const st = standings(players, results)
  const win = winnerIds(st)
  const solo = players.length === 1
  const learned = [...new Set(results.filter((r) => r.named).map((r) => PATTERN_BY_CARD.get(r.cardId)!))]
  const acc = st[0]?.accuracy ?? 0
  return (
    <div>
      <p className="rf-label mb-3" style={{ color: '#D61F26' }}>Game over</p>
      <Stage title={win.length && acc >= 60 ? 'Eagle eye!' : 'Final score'} className="text-[clamp(52px,10vw,120px)] mb-8" />
      <ul className="space-y-4 mb-10" aria-label="Scores">
        {st.map((s) => (
          <li key={s.player.id}>
            <div className="flex justify-between items-baseline mb-1">
              <b className="text-xl">{s.player.name}{win.includes(s.player.id) && !solo ? ' ★' : ''}</b>
              <span className="rf-display text-3xl">{s.total} <span className="rf-sub text-lg">/ {s.cards * MAX_PER_CARD}</span></span>
            </div>
            <div style={{ border: '3px solid #0d0d0d', height: 18 }}><div style={{ width: `${s.accuracy}%`, height: '100%', background: '#D61F26' }} /></div>
          </li>
        ))}
      </ul>
      {solo && <p className="text-xl font-semibold mb-8 max-w-xl">{soloMessage(acc)}</p>}
      {learned.length > 0 && (
        <div className="mb-10">
          <h2 className="rf-display text-3xl mb-3">Patterns you named</h2>
          <div className="flex flex-wrap gap-2">{learned.map((id) => <span key={id} className="rf-chip">{patternById(id).name}</span>)}</div>
        </div>
      )}
      <div className="rf-panel mb-10" style={{ background: '#0d0d0d', color: '#fff', borderColor: '#0d0d0d' }}>
        <span className="rf-label block mb-2" style={{ color: '#FFD21F' }}>Next step</span>
        <h2 className="rf-display text-4xl mb-2">You’ve been naming patterns. What would you say back?</h2>
        <p className="mb-5" style={{ color: 'rgba(255,255,255,.8)' }}>Real Talk is the slower, warmer sequel: practise what to say to someone who’s struggling.</p>
        <button type="button" className="rf-btn" style={{ background: '#FFD21F', color: '#0d0d0d', borderColor: '#FFD21F' }} onClick={onNext}>Try Real Talk →</button>
      </div>
      <PilotFeedback edition="redflags" context={{ mode: 'quick' }} variant="stark" />
      <div className="flex flex-wrap gap-3 mt-8">
        <button type="button" className="rf-btn" onClick={onAgain}>Play again</button>
        <button type="button" className="rf-btn rf-btn-ghost" onClick={onDex}>Pattern Dex</button>
      </div>
    </div>
  )
}

// ── Pattern Dex ─────────────────────────────────────────────────────────────
const LEVEL_LABEL = { research: 'Research-based', practice: 'Practice term', popular: 'Popular term' } as const
const TONE_LABEL: Record<string, string> = { green: 'Green pattern', yellow: 'Yellow pattern', red: 'Red pattern' }

export function Dex({ store, onBack, onSources }: { store: Store; onBack: () => void; onSources: () => void }) {
  const got = PATTERNS.filter((p) => (store.named[p.id] ?? 0) > 0).length
  return (
    <div>
      <p className="rf-label mb-3 rf-sub">{got} of {PATTERNS.length} named</p>
      <Stage title="Pattern Dex" className="text-[clamp(52px,10vw,120px)] mb-4" />
      <p className="text-xl max-w-xl rf-sub mb-10">Name a pattern correctly once to unlock it. Healthy patterns count too.</p>
      <div className="rf-dex mb-10">
        {PATTERNS.map((p) => {
          const n = store.named[p.id] ?? 0
          return (
            <article key={p.id} className="rf-tile" data-t={p.tone} data-locked={n === 0}>
              <header className="rf-label">{n === 0 ? 'Locked' : TONE_LABEL[p.tone]}</header>
              <div className="p-4">
                <b className="rf-display text-3xl block mb-1">{n === 0 ? '? ? ?' : p.name}</b>
                <p className="text-[15px]" style={{ color: 'rgba(13,13,13,.75)' }}>{n === 0 ? 'Name it correctly in a game to unlock.' : p.def}</p>
                {n > 0 && (
                  <>
                    <p className="rf-label mt-2">{LEVEL_LABEL[p.basis.level]}</p>
                    <p className="text-[13px] mt-1" style={{ color: 'rgba(13,13,13,.72)' }}>{p.basis.source}</p>
                    {p.note && <p className="text-[14px] mt-2">{p.note}</p>}
                    <p className="rf-label mt-2">Named {n}×{n >= 3 ? ' · Mastered' : ''}</p>
                  </>
                )}
              </div>
            </article>
          )
        })}
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="rf-btn" onClick={onBack}>Back</button>
        <button type="button" className="rf-btn rf-btn-ghost" onClick={onSources}>Evidence &amp; limits</button>
      </div>
    </div>
  )
}

// ═══ Case Files ═════════════════════════════════════════════════════════════
const FLAG_HEX: Record<Flag, string> = { red: '#D61F26', yellow: '#FFD21F', green: '#0F7B3A' }

const MOVE_ORDER = ['strong', 'workable', 'risky', 'backfires']

export function CaseList({ store, onPick, onBack }: { store: Store; onPick: (id: string) => void; onBack: () => void }) {
  const done = CASES.filter((c) => store.cases[c.id] !== undefined).length
  const surprise = () => {
    const fresh = CASES.filter((c) => store.cases[c.id] === undefined)
    const pool = fresh.length ? fresh : CASES
    onPick(pool[Math.floor(Math.random() * pool.length)].id)
  }
  return (
    <div>
      <p className="rf-label mb-3 rf-sub">{done} of {CASES.length} opened</p>
      <Stage title="Case Files" className="text-[clamp(52px,10vw,120px)] mb-4" />
      <p className="text-xl max-w-xl rf-sub mb-10">Each case unfolds over time. Flag every moment, step back to see the pattern, then choose a move. There’s rarely one perfect answer, but some moves are much safer than others.</p>
      <ul className="grid sm:grid-cols-2 gap-4 mb-10">
        {CASES.map((c, i) => {
          const best = store.cases[c.id]
          return (
            <li key={c.id}>
              <button type="button" className="rf-case" onClick={() => onPick(c.id)}>
                <span className="rf-label block mb-1" style={{ color: '#D61F26' }}>Case {String(i + 1).padStart(2, '0')} · {SETTING_LABEL[c.setting]}</span>
                <span className="rf-display text-3xl block">{c.title}</span>
                <span className="block mt-1 text-[15px]" style={{ color: 'rgba(13,13,13,.75)' }}>{best === undefined ? 'New' : `Best: ${best} / ${caseMaxScore(c)}`}</span>
              </button>
            </li>
          )
        })}
      </ul>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="rf-btn" onClick={surprise}>Surprise me</button>
        <button type="button" className="rf-btn rf-btn-ghost" onClick={onBack}>Back</button>
      </div>
    </div>
  )
}

export function CaseIntro({ c, onStart }: { c: CaseFile; onStart: () => void }) {
  return (
    <div>
      <p className="rf-label mb-3" style={{ color: '#D61F26' }}>Case file · {SETTING_LABEL[c.setting]}</p>
      <Stage title={c.title} className="text-[clamp(52px,10vw,120px)] mb-6" />
      <p className="text-2xl font-semibold max-w-2xl mb-6">{c.intro}</p>
      <p className="rf-sub max-w-xl mb-8">Three moments, in order. Flag each one as it happens. No timer. Play it alone or read it out and decide together.</p>
      <button type="button" className="rf-btn" onClick={onStart}>Open the file →</button>
    </div>
  )
}

export function BeatFlag({ c, i, onPick }: { c: CaseFile; i: number; onPick: (f: Flag) => void }) {
  const b = c.beats[i]
  return (
    <div>
      <div className="flex justify-between gap-4 rf-label mb-3"><span>{c.title}</span><span>Moment {i + 1} of {c.beats.length}</span></div>
      <Stage title={b.when} className="text-[clamp(44px,8vw,88px)] mt-4" />
      <Scene setting={c.setting} text={b.text} />
      <p className="mt-6 text-lg font-semibold">What’s your call on this moment?</p>
      <FlagButtons onPick={onPick} />
    </div>
  )
}

export function BeatReveal({ c, i, picked, onNext }: { c: CaseFile; i: number; picked: Flag; onNext: () => void }) {
  const b = c.beats[i]
  const last = i + 1 >= c.beats.length
  return (
    <div>
      <div className="mb-8"><Stage title={FLAG_LABEL[b.flag].word} className="rf-stamp" /></div>
      <div className="rf-rise" style={{ animationDelay: '.3s' }}>
        <p className="text-2xl font-bold mb-4">{picked === b.flag ? 'You called it.' : `You said ${picked}.`}</p>
        <div className="rf-panel mb-6"><p className="text-xl font-semibold">{b.note}</p></div>
        <button type="button" className="rf-btn" onClick={onNext}>{last ? 'Zoom out →' : 'Next moment →'}</button>
      </div>
    </div>
  )
}

export function Zoom({ c, picks, onNext }: { c: CaseFile; picks: Flag[]; onNext: () => void }) {
  return (
    <div>
      <p className="rf-label mb-3 rf-sub">{c.title}</p>
      <Stage title="Zoom out." className="text-[clamp(52px,10vw,120px)] mb-8" />
      <ol className="rf-timeline" aria-label="The three moments">
        {c.beats.map((b, i) => (
          <li key={i} className="rf-node">
            <span className="rf-pole"><Pennant flag={b.flag} size={56} color={FLAG_HEX[b.flag]} stroke="#0d0d0d" /></span>
            <b className="block mt-2 rf-display text-xl">{FLAG_LABEL[b.flag].word}</b>
            <span className="block text-sm">{b.when}</span>
            <span className="block text-sm" style={{ color: 'rgba(13,13,13,.75)' }}>You said {picks[i]}</span>
          </li>
        ))}
      </ol>
      <div className="rf-panel mb-6"><span className="rf-label rf-sub block mb-1">The pattern</span><p className="text-xl font-semibold">{c.trajectory}</p></div>
      <div className="rf-panel mb-8"><span className="rf-label rf-sub block mb-1">What you can’t know from here</span><p className="text-lg">{c.unknown}</p></div>
      <button type="button" className="rf-btn" onClick={onNext}>Choose your move →</button>
    </div>
  )
}

export function MoveChoice({ c, onPick }: { c: CaseFile; onPick: (id: string) => void }) {
  return (
    <div>
      <p className="rf-label mb-3 rf-sub">{c.title}</p>
      <Stage title="Your move." className="text-[clamp(52px,10vw,120px)] mb-4" />
      <p className="text-xl max-w-2xl rf-sub mb-8">If this were happening to you, or to someone you love, what would you do first? Choose the move you’d actually make, not the one that sounds best.</p>
      <div className="space-y-3">
        {c.moves.map((m) => (
          <button key={m.id} type="button" className="rf-opt" onClick={() => onPick(m.id)}><span className="text-xl font-semibold block">{m.text}</span></button>
        ))}
      </div>
    </div>
  )
}

export function MoveReveal({ c, moveId, picks, best, onList, onAgain }: {
  c: CaseFile; moveId: string; picks: Flag[]; best: number; onList: () => void; onAgain: () => void
}) {
  const sc: CaseScore = scoreCase(c, picks, moveId)
  const chosen = c.moves.find((m) => m.id === moveId)!
  const sorted = [...c.moves].sort((a, b) => MOVE_ORDER.indexOf(a.rating) - MOVE_ORDER.indexOf(b.rating))
  return (
    <div>
      <div className="mb-6"><Stage title={MOVE_LABEL[chosen.rating]} className="rf-stamp" /></div>
      <div className="rf-rise" style={{ animationDelay: '.3s' }}>
        <p className="text-2xl font-bold mb-1">Reading {sc.reading} / {sc.readingMax} · Move {sc.move} / {sc.moveMax} · Total {sc.total} / {sc.max}</p>
        <p className="mb-6 rf-sub">{sc.total > best ? 'A new best for this case.' : `Your best for this case is ${best} / ${sc.max}.`}</p>
        <h2 className="rf-display text-3xl mb-3">Every move, and why</h2>
        <ul className="space-y-3 mb-8">
          {sorted.map((m) => (
            <li key={m.id} className="rf-move" data-picked={m.id === moveId}>
              <span className="rf-label block mb-1">{MOVE_LABEL[m.rating]}{m.id === moveId ? ' · You chose this' : ''}</span>
              <b className="block text-lg mb-1">{m.text}</b>
              <span style={{ color: 'rgba(13,13,13,.8)' }}>{m.why}</span>
            </li>
          ))}
        </ul>
        {c.safetyCritical && (
          <div className="rf-panel mb-8"><b className="block mb-1">If any of this sounds like your own relationship</b><span>You don’t have to decide alone. The Support link at the top has helplines, and talking to someone before you act is usually the safest first step.</span></div>
        )}
        <div className="rf-panel mb-8"><span className="rf-label block mb-2">Talk about it</span><ul className="space-y-1">{c.discuss.map((d) => <li key={d}>{d}</li>)}</ul></div>
        <PilotFeedback edition="redflags" context={{ mode: 'case', case: c.id }} variant="stark" />
        <div className="flex flex-wrap gap-3 mt-8">
          <button type="button" className="rf-btn" onClick={onList}>Another case</button>
          <button type="button" className="rf-btn rf-btn-ghost" onClick={onAgain}>Replay this case</button>
        </div>
      </div>
    </div>
  )
}

// ═══ Evidence & limits ══════════════════════════════════════════════════════
const SOURCES: Array<[string, string]> = [
  ['Gottman, J. M. (1999) and Gottman & Gottman (2007), Ten Lessons to Transform Your Marriage', 'The “Four Horsemen” (criticism, contempt, defensiveness, stonewalling), soft start-up, accepting repair attempts, and taking a communicated break of at least 20 minutes when flooded.'],
  ['Stark, E. (2007), Coercive Control: How Men Entrap Women in Personal Life. Oxford University Press', 'Control as a pattern, not an incident: isolation, monitoring and economic control. England and Wales created an offence in 2015 (Serious Crime Act, s.76) requiring repeated or continuous behaviour with a serious effect.'],
  ['Freyd, J. J. (1997); Harsey, Zurbriggen & Freyd (2017); Harsey & Freyd (2020)', 'DARVO (Deny, Attack, Reverse Victim and Offender). Research is still limited, and Freyd notes that denial or pushing back is not proof of guilt.'],
  ['Sweet, P. L. (2019), The Sociology of Gaslighting. American Sociological Review 84(5)', 'Gaslighting as a pattern of undermining someone’s sense of reality, tied to power. Not a clinical diagnosis, and often over-applied to ordinary disagreement.'],
  ['UK Crown Prosecution Service, guidance on controlling or coercive behaviour (2023)', 'Names love-bombing as a tactic within coercive control. Peer-reviewed research on love-bombing specifically is thin, and innocent explanations exist.'],
  ['Kenya, Protection Against Domestic Violence Act, 2015 (Cap. 151), s.3', 'Includes economic abuse, emotional or psychological abuse, harassment, intimidation, stalking and verbal abuse. It protects men, women and children, and allows third-party reporting.'],
  ['National Domestic Violence Hotline and other safety-planning guidance', 'Leaving, or confronting, an abusive partner can be the most dangerous time. Plan with an advocate and a trusted person first. Hotlines also support friends and family.'],
]

export function Sources({ onBack }: { onBack: () => void }) {
  return (
    <div>
      <p className="rf-label mb-3 rf-sub">How this game was built</p>
      <Stage title="Evidence & limits" className="text-[clamp(48px,9vw,110px)] mb-6" />
      <p className="text-xl max-w-2xl rf-sub mb-10">Red Flags borrows from real research and law, and it’s a game. Here’s what each idea rests on, and where the evidence is thin.</p>
      <h2 className="rf-display text-3xl mb-3">Five ways to read a flag</h2>
      <ol className="space-y-3 mb-10 max-w-2xl list-decimal pl-6">
        <li><b>A pattern, not an incident.</b> One bad day is a bad day. Direction over time is what counts.</li>
        <li><b>A reason to look closer, not a verdict.</b> You’re noticing behaviour, not diagnosing a person.</li>
        <li><b>Context and power change the call.</b> A boss isn’t a peer. Mutual isn’t one-way.</li>
        <li><b>Culture and neurodiversity change what behaviour means.</b> Interdependence, quiet and directness aren’t automatically flags.</li>
        <li><b>Safety first.</b> Where control is involved, the safest move is often planning with support, not confronting.</li>
      </ol>
      <h2 className="rf-display text-3xl mb-3">How strong is each term?</h2>
      <ul className="space-y-3 mb-10 max-w-2xl">
        <li><span className="rf-chip">Research-based</span> <span className="rf-sub">Described in published research or law, such as contempt, coercive control, repair.</span></li>
        <li><span className="rf-chip">Practice term</span> <span className="rf-sub">Used by professionals and courts with thinner research, such as gaslighting and love-bombing.</span></li>
        <li><span className="rf-chip">Popular term</span> <span className="rf-sub">Everyday language that’s useful but not scientific, such as future-faking and scorekeeping.</span></li>
      </ul>
      <h2 className="rf-display text-3xl mb-3">Sources</h2>
      <ul className="space-y-4 mb-10 max-w-3xl">
        {SOURCES.map(([t, d]) => <li key={t}><b className="block">{t}</b><span className="rf-sub">{d}</span></li>)}
      </ul>
      <h2 className="rf-display text-3xl mb-3">What this game can’t do</h2>
      <ul className="space-y-2 mb-10 max-w-2xl list-disc pl-6">
        <li>It can’t diagnose a person or screen a relationship. Real situations have far more than a few lines of context.</li>
        <li>Its cards are fictional and simplified, and norms differ across cultures and families.</li>
        <li>If something here sounds like your own life, talk to someone. The Support link has helplines.</li>
      </ul>
      <button type="button" className="rf-btn" onClick={onBack}>Back</button>
    </div>
  )
}