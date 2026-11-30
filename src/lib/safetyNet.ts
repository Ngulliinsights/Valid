/**
 * A safety net for free-text fields, not a screening tool.
 * Runs only in the browser, never stores or sends the text, and only ever offers support:
 * it never blocks, scores, or labels the person. False positives are harmless by design.
 */
export type Distress = 'self-harm' | 'abuse' | null

const SELF_HARM = [
  /\b(?:kill(?:ing)? myself|end(?:ing)? (?:my|it all|my own) life|take my own life|hurt(?:ing)? myself|harm(?:ing)? myself|cut(?:ting)? myself|suicid\w*)\b/i,
  /\bwant(?:ed)? to die\b(?! (?:laughing|of embarrassment|of laughter))/i,
  /\b(?:better off dead|better off without me|no reason to live|no point (?:in )?living)\b/i,
  /\bdon'?t want to (?:be here|live|exist|wake up)\b/i,
  // Kiswahili
  /\b(?:kujiua|nijiue|nataka kufa|sitaki kuishi|nimechoka kuishi)\b/i,
]
const ABUSE = [
  /\b(?:he|she|they|my (?:partner|husband|wife|boyfriend|girlfriend)) (?:hits|hit|beats|beat|chokes|choked|threatens|threatened|hurts|hurt|controls|stalks) me\b/i,
  /\b(?:afraid|scared|terrified) of my (?:partner|husband|wife|boyfriend|girlfriend)\b/i,
  /\bi'?m being (?:abused|beaten|stalked)\b/i,
  /\b(?:ananipiga|ananitisha|naogopa mume wangu|naogopa mpenzi wangu)\b/i,
]

export function detectDistress(raw: string): Distress {
  if (!raw || raw.length < 6) return null
  // Phones auto-convert ' to ’ (and similar). Normalise so "don’t" matches "don't".
  const text = raw.replace(/[\u2018\u2019\u02BC\u0060\u00B4]/g, "'")
  if (SELF_HARM.some((re) => re.test(text))) return 'self-harm'
  if (ABUSE.some((re) => re.test(text))) return 'abuse'
  return null
}
