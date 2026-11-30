// ---------------------------------------------------------------------------
// Card styles for the Professional edition's three-tier scenario data.
//
// Scenario data is authored as tier1 / tier2 / tier3 = the response spectrum
// in ascending order. Each tier is bound to exactly one ResponseType here —
// this is the ONLY place that binding lives (it used to be duplicated and
// wrong: tier2 was labelled "Enabling" while its text was Partial, and tier3
// was labelled "Partial" while its text was Validating).
// ---------------------------------------------------------------------------

import { RESPONSE_META } from '../types/response'
import type { ResponseType } from '../types/response'

export type { ResponseType }

export type TierKey = 'tier1' | 'tier2' | 'tier3'

export const TIER_RESPONSE_TYPE: Record<TierKey, ResponseType> = {
  tier1: 'invalidating-antagonising',
  tier2: 'partial',
  tier3: 'validating',
}

export interface TierStyle {
  /** CSS colour token for accent lines, text, and pip fills */
  accentColor: string
  /** Background tint applied to card surfaces */
  bgTint: string
  /** Semi-transparent fill for label badges */
  tagBg: string
  /** Short effectiveness verdict shown in the card footer */
  effectiveness: string
  /** Primary display label (tier name) */
  label: string
  /** Secondary display label (response archetype) */
  sublabel: string
  /** Semantic response type forwarded to the parent on confirmation */
  responseType: ResponseType
}

function styleFor(tier: TierKey): TierStyle {
  const responseType = TIER_RESPONSE_TYPE[tier]
  const meta = RESPONSE_META[responseType]
  return {
    accentColor: meta.accent,
    bgTint: meta.bgTint,
    tagBg: meta.tagBg,
    effectiveness: meta.effectiveness,
    label: meta.label,
    sublabel: meta.label,
    responseType,
  }
}

export const TIER_STYLES: Record<TierKey, TierStyle> = {
  tier1: styleFor('tier1'),
  tier2: styleFor('tier2'),
  tier3: styleFor('tier3'),
}

/** Ordered tier array — used wherever tier iteration is needed */
export const TIERS: TierKey[] = ['tier1', 'tier2', 'tier3']

/**
 * Note shown under the player's Phase 01 instinct once they have chosen a
 * card. Written about the card that was CHOSEN, and invites comparison with
 * the instinct above it.
 */
export const INSTINCT_NOTES: Record<TierKey, string> = {
  tier1:
    'You chose the confronting response. Set it beside your own instinct above — the distance between the two is exactly what this practice closes.',
  tier2:
    'You chose the partial response. It acknowledges the feeling but moves to fixing before safety is established. Notice whether your own instinct did the same.',
  tier3:
    'You chose the validating response. It stays with the emotional experience without endorsing the distortion. Compare how far your instinct travelled to get here.',
}

/** Number of rarity pips per tier (1 → 3, ascending with helpfulness) */
export const TIER_PIP_COUNT: Record<TierKey, 1 | 2 | 3> = {
  tier1: 1,
  tier2: 2,
  tier3: 3,
}
