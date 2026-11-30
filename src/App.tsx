import { Suspense, useCallback, useEffect, useState } from 'react'
import EditionSelect from './components/EditionSelect'
import ErrorBoundary from './components/ErrorBoundary'
import GlobalSafety from './components/GlobalSafety'
import { lazyRetry } from './lib/lazyRetry'
import Briefing from './pilot/Briefing'
import { isBriefed } from './pilot/events'
import { PILOT } from './pilot/config'

// Each edition is its own chunk: a Professional user never downloads Social code and vice-versa.
const ProfessionalApp = lazyRetry(() => import('./ProfessionalApp'))
const SocialApp = lazyRetry(() => import('./social/SocialApp'))
const RedFlagsApp = lazyRetry(() => import('./redflags/RedFlagsApp'))
const Facilitator = lazyRetry(() => import('./pilot/Facilitator'))
const PilotPage = lazyRetry(() => import('./pilot/PilotPage'))

// Types historically imported from '../App' by sections and data files.
export type { ScenarioData, ResponseTier } from './config/scenarioConfig'

export type Edition = 'professional' | 'social' | 'redflags'
type Route = Edition | 'pilot' | 'facilitator' | null

function routeFromHash(): Route {
  const h = window.location.hash.replace('#', '')
  if (h === 'review') return 'pilot'
  return h === 'social' || h === 'professional' || h === 'redflags' || h === 'pilot' || h === 'facilitator' ? h : null
}

export default function App() {
  const [route, setRoute] = useState<Route>(routeFromHash)
  const [briefed, setBriefed] = useState(isBriefed)

  useEffect(() => {
    const onHash = () => setRoute(routeFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const choose = useCallback((e: Edition) => {
    window.location.hash = e
    setRoute(e)
    window.scrollTo({ top: 0 })
  }, [])

  const leave = useCallback(() => {
    history.replaceState(null, '', window.location.pathname + window.location.search)
    setRoute(null)
    window.scrollTo({ top: 0 })
  }, [])

  const isTool = route === 'pilot' || route === 'facilitator'
  let body
  if (PILOT.briefingRequired && !briefed && !isTool) body = <Briefing onDone={() => setBriefed(true)} />
  else if (!route) body = <EditionSelect onChoose={choose} />
  else body = (
    <ErrorBoundary>
      <Suspense fallback={<div className="min-h-screen bg-white" aria-busy="true" />}>
        {route === 'professional' && <ProfessionalApp onChangeEdition={leave} />}
        {route === 'social' && <SocialApp onExit={leave} />}
        {route === 'redflags' && <RedFlagsApp onExit={leave} onNext={() => choose('social')} />}
        {route === 'facilitator' && <Facilitator />}
        {route === 'pilot' && <PilotPage />}
      </Suspense>
    </ErrorBoundary>
  )

  return (
    <>
      {body}
      {!isTool && <GlobalSafety />}
    </>
  )
}
