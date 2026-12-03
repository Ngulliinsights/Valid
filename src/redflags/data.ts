export type Flag = 'red' | 'yellow' | 'green'
export type Setting = 'partner' | 'friend' | 'family' | 'work' | 'online'
export type ValidLink = 'wall' | 'echo' | 'reach'

export type PatternId =
  | 'love-bombing' | 'gaslighting' | 'guilt-trip' | 'silent-treatment' | 'goalposts' | 'backhanded'
  | 'isolation' | 'scorekeeping' | 'triangulation' | 'future-faking' | 'monitoring' | 'echo'
  | 'repair' | 'boundaries' | 'curiosity' | 'consistency' | 'celebration'
  | 'contempt' | 'darvo' | 'non-apology' | 'economic-control' | 'retaliation'
  | 'soft-start' | 'taking-a-break' | 'honest-support'

/** research = described in published research or law · practice = used in legal/clinical practice, thinner research · popular = everyday term */
export type EvidenceLevel = 'research' | 'practice' | 'popular'
export interface Pattern {
  id: PatternId; name: string; tone: Flag; def: string
  basis: { level: EvidenceLevel; source: string }
  /** Honest caveat about how the term is used and over-used */
  note?: string
}

const META: Record<PatternId, { level: EvidenceLevel; source: string; note?: string }> = {
  'love-bombing': { level: 'practice', source: 'Named in UK Crown Prosecution Service coercive-control guidance (2023); little peer-reviewed research', note: 'Enthusiasm isn’t a crime. Genuine adoration, awkwardness and naivety can look similar, so watch how someone handles your limits.' },
  gaslighting: { level: 'practice', source: 'Sweet (2019), The Sociology of Gaslighting; not a clinical diagnosis', note: 'Often over-applied. Disagreeing or misremembering isn’t gaslighting. It’s a sustained pattern of making you distrust your own perception.' },
  'guilt-trip': { level: 'popular', source: 'Everyday term' },
  'silent-treatment': { level: 'popular', source: 'Everyday term. Related research: Gottman on stonewalling', note: 'Withdrawal from overwhelm is different from punishment. A communicated break that ends is repair.' },
  goalposts: { level: 'popular', source: 'Everyday term (from rhetoric)' },
  backhanded: { level: 'popular', source: 'Everyday term. Related: contempt in Gottman’s research' },
  isolation: { level: 'research', source: 'Stark (2007), Coercive Control; UK Serious Crime Act 2015, s.76' },
  scorekeeping: { level: 'popular', source: 'Everyday term' },
  triangulation: { level: 'practice', source: 'Family-systems theory (Bowen); popular use differs from the original concept' },
  'future-faking': { level: 'popular', source: 'Everyday term', note: 'Optimists overpromise too. The signal is the gap between words and follow-through, over time.' },
  monitoring: { level: 'research', source: 'Stark (2007); Kenya Protection Against Domestic Violence Act 2015 (stalking, harassment)' },
  echo: { level: 'popular', source: 'VALID’s name for enabling invalidation' },
  repair: { level: 'research', source: 'Gottman: repair attempts, and accepting them, mark lasting relationships' },
  boundaries: { level: 'popular', source: 'Everyday term' },
  curiosity: { level: 'popular', source: 'Everyday term. VALID’s “what do you need?” move' },
  consistency: { level: 'popular', source: 'Everyday term' },
  celebration: { level: 'popular', source: 'Everyday term' },
  contempt: { level: 'research', source: 'Gottman (1999): the strongest of the “Four Horsemen” predictors of relationship breakdown' },
  darvo: { level: 'research', source: 'Freyd (1997); Harsey, Zurbriggen & Freyd (2017); limited research so far', note: 'Freyd herself notes that denial or pushing back is not proof of guilt. An innocent person may do both. Look for all three moves, repeated.' },
  'non-apology': { level: 'popular', source: 'Everyday term. Related: research on insincere apologies (Freyd lab)' },
  'economic-control': { level: 'research', source: 'Stark (2007); Kenya Protection Against Domestic Violence Act 2015 (“economic abuse”)' },
  retaliation: { level: 'practice', source: 'Recognised in employment law and workplace policy' },
  'soft-start': { level: 'research', source: 'Gottman: gentle start-up, a complaint without a character attack' },
  'taking-a-break': { level: 'research', source: 'Gottman: a communicated break of at least 20 minutes when flooded, with a return' },
  'honest-support': { level: 'popular', source: 'VALID’s name for support that includes honesty (the antidote to the Echo)' },
}

const BASE: Array<Omit<Pattern, 'basis' | 'note'>> = [
  { id: 'love-bombing', name: 'Love-bombing', tone: 'red', def: 'Overwhelming affection and commitment, early, that outruns trust.' },
  { id: 'gaslighting', name: 'Gaslighting', tone: 'red', def: 'Making you doubt your own memory or perception.' },
  { id: 'guilt-trip', name: 'Guilt-tripping', tone: 'red', def: 'Using guilt instead of honesty to get what they want.' },
  { id: 'silent-treatment', name: 'Silent treatment', tone: 'red', def: 'Withholding communication as punishment.' },
  { id: 'goalposts', name: 'Moving the goalposts', tone: 'red', def: 'Changing the standard after you’ve met it.' },
  { id: 'backhanded', name: 'The “joke”', tone: 'red', def: 'A put-down dressed as humour, with an escape hatch.' },
  { id: 'isolation', name: 'Isolation', tone: 'red', def: 'Quietly narrowing your world: friends, family, life outside.' },
  { id: 'scorekeeping', name: 'Scorekeeping', tone: 'red', def: 'Keeping a ledger of past mistakes to win the present.' },
  { id: 'triangulation', name: 'Triangulation', tone: 'red', def: 'Dragging in third parties, real or imaginary, to win.' },
  { id: 'future-faking', name: 'Future-faking', tone: 'yellow', def: 'Big promises about tomorrow that today never backs up.' },
  { id: 'monitoring', name: 'Monitoring', tone: 'yellow', def: 'Tracking where you are or who you talk to, beyond what was agreed.' },
  { id: 'echo', name: 'The Echo', tone: 'yellow', def: 'Agreeing with everything so no one has to be honest.' },
  { id: 'repair', name: 'Real repair', tone: 'green', def: 'An apology that names it, owns it, and changes it.' },
  { id: 'boundaries', name: 'Boundary respect', tone: 'green', def: 'Hearing “no” and staying warm.' },
  { id: 'curiosity', name: 'Curiosity', tone: 'green', def: 'Asking what you need instead of assuming.' },
  { id: 'consistency', name: 'Consistency', tone: 'green', def: 'Words and actions match, week after week.' },
  { id: 'celebration', name: 'Celebrating you', tone: 'green', def: 'Glad for your wins, without making it about them.' },
  { id: 'contempt', name: 'Contempt', tone: 'red', def: 'Mockery, eye-rolls and scorn that say “I’m better than you”.' },
  { id: 'darvo', name: 'DARVO', tone: 'red', def: 'Deny, Attack, Reverse Victim and Offender: the confrontation ends with you apologising.' },
  { id: 'non-apology', name: 'The non-apology', tone: 'yellow', def: 'An apology about your feelings, not their actions.' },
  { id: 'economic-control', name: 'Money control', tone: 'red', def: 'Control of money as control of choices: access, spending, explaining.' },
  { id: 'retaliation', name: 'Retaliation', tone: 'red', def: 'Punishing someone, quietly or openly, for using their voice.' },
  { id: 'soft-start', name: 'Soft start-up', tone: 'green', def: 'Raising a problem as a need, without attacking the person.' },
  { id: 'taking-a-break', name: 'A real break', tone: 'green', def: 'Stepping away to calm down, saying so, and coming back.' },
  { id: 'honest-support', name: 'Honest support', tone: 'green', def: 'On your side, and truthful with you.' },
]

export const PATTERNS: Pattern[] = BASE.map((p) => ({ ...p, basis: { level: META[p.id].level, source: META[p.id].source }, note: META[p.id].note }))

const PATTERN_BY_ID = new Map(PATTERNS.map((p) => [p.id, p]))
export const patternById = (id: PatternId) => PATTERN_BY_ID.get(id)!

export interface RFCard {
  id: string
  setting: Setting
  text: string
  flag: Flag
  pattern: PatternId
  /** Two plausible wrong answers for the naming round */
  decoys: [PatternId, PatternId]
  why: string
  /** What would change the call: context, power, culture, one-off vs pattern */
  lens: string
  valid?: ValidLink
}

export const VALID_LINK: Record<ValidLink, string> = {
  wall: 'In VALID terms, this is the Wall: it challenges someone’s reality instead of meeting it.',
  echo: 'In VALID terms, this is the Echo: agreement that feels like support but isn’t honesty.',
  reach: 'In VALID terms, this is the Reach: it meets the feeling and lets the person lead.',
}

export const CARDS: RFCard[] = [
  { id: 'lb-1', setting: 'partner', flag: 'red', pattern: 'love-bombing', decoys: ['future-faking', 'monitoring'],
    text: 'Three dates in, Dev has bought you a gift, named your future dog, and said, “I’ve never felt like this about anyone.” You have 41 messages from him since breakfast.',
    why: 'Intensity isn’t intimacy. Real closeness grows at the speed of trust. This arrived like a delivery.', lens: 'Some people are simply enthusiastic. Speed alone isn’t proof. Watch what happens when you slow things down.' },
  { id: 'gl-1', setting: 'partner', flag: 'red', pattern: 'gaslighting', decoys: ['goalposts', 'guilt-trip'], valid: 'wall',
    text: 'You: “You said you’d call at six.” Them: “I never said that. You always misremember things. Maybe get your memory checked?” Last week it was the dinner. The week before, the keys.',
    why: 'Everyone forgets things. Making you doubt your own memory, again and again, is the move.', lens: 'Everyone misremembers sometimes. The flag is a pattern where your account is always the one that’s wrong and the doubt is aimed at you, not the facts.' },
  { id: 'gl-2', setting: 'work', flag: 'red', pattern: 'gaslighting', decoys: ['goalposts', 'scorekeeping'], valid: 'wall',
    text: 'Your manager changes the deadline, then says in the meeting, “I told you Thursday. Everyone heard me.” You’re holding the email. It says Monday.',
    why: 'When the facts are in your inbox and you still feel unsure, notice who benefits from the confusion.', lens: 'Honest miscommunication happens at work. Written proof plus a flat refusal to acknowledge it is what changes the call, and power makes it weigh more.' },
  { id: 'gt-1', setting: 'family', flag: 'red', pattern: 'guilt-trip', decoys: ['silent-treatment', 'isolation'], valid: 'wall',
    text: 'You: “I can’t come Sunday, I have an exam.” Mum: “No, no, go and study. I’ll eat alone. I’ve done it before.”',
    why: 'Notice what just happened: you now carry the exam and a lonely lunch.', lens: 'In families that value togetherness, wanting you at lunch is love. The flag is whether “no” is allowed, or is met with sadness you’re made to carry.' },
  { id: 'st-1', setting: 'partner', flag: 'red', pattern: 'silent-treatment', decoys: ['guilt-trip', 'goalposts'],
    text: 'You forgot the milk. Since Tuesday, Tariq has answered everything with “fine” and communicates mainly through the cat.',
    why: 'Disagreement is normal. Silence used as a toll booth for forgiveness is not.', lens: 'A cooling-off break is healthy if it’s announced and ends. Days of silence as leverage are not.' },
  { id: 'gp-1', setting: 'work', flag: 'red', pattern: 'goalposts', decoys: ['gaslighting', 'scorekeeping'],
    text: 'You hit the target. Your boss: “Great! Now do it with half the budget.” You do. “Good, but I wanted it sooner.”',
    why: 'When “done” keeps moving, the problem is rarely your pace.', lens: 'Priorities genuinely change at work. The flag is when the bar moves every time you reach it, with no new information.' },
  { id: 'bh-1', setting: 'friend', flag: 'red', pattern: 'backhanded', decoys: ['gaslighting', 'triangulation'],
    text: 'A friend, in front of everyone: “I love that you just wear whatever. I could never be that confident.” Then: “Relax, it’s a compliment!”',
    why: 'A real compliment doesn’t come with an escape hatch.', lens: 'Teasing between close friends who both enjoy it is different. The flag is the escape hatch: you can’t object without becoming the problem.' },
  { id: 'is-1', setting: 'partner', flag: 'red', pattern: 'isolation', decoys: ['guilt-trip', 'monitoring'],
    text: 'Wanjiru: “Your friends are a bad influence. Why don’t we just do our own thing?” You haven’t seen your friends in three months and can’t quite say when that happened.',
    why: 'Care widens your world. This one quietly shrinks it.', lens: 'A partner who misses you isn’t isolating you. It’s isolation when your world shrinks and objecting is treated as disloyalty.' },
  { id: 'sk-1', setting: 'partner', flag: 'red', pattern: 'scorekeeping', decoys: ['goalposts', 'gaslighting'],
    text: 'Mid-argument about dishes, Imani produces: “And in 2022 you forgot my cousin’s birthday.” There is, apparently, a ledger.',
    why: 'Old mistakes kept on file and produced on demand are ammunition, not memory.', lens: 'Naming a real recurring pattern is fair. Producing unrelated old mistakes as ammunition to win the current argument is the flag.' },
  { id: 'tr-1', setting: 'partner', flag: 'red', pattern: 'triangulation', decoys: ['scorekeeping', 'backhanded'],
    text: 'Kofi, mid-disagreement: “Even my sister thinks you’re being unreasonable. And my ex never made a fuss.” You haven’t spoken to his sister.',
    why: 'A crowd of imaginary witnesses, summoned to win an argument between two people.', lens: 'Asking a trusted friend for perspective is healthy. Using someone’s imagined opinion as a weapon, to win, is not.' },

  { id: 'mo-1', setting: 'partner', flag: 'yellow', pattern: 'monitoring', decoys: ['isolation', 'consistency'],
    text: 'After a scary night walk, you both agreed to share locations. Lately your partner asks, “Why were you at Chloe’s for two hours?”',
    why: 'It started as safety and may be drifting toward surveillance. Ask: is it mutual, agreed, and still needed?', lens: 'Mutual, agreed location sharing can be a genuine safety tool. The flag is interrogation, one-way access, or consequences for saying no.' },
  { id: 'lb-2', setting: 'partner', flag: 'yellow', pattern: 'love-bombing', decoys: ['future-faking', 'consistency'],
    text: 'Date two. They say, “I think I’m falling for you.” You say you’re busy Saturday, and they reply, “No problem, tell me when you’re free.”',
    why: 'Fast words, but they heard your no. The speed is worth watching. How they take limits matters more.', lens: 'Strong feelings early aren’t a crime. The test is how they respond to your limits, and here they responded well.' },
  { id: 'ff-1', setting: 'partner', flag: 'yellow', pattern: 'future-faking', decoys: ['love-bombing', 'consistency'],
    text: '“We should totally do Zanzibar next summer!” says the person who has, so far, cancelled two dinners.',
    why: 'Dreams are lovely. Dreams that outrun the follow-through are worth watching.', lens: 'Optimistic people overpromise sometimes. The flag is a long gap between words and follow-through.' },
  { id: 'st-2', setting: 'partner', flag: 'yellow', pattern: 'silent-treatment', decoys: ['boundaries', 'guilt-trip'],
    text: 'After a heated argument, Bea goes quiet for the evening. She doesn’t say why or when she’ll be back. By breakfast, she’s warm again.',
    why: 'Space with a return date is healthy. Space with no explanation can feel like punishment. Pattern and intent decide.', lens: 'Some people need to withdraw to regulate, including people who are overwhelmed or neurodivergent. Saying so and returning makes it a break, not a punishment.' },
  { id: 'bh-2', setting: 'online', flag: 'yellow', pattern: 'backhanded', decoys: ['scorekeeping', 'gaslighting'],
    text: 'Your group chat roasts each other nonstop. You laugh, mostly. One joke about your job sat a bit heavy.',
    why: 'Mutual banter can be a love language. Check that everyone’s in on it, and that you could say “too far.”', lens: 'Mutual banter where anyone can say “too far” is culture. One-way teasing, or no safe way to object, is the flag.' },
  { id: 'gt-2', setting: 'family', flag: 'yellow', pattern: 'guilt-trip', decoys: ['silent-treatment', 'future-faking'],
    text: 'Dad: “Go, enjoy your trip. Don’t worry about me. I’ll be fine.” He sighs like a weather system.',
    why: 'Said kindly, with no demand, but the sigh is doing a lot of work. Notice if it becomes how he gets his way.', lens: 'Dad may simply be sad, not strategic. The flag only appears if sighs become the tool that changes your decisions.' },
  { id: 'ec-1', setting: 'friend', flag: 'yellow', pattern: 'echo', decoys: ['gaslighting', 'celebration'], valid: 'echo',
    text: 'You: “My boss is plotting against me.” Your friend: “Totally! Quit today! And send that 2am email to your ex!”',
    why: 'Loyal, loud, and not honest. Agreeing with everything feels like support but leaves you alone with the plan.', lens: 'A friend venting alongside you at 2am isn’t malicious. The flag is a pattern of agreement that never offers honesty when you most need it.' },

  { id: 'rp-1', setting: 'partner', flag: 'green', pattern: 'repair', decoys: ['guilt-trip', 'consistency'],
    text: '“I snapped at you earlier. That wasn’t fair, and I’m sorry. Can I make it up to you?”',
    why: 'Names it, owns it, no “but.” A good apology is boring in the best way.', lens: 'One good apology is lovely. A pattern of apologies with changed behaviour is the real green flag.' },
  { id: 'rp-2', setting: 'work', flag: 'green', pattern: 'repair', decoys: ['goalposts', 'celebration'],
    text: 'Your manager: “I got that wrong in the meeting, and it made your week harder. I’ve fixed it. Sorry.”',
    why: 'Power plus accountability is rare and wonderful. Frame it.', lens: 'Accountability from someone with power is valuable precisely because it costs them. Look for whether it repeats.' },
  { id: 'bd-1', setting: 'friend', flag: 'green', pattern: 'boundaries', decoys: ['consistency', 'isolation'], valid: 'reach',
    text: 'You: “I can’t do Saturday, I need a quiet weekend.” Your friend: “Totally. Rest! Shall we try next week?”',
    why: 'A “no” that gets a warm reply is the whole point.', lens: 'A friend can still feel disappointed. What matters is that they respect your answer and stay warm.' },
  { id: 'bd-2', setting: 'family', flag: 'green', pattern: 'boundaries', decoys: ['curiosity', 'scorekeeping'],
    text: '“No, I’m not discussing my salary at dinner.” Your uncle laughs, says “Fair enough,” and asks about your football team.',
    why: 'Even uncles can learn. Limits respected, no fuss.', lens: 'A single graceful moment is nice. The green flag is whether limits stay respected next time too.' },
  { id: 'cu-1', setting: 'friend', flag: 'green', pattern: 'curiosity', decoys: ['repair', 'echo'], valid: 'reach',
    text: 'You: “Work has been awful.” Sam: “Do you want advice, or do you just want me to listen?”',
    why: 'Asks instead of assuming. The most underrated sentence in friendship.', lens: 'Asking works best when it’s genuine, not a way to avoid listening. Notice what happens after you answer.' },
  { id: 'cu-2', setting: 'friend', flag: 'green', pattern: 'curiosity', decoys: ['echo', 'gaslighting'], valid: 'reach',
    text: 'You: “I think everyone at the party hated me.” Them: “That sounds really heavy. What happened that made it feel that way?”',
    why: 'Doesn’t argue with the feeling and doesn’t pile on reassurance. It just asks. (Hello, validation.)', lens: 'Reassurance isn’t wrong, but it can skip the feeling. Curiosity first, comfort second, is what lands.' },
  { id: 'co-1', setting: 'partner', flag: 'green', pattern: 'consistency', decoys: ['love-bombing', 'future-faking'],
    text: 'They said they’d text when they landed. They texted when they landed. This is, somehow, the entire personality of the relationship, and you love it.',
    why: 'Boring in the best way. Words and actions match, week after week.', lens: 'Consistency in small things builds trust. It matters most when it holds under stress, not only when it’s easy.' },
  { id: 'ce-1', setting: 'friend', flag: 'green', pattern: 'celebration', decoys: ['love-bombing', 'echo'],
    text: 'You tell your friend you got the job. They scream, ask a hundred questions, and never once make it about themselves.',
    why: 'Your good news is safe with them.', lens: 'Enthusiasm for your wins is a good sign. It counts most when it’s steady, not only when they’re in a good mood.' },
  { id: 'ct-1', setting: 'partner', flag: 'red', pattern: 'contempt', decoys: ['backhanded', 'goalposts'],
    text: 'During a disagreement about holidays, Sam rolls their eyes, mimics your voice, and says, “Wow. Listen to yourself.” Then they laugh and go back to their phone.',
    why: 'Contempt says “I’m better than you,” not “I disagree.” In Gottman’s research it is the strongest predictor of relationships breaking down.',
    lens: 'Sarcasm between equals who both laugh is banter. Contempt is one-directional, repeated, and leaves you feeling smaller.' },
  { id: 'dv-1', setting: 'partner', flag: 'red', pattern: 'darvo', decoys: ['gaslighting', 'scorekeeping'], valid: 'wall',
    text: 'You: “It hurt when you read my messages.” Them: “I didn’t. And honestly, you’ve been so paranoid lately. After everything I put up with, I’m the one being accused?”',
    why: 'Deny, attack, reverse: by the end of the conversation you’re the one apologising.',
    lens: 'Defensiveness alone isn’t DARVO, and even its originator notes that denial isn’t proof of guilt. Look for all three moves, repeated, and who ends up apologising.' },
  { id: 'na-1', setting: 'family', flag: 'yellow', pattern: 'non-apology', decoys: ['repair', 'guilt-trip'],
    text: '“I’m sorry you feel that way. I said it for your own good. But fine, I’m sorry.”',
    why: 'An apology about your feelings, not their actions, with a “but” attached.',
    lens: 'People apologise badly when they’re ashamed or flooded. One clumsy apology followed by a real one is repair. A pattern of “sorry you feel that way” is the flag.' },
  { id: 'ec-2', setting: 'partner', flag: 'red', pattern: 'economic-control', decoys: ['isolation', 'monitoring'],
    text: 'Amani earns more, but “we keep things simple” means the whole salary goes into one account that only their partner controls. Amani has to ask for lunch money and explain the receipts.',
    why: 'Control of money is control of choices. Shared finances can be healthy. The flag is that one person can see and spend, and the other has to ask and explain.',
    lens: 'Joint accounts are fine when both people can see, spend and decide. The test is access: can you spend, see, and say no? Kenyan law names economic abuse as domestic violence.' },
  { id: 'rt-1', setting: 'work', flag: 'red', pattern: 'retaliation', decoys: ['goalposts', 'gaslighting'],
    text: 'Your manager: “My door is always open.” The last time you used it, your best projects quietly went to someone else.',
    why: 'An open door that punishes you for walking through it isn’t open.',
    lens: 'Power changes the stakes. A peer saying no costs little. A boss who controls your projects, hours or review has far more to leverage.' },
  { id: 'ss-1', setting: 'partner', flag: 'green', pattern: 'soft-start', decoys: ['curiosity', 'boundaries'],
    text: 'Instead of “You’re always on your phone,” your partner says: “I’m feeling lonely lately and I miss us. Could we try a no-phones dinner this week?”',
    why: 'A complaint with no character attack. Gottman calls it a soft start-up.',
    lens: 'Gentle wording works when the other person is safe to be honest with. With someone who punishes honesty, wording alone can’t fix it.' },
  { id: 'tb-1', setting: 'partner', flag: 'green', pattern: 'taking-a-break', decoys: ['silent-treatment', 'boundaries'],
    text: 'Midway through a heated argument, Jo says: “I’m flooded and I’ll say something I regret. Can I take twenty minutes and then come back to this?” They do.',
    why: 'A communicated break with a return time is repair. The same silence without a return is stonewalling.',
    lens: 'Twenty minutes is the research guideline for calming down. The key is saying it out loud and coming back, every time.' },
  { id: 'cl-1', setting: 'family', flag: 'yellow', pattern: 'guilt-trip', decoys: ['economic-control', 'triangulation'],
    text: 'Your aunt: “You’re the eldest, so you’ll pay your cousin’s school fees. That’s what family does.” Nobody has asked what you earn.',
    why: 'Interdependence is a real value in many families, and being asked isn’t abuse. The flag is when “no” isn’t allowed.',
    lens: 'Check whether the request can be discussed, scaled down or declined without punishment. Cultural obligation and coercion can sound identical until you say no.' },
  { id: 'ar-1', setting: 'partner', flag: 'green', pattern: 'curiosity', decoys: ['repair', 'consistency'],
    text: 'You, after a painful past relationship: “Are you mad at me? Did I do something?” Your partner: “No, I’m not mad. Do you want a hug, or a minute?”',
    why: 'Being anxious about conflict isn’t a red flag in you. A partner who answers with patience is a green one.',
    lens: 'If checking becomes constant and nothing soothes it, that’s worth gentle attention too, from you, as care for yourself, not a verdict on either of you.' },
  { id: 'hs-1', setting: 'friend', flag: 'green', pattern: 'honest-support', decoys: ['echo', 'boundaries'], valid: 'reach',
    text: 'You: “I’m quitting next month to start a business with no savings.” Your friend: “I love your ambition. Can I ask what your runway looks like?”',
    why: 'Supportive and honest. The opposite of the Echo.',
    lens: 'Honest doesn’t mean harsh. The green flag is that they’re on your side and still tell you the truth, and that you’re free to decide anyway.' },
  { id: 'ep-1', setting: 'online', flag: 'yellow', pattern: 'guilt-trip', decoys: ['love-bombing', 'monitoring'],
    text: 'A match you met three days ago sends 60 messages a day, then gets short when you take hours to reply: “Where were you? I thought we had something.”',
    why: 'Early intensity plus pressure to reply on demand. Not proof, but “where were you?” on day three is worth noticing.',
    lens: 'Some people text a lot and take a slower pace gracefully. The test is what happens when you set one.' },
]

export const FLAG_LABEL: Record<Flag, { word: string; sub: string }> = {
  red: { word: 'Red flag', sub: 'Run, or at least raise an eyebrow' },
  yellow: { word: 'Yellow flag', sub: 'Hmm. Context decides' },
  green: { word: 'Green flag', sub: 'Keep this one' },
}

export const SETTING_LABEL: Record<Setting, string> = {
  partner: 'Partner', friend: 'Friend', family: 'Family', work: 'Work', online: 'Online',
}