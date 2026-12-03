import { Component } from 'react'
import type { ReactNode } from 'react'
import { getLang, t } from '../lib/i18n'

/** A failed edition load or render shows a calm message with a retry, never a blank screen. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main role="alert" className="min-h-screen grid place-items-center p-8 bg-white text-black" style={{ fontFamily: 'system-ui, sans-serif' }}>
        <div className="max-w-md">
          <h1 lang={getLang()} className="text-3xl font-extrabold mb-3">{t('err.title')}</h1>
          <p lang={getLang()} className="mb-6 text-lg">{t('err.body')}</p>
          <button type="button" lang={getLang()} onClick={() => window.location.reload()} className="px-6 py-3 font-extrabold uppercase border-[3px] border-black bg-black text-white">{t('err.reload')}</button>
        </div>
      </main>
    )
  }
}
