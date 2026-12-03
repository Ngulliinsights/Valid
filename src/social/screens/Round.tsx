import { useMemo, useState } from 'react'
import type { CSSProperties } from 'react'
import { analyzeResponseType } from '../../lib/responseAnalysis'
import { RESPONSE_META, RESPONSE_TYPES } from '../../types/response'
import type { ResponseType } from '../../types/response'
import { COIN_REASONS, DISCUSSION, PATHWAYS, REFLECTION, SCORE_ITEMS } from '../data/content'
import { score } from '../lib/logic'
import { Btn, Chip, Coin, Glyph, Heading, ScenarioCard, Shell } from '../ui'
import SafetyNudge from '../../components/SafetyNudge'
import { TONE } from '../tokens'
import type { CoinAward, Player, PlayerRound, ScoreKey, SocialScenario } from '../types'

interface Common { scenario: SocialScenario; players: Player[]; onExit: () => void }

const shuffle = <T,>(a: readonly T[]): T[] => {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] }
  return r
}

const toneVar = (t: ResponseType) => ({ '--tone': TONE[t] }) as CSSProperties

// ── Phase 1 · Feeling First ─────────────────────────────────────────────────
export function FeelingFirst({ scenario, players, onExit, onEntry, onDone, onPass }: Common & {
  onEntry: (e: PlayerRound) => void; onDone: () => void; onPass: () => void
}) {
  const [turn, setTurn] = useState(0)
  const [ready, setReady] = useState(players.length === 1)
  const [text, setText] = useState('')
  const me = players[turn]
  const isLast = turn + 1 >= players.length

  const lock = () => {
    const instinct = text.trim()
    if (!instinct) return
    const hint = analyzeResponseType(instinct).primaryType
    onEntry({ playerId: me.id, instinct, hint, selfType: hint, instinctChecks: [], reflection: '', commitment: '', commitChecks: [] })
    setText('')
    if (isLast) onDone()
    else { setTurn(turn + 1); setReady(false) }
  }

  return (
    <Shell onExit={onExit} phase={1} tag={PATHWAYS[scenario.pathway].name}>
      <Heading kicker="FEELING FIRST" title="What would you actually say?" sub="Write your honest first reaction — before you see any options. No judgment. This is the part that teaches the most." />
      <div className="grid md:grid-cols-2 gap-8 items-start">
        <ScenarioCard text={scenario.text} note={scenario.contentNote} pathway={scenario.pathway} />
        <div>
          {!ready ? (
            <div className="rt-card p-6">
              <p className="rt-ink mb-1">Pass the device to <strong>{me.name}</strong>.</p>
              <p className="text-sm rt-sub mb-5">Everyone writes privately; answers stay hidden until the cards are revealed.</p>
              <Btn onClick={() => setReady(true)}>I’m {me.name} — show me</Btn>
            </div>
          ) : (
            <div className="rt-card p-6">
              {players.length > 1 && <span className="rt-label rt-accent block mb-2">{me.name.toUpperCase()}</span>}
              <label htmlFor="instinct" className="sr-only">Your instinctive response</label>
              <textarea
                id="instinct" value={text} onChange={(e) => setText(e.target.value)} rows={6}
                placeholder="Write exactly what you would say in this moment…"
                className="w-full rt-input rt-quote text-lg rt-ink resize-none"
              />
              <SafetyNudge text={text} variant="paper" />
              <div className="flex flex-wrap gap-3 mt-4">
                <Btn onClick={lock} disabled={!text.trim()}>{isLast ? 'Lock in & reveal cards' : 'Lock in & pass'}</Btn>
              </div>
            </div>
          )}
          <button type="button" onClick={onPass} className="mt-5 text-sm rt-sub hover:text-[var(--ink)] underline underline-offset-4">
            Pass on this card — no explanation needed
          </button>
        </div>
      </div>
    </Shell>
  )
}

// ── Phase 2 · Real Talk Shuffle ─────────────────────────────────────────────
export function Shuffle({ scenario, players, entries, onExit, onNext }: Common & {
  entries: Record<string, PlayerRound>; onNext: () => void
}) {
  const [revealed, setRevealed] = useState(false)
  const [order] = useState(() => shuffle(scenario.responses))
  const [shown, setShown] = useState<Record<string, boolean>>({})
  const spectrum = useMemo(
    () => RESPONSE_TYPES.map((t) => scenario.responses.find((r) => r.type === t)).filter((r): r is NonNullable<typeof r> => !!r),
    [scenario],
  )
  const cards = revealed ? spectrum : order

  return (
    <Shell onExit={onExit} phase={2} tag={PATHWAYS[scenario.pathway].name}>
      <Heading
        kicker="REAL TALK SHUFFLE"
        title={revealed ? 'Now see what each one does.' : 'Read each card aloud.'}
        sub={revealed ? 'Laughing at the gap between your instinct and the last card is insight, not disrespect.' : 'Labels are hidden. Which would you most want to receive if you were the one struggling?'}
      />
      <div className="mb-8"><ScenarioCard text={scenario.text} pathway={scenario.pathway} /></div>
      <div className={`grid gap-6 ${spectrum.length === 4 ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
        {cards.map((r, i) => {
          const m = RESPONSE_META[r.type]
          return (
            <article key={r.type} className={`rt-play rt-pop ${i % 2 ? 'rt-tilt-r' : 'rt-tilt-l'}`} style={{ animationDelay: `${i * 70}ms` }}>
              <div className="rt-play-head" style={revealed ? toneVar(r.type) : undefined}>
                {revealed ? <Glyph type={r.type} size={34} /> : <span className="rt-display text-2xl">{i + 1}</span>}
                <span className="flex flex-col leading-tight">
                  <span className="rt-label">{revealed ? m.plain : `Response ${i + 1}`}</span>
                  {revealed && <span className="rt-ink text-xs">{m.label}</span>}
                </span>
              </div>
              <div className="rt-play-body">
                <blockquote>“{r.text}”</blockquote>
                {revealed && <p className="rt-hand text-xl leading-snug rt-sub mt-3">↳ {r.why}</p>}
              </div>
            </article>
          )
        })}
      </div>

      {!revealed ? (
        <div className="mt-8"><Btn onClick={() => setRevealed(true)}>Reveal labels</Btn></div>
      ) : (
        <>
          <section className="rt-card p-6 mt-8">
            <h2 className="rt-display text-xl rt-ink mb-1">Sounds supportive, but…</h2>
            <ul className="rt-hand text-2xl space-y-0.5">{scenario.mistakes.map((m) => <li key={m}><span className="rt-strike">{m}</span></li>)}</ul>
          </section>
          <section className="rt-card p-6 mt-6">
            <h2 className="rt-display text-xl rt-ink mb-1">Where did each instinct land?</h2>
            <p className="text-xs rt-sub mb-4">An automatic read of the wording — a starting point, not a verdict. You’ll check it yourself next.</p>
            <ul className="space-y-3">
              {players.map((p) => {
                const e = entries[p.id]
                if (!e) return null
                const open = !!shown[p.id]
                return (
                  <li key={p.id}>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rt-ink text-sm">{p.name}</span>
                      <span className="rt-label inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full" style={{ background: TONE[e.hint], border: '2px solid var(--ink)' }}>
                        <Glyph type={e.hint} size={16} />Reads as · {RESPONSE_META[e.hint].plain}
                      </span>
                      <button type="button" className="rt-link text-xs" aria-expanded={open} onClick={() => setShown((s) => ({ ...s, [p.id]: !s[p.id] }))}>
                        {open ? 'Hide' : 'Show'} what I wrote
                      </button>
                    </div>
                    {open && <p className="rt-quote rt-ink mt-2">“{e.instinct}”</p>}
                  </li>
                )
              })}
            </ul>
          </section>
          <section className="rt-sticky mt-10" aria-label="Discussion prompts">
            <h2 className="rt-hand text-3xl mb-1">Talk about it</h2>
            <ul className="rt-hand text-2xl leading-snug space-y-1">{DISCUSSION.map((d) => <li key={d}>→ {d}</li>)}</ul>
          </section>
          <div className="mt-10"><Btn onClick={onNext}>Make it personal →</Btn></div>
        </>
      )}
    </Shell>
  )
}

// ── Phase 3 · Make it personal ──────────────────────────────────────────────
function Checks({ legend, value, onChange }: { legend: string; value: ScoreKey[]; onChange: (v: ScoreKey[]) => void }) {
  const toggle = (key: ScoreKey, on: boolean) => onChange(on ? (value.includes(key) ? value : [...value, key]) : value.filter((k) => k !== key))
  return (
    <fieldset className="mb-6">
      <legend className="text-sm rt-ink mb-2">{legend} <span className="rt-sub">({score(value)}/5)</span></legend>
      <div className="space-y-2">
        {SCORE_ITEMS.map((it) => (
          <label key={it.key} className="flex items-start gap-3 text-sm rt-sub cursor-pointer">
            <input type="checkbox" checked={value.includes(it.key)} className="mt-1 accent-[#C4882A]" onChange={(e) => toggle(it.key, e.target.checked)} />
            <span><span className="rt-ink">{it.label}</span> — {it.hint}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

const MIN_COMMIT_WORDS = 3

// One player's turn. Remounted per player (via key) so its state resets cleanly.
function PersonalTurn({ scenario, player, base, multi, isLast, onExit, onSave }: {
  scenario: SocialScenario; player: Player; base: PlayerRound; multi: boolean; isLast: boolean
  onExit: () => void; onSave: (e: PlayerRound) => void
}) {
  const [selfType, setSelfType] = useState<ResponseType>(base.hint)
  const [reflection, setReflection] = useState('')
  const [ic, setIc] = useState<ScoreKey[]>([])
  const [commitment, setCommitment] = useState('')
  const [cc, setCc] = useState<ScoreKey[]>([])
  const words = commitment.trim().split(/\s+/).filter(Boolean).length
  const validating = scenario.responses.find((r) => r.type === 'validating')

  return (
    <Shell onExit={onExit} phase={3} tag={PATHWAYS[scenario.pathway].name}>
      <Heading kicker="MAKE IT PERSONAL" title={multi ? `${player.name}, your turn.` : 'Your turn.'} sub="Be honest — this is about noticing, not performing." />
      <div className="rt-card p-6 mb-6">
        <p className="text-xs rt-sub mb-1">Your first instinct</p>
        <p className="rt-quote rt-ink text-lg mb-5">“{base.instinct}”</p>
        <p className="text-sm rt-ink mb-2">Which card was it closest to?</p>
        <div className="flex flex-wrap gap-2 mb-5">
          {scenario.responses.map((r) => (
            <Chip key={r.type} active={selfType === r.type} color={TONE[r.type]} onClick={() => setSelfType(r.type)}>{RESPONSE_META[r.type].plain}</Chip>
          ))}
        </div>
        <Checks legend="Which of these did your instinct include?" value={ic} onChange={setIc} />
        <label htmlFor="reflect" className="text-sm rt-ink block mb-2">{REFLECTION[selfType]} <span className="rt-sub">(optional)</span></label>
        <textarea id="reflect" value={reflection} onChange={(e) => setReflection(e.target.value)} rows={3} className="w-full rt-input rt-ink resize-none" />
        <SafetyNudge text={reflection} variant="paper" />
      </div>
      <div className="rt-card p-6 mb-6">
        {validating && (
          <>
            <p className="text-xs rt-sub mb-1">The validating card said</p>
            <p className="rt-quote rt-ink mb-5">“{validating.text}”</p>
          </>
        )}
        <label htmlFor="commit" className="text-sm rt-ink block mb-2">Next time, I will… <span className="rt-sub">(one specific thing you’d say or do)</span></label>
        <textarea id="commit" value={commitment} onChange={(e) => setCommitment(e.target.value)} rows={3}
          placeholder="e.g. Name the feeling first and ask what they need before I offer any advice."
          className="w-full rt-input rt-ink resize-none mb-5" />
        <SafetyNudge text={commitment} variant="paper" />
        <Checks legend="Which of these does your commitment include?" value={cc} onChange={setCc} />
        <Btn
          onClick={() => onSave({ ...base, selfType, reflection: reflection.trim(), instinctChecks: ic, commitment: commitment.trim(), commitChecks: cc })}
          disabled={words < MIN_COMMIT_WORDS}
        >{isLast ? 'Save & continue' : 'Save & pass'}</Btn>
        {words < MIN_COMMIT_WORDS && <span className="text-xs rt-sub ml-3">A few words, at least.</span>}
      </div>
    </Shell>
  )
}

export function MakeItPersonal({ scenario, players, entries, onExit, onEntry, onDone }: Common & {
  entries: Record<string, PlayerRound>; onEntry: (e: PlayerRound) => void; onDone: () => void
}) {
  const [turn, setTurn] = useState(0)
  const me = players[turn]
  const isLast = turn + 1 >= players.length
  return (
    <PersonalTurn
      key={me.id} scenario={scenario} player={me} base={entries[me.id]} multi={players.length > 1} isLast={isLast} onExit={onExit}
      onSave={(e) => { onEntry(e); if (isLast) onDone(); else setTurn(turn + 1) }}
    />
  )
}

// ── Connection Coins ────────────────────────────────────────────────────────
export function Coins({ scenario, players, onExit, onFinish }: Common & { onFinish: (c: CoinAward[]) => void }) {
  const [awards, setAwards] = useState<CoinAward[]>([])
  const [to, setTo] = useState<string>('table')
  const [reason, setReason] = useState(COIN_REASONS[0])
  const solo = players.length === 1
  const name = (id: string) => (id === 'table' ? 'the whole table' : players.find((p) => p.id === id)?.name ?? id)
  const recipients = [...players.map((p) => ({ id: p.id, name: p.name })), { id: 'table', name: 'The whole table' }]

  return (
    <Shell onExit={onExit} phase={3} tag={PATHWAYS[scenario.pathway].name}>
      <Heading kicker="CONNECTION COINS" title={solo ? 'Round complete.' : 'Who earned a coin?'}
        sub={solo ? 'A shared coin goes into the pool for completing the round.' : 'Coins reward honesty and insight, never “right answers”, and they’re pooled for the whole table. Award up to one per player.'} />
      {!solo && (
        <div className="rt-card p-6 mb-6">
          <p className="text-sm rt-ink mb-2">Award a coin to</p>
          <div className="flex flex-wrap gap-2 mb-4">
            {recipients.map((o) => <Chip key={o.id} active={to === o.id} onClick={() => setTo(o.id)}>{o.name}</Chip>)}
          </div>
          <p className="text-sm rt-ink mb-2">For</p>
          <div className="flex flex-wrap gap-2 mb-4">{COIN_REASONS.map((r) => <Chip key={r} active={reason === r} onClick={() => setReason(r)}>{r}</Chip>)}</div>
          <Btn variant="ghost" disabled={awards.length >= players.length} onClick={() => setAwards((a) => [...a, { to, reason }])}>Award coin</Btn>
          {awards.length > 0 && (
            <ul className="mt-4 text-sm rt-sub space-y-1" aria-label="Coins awarded" aria-live="polite">
              {awards.map((a, i) => (
                <li key={i} className="flex items-center gap-2"><Coin size={18} /> {name(a.to)} — {a.reason}{' '}
                  <button type="button" className="rt-link ml-2" onClick={() => setAwards((x) => x.filter((_, k) => k !== i))}>undo</button></li>
              ))}
            </ul>
          )}
        </div>
      )}
      <Btn onClick={() => onFinish(awards)}>Finish round →</Btn>
    </Shell>
  )
}
