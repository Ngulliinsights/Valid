import type { PathwayKey, RegisterKey, ScoreKey, SocialScenario } from '../types'
import type { ResponseType } from '../../types/response'

// ── Pathways ────────────────────────────────────────────────────────────────
export const PATHWAYS: Record<PathwayKey, { name: string; blurb: string; color: string }> = {
  friend: { name: 'Friend World', blurb: 'The 9pm text. The late-night call.', color: '#C4882A' },
  family: { name: 'Family Circle', blurb: 'Years of history in one conversation.', color: '#C05A2E' },
  work: { name: 'Work World', blurb: 'Deadlines, desks, and keeping it together.', color: '#7A9AAD' },
  digital: { name: 'Digital Space', blurb: 'All the words, none of the tone of voice.', color: '#8A8FC4' },
}
export const PATHWAY_ORDER: readonly PathwayKey[] = ['friend', 'family', 'work', 'digital']

// ── Registers (how intense the card is) ─────────────────────────────────────
export const REGISTERS: Record<RegisterKey, string> = {
  anxiety: 'Worry spirals',
  depression: 'Heavy days & withdrawal',
  altered: 'Altered perception & racing thoughts',
  wild: 'Wild Card',
}
export const REGISTER_ORDER: readonly RegisterKey[] = ['anxiety', 'depression', 'altered']

// ── Scoring ─────────────────────────────────────────────────────────────────
export const SCORE_ITEMS: ReadonlyArray<{ key: ScoreKey; label: string; hint: string }> = [
  { key: 'emotion', label: 'Named the feeling', hint: 'Like “scared”, “wiped out”, “alone”' },
  { key: 'validate', label: 'Said the feeling makes sense', hint: 'The feeling, not necessarily the belief behind it' },
  { key: 'nofix', label: 'Didn’t jump to fixing', hint: 'No plans, tips or “at least…”' },
  { key: 'curious', label: 'Stayed curious or present', hint: 'Asked what they need, or offered company' },
  { key: 'norescue', label: 'Didn’t take over', hint: 'Their life, their call (safety worries are the exception)' },
]

export const REFLECTION: Record<ResponseType, string> = {
  'invalidating-antagonising': 'What were you scared would happen if you didn’t set them straight?',
  'invalidating-enabling': 'What made nodding along feel safer than being honest?',
  partial: 'Who was the fix really for — them, or the awkward feeling in the room?',
  validating: 'What made it easier to stay put here? Where would it be hardest?',
}

// ── Table talk ──────────────────────────────────────────────────────────────
export const DISCUSSION = [
  'What makes one response feel supportive and another feel like a wall?',
  'Which would you most want to get if you were the one struggling?',
  'Where did your own instinct land? Anything surprise you?',
  'How would you say the last card in your own words?',
]

export const MILESTONE_PROMPTS = [
  'Which pathway felt hardest, and why do you think that is?',
  'What’s one thing you’ll say (or stop saying) next time someone you love is having a rough time?',
  'Who would you like to practise this with next?',
]

export const COIN_REASONS = [
  'Owned up to a wrong instinct',
  'Spotted something nobody else did',
  'Made a commitment you can actually use',
  'Shared a real memory',
]

export const CEREMONY = [
  'By the power vested in this slightly dented coin, we honour the courage to say “I would have made it worse.”',
  'Let it be known: this person looked their own first instinct in the eye, and blinked second.',
  'We gather, solemnly and ridiculously, to celebrate the longest honest walk from “just calm down” to “I’m here.”',
]

// ── Help lines ──────────────────────────────────────────────────────────────
export interface HelpLine { name: string; detail: string }
export interface HelpRegion { id: string; label: string; lines: HelpLine[] }

export const RESOURCES: { intro: string; regions: HelpRegion[] } = {
  intro:
    'If someone is in immediate danger, call your local emergency number. These lines offer emotional support, and hours vary.',
  regions: [
    {
      id: 'ke',
      label: 'Kenya',
      lines: [
        { name: 'Emergency services', detail: '999' },
        { name: 'Befrienders Kenya', detail: '+254 722 178 177 · phone, SMS, WhatsApp · Mon–Fri 9am–5pm' },
        { name: 'National Child Helpline', detail: '116 · free · 24/7' },
      ],
    },
    {
      id: 'us',
      label: 'United States',
      lines: [{ name: '988 Suicide & Crisis Lifeline', detail: 'Call or text 988' }],
    },
    {
      id: 'world',
      label: 'Elsewhere',
      lines: [{ name: 'Find a Helpline', detail: 'findahelpline.com · lines by country' }],
    },
  ],
}

// ── Scenario authoring helpers ──────────────────────────────────────────────
// Names match the four icons: the Wall, the Echo, the Bridge, the Reach.
type R = SocialScenario['responses'][number]
const wall = (text: string, why: string): R => ({ type: 'invalidating-antagonising', text, why })
const echo = (text: string, why: string): R => ({ type: 'invalidating-enabling', text, why })
const bridge = (text: string, why: string): R => ({ type: 'partial', text, why })
const reach = (text: string, why: string): R => ({ type: 'validating', text, why })

const WHY_FIX = 'Kind, but it moves to fixing before the feeling has been heard, so they’re left alone with it.'
const ASK_DIRECT =
  'Asking straight out is a kindness. It doesn’t plant the idea. It opens the door. Then really listen to the answer.'

// ── Scenarios ───────────────────────────────────────────────────────────────
export const SCENARIOS: SocialScenario[] = [
  {
    id: 'friend-anxiety', pathway: 'friend', register: 'anxiety',
    text: 'Your friend texts at 9pm: “I can’t stop thinking about everything that could go wrong tomorrow. What if I mess up the interview and everyone realises I’m a fraud?”',
    responses: [
      wall('You’re overthinking this. You’re prepared, so stop worrying and get some sleep.', 'Treats the worry as the problem, so they feel judged on top of anxious.'),
      bridge('That sounds stressful, but you’re so well prepared. Want to run through your answers one more time?', WHY_FIX),
      reach('That sounds exhausting. Your brain keeps showing you the worst version of tomorrow, and that “fraud” feeling is heavy to carry at 9pm. I’m here. Want to talk it through, or just have company till you’re sleepy?', 'Names the feeling, stays, and lets them pick what helps.'),
    ],
    mistakes: ['“Everything will be fine.”', '“You’re going to nail it.”', '“Just don’t think about it.”'],
  },
  {
    id: 'friend-depression', pathway: 'friend', register: 'depression',
    contentNote: 'Hopelessness and suicide. Take a breath if you need one, and anyone can pass.',
    text: 'Your best friend says quietly: “I don’t see the point in trying anymore.”',
    responses: [
      wall('Don’t say that. You’ve got so much going for you. Think about your family.', 'Shuts down what they just shared, then adds guilt.'),
      bridge('I’m so sorry you feel that way. Maybe it’s time to see someone. I can help you find a therapist.', 'Caring, and a therapist might be right later. But it skips asking what “no point” actually means.'),
      reach('Thank you for telling me. That sounds really heavy, and I’m not going to brush past it. When you say there’s no point, do you mean you’re thinking about ending your life?', ASK_DIRECT),
    ],
    mistakes: ['“You have so much to live for.”', '“Other people have it worse.”', '“You’re just tired.”'],
  },
  {
    id: 'friend-altered', pathway: 'friend', register: 'altered',
    text: 'Your friend is certain a five-minute chat means their partner is cheating: “I’ve seen the signs. They’re lying to me. I just know.”',
    responses: [
      wall('That’s ridiculous. They’d never cheat. You’re being paranoid.', 'Attacks the belief, so they dig in harder and trust you less.'),
      echo('You’re right, that does sound suspicious. You should check their phone.', 'Feels loyal, but it feeds the suspicion and risks real damage.'),
      bridge('I can see you’re upset, but we don’t actually know anything. Let’s wait before jumping to conclusions.', 'Sensible, but it argues with the fear before anyone’s met it.'),
      reach('You’re scared of being betrayed by someone you love, and that’s an awful place to be. I can’t tell you what’s true, but I’m not going anywhere. What would help tonight?', 'Meets the feeling without agreeing with the story or arguing with it.'),
    ],
    mistakes: ['“You’re imagining it.”', '“I always thought they seemed shifty.”', '“Prove it to me.”'],
  },
  {
    id: 'family-anxiety', pathway: 'family', register: 'anxiety',
    text: 'Your brother hasn’t left the house in a week. “Everyone is judging me. I can see it when they look at me. I can’t go out there.”',
    responses: [
      wall('Nobody’s watching you. You’re being dramatic. Come on, we’re going to the shop.', 'Dismisses the fear and forces the issue. Shame rises, and so does hiding.'),
      bridge('I get that it’s scary, but avoiding it makes it worse. Let’s try a short walk tomorrow, okay?', 'He’s not wrong that hiding feeds fear. But a plan before he feels heard sounds like pressure. Small steps come later, and he gets to pick them.'),
      reach('It sounds exhausting to feel watched all the time. You don’t have to go anywhere today. Can I just sit with you for a bit?', 'Names the strain, drops the pressure, offers company.'),
    ],
    mistakes: ['“No one cares what you look like.”', '“You’ll feel better if you just get out.”', '“Think what this is doing to Mum.”'],
  },
  {
    id: 'family-depression', pathway: 'family', register: 'depression',
    text: 'Your sister has slept most of the day for two weeks and hasn’t answered anyone’s texts. When you knock, she says through the door: “I’m fine. Just leave me.”',
    responses: [
      wall('You can’t keep doing this. Get up. Everyone’s worried about you.', 'Pressure and guilt confirm her fear that she’s a burden.'),
      bridge('I’m worried about you. I’ll leave soup outside and book you a doctor’s appointment.', 'Loving and practical, but she’s being steered, not asked.'),
      reach('Okay, I’ll give you space. I’m not cross with you, and I’m not going anywhere. I’ll be in the kitchen if you want company. No talking needed.', 'Respects the boundary, keeps the door open. Space isn’t the same as disappearing, so keep checking in.'),
    ],
    mistakes: ['“You’re just being lazy.”', '“You’re scaring the family.”', '“Just try to be positive.”'],
  },
  {
    id: 'family-altered', pathway: 'family', register: 'altered',
    text: 'Your dad is pouring his retirement savings into what he calls “spiritually necessary investments”. He’s barely sleeping, talking at top speed, and says: “This is the most important thing I’ve ever done. Don’t get in the way.”',
    responses: [
      wall('You’re going to lose everything! This is madness. Stop right now.', 'Feels like an attack on his mission, so he starts hiding the spending.'),
      echo('If it matters that much to you, I’m sure you know best. I’ll help with the paperwork.', 'Backing the belief turns into backing the damage.'),
      bridge('I can see how much this means to you. Can we at least talk to the bank before you move any more money?', 'Acknowledges, then steers. He may hear “let’s stop him”, so timing matters.'),
      reach('I can hear how certain and energised you are about this. I’m worried about how little you’re sleeping, though. I’m on your side. Can we talk about that?', 'Honours the feeling, says your own worry out loud, doesn’t cheer on the plan.'),
    ],
    mistakes: ['“Dad, you’re not thinking straight.”', '“Fine, do what you want.”', '“I’ll call the bank behind your back.”'],
  },
  {
    id: 'work-anxiety', pathway: 'work', register: 'anxiety',
    text: 'Ten minutes before a big presentation you find your colleague in the bathroom, shaking and struggling to breathe: “I can’t do this. I’m going to be sick. I’m going to ruin everything.”',
    responses: [
      wall('Pull yourself together. The whole team’s waiting. You’ve done this a hundred times.', 'Piles pressure onto a body that’s already sounding the alarm.'),
      bridge('I know it’s scary, but you’re great at this. Let’s go over your first slide.', 'Reassurance plus a task. The panic in the room gets skipped.'),
      reach('That sounds really scary. I’m right here. Let’s slow down together: breathe out long, I’ll count. The presentation can wait a few minutes.', 'Names the fear, stays put, gives the body something to do.'),
    ],
    mistakes: ['“It’s just a presentation.”', '“Everyone gets nervous.”', '“Don’t let anyone see you like this.”'],
  },
  {
    id: 'work-depression', pathway: 'work', register: 'depression',
    text: 'A usually sharp teammate has missed three deadlines and stopped joining lunch. When you ask, they shrug: “I’m fine, just tired. Don’t worry about it.”',
    responses: [
      wall('We all get tired. The team’s carrying your work, so you need to step up.', 'Guilt closes a door they only just opened.'),
      bridge('Thanks for telling me. Maybe try the employee assistance programme? I can send you the link.', 'Useful, but it’s a hand-off before any human contact.'),
      reach('You’ve seemed far away lately, and I’ve missed you at lunch. You don’t have to explain. If it ever gets heavy I’d like to hear it, and I can help cover the deadline this week.', 'Warm, specific, and doesn’t demand an explanation.'),
    ],
    mistakes: ['“You just need a holiday.”', '“Everyone’s stressed.”', '“I’ll have to tell your manager.”'],
  },
  {
    id: 'work-altered', pathway: 'work', register: 'altered',
    text: 'A colleague pulls you aside, whispering: “The office wifi is reading my thoughts. Everyone in the meeting could hear them. Don’t look at me like that. You heard them too.”',
    responses: [
      wall('That’s not possible, and you know it. Take a break and go get some help.', 'Corrects and labels them. They feel more watched, not less.'),
      echo('Yes, I did notice something odd in that meeting. Let’s sit away from the router.', 'Feels kind, but joining in strengthens the belief.'),
      bridge('That sounds scary, but wifi can’t do that. Let’s get some fresh air.', 'Shows care, then argues the facts.'),
      reach('That sounds frightening, feeling exposed in front of everyone. I didn’t hear your thoughts, but I can see how scared you are, and I’m here. Would stepping outside for a minute feel safer?', 'One calm, honest line about what you experienced, then straight back to the feeling.'),
    ],
    mistakes: ['“You’re imagining things.”', '“I hear it too.”', '“I’m telling HR.”'],
  },
  {
    id: 'digital-anxiety', pathway: 'digital', register: 'anxiety',
    text: 'Your partner sends fourteen texts in an hour: “What if she says no? What if I say the wrong thing? What if it all falls apart? I haven’t even had the conversation and I already know it’s going to go badly.”',
    responses: [
      wall('You’re spiralling over nothing. Stop texting me about this and wait and see.', 'Cuts them off and labels the worry as the problem.'),
      bridge('I get it, but you can’t know the future. Let’s write out what you’ll say.', 'Practical, but it hurries past how awful the waiting feels.'),
      reach('That sounds like a really hard wait. Your mind’s playing the worst version on a loop. I’m here. Want to call, or keep texting? No need to solve it.', 'Names it, stays, and lets them choose how to talk.'),
    ],
    mistakes: ['“Calm down.”', '“It won’t be that bad.”', 'Leaving them on read.'],
  },
  {
    id: 'digital-depression', pathway: 'digital', register: 'depression',
    contentNote: 'A social post about not being missed. Take a breath if you need one, and anyone can pass.',
    text: 'You see a public post from a friend: “Nobody would miss me anyway.” Eleven people have liked it. No one has replied.',
    responses: [
      wall('Posting this for attention isn’t okay. Think about how it makes people feel.', 'Treats a cry for connection as manipulation.'),
      bridge('Hey, hope you’re okay! Here if you need anything ❤️', 'Warm, but vague and public. It asks nothing, so it’s easy to ignore.'),
      reach('I saw your post and I’m messaging you privately because I care. I would miss you. How are you really doing? Are you thinking about ending your life?', `${ASK_DIRECT} If they don’t reply and you’re worried, try ringing them or reaching someone close by.`),
    ],
    mistakes: ['A public “you’re loved!” comment.', '“You’re just seeking attention.”', 'Liking the post and moving on.'],
  },
  {
    id: 'digital-altered', pathway: 'digital', register: 'altered',
    text: 'At 2am your friend has sent forty messages: “I’ve cracked it. I can fix the economy. I’m quitting tomorrow and you need to put all your savings in. Message me back NOW.”',
    responses: [
      wall('Have you taken your medication? Stop this. It’s the middle of the night.', 'Assumes the worst, brushes them off, and ends the chat.'),
      echo('Wow, that’s brilliant! I’m in. Tell me more.', 'Enthusiasm feels supportive, but it fuels a plan that could really hurt.'),
      bridge('That’s a big decision. Let’s talk about it tomorrow when we’ve slept.', 'Sensible, but the buzz and the 2am of it go unmentioned.'),
      reach('I can tell you’re full of energy and completely sure about this. I care about you, so I’m not putting money in tonight, but I’m glad you messaged me. Can we talk properly in the morning? Have you managed any sleep?', 'Warm, honest about your limit, and gently checks on sleep.'),
    ],
    mistakes: ['“You’re being manic.”', '“Sure, send me the details.”', 'Muting the chat.'],
  },
  {
    id: 'wild-voicenote', pathway: 'digital', register: 'wild',
    text: 'WILD CARD · Your friend sends a seven-minute voice note about a text their ex sent three years ago. They want to know what you think it means. It is 11:47pm.',
    responses: [
      wall('It means nothing. Please go to bed.', 'Honest, quick, and it makes them feel silly.'),
      bridge('Hmm, maybe they were just being polite? Anyway, big day tomorrow!', 'Tries to solve the puzzle and move on.'),
      reach('Seven minutes! You’ve clearly been carrying this around. I can’t decode it tonight, but I’m here. What’s the bit that’s really bugging you?', 'Shares the humour, acknowledges the weight, asks the real question.'),
    ],
    mistakes: ['Replying “lol” and nothing else.', 'Reading it aloud to other people.'],
  },
]

// ── Lookup & integrity ──────────────────────────────────────────────────────
const BY_ID = new Map(SCENARIOS.map((s) => [s.id, s]))
export const scenarioById = (id: string) => BY_ID.get(id)

/**
 * Returns a list of problems with the content (empty = healthy). Handy in a unit test:
 *   expect(validateContent()).toEqual([])
 */
export function validateContent(): string[] {
  const problems: string[] = []
  const ids = new Set<string>()
  const slots = new Set<string>()

  for (const s of SCENARIOS) {
    const fail = (msg: string) => problems.push(`${s.id}: ${msg}`)
    if (ids.has(s.id)) fail('duplicate id')
    ids.add(s.id)
    if (!(s.pathway in PATHWAYS)) fail('unknown pathway')
    if (!(s.register in REGISTERS)) fail('unknown register')

    const wild = s.register === 'wild'
    if (wild !== s.id.startsWith('wild')) fail('wild register and "wild" id prefix must go together')
    if (!wild) {
      const slot = `${s.pathway}/${s.register}`
      if (slots.has(slot)) fail(`second card for ${slot}; the board only shows the first`)
      slots.add(slot)
    }

    if (!s.text.trim()) fail('empty scenario text')
    if (s.mistakes.length === 0) fail('no “sounds supportive, but…” lines')

    const types = s.responses.map((r) => r.type)
    if (new Set(types).size !== types.length) fail('repeated response type')
    if (!types.includes('validating')) fail('missing validating response')
    if (types.length < 3 || types.length > 4) fail('needs 3 or 4 responses (the shuffle layout assumes it)')
    if (s.responses.some((r) => !r.text.trim() || !r.why.trim())) fail('a response is missing its text or its “why”')
  }

  for (const p of PATHWAY_ORDER) {
    for (const r of REGISTER_ORDER) {
      if (!slots.has(`${p}/${r}`)) problems.push(`board gap: no card for ${p}/${r}`)
    }
  }
  if (!SCENARIOS.some((s) => s.register === 'wild')) problems.push('no Wild Card')
  return problems
}