import { useState } from 'react'
import { detectDistress } from '../lib/safetyNet'
import { SUPPORT_REGIONS } from '../lib/resources'
import { getLang, useT } from '../lib/i18n'

const VARIANT = {
  paper: { bg: '#FFF9EB', fg: '#1E1A17', border: '#1E1A17', link: '#B8381A' },
  stark: { bg: '#FFFFFF', fg: '#0D0D0D', border: '#0D0D0D', link: '#D61F26' },
  dark: { bg: '#26231E', fg: '#F2EDDF', border: '#9A9488', link: '#E8B04A' },
} as const

/** Offers support when free text sounds like distress. Never blocks, scores or stores anything. */
export default function SafetyNudge({ text, variant = 'paper' }: { text: string; variant?: keyof typeof VARIANT }) {
  const tr = useT()
  const [open, setOpen] = useState(false)
  const kind = detectDistress(text)
  if (!kind) return null
  const v = VARIANT[variant]
  return (
    <div role="status" className="mt-3 p-4 text-[15px] leading-snug" style={{ background: v.bg, color: v.fg, border: `2.5px solid ${v.border}`, borderRadius: variant === 'stark' ? 0 : 14 }}>
      <p lang={getLang()}>{kind === 'self-harm' ? tr('nudge.self') : tr('nudge.abuse')}</p>
      <button type="button" lang={getLang()} onClick={() => setOpen(!open)} aria-expanded={open} className="mt-2 font-bold underline underline-offset-4" style={{ color: v.link }}>{tr('nudge.show')}</button>
      {open && (
        <ul lang="en" className="mt-3 space-y-2">
          {SUPPORT_REGIONS.flatMap((r) => r.lines.map((l) => <li key={r.id + l.name}><b>{l.name}</b> <span style={{ opacity: .85 }}>({r.label}): {l.detail}</span></li>))}
        </ul>
      )}
    </div>
  )
}
