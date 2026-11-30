import { useEffect, useRef, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import ValidLogo from '../components/ValidLogo'
import { fadeUp, fadeUpTransition } from '../lib/motion'
import type { ScenarioData } from '../App'
import type { PracticeEntry } from '../types/practice'
import type { AnalysisResult } from '../lib/responseAnalysis'
import { RESPONSE_META } from '../types/response'
import type { ResponseType } from '../types/response'
import { savePracticeEntry } from '../lib/practiceJournal'
import PilotFeedback from '../pilot/PilotFeedback'
import { recordEvent } from '../pilot/events'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface PracticeSessionCompleteProps {
  scenario: ScenarioData
  characterId: string
  characterName: string
  instinctiveResponse: string
  instinctAnalysis?: AnalysisResult | null
  responseType: ResponseType
  reflections?: Record<string, string> | null
  onPlayAnother: () => void
  onReviewHistory: () => void
  onReturnToHome?: () => void
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const RESPONSE_TYPE_LABELS: Record<ResponseType, string> = {
  'invalidating-antagonising': 'Invalidating — Antagonising',
  'invalidating-enabling': 'Invalidating — Enabling',
  partial: 'Partial',
  validating: 'Validating',
}

const BADGE_CLASSES: Record<ResponseType, string> = {
  'invalidating-antagonising': 'bg-red-950/40 text-red-200',
  'invalidating-enabling': 'bg-orange-950/40 text-orange-200',
  partial: 'bg-amber-950/40 text-amber-200',
  validating: 'bg-teal-950/40 text-teal-200',
}

const ANALYSIS_STYLES: Record<ResponseType, { bg: string; borderLeft: string }> = {
  'invalidating-antagonising': {
    bg: 'rgba(196, 80, 80, 0.08)',
    borderLeft: '3px solid #C45050',
  },
  'invalidating-enabling': {
    bg: 'rgba(221, 107, 32, 0.08)',
    borderLeft: '3px solid #DD6B20',
  },
  partial: {
    bg: 'rgba(196, 136, 42, 0.06)',
    borderLeft: '3px solid #C4882A',
  },
  validating: {
    bg: 'rgba(61, 107, 101, 0.08)',
    borderLeft: '3px solid #3D6B65',
  },
}

// null = high confidence, no qualifier shown
const CONFIDENCE_QUALIFIERS: Record<string, string | null> = {
  high: null,
  moderate: 'indicative read',
  low: 'preliminary read',
}

const CONTRAST_COPY: Record<ResponseType, { className: string; text: string }> = {
  'invalidating-antagonising': {
    className: 'text-drift/80',
    text: 'Your instinct moved toward confrontation. The validating response stays in the emotional experience without touching the factual content — preventing defensiveness and keeping the therapeutic relationship intact.',
  },
  'invalidating-enabling': {
    className: 'text-drift/80',
    text: 'Your instinct agreed with the distorted perception. The validating response acknowledges the emotional experience while declining to endorse the belief — the deeper act of respect.',
  },
  partial: {
    className: 'text-drift/80',
    text: 'Your instinct acknowledged the feeling but pivoted too quickly to problem-solving. The validating response establishes safety and therapeutic presence before moving toward assessment.',
  },
  validating: {
    className: 'text-teal-200',
    text: 'Your instinctive response aligned with validation principles. You met the emotional experience, stayed present, and opened toward help.',
  },
}

const MAX_DISPLAYED_KEYWORDS = 3

// ---------------------------------------------------------------------------
// InstinctAnalysisBlock
// ---------------------------------------------------------------------------

function InstinctAnalysisBlock({ analysis }: { analysis: AnalysisResult }) {
  const style = ANALYSIS_STYLES[analysis.primaryType]
  const qualifier = CONFIDENCE_QUALIFIERS[analysis.confidence] ?? null
  const displayed = analysis.keywords.slice(0, MAX_DISPLAYED_KEYWORDS)
  const extra = analysis.keywords.length - displayed.length

  return (
    <div
      className="p-6 rounded-2xl space-y-3"
      style={{ backgroundColor: style.bg, borderLeft: style.borderLeft }}
    >
      <p className="font-dm text-xs uppercase tracking-[0.12em] text-ember font-medium">
        Analysis of Your Phase 01 Response
      </p>
      <p className="text-sm text-parchment/80 leading-relaxed">
        Your instinct aligned with the{' '}
        <span className="font-medium text-parchment">
          {RESPONSE_TYPE_LABELS[analysis.primaryType]}
        </span>{' '}
        response pattern
        {qualifier && <span className="text-drift/60"> ({qualifier})</span>}.
      </p>
      {displayed.length > 0 && (
        <p className="text-xs text-drift/70 leading-relaxed">
          Detected clinical language:{' '}
          <span className="text-drift">
            {displayed.join(', ')}
            {extra > 0 && ` +${extra} more`}
          </span>
        </p>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// ContrastText
// ---------------------------------------------------------------------------

function ContrastText({ type }: { type: ResponseType }) {
  const { className, text } = CONTRAST_COPY[type]
  return <p className={`${className} leading-relaxed`}>{text}</p>
}

// ---------------------------------------------------------------------------
// PracticeSessionComplete
// ---------------------------------------------------------------------------

export default function PracticeSessionComplete({
  scenario,
  characterId,
  characterName,
  instinctiveResponse,
  instinctAnalysis,
  responseType,
  reflections,
  onPlayAnother,
  onReviewHistory,
  onReturnToHome,
}: PracticeSessionCompleteProps) {
  const [saved, setSaved] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)
  const [checks, setChecks] = useState<string[]>([])
  const [checkSent, setCheckSent] = useState(false)
  const logged = useRef(false)
  useEffect(() => {
    if (logged.current) return
    logged.current = true
    recordEvent('professional', 'session', { scenario: scenario.scenarioNumber, category: scenario.category, instinctRead: instinctAnalysis?.primaryType ?? '', phase2Pick: responseType })
  }, [scenario, instinctAnalysis, responseType])

  // Entry is built inside the handler — not during render — so Date.now() and
  // Math.random() are evaluated at click time, which is the correct moment.
  // The `saved` flag prevents any re-execution, keeping the id/timestamp stable.
  const handleSaveToJournal = useCallback(() => {
    const now = Date.now()
    const entry: PracticeEntry = {
      id: `${now}-${Math.random().toString(36).slice(2, 9)}`,
      timestamp: now,
      characterId,
      characterName,
      scenarioNumber: scenario.scenarioNumber,
      category: scenario.category,
      complexity: scenario.complexity,
      instinctiveResponse,
      instinctAnalysis: instinctAnalysis
        ? {
            primaryType: instinctAnalysis.primaryType,
            confidence: instinctAnalysis.confidence,
            keywords: instinctAnalysis.keywords,
          }
        : undefined,
      responseType,
      reflections: reflections ?? undefined,
      completedAt: now,
    }
    const ok = savePracticeEntry(entry)
    setSaved(ok)
    setSaveFailed(!ok)
  }, [
    characterId,
    characterName,
    instinctAnalysis,
    instinctiveResponse,
    reflections,
    responseType,
    scenario.category,
    scenario.complexity,
    scenario.scenarioNumber,
  ])

  return (
    <section className="min-h-screen bg-ground relative overflow-hidden grain-overlay">
      {/* Top bar */}
      <header className="relative z-10 p-6 md:p-10">
        <ValidLogo size="sm" color="parchment" onHomeClick={onReturnToHome} />
      </header>

      {/* Body */}
      <div className="relative z-10 max-w-3xl mx-auto px-6 md:px-16 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-8"
        >
          {/* Header */}
          <div className="space-y-4 border-b border-drift/20 pb-8">
            <span className="label-text text-ember">PRACTICE SESSION COMPLETE</span>
            <h1 className="font-cormorant font-semibold text-parchment text-3xl md:text-4xl">
              Response Analysis
            </h1>
            <p className="text-drift/70">
              Scenario {scenario.scenarioNumber}
              <span className="mx-2 text-drift/30" aria-hidden="true">·</span>
              {scenario.category}
              <span className="mx-2 text-drift/30" aria-hidden="true">·</span>
              {scenario.complexity}
            </p>
          </div>

          {/* Instinct analysis — conditional */}
          {instinctAnalysis && (
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={fadeUpTransition(0.15)}
            >
              <InstinctAnalysisBlock analysis={instinctAnalysis} />
            </motion.div>
          )}

          {/* Response comparison */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Instinctive response */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={fadeUpTransition(0.2)}
              className="space-y-3 bg-ground/85 border border-drift/35 p-6 rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.5)]"
            >
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <span className="label-text text-drift/60">YOUR INSTINCTIVE RESPONSE</span>
                {instinctAnalysis && (
                  <span
                    className={`label-text px-2 py-1 text-xs uppercase tracking-wide rounded-md ${BADGE_CLASSES[instinctAnalysis.primaryType]}`}
                  >
                    Reads as · {RESPONSE_TYPE_LABELS[instinctAnalysis.primaryType]}
                  </span>
                )}
              </div>
              <p className="text-parchment/90 leading-relaxed italic">{instinctiveResponse}</p>
            </motion.div>

            {/* Validating response */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={fadeUpTransition(0.3)}
              className="space-y-3 bg-tide/12 border border-tide/50 p-6 rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.5)]"
            >
              <span className="label-text text-tide">VALIDATING RESPONSE</span>
              <p className="text-parchment/90 leading-relaxed italic">
                {scenario.responses.tier3.text}
              </p>
              <div className="pt-3 border-t border-tide/20 space-y-2">
                <p className="text-xs uppercase tracking-wide text-tide/70 font-medium">
                  {scenario.responses.tier3.mechanism}
                </p>
                <p className="text-xs text-drift/60 leading-relaxed">
                  {scenario.responses.tier3.clinicalNote}
                </p>
              </div>
            </motion.div>
          </div>

          {/* Clinical contrast */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            transition={fadeUpTransition(0.4)}
            className="bg-amber-950/15 border border-amber-900/45 p-6 space-y-3 rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.5)]"
          >
            <h2 className="font-medium text-parchment uppercase tracking-wide text-sm">
              What the validating response does differently
            </h2>
            <ContrastText type={instinctAnalysis?.primaryType ?? responseType} />
            <p className="text-xs text-drift/70 leading-relaxed pt-2 border-t border-drift/15">
              {responseType === 'validating'
                ? 'In Phase 02 you identified the validating response as the one that would help most.'
                : `In Phase 02 you chose the “${RESPONSE_META[responseType].label}” response. The validating response above is the one that meets the feeling without fixing or endorsing it.`}
            </p>
          </motion.div>

          {/* Clinician self-check: the instinct, scored by the person who wrote it */}
          <motion.div variants={fadeUp} initial="hidden" animate="visible" transition={fadeUpTransition(0.55)} className="rounded-xl border border-drift/25 p-5 bg-[#23211E]">
            <fieldset>
              <legend className="font-cormorant text-xl text-parchment mb-1">Score your own instinct</legend>
              <p className="font-dm text-xs text-drift/70 mb-3">Which of these did your Phase 01 response include? The pattern hint above is automatic; this is your judgement.</p>
              {[['emotion', 'Named the patient’s emotional experience'], ['validate', 'Communicated that it makes sense'], ['nofix', 'Held off on fixing, advising or reassuring'], ['curious', 'Stayed curious or present'], ['norescue', 'Left the patient in charge of their own choices']].map(([k, label]) => (
                <label key={k} className="flex items-start gap-3 font-dm text-sm text-parchment/90 mb-2 cursor-pointer">
                  <input type="checkbox" className="mt-1" checked={checks.includes(k)} disabled={checkSent} onChange={(e) => setChecks(e.target.checked ? [...checks, k] : checks.filter((x) => x !== k))} />
                  <span>{label}</span>
                </label>
              ))}
              <button type="button" disabled={checkSent} onClick={() => { recordEvent('professional', 'session', { kind: 'selfcheck', scenario: scenario.scenarioNumber, selfScore: checks.length, items: checks.join('|') }); setCheckSent(true) }}
                className="mt-2 font-dm text-xs uppercase tracking-[0.14em] border border-tide text-tide px-4 py-2 disabled:opacity-50">{checkSent ? `✓ Recorded: ${checks.length} / 5` : `Record my score (${checks.length} / 5)`}</button>
            </fieldset>
          </motion.div>

          <PilotFeedback edition="professional" context={{ scenario: scenario.scenarioNumber }} variant="dark" />

          {/* Actions */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            transition={fadeUpTransition(0.6)}
            className="flex flex-col sm:flex-row gap-3 pt-4"
          >
            <button
              onClick={handleSaveToJournal}
              disabled={saved}
              data-cursor-hover
              type="button"
              className="flex-1 bg-tide text-ground font-dm font-medium text-sm uppercase tracking-[0.14em] px-6 py-3 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed hover:brightness-110 active:scale-[0.98] rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-tide focus-visible:outline-offset-2"
            >
              {saved ? '✓ Saved to Journal' : 'Save to Practice Journal'}
            </button>
            {saveFailed && (
              <p role="alert" className="text-xs text-red-300/80 self-center">
                Couldn’t save — browser storage is unavailable or full.
              </p>
            )}

            <button
              onClick={onReviewHistory}
              data-cursor-hover
              type="button"
              className="flex-1 border border-drift/40 text-parchment font-dm font-medium text-sm uppercase tracking-[0.14em] px-6 py-3 transition-all duration-200 hover:bg-drift/10 active:scale-[0.98] rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-drift focus-visible:outline-offset-2"
            >
              View History
            </button>

            <button
              onClick={onPlayAnother}
              data-cursor-hover
              type="button"
              className="flex-1 bg-ember text-ground font-dm font-medium text-sm uppercase tracking-[0.14em] px-6 py-3 transition-all duration-200 hover:brightness-110 active:scale-[0.98] rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-ember focus-visible:outline-offset-2"
            >
              Practice Another
            </button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}