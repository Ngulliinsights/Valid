import { CASES } from '../redflags/cases'
import { CARDS, PATTERNS } from '../redflags/data'
import { SCENARIOS as PRO } from '../data/scenarios'
import { SCENARIOS as SOCIAL } from '../social/data/content'
import { DICT } from '../lib/i18n'
import { PILOT } from './config'

const SIGN = '- Reviewer decision: ☐ Approve  ☐ Approve with edits  ☐ Reject\n- Comments / safer wording:\n'

/** A single document a clinician, advocate or cultural reviewer can mark up before any participant plays. */
export function buildReviewMarkdown(date = new Date()): string {
  const L: string[] = []
  L.push(`# VALID content review pack`, '', `Content version: **${PILOT.contentVersion}** · Generated ${date.toISOString().slice(0, 10)}`, '')
  L.push('## How to review', '',
    'For every item, please check: (1) Could this wording harm someone with lived experience of the topic? (2) Is the "strong" response genuinely the safest and most validating? (3) Are any claims stronger than the evidence? (4) Is anything culturally off for Kenyan or East African players? (5) Is anything missing that a participant would need?',
    '', 'Please record a decision and any safer wording under each item. Safety-critical items are marked ⚠.', '')

  L.push('## A. Real Talk (Social edition)', '')
  for (const s of SOCIAL) {
    L.push(`### ${s.id}${s.contentNote ? ' ⚠' : ''}`, `Pathway: ${s.pathway} · Register: ${s.register}`)
    if (s.contentNote) L.push(`Content note shown to players: ${s.contentNote}`)
    L.push('', `**Scenario:** ${s.text}`, '')
    for (const r of s.responses) L.push(`- **${r.type}:** "${r.text}"  \n  *Why:* ${r.why}`)
    L.push('', `"Sounds supportive, but…": ${s.mistakes.join(' | ')}`, '', SIGN)
  }

  L.push('## B. Red Flags: quick cards', '')
  for (const c of CARDS) {
    L.push(`### ${c.id} (${c.flag.toUpperCase()}: ${c.pattern})`, `Setting: ${c.setting}`, '', `**Scene:** ${c.text}`, `**Why:** ${c.why}`, `**What would change the call:** ${c.lens}`, `Decoy answers: ${c.decoys.join(', ')}`, '', SIGN)
  }
  L.push('### Patterns and evidence labels', '')
  for (const p of PATTERNS) L.push(`- **${p.name}** (${p.tone}; ${p.basis.level}): ${p.def}  \n  Source: ${p.basis.source}${p.note ? `  \n  Caveat shown: ${p.note}` : ''}`)
  L.push('', SIGN)

  L.push('## C. Red Flags: Case Files', '')
  for (const c of CASES) {
    L.push(`### ${c.id}: ${c.title}${c.safetyCritical ? ' ⚠ safety-critical' : ''}`, `Setting: ${c.setting}`, '', c.intro, '')
    c.beats.forEach((b) => L.push(`- **${b.when}** [${b.flag}] ${b.text}  \n  Note: ${b.note}`))
    L.push('', `**Trajectory:** ${c.trajectory}`, `**What can't be known:** ${c.unknown}`, '', '**Moves and ratings:**')
    c.moves.forEach((m) => L.push(`- [${m.rating.toUpperCase()}] (${m.kind}) ${m.text}  \n  Why: ${m.why}`))
    L.push('', `Discussion prompts: ${c.discuss.join(' | ')}`, '', SIGN)
  }

  L.push('## D. Professional edition', '')
  for (const [vertical, levels] of Object.entries(PRO)) for (const [lvl, s] of Object.entries(levels)) {
    L.push(`### ${vertical}/${lvl}: Scenario ${s.scenarioNumber} · ${s.category}`, '', `**Scenario:** ${s.scenarioText}`, '')
    for (const t of ['tier1', 'tier2', 'tier3'] as const) { const r = s.responses[t]; L.push(`- **${r.sublabel}:** "${r.text}"  \n  Mechanism: ${r.mechanism}  \n  Clinical note: ${r.clinicalNote}`) }
    L.push('', `Reflection question: ${s.reflectionQuestion}`, '', SIGN)
  }
  return L.join('\n')
}

const q = (v: string) => `"${v.replace(/"/g, '""')}"`

/** Translation sheet: UI strings carry draft Kiswahili; content rows are blank for native translators. */
export function buildTranslationCsv(): string {
  const rows: string[][] = [['id', 'field', 'en', 'sw (draft or blank)']]
  for (const [k, v] of Object.entries(DICT)) rows.push([`ui.${k}`, 'ui', v.en, v.sw])
  for (const s of SOCIAL) {
    rows.push([`social.${s.id}`, 'scenario', s.text, ''])
    s.responses.forEach((r, i) => { rows.push([`social.${s.id}.r${i}`, 'response', r.text, '']); rows.push([`social.${s.id}.r${i}.why`, 'why', r.why, '']) })
  }
  for (const c of CARDS) { rows.push([`rf.${c.id}`, 'scene', c.text, '']); rows.push([`rf.${c.id}.why`, 'why', c.why, '']); rows.push([`rf.${c.id}.lens`, 'lens', c.lens, '']) }
  for (const c of CASES) {
    rows.push([`case.${c.id}.intro`, 'intro', c.intro, ''])
    c.beats.forEach((b, i) => { rows.push([`case.${c.id}.b${i}`, 'beat', b.text, '']); rows.push([`case.${c.id}.b${i}.note`, 'note', b.note, '']) })
    rows.push([`case.${c.id}.trajectory`, 'trajectory', c.trajectory, '']); rows.push([`case.${c.id}.unknown`, 'unknown', c.unknown, ''])
    c.moves.forEach((m) => { rows.push([`case.${c.id}.m.${m.id}`, 'move', m.text, '']); rows.push([`case.${c.id}.m.${m.id}.why`, 'why', m.why, '']) })
  }
  return rows.map((r) => r.map(q).join(',')).join('\n')
}
