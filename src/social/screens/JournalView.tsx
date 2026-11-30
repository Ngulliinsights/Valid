import { scenarioById } from '../data/content'
import { dueIds, growth, score } from '../lib/logic'
import { Btn, Heading, Shell } from '../ui'
import type { Journal } from '../types'

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)

export default function JournalView({ journal, now, onSetStatus, onClear, onBack, onExit, saveFailed }: {
  journal: Journal; now: number; onSetStatus: (id: string, s: 'tried' | 'skipped') => void
  onClear: () => void; onBack: () => void; onExit: () => void; saveFailed: boolean
}) {
  const due = dueIds(journal, now)
  const open = journal.commitments.filter((c) => c.status === 'open')
  const tried = journal.commitments.filter((c) => c.status === 'tried').length
  const recent = journal.rounds.slice(-8)

  const exportText = () => {
    const lines = ['REAL TALK JOURNAL', `Generated: ${new Date().toLocaleDateString()}`, '']
    for (const r of journal.rounds) {
      lines.push(`${new Date(r.at).toLocaleString()} — ${scenarioById(r.scenarioId)?.id ?? r.scenarioId}`)
      for (const p of r.players) lines.push(`  ${p.name}: instinct ${score(p.instinctChecks)}/5 → commitment ${score(p.commitChecks)}/5 · “${p.commitment}”`)
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' }))
    a.download = `Real_Talk_Journal_${new Date().toISOString().slice(0, 10)}.txt`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <Shell onExit={onExit}>
      <Heading kicker="JOURNAL" title="What’s sticking" sub="Saved only on this device. Nothing is sent anywhere." />
      {saveFailed && <p role="alert" className=" text-sm rt-accent mb-4">Your latest round couldn’t be saved — browser storage is unavailable or full.</p>}
      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        {[['Rounds', journal.rounds.length], ['Commitments tried', `${tried} / ${journal.commitments.length}`], ['Ready to revisit', due.length]].map(([l, v]) => (
          <div key={l} className={`rt-card p-5`}><span className="rt-display text-3xl rt-ink block">{v}</span><span className="rt-label rt-sub">{String(l).toUpperCase()}</span></div>
        ))}
      </div>

      <section className={`rt-card p-6 mb-6`}>
        <h2 className="rt-display text-xl rt-ink mb-1">Did you try it?</h2>
        <p className=" text-xs rt-sub mb-4">Practice only matters if it reaches real conversations.</p>
        {open.length === 0 ? <p className=" text-sm rt-sub">No open commitments.</p> : (
          <ul className="space-y-4">
            {open.map((c) => (
              <li key={c.id}>
                <p className=" text-sm rt-ink"><strong>{c.playerName}:</strong> {c.text}</p>
                <div className="flex gap-4 mt-1">
                  <button type="button" className="rt-link text-xs" onClick={() => onSetStatus(c.id, 'tried')}>I tried it</button>
                  <button type="button" className=" text-xs rt-sub" onClick={() => onSetStatus(c.id, 'skipped')}>Not for me</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={`rt-card p-6 mb-6`}>
        <h2 className="rt-display text-xl rt-ink mb-1">Ready to revisit</h2>
        <p className=" text-xs rt-sub mb-3">Conversations come back sooner when someone’s instinct scored below 4/5, and later as it gets easier.</p>
        {due.length === 0 ? <p className=" text-sm rt-sub">Nothing due right now.{Object.keys(journal.review).length > 0 && ` ${Object.keys(journal.review).length} scheduled — the soonest returns ${new Date(Math.min(...Object.values(journal.review).map((r) => r.due))).toLocaleDateString()}.`}</p> : (
          <ul className=" text-sm rt-sub list-disc pl-5 space-y-1">{due.map((id) => <li key={id}>{scenarioById(id)?.text.slice(0, 90)}…</li>)}</ul>
        )}
      </section>

      <section className={`rt-card p-6 mb-8`}>
        <h2 className="rt-display text-xl rt-ink mb-1">Instinct → commitment (recent rounds)</h2>
        <p className="text-xs rt-sub mb-3 flex gap-4"><span><span className="inline-block w-3 h-3 rounded-full border-2 border-[var(--ink)] align-middle mr-1" style={{ background: 'var(--tomato-t)' }} />First instinct</span><span><span className="inline-block w-3 h-3 rounded-full border-2 border-[var(--ink)] align-middle mr-1" style={{ background: 'var(--sage)' }} />Commitment</span></p>
        {recent.length === 0 ? <p className=" text-sm rt-sub">Play a round to see your progress.</p> : (
          <ul className="space-y-2" aria-label="Recent rounds">
            {recent.map((r) => {
              const i = avg(r.players.map((p) => score(p.instinctChecks))), c = avg(r.players.map((p) => score(p.commitChecks)))
              const g = avg(r.players.map(growth))
              return (
                <li key={r.id} className=" text-xs rt-sub flex items-center gap-3">
                  <span className="w-24 shrink-0">{new Date(r.at).toLocaleDateString()}</span>
                  <span className="flex-1 flex flex-col gap-1" aria-hidden="true">
                    <span className="block h-3 rounded-full border-2 border-[var(--ink)] bg-[var(--cream)] overflow-hidden"><span className="block h-full" style={{ width: `${i * 20}%`, background: 'var(--tomato-t)' }} /></span>
                    <span className="block h-3 rounded-full border-2 border-[var(--ink)] bg-[var(--cream)] overflow-hidden"><span className="block h-full" style={{ width: `${c * 20}%`, background: 'var(--sage)' }} /></span>
                  </span>
                  <span className="w-28 text-right">{i.toFixed(1)} → {c.toFixed(1)} ({g >= 0 ? '+' : ''}{g.toFixed(1)})</span>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <div className="flex flex-wrap gap-3">
        <Btn onClick={onBack}>Back</Btn>
        <Btn variant="ghost" onClick={exportText} disabled={journal.rounds.length === 0}>Export .txt</Btn>
        <Btn variant="ghost" onClick={() => { if (window.confirm('Delete everything in this journal from this device?')) onClear() }}>Clear journal</Btn>
      </div>
    </Shell>
  )
}
