import { useState } from 'react'
import '@fontsource-variable/space-grotesk/wght.css'
import { getLang, setLang, useT } from '../lib/i18n'
import { isPrivate, setPrivate } from '../lib/storage'
import { BRIEFED_KEY, recordEvent, setCode } from './events'
import Likert from './Likert'

/** One-time orientation: what this is, what's private, how to stop, who it's for, plus an optional pre check-in. */
export default function Briefing({ onDone }: { onDone: () => void }) {
  const tr = useT()
  const [priv, setPriv] = useState(isPrivate())
  const [code, setCodeState] = useState('')
  const [a, setA] = useState<Record<string, number | null>>({ know: null, tell: null, present: null })

  const go = () => {
    setCode(code)
    const answered = Object.values(a).some((v) => v !== null)
    if (answered) recordEvent('all', 'pre', { know: a.know ?? '', tell: a.tell ?? '', present: a.present ?? '' })
    try { sessionStorage.setItem(BRIEFED_KEY, '1') } catch { /* unavailable */ }
    onDone()
  }

  return (
    <main className="min-h-screen bg-white text-black" style={{ fontFamily: "'Space Grotesk Variable', system-ui, sans-serif" }}>
      <div className="max-w-[760px] mx-auto px-6 py-10">
        <div className="flex justify-between items-center mb-10">
          <span className="font-extrabold tracking-wide">VALID</span>
        <button type="button" lang={getLang()} className="underline underline-offset-4 font-bold" onClick={() => setLang(getLang() === 'en' ? 'sw' : 'en')}>{tr('lang.switch')}</button>
        </div>
      <h1 lang={getLang()} className="text-5xl font-extrabold leading-tight mb-8">{tr('brief.title')}</h1>
        <ul className="space-y-4 text-xl mb-10">
          {['brief.what', 'brief.skip', 'brief.local', 'brief.support', 'brief.audience'].map((k) => (
          <li key={k} lang={getLang()} className="pl-5" style={{ borderLeft: '8px solid #D61F26' }}>{tr(k)}</li>
          ))}
        </ul>

        <label className="flex items-start gap-3 mb-8 cursor-pointer p-4 border-[3px] border-black">
          <input type="checkbox" checked={priv} onChange={(e) => { setPriv(e.target.checked); setPrivate(e.target.checked) }} style={{ width: 24, height: 24, marginTop: 2, accentColor: '#000' }} />
        <span><b lang={getLang()} className="block">{tr('brief.private')}</b><span lang={getLang()} className="text-[15px]" style={{ color: '#444' }}>{tr('brief.private.help')}</span></span>
        </label>

        <div className="mb-8">
        <label lang={getLang()} htmlFor="pcode" className="font-bold block mb-2">{tr('brief.code')}</label>
          <input id="pcode" value={code} onChange={(e) => setCodeState(e.target.value)} maxLength={20} autoComplete="off" className="px-4 py-3 text-lg border-[3px] border-black w-64" />
        </div>

        <section className="mb-10 p-5 border-[3px] border-black">
          <h2 lang={getLang()} className="text-2xl font-extrabold mb-4">{tr('brief.checkin')}</h2>
          <Likert name="pre-know" label={tr('item.know')} value={a.know} onChange={(n) => setA({ ...a, know: n })} />
          <Likert name="pre-tell" label={tr('item.tell')} value={a.tell} onChange={(n) => setA({ ...a, tell: n })} />
          <Likert name="pre-present" label={tr('item.present')} value={a.present} onChange={(n) => setA({ ...a, present: n })} />
        </section>

        <button type="button" lang={getLang()} onClick={go} className="px-8 py-4 text-lg font-extrabold uppercase tracking-wide text-white bg-black border-[4px] border-black">{tr('brief.ack')} →</button>
      </div>
    </main>
  )
}
