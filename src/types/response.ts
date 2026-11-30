/**
 * Response spectrum — the single source of truth for every edition.
 *
 * Previously `ResponseType` was declared four times (responseAnalysis,
 * cardStyles, scenarioConfig, PracticeSessionComplete) and the Professional
 * tier→type mapping disagreed with the scenario data, so picking the
 * Validating card was recorded as "partial". Everything now derives from here.
 */

export type ResponseType =
  | 'invalidating-antagonising'
  | 'invalidating-enabling'
  | 'partial'
  | 'validating'

/** Ordered from least to most helpful. */
export const RESPONSE_TYPES: readonly ResponseType[] = [
  'invalidating-antagonising',
  'invalidating-enabling',
  'partial',
  'validating',
] as const

export interface ResponseMeta {
  /** Short display name */
  label: string
  /** Plain-language name used in the Social edition */
  plain: string
  accent: string
  bgTint: string
  tagBg: string
  /** One-line verdict shown on card footers */
  effectiveness: string
  /** Tailwind classes for small badges on dark surfaces */
  badgeClass: string
}

export const RESPONSE_META: Record<ResponseType, ResponseMeta> = {
  'invalidating-antagonising': {
    label: 'Invalidating — Antagonising',
    plain: 'The Wall',
    accent: '#C45050',
    bgTint: 'rgba(196,80,80,0.07)',
    tagBg: 'rgba(196,80,80,0.12)',
    effectiveness: 'COUNTERPRODUCTIVE',
    badgeClass: 'bg-red-950/40 text-red-200',
  },
  'invalidating-enabling': {
    label: 'Invalidating — Enabling',
    plain: 'The Echo',
    accent: '#DD6B20',
    bgTint: 'rgba(221,107,32,0.06)',
    tagBg: 'rgba(221,107,32,0.12)',
    effectiveness: 'COUNTERPRODUCTIVE',
    badgeClass: 'bg-orange-950/40 text-orange-200',
  },
  partial: {
    label: 'Partial validation',
    plain: 'The Bridge',
    accent: '#C4882A',
    bgTint: 'rgba(196,136,42,0.06)',
    tagBg: 'rgba(196,136,42,0.12)',
    effectiveness: 'PARTIAL — NOT ENOUGH',
    badgeClass: 'bg-amber-950/40 text-amber-200',
  },
  validating: {
    label: 'Validating',
    plain: 'The Reach',
    accent: '#3D6B65',
    bgTint: 'rgba(61,107,101,0.08)',
    tagBg: 'rgba(61,107,101,0.16)',
    effectiveness: 'VALIDATING — MEETS THE FEELING',
    badgeClass: 'bg-teal-950/40 text-teal-200',
  },
}
