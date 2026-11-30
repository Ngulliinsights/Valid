# VALID — Social Edition ("Real Talk") + refinements

Open the app → choose an edition. Deep links: `/#social`, `/#professional`.

## Red Flags (src/redflags/): the third edition, the on-ramp
Two ways to play, deliberately different in pace:
- **Quick Flags** (fast, funny): read a moment → flag it (red / yellow / green) → name the pattern. Solo (10 cards) or 2–6 players passing the phone. Optional no-timer switch.
- **Case Files** (slow, strategic): 8 stories that unfold over weeks. Flag each moment, **zoom out** to see the pattern across time, then choose a **move**. Every move is rated (strong / workable / risky / likely to backfire) with reasons.

### Expertise validation (what holds up, and what doesn't)
Content was checked against published frameworks and law, and the game labels how strong each term is (research-based / practice term / popular term):
- **Gottman**: contempt is the strongest breakdown predictor; stonewalling is often overwhelm, and a *communicated* break of 20+ minutes is repair; soft start-up; accepting repair attempts.
- **Stark (coercive control)** and the UK 2015 offence: control is a *pattern, not an incident* (isolation, monitoring, economic control). Kenya's Protection Against Domestic Violence Act 2015 names economic and psychological abuse.
- **Freyd (DARVO)**: limited research; Freyd herself notes denial is *not proof of guilt*. The card teaches caution.
- **Gaslighting is not a clinical diagnosis** and is often over-applied; **love-bombing has thin peer-reviewed research** and innocent explanations exist. Both carry an on-screen caveat.
- **Safety planning guidance**: leaving or confronting can be the most dangerous time. Rule enforced by tests: in a control scenario no confrontation can be rated strong or workable, and seeking support must be rated strong.

### Nuance layer
- Every quick card has **"What would change the call"** (one-off vs pattern, mutual vs one-way, power, culture, neurodiversity).
- 36 cards (14 red / 10 yellow / 12 green), 25 patterns, balanced hands so the game never teaches paranoia.
- **Case Files cover:** a control pattern (safety-critical), workplace gaslighting with a power gap, a group chat that turns, a family obligation vs leverage case (cultural nuance), a repair that holds, a neurodivergent "silence" that isn't punishment, a **mirror case where *you* are the one monitoring**, and a one-way friendship.
- **Evidence & limits** page: five ways to read a flag, evidence levels, sources, and what the game can't do.
- Support panel: Kenya 1195 (24/7), 999, 116; US National DV Hotline.

### Look
Stark white, black rules, hazard tape, Anton + Space Grotesk; the whole screen floods red/yellow/green on the verdict with a rubber-stamp slam. Pennant shapes (pointed / swallowtail / tick) mean colour is never the only cue.

## Pilot readiness (added)
**Safety and privacy**
- **Quick exit** and **Support** on every screen of every edition (double-tap Esc also exits). Quick exit replaces the page with a neutral site; browser history can't be fully erased, so tell participants to also close the tab.
- **Private mode** (in the briefing): nothing is written to the device; everything is forgotten when the page closes. Verified by a browser test that checks `localStorage` stays empty.
- **Distress safety net** on every free-text field (Real Talk, Professional, feedback): if text sounds like self-harm or abuse (English and Kiswahili, curly-apostrophe safe), a gentle card offers support. It never blocks, scores, stores or sends the text.
- **Briefing / consent** once per session: what this is, what's private, skip anytime, support, audience note (16+ is a placeholder: set your own in `src/lib/i18n.ts` and `src/pilot/config.ts`).

**Measurement**
- Optional **pre check-in** (briefing) and **after-play feedback** (end of every edition): the same three confidence items, plus clarity, comfort, and a comment. Optional **participant code** pairs pre and post without names.
- **Session summaries** (scores and ids only, never typed text) are recorded for every edition. Professional gains a **self-check score** on the five-element scorecard.
- **Pilot tools** (`#pilot`): CSV and JSON export (spreadsheet-formula safe), backup and restore, **Reset this device**, clear pilot data.
- Every record carries the **content version** (`src/pilot/config.ts`). Bump it whenever any text changes.

**Facilitation and review**
- **Facilitator guide** (`#facilitator`, printable): checklist, 90-minute run of show, ground rules, disclosure protocol, debrief questions.
- **Review pack** (`#pilot` → download): every scenario, card, case, rating and caveat with reviewer sign-off lines, and a **translation sheet** for native translators.

**Reach and reliability**
- **Offline and installable** (PWA): all three editions, fonts and icons are cached after one online visit. A new version waits until the app is next opened, so it never reloads mid-session.
- **Kiswahili** for the briefing, safety, support and feedback screens is a **draft needing native review**. Scenario and card content is not yet translated. The Swahili pattern hint is not supported.
- Error boundary with retry; edition loads retry quietly.
- **Red Flags spaced review:** cards you miss return first in the next cycle.
- **Tests in the repo:** `npm run check` (types, lint, 75 unit/flow tests) and `npm run e2e` (7 real-browser suites with accessibility audits, offline and privacy checks). CI in `.github/workflows/ci.yml`; the browser job is non-blocking until it has run green once in your environment.

**Deliberately not built (would break the device-only privacy model or needs people, not code):** remote multiplayer, accounts and sync, cohort dashboards, the clinical review itself, and native-quality Swahili for scenarios.

## Design: three deliberately distinct identities
- **Professional** — near-black ground, grain, hairlines, Cormorant + DM Sans, amber/teal. Hushed, clinical.
- **Real Talk** — warm paper + dot grid, 2.5px ink outlines, hard offset shadows, speech-bubble scenarios, tilted playing cards (each response has a colour *and* a shape: Wall / Echo / Bridge / Reach), handwritten annotations, coin currency. Fraunces (soft/wonky) + Bricolage Grotesque + Caveat. Styles are scoped to `.rt` in `src/social/social.css`.
- The edition chooser is a literal split screen of the two. Fonts are self-hosted (@fontsource) and load per edition.
- Verified in headless Chromium at 1280px and 390px: no console errors, no horizontal overflow.

## Social edition (src/social/)
Digital version of `real_talk_social_version_optimized.md`: play solo, or 1–6 players passing one device.
- **Spiral board** — 4 pathways (Friend / Family / Work / Digital), cards escalate anxiety → depression → altered perception. One Wild Card per game. Milestone unlocks when all four pathways are walked.
- **Phase 1 Feeling First** — private per-player instinct entry with device hand-off (answers hidden until the reveal).
- **Phase 2 Real Talk Shuffle** — cards read blind, then labelled with *why* each lands as it does, "sounds supportive, but…" lines, discussion prompts, and each instinct's pattern hint.
- **Phase 3 Make it personal** — self-check on the 5-element Validation Scorecard, reflection prompt matched to the instinct type, a concrete "Next time I will…" commitment, scored again.
- **Connection Coins** — table-awarded for honesty/insight (not "right answers"), pooled. **Top Dog!** = biggest honest instinct→commitment growth; suggested, table decides.
- **Journal** (device-only localStorage) — commitment follow-up ("Did you try it?"), spaced review (Leitner: 1/3/7/21/60 days; weakest player's score drives it), progress bars, export, clear.
- **Safety** — per-card content notes, pass-without-explanation on every card, SUPPORT panel (Kenya / US / global; Befrienders Kenya hours stated accurately: Mon–Fri 9–5).

Content in this build: 12 scenarios (4 pathways × 3 registers) + 1 Wild Card — all in `social/data/content.ts`.
Clinical/safety review of the wording is needed before public release.

## Fixes to the Professional edition
1. **Response-type bug**: choosing Validating was recorded as `partial`; Partial as `enabling`; `validating` was never recorded, so the Validating Response Rate was always 0%. Fixed at the root (`types/response.ts` is now the single definition; was declared 4×).
2. Completion screen: "Validating response" panel showed the *chosen* card; instinct badge showed the Phase 2 pick; correct picks were told they "pivoted too quickly". All fixed.
3. Phase 2 copy claimed card order ("the first card is usually invalidating") while cards are shuffled — removed.
4. Classifier rewritten to phrase-level weighted patterns (old one scored generic words like "why"/"just"/"help").
5. localStorage writes no longer crash on quota/private mode; save failures are shown.
6. Landing page: scenario label matched wrong scenario ("Suicidal ideation" vs depression); "60+ scenarios" and "CE credit eligible" now reflect the build (6 scenarios; accreditation pending).
7. Perf: editions are lazy-loaded; initial JS 422 kB → 199 kB.

Journal entries saved by earlier builds have unreliable `responseType` values (the bug above) and can't be repaired automatically.

## Test coverage (all passing)
- 75 automated tests: logic, classifier, full UI flows, regression for the response-type bug.
- Real-browser run (headless Chromium, 1280px + 390px) of **every screen of all three editions** under the production Vercel CSP: no console/CSP errors, no horizontal overflow, 0 axe-core (WCAG 2.1 AA + best-practice) findings.
- Keyboard-only: visible focus on every tab stop; Support dialog traps focus, closes on Escape / outside click, returns focus.

## Dev
`npm test` (26 tests: logic, classifier, full UI flows, regression for the bug above) · `npm run build` · `npx tsc -b` · `npx eslint src`
