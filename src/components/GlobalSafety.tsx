import { useEffect, useState } from 'react'
import { quickExit } from '../lib/quickExit'
import { SUPPORT_REGIONS } from '../lib/resources'
import { useT } from '../lib/i18n'
import { useModal } from '../lib/useModal'

function SupportDialog({ onClose }: { onClose: () => void }) {
  const tr = useT()
  const [region, setRegion] = useState('ke')
  const box = useModal(onClose)
  const r = SUPPORT_REGIONS.find((x) => x.id === region)!
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="gs-title" className="fixed inset-0 flex items-end md:items-center justify-center p-4" style={{ zIndex: 90, background: 'rgba(0,0,0,.7)' }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div ref={box} tabIndex={-1} className="max-w-md w-full p-6 outline-none" style={{ background: '#fff', color: '#111', border: '3px solid #111', borderRadius: 14, fontFamily: 'system-ui, sans-serif' }}>
        <h2 id="gs-title" style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>{tr('support.title')}</h2>
        <p style={{ marginBottom: 12, color: '#444' }}>{tr('support.intro')}</p>
        <div className="flex flex-wrap gap-2" style={{ marginBottom: 12 }}>
          {SUPPORT_REGIONS.map((x) => (
            <button key={x.id} type="button" aria-pressed={x.id === region} onClick={() => setRegion(x.id)}
              style={{ padding: '6px 12px', border: '2px solid #111', borderRadius: 99, fontWeight: 700, background: x.id === region ? '#FFD21F' : '#fff' }}>{x.label}</button>
          ))}
        </div>
        <ul style={{ marginBottom: 16 }}>{r.lines.map((l) => <li key={l.name} style={{ marginBottom: 10 }}><b style={{ display: 'block' }}>{l.name}</b><span style={{ color: '#444' }}>{l.detail}</span></li>)}</ul>
        <button type="button" onClick={onClose} style={{ padding: '10px 18px', border: '2px solid #111', borderRadius: 99, fontWeight: 800, background: '#111', color: '#fff' }}>{tr('close')}</button>
      </div>
    </div>
  )
}

/** Always-available Support and Quick exit on every screen of every edition. Double-tap Escape also exits. */
export default function GlobalSafety() {
  const tr = useT()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    let last = 0
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (document.querySelector('[role=dialog]')) { last = 0; return } // Escape belongs to the dialog
      const now = Date.now()
      if (now - last < 700) quickExit()
      last = now
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])
  const pill: React.CSSProperties = { padding: '9px 14px', border: '2.5px solid #111', borderRadius: 99, background: '#fff', color: '#111', font: '800 13px/1 system-ui, sans-serif', cursor: 'pointer', boxShadow: '0 2px 0 #111' }
  return (
    <>
      <div className="gs-cluster" style={{ position: 'fixed', right: 12, bottom: 'calc(12px + env(safe-area-inset-bottom, 0px))', zIndex: 80, display: 'flex', gap: 8 }}>
        <button type="button" onClick={() => setOpen(true)} style={pill}>{tr('support')}</button>
        <button type="button" onClick={quickExit} style={{ ...pill, background: '#111', color: '#fff' }}>{tr('exit')} ✕</button>
      </div>
      {open && <SupportDialog onClose={() => setOpen(false)} />}
    </>
  )
}
