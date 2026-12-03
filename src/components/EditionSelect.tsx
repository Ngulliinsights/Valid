import '@fontsource/cormorant-garamond/600.css'
import '@fontsource/cormorant-garamond/500-italic.css'
import '@fontsource/dm-sans/500.css'
import '@fontsource-variable/fraunces/full.css'
import '@fontsource-variable/bricolage-grotesque/wght.css'
import '@fontsource/caveat/700.css'
import '@fontsource/anton/400.css'
import '@fontsource-variable/space-grotesk/wght.css'
import '../social/social.css'
import '../redflags/redflags.css'
import type { Edition } from '../App'
import { getLang, setLang, useT } from '../lib/i18n'

/** Two editions, two visual languages — deliberately opposite poles. */
export default function EditionSelect({ onChoose }: { onChoose: (e: Edition) => void }) {
  const tr = useT()
  return (
    <>
    <main className="min-h-screen grid lg:grid-cols-3">
      <h1 className="sr-only">VALID — choose your edition</h1>
      {/* ── Red Flags: the on-ramp. Stark, loud, poster-like ──────────────── */}
      <div className="rf relative overflow-hidden" style={{ minHeight: '70vh' }}>
        <section className="flex flex-col justify-between h-full min-h-[70vh]" aria-labelledby="rf-h">
          <div className="p-8 md:p-12 pb-0">
            <div className="flex items-center gap-3">
              <span className="rf-label" style={{ background: '#0d0d0d', color: '#fff', padding: '5px 10px' }}>Start here</span>
              <span className="rf-label rf-sub">The on-ramp</span>
            </div>
            <h2 id="rf-h" className="rf-display mt-12" style={{ fontSize: 'clamp(64px, 8.5vw, 124px)' }}>
              Red<br /><span style={{ color: '#D61F26' }}>Flags</span>
            </h2>
            <p className="mt-6 text-xl max-w-xs font-semibold leading-snug">Spot it. Flag it. Name it. Fast, funny, and surprisingly useful.</p>
            <button type="button" onClick={() => onChoose('redflags')} className="rf-btn mt-8">Flag some flags →</button>
          </div>
          <div>
            <p className="px-8 md:px-12 pb-4 rf-label rf-sub">For anyone · 2–6 players or solo</p>
            <div className="rf-tape" aria-hidden="true" />
          </div>
        </section>
      </div>

      {/* ── Social: warm, tactile, loud ────────────────────────────────────── */}
      <div className="rt relative overflow-hidden" style={{ minHeight: '70vh' }}>
        <section className="relative flex flex-col justify-between h-full p-8 md:p-14 min-h-[70vh]" aria-labelledby="soc-h">
          <div className="flex items-center gap-3">
            <span className="rt-label rt-sub">Social edition</span>
            <span className="rt-hand text-xl rt-accent -rotate-3">by VALID</span>
          </div>
          <div className="my-12">
            <h2 id="soc-h" className="rt-display" style={{ fontSize: 'clamp(52px, 7vw, 104px)' }}>
              <span className="rt-mark">Real</span><br />Talk
            </h2>
            <div className="rt-bubble mt-12 mb-10 max-w-sm rt-tilt-l" style={{ ['--bubble' as string]: 'var(--sun-t)', padding: '18px 22px' }}>
              <p style={{ fontSize: 17 }}>I can’t stop thinking about everything that could go wrong tomorrow…</p>
            </div>
            <p className="rt-sub text-lg max-w-sm leading-snug mb-8 mt-14">
              Practise what to say to someone who’s struggling — with the people you’d actually say it to. No winners, lots of coins.
            </p>
            <button type="button" onClick={() => onChoose('social')} className="rt-btn">Play Real Talk →</button>
          </div>
          <p className="rt-hand text-xl rt-sub">For friends, families and colleagues</p>
        </section>
      </div>
      {/* ── Professional: clinical, hushed, hairline ───────────────────────── */}
      <section className="bg-ground grain-overlay relative flex flex-col justify-between p-8 md:p-14 min-h-[70vh]" aria-labelledby="pro-h">
        <div className="relative z-10 flex items-center gap-3">
          <span className="block w-8 h-px bg-tide" aria-hidden="true" />
          <span className="font-dm text-[11px] tracking-[0.32em] uppercase text-drift">Professional edition</span>
        </div>
        <div className="relative z-10 my-14">
          <h2 id="pro-h" className="font-cormorant font-semibold text-parchment leading-[1.02] mb-6" style={{ fontSize: 'clamp(40px, 5.2vw, 76px)' }}>
            Therapeutic<br />Connections
          </h2>
          <p className="font-cormorant italic text-drift text-xl max-w-sm leading-snug mb-10">
            Close the gap between what you know and what you say under pressure.
          </p>
          <button
            type="button" onClick={() => onChoose('professional')}
            className="font-dm font-medium text-[12px] tracking-[0.28em] uppercase text-parchment border-b border-tide pb-2 hover:text-tide hover:border-parchment transition-colors"
          >
            Open Professional →
          </button>
        </div>
        <p className="relative z-10 font-dm text-xs text-drift/60 tracking-wide">For clinicians, counsellors and care teams</p>
      </section>

    </main>
    <footer className="flex flex-wrap gap-6 px-6 py-4 text-sm" style={{ background: '#0d0d0d', color: '#fff', paddingBottom: 'calc(64px + env(safe-area-inset-bottom, 0px))' }}>
      <a href="#facilitator" className="underline underline-offset-4">Facilitator guide</a>
      <a href="#pilot" className="underline underline-offset-4">Pilot tools</a>
      <button type="button" lang={getLang()} className="underline underline-offset-4" onClick={() => setLang(getLang() === 'en' ? 'sw' : 'en')}>{tr('lang.switch')}</button>
    </footer>
    </>
  )
}
