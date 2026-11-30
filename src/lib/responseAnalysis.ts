/**
 * Response Type Analysis
 *
 * Classifies a player's Phase 1 instinct across the response spectrum.
 *
 * This is a *pattern hint*, not a verdict. It is deliberately conservative:
 * the UI always presents it as "reads as…" and the Social edition pairs it
 * with the player's own self-check. The previous version scored single generic
 * words ("why", "just", "help", "here") which produced confident wrong reads;
 * this version matches phrases, weights them, and treats
 * "acknowledgement + but" as Partial.
 */

import type { ResponseType } from '../types/response'

export type { ResponseType }

export interface AnalysisResult {
  primaryType: ResponseType
  confidence: 'high' | 'moderate' | 'low'
  keywords: string[]
  /** Share of total matched weight per type (sums to 1, or all 0 if no match) */
  scores: Record<ResponseType, number>
}

interface Pattern {
  re: RegExp
  weight: number
}

const ACK =
  "(?:i (?:hear|understand|get) (?:you|that|why|how)|that (?:makes sense|sounds (?:hard|tough|difficult|stressful|rough|awful))|i know (?:you'?re|it'?s|this is)|i'?m (?:sorry|sure) (?:you'?re|that|it'?s)|you'?re (?:upset|stressed|scared|worried))"

const PATTERNS: Record<ResponseType, Pattern[]> = {
  'invalidating-antagonising': [
    {
      re: /\b(?:calm down|settle down|get over it|get a grip|pull yourself together|toughen up|deal with it|face reality|snap out of it|stop (?:it|worrying|overthinking|being|crying|talking like that))\b/i,
      weight: 3,
    },
    {
      re: /\b(?:irrational|ridiculous|dramatic|overreacting|over-reacting|crazy|absurd|silly|selfish)\b/i,
      weight: 3,
    },
    { re: /\b(?:nobody|no one) (?:is|are|would|cares|has|even)\b/i, weight: 2 },
    { re: /\byou (?:really )?(?:need|have|ought|must) to\b|\byou must\b/i, weight: 2 },
    {
      re: /\b(?:at least|it'?s not that bad|could be worse|other people have it worse)\b/i,
      weight: 2,
    },
    { re: /\bwhy (?:are|do|would|can'?t) you\b/i, weight: 2 },
    { re: /\bthink about (?:what|how) (?:this|you|that)\b/i, weight: 2 },
  ],
  'invalidating-enabling': [
    {
      re: /\b(?:you'?re|you are) (?:so |absolutely |completely |totally )?(?:right|correct)\b|\bof course you(?:'?re| are| would| should)?\b|\bi (?:totally |completely |fully )?agree\b|\bexactly right\b|\babsolutely\b/i,
      weight: 3,
    },
    {
      re: /\bi (?:would|'?d) (?:feel|think|react|do|be) (?:exactly )?the same\b|\banyone would\b|\bi believe you\b|\bi understand why you believe\b/i,
      weight: 3,
    },
  ],
  partial: [
    {
      re: new RegExp(`\\b${ACK}[^.!?]{0,60}\\b(?:but|however|though|still)\\b`, 'i'),
      weight: 4,
    },
    {
      re: /\b(?:have you (?:tried|thought about|considered)|why don'?t you|maybe (?:you|we) (?:could|should|can)|you should|let'?s (?:make|plan|try|look|go|do|get|book)|try to|what if you|you could (?:try|always))\b/i,
      weight: 2,
    },
    {
      re: /\b(?:it'?ll|it will|things will|everything will) (?:be|get) (?:ok|okay|fine|better|alright)\b/i,
      weight: 2,
    },
  ],
  validating: [
    {
      re: /\bi'?m (?:right )?here\b|\bi'?m not going anywhere\b|\bi(?:'?ll| will) (?:stay|sit|be) (?:right )?(?:here|with you)\b|\b(?:stay|sit|stand|be) (?:right )?(?:here )?with you\b|\byou'?re not alone\b/i,
      weight: 3,
    },
    {
      re: /\b(?:that sounds|it sounds like|sounds like you'?re|must (?:be|feel))[^.!?]{0,40}\b(?:heavy|exhausting|terrifying|scary|frightening|lonely|painful|overwhelming|hard|awful|isolating|draining|so much)\b/i,
      weight: 3,
    },
    {
      re: /\b(?:what (?:do you need|would help|would feel|can i do)|do you want (?:me to|to talk)|how can i (?:support|help)|would it help if|tell me more|help me understand)\b/i,
      weight: 2,
    },
    {
      re: /\b(?:thank you for (?:telling|trusting|sharing)|glad you (?:told|shared)|i'?m (?:really )?glad you)\b/i,
      weight: 2,
    },
    {
      re: /\b(?:no (?:rush|pressure|need to fix)|we don'?t have to (?:fix|solve|figure)|you don'?t have to)\b/i,
      weight: 2,
    },
    {
      re: /\b(?:scared|afraid|terrif\w+|overwhelm\w+|exhaust\w+|lonely|hopeless|ashamed|worried|anxious)\b/i,
      weight: 1,
    },
  ],
}

const TYPES = Object.keys(PATTERNS) as ResponseType[]

const emptyScores = (): Record<ResponseType, number> => ({
  'invalidating-antagonising': 0,
  'invalidating-enabling': 0,
  partial: 0,
  validating: 0,
})

/**
 * @param text - The player's Phase 1 instinctive response
 * @returns primary pattern, a conservative confidence, and the phrases matched
 */
export function analyzeResponseType(text: string): AnalysisResult {
  if (!text || text.trim().length === 0) {
    return { primaryType: 'partial', confidence: 'low', keywords: [], scores: emptyScores() }
  }

  const raw = emptyScores()
  const keywords: string[] = []

  for (const type of TYPES) {
    for (const { re, weight } of PATTERNS[type]) {
      const m = re.exec(text)
      if (!m) continue
      raw[type] += weight
      const kw = m[0].toLowerCase().trim().replace(/\s+/g, ' ')
      const short = kw.length > 32 ? `${kw.slice(0, 29)}…` : kw
      if (!keywords.includes(short)) keywords.push(short)
    }
  }

  const total = TYPES.reduce((sum, t) => sum + raw[t], 0)
  if (total === 0) {
    return { primaryType: 'partial', confidence: 'low', keywords: [], scores: emptyScores() }
  }

  // Highest weight wins. On a tie, prefer the more cautious (less helpful) read
  // so the hint never flatters the player.
  const ranked = [...TYPES].sort((a, b) => raw[b] - raw[a] || TYPES.indexOf(a) - TYPES.indexOf(b))
  const primaryType = ranked[0]
  const max = raw[primaryType]
  const second = raw[ranked[1]]

  let confidence: AnalysisResult['confidence'] = 'low'
  if (max >= 3 && max - second >= 2) confidence = 'high'
  else if (max >= 2 && max - second >= 1) confidence = 'moderate'

  const scores = emptyScores()
  for (const t of TYPES) scores[t] = raw[t] / total

  return { primaryType, confidence, keywords, scores }
}
