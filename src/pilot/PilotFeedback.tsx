import { useState } from 'react'
import SafetyNudge from '../components/SafetyNudge'
import { getLang, useT } from '../lib/i18n'
import { recordEvent } from './events'
import type { Edition, EventData } from './events'
import Likert from './Likert'

const V = {
  paper: { bg: '#FFF9EB', fg: '#1E1A17', br: '#1E1A17' },
  stark: { bg: '#FFFFFF', fg: '#0D0D0D', br: '#0D0D0D' },
  dark: { bg: '#26231E', fg: '#F2EDDF', br: '#9A9488' },
} as const

/** After-play check (same 3 items as the briefing) plus clarity, comfort, and an optional comment. */
export default function PilotFeedback({ edition, context = {}, variant = 'paper' }: { edition: Edition; context?: EventData; variant?: keyof typeof V }) {
  const tr = useT()
  const [open, setOpen] = useState(false)
  const [sent, setSent] = useState(false)
  const [a, setA] = useState<Record<string, number | null>>({ know: null, tell: null, present: null, clear: null, comfortable: null })
  const [comment, setComment] = useState('')
  const v = V[variant]
  const set = (k: string) => (n: number) => setA({ ...a, [k]: n })

  const send = () => {
    recordEvent(edition, 'post', { ...context, know: a.know ?? '', tell: a.tell ?? '', present: a.present ?? '', clear: a.clear ?? '', comfortable: a.comfortable ?? '', comment: comment.trim() })
    setSent(true)
  }

  return (
    <section lang={getLang()} className="mt-8 p-5" style={{ background: v.bg, color: v.fg, border: `3px solid ${v.br}` }} aria-label={tr('fb.title')}>
      {sent ? <p className="font-bold">{tr('fb.thanks')}</p> : (
        <>
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="text-2xl font-extrabold text-left w-full">{tr('fb.title')} {open ? '–' : '+'}</button>
          {open && (
            <div className="mt-4" style={{ color: v.fg }}>
              <p className="font-bold mb-3">{tr('fb.after')}</p>
              <Likert name={`${edition}-post-know`} label={tr('item.know')} value={a.know} onChange={set('know')} />
              <Likert name={`${edition}-post-tell`} label={tr('item.tell')} value={a.tell} onChange={set('tell')} />
              <Likert name={`${edition}-post-present`} label={tr('item.present')} value={a.present} onChange={set('present')} />
              <Likert name={`${edition}-clear`} label={tr('fb.clear')} value={a.clear} onChange={set('clear')} />
              <Likert name={`${edition}-comfortable`} label={tr('fb.comfort')} value={a.comfortable} onChange={set('comfortable')} />
              <label htmlFor={`${edition}-comment`} className="font-semibold block mb-2">{tr('fb.comment')}</label>
              <textarea id={`${edition}-comment`} value={comment} onChange={(e) => setComment(e.target.value)} rows={3} className="w-full p-3 border-[3px] border-black text-black bg-white" />
              <SafetyNudge text={comment} variant={variant} />
              <button type="button" onClick={send} className="mt-4 px-6 py-3 font-extrabold uppercase tracking-wide bg-black text-white border-[3px] border-black">{tr('fb.send')}</button>
            </div>
          )}
        </>
      )}
    </section>
  )
}
