import { useState } from 'react'
import '@fontsource-variable/space-grotesk/wght.css'
import { exportAll, importAll, isPrivate, resetAll } from '../lib/storage'
import { PILOT } from './config'
import { clearEvents, download, loadEvents, toCSV } from './events'
import { buildReviewMarkdown, buildTranslationCsv } from './reviewPack'

const Btn = ({ onClick, children, danger }: { onClick: () => void; children: string; danger?: boolean }) => (
  <button type="button" onClick={onClick} className="px-5 py-3 font-extrabold uppercase tracking-wide border-[3px] border-black" style={{ background: danger ? '#D61F26' : '#fff', color: danger ? '#fff' : '#000' }}>{children}</button>
)

/** Facilitator tools: export pilot data, back up / restore, reset a shared device, and download the review pack. */
export default function PilotPage() {
  const [tick, setTick] = useState(0)
  const [msg, setMsg] = useState('')
  const events = loadEvents()
  void tick
  const codes = new Set(events.map((e) => e.code).filter(Boolean))
  const count = (k: string) => events.filter((e) => e.kind === k).length
  const stamp = new Date().toISOString().slice(0, 10)

  const backup = () => download(`valid-backup-${stamp}.json`, JSON.stringify({ format: 'valid-backup', version: 1, contentVersion: PILOT.contentVersion, exportedAt: new Date().toISOString(), data: exportAll() }, null, 2), 'application/json')
  const restore = async (f: File | undefined) => {
    if (!f) return
    try {
      const j = JSON.parse(await f.text())
      if (j?.format !== 'valid-backup') throw new Error('not a VALID backup')
      setMsg(`Restored ${importAll(j.data)} item(s). Open an edition to see them.`); setTick((n) => n + 1)
    } catch { setMsg('That file isn’t a valid VALID backup.') }
  }

  return (
    <main className="min-h-screen bg-white text-black" style={{ fontFamily: "'Space Grotesk Variable', system-ui, sans-serif", fontSize: 18 }}>
      <div className="max-w-[860px] mx-auto px-6 py-10">
        <a href="#" className="underline font-bold">← All editions</a>
        <h1 className="text-5xl font-extrabold mt-6 mb-2">Pilot tools</h1>
        <p className="mb-8" style={{ color: '#444' }}>Content version <b>{PILOT.contentVersion}</b> · {isPrivate() ? 'Private mode is ON: nothing is saved to this device. Export before closing the page.' : 'Private mode is off.'}</p>

        <section className="p-5 border-[3px] border-black mb-8" aria-label="Collected data">
          <h2 className="text-2xl font-extrabold mb-3">Collected on this device</h2>
          <p>{events.length} record(s) · {codes.size} participant code(s) · {count('pre')} pre check-in(s) · {count('post')} after-play check(s) · {count('session')} session summary(ies)</p>
          <div className="flex flex-wrap gap-3 mt-4">
            <Btn onClick={() => download(`valid-pilot-${stamp}.csv`, toCSV(events), 'text/csv')}>Download CSV</Btn>
            <Btn onClick={() => download(`valid-pilot-${stamp}.json`, JSON.stringify(events, null, 2), 'application/json')}>Download JSON</Btn>
            <Btn onClick={() => { if (window.confirm('Delete all pilot records on this device?')) { clearEvents(); setTick((n) => n + 1) } }}>Clear pilot data</Btn>
          </div>
          <p className="text-sm mt-3" style={{ color: '#444' }}>Session summaries contain only scores and card ids, never what a player typed. Feedback comments are the only free text.</p>
        </section>

        <section className="p-5 border-[3px] border-black mb-8" aria-label="Backup and reset">
          <h2 className="text-2xl font-extrabold mb-3">Back up, restore, reset</h2>
          <div className="flex flex-wrap gap-3 items-center">
            <Btn onClick={backup}>Back up this device</Btn>
            <label className="px-5 py-3 font-extrabold uppercase tracking-wide border-[3px] border-black cursor-pointer">Restore a backup<input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => restore(e.target.files?.[0])} /></label>
            <Btn danger onClick={() => { if (window.confirm('Erase ALL VALID data on this device, including journals and pilot records?')) { resetAll(); window.location.reload() } }}>Reset this device</Btn>
          </div>
          {msg && <p role="status" className="mt-3 font-bold">{msg}</p>}
        </section>

        <section className="p-5 border-[3px] border-black mb-8" aria-label="Review pack">
          <h2 className="text-2xl font-extrabold mb-3">Content review pack</h2>
          <p className="mb-4 max-w-2xl">Every scenario, card, case, rating and caveat in one document with reviewer sign-off lines, for a clinician, advocate or cultural reviewer. The translation sheet lists every string for a native Kiswahili translator.</p>
          <div className="flex flex-wrap gap-3">
            <Btn onClick={() => download(`valid-review-pack-${PILOT.contentVersion}.md`, buildReviewMarkdown(), 'text/markdown')}>Download review pack (.md)</Btn>
            <Btn onClick={() => download(`valid-translation-sheet-${PILOT.contentVersion}.csv`, buildTranslationCsv(), 'text/csv')}>Download translation sheet (.csv)</Btn>
          </div>
        </section>
        <p><a href="#facilitator" className="underline font-bold">Open the facilitator guide →</a></p>
      </div>
    </main>
  )
}
