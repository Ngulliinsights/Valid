import type { PathwayKey, RegisterKey, ScoreKey, SocialScenario } from '../types'
import type { ResponseType } from '../../types/response'

export const PATHWAYS: Record<PathwayKey, { name: string; blurb: string; color: string }> = {
  friend: { name: 'Friend World', blurb: 'The everyday text, the late-night call.', color: '#C4882A' },
  family: { name: 'Family Circle', blurb: 'Conversations that carry years of history.', color: '#C05A2E' },
  work: { name: 'Work World', blurb: 'Colleagues, deadlines, and staying professional.', color: '#7A9AAD' },
  digital: { name: 'Digital Space', blurb: 'Words without tone or body language.', color: '#8A8FC4' },
}
export const PATHWAY_ORDER: PathwayKey[] = ['friend', 'family', 'work', 'digital']

export const REGISTERS: Record<RegisterKey, string> = {
  anxiety: 'Anxiety & spiral thinking',
  depression: 'Depression & withdrawal',
  altered: 'Altered perception',
  wild: 'Wild Card',
}
export const REGISTER_ORDER: RegisterKey[] = ['anxiety', 'depression', 'altered']

export const SCORE_ITEMS: Array<{ key: ScoreKey; label: string; hint: string }> = [
  { key: 'emotion', label: 'Named the feeling', hint: 'e.g. “scared”, “exhausted”, “alone”' },
  { key: 'validate', label: 'Said it makes sense', hint: 'Acknowledged the experience — not the belief' },
  { key: 'nofix', label: 'Didn’t fix or advise', hint: 'No plans, tips or “at least…”' },
  { key: 'curious', label: 'Stayed curious or present', hint: 'Asked what they need, or offered to stay' },
  { key: 'norescue', label: 'Didn’t take over', hint: 'Left them in charge of their own choices' },
]

export const REFLECTION: Record<ResponseType, string> = {
  'invalidating-antagonising': 'What were you afraid would happen if you didn’t correct them?',
  'invalidating-enabling': 'What made agreeing feel safer than acknowledging?',
  partial: 'What did reaching for the fix protect — them, or you?',
  validating: 'What made it possible to stay present here — and where would it be hardest?',
}

export const DISCUSSION = [
  'What makes this response feel supportive? What makes that one feel like a wall?',
  'Which one would you most want to receive if you were the one struggling?',
  'Where did your own instinct land — and what surprised you?',
]

export const MILESTONE_PROMPTS = [
  'Which pathway felt hardest, and why do you think that is?',
  'What is one thing you’ll say — or stop saying — the next time someone you love is struggling?',
  'Who in your life would you like to practise this with next?',
]

export const COIN_REASONS = [
  'Honest about a wrong instinct',
  'Noticed something nobody else did',
  'Specific, usable commitment',
  'Shared a real memory',
]

export const CEREMONY = [
  'By the power vested in this slightly dented coin, we recognise the courage to say “I would have made it worse.”',
  'Let it be known: this person looked their own first instinct in the eye — and blinked second.',
  'We gather, solemnly and ridiculously, to honour the longest honest walk from “just calm down” to “I’m here.”',
]

export const RESOURCES = {
  intro:
    'If someone is in immediate danger, contact local emergency services. These lines offer emotional support — hours vary.',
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
      lines: [{ name: 'Find a Helpline', detail: 'findahelpline.com — lines by country' }],
    },
  ],
}

type R = SocialScenario['responses'][number]
const A = (text: string, why: string): R => ({ type: 'invalidating-antagonising', text, why })
const E = (text: string, why: string): R => ({ type: 'invalidating-enabling', text, why })
const P = (text: string, why: string): R => ({ type: 'partial', text, why })
const V = (text: string, why: string): R => ({ type: 'validating', text, why })

const WHY_FIX = 'Kind, but it moves to fixing before the person feels heard — so the feeling stays alone.'
const ASK_DIRECT =
  'Naming the feeling and asking directly about suicide opens the door. Asking does not plant the idea.'

export const SCENARIOS: SocialScenario[] = [
  {
    id: 'friend-anxiety', pathway: 'friend', register: 'anxiety',
    text: 'Your friend texts at 9pm: “I can’t stop thinking about everything that could go wrong tomorrow. What if I mess up the interview and everyone realises I’m a fraud?”',
    responses: [
      A('You’re overthinking this. You’re prepared, so just stop worrying and get some sleep.', 'Tells them the feeling is the problem. They feel judged on top of anxious.'),
      P('That sounds stressful, but you’re so well prepared. Want to run through your answers one more time?', WHY_FIX),
      V('That sounds exhausting — your mind won’t switch off and it keeps showing you the worst version of tomorrow. I’m here. Want to talk it through, or just have company until you’re sleepy?', 'Names the feeling, stays, and lets them choose what helps.'),
    ],
    mistakes: ['“Everything will be fine.”', '“You’re going to nail it.”', '“Just don’t think about it.”'],
  },
  {
    id: 'friend-depression', pathway: 'friend', register: 'depression',
    contentNote: 'Hopelessness and suicide. Anyone can pass on this card.',
    text: 'Your best friend says quietly: “I don’t see the point in trying anymore.”',
    responses: [
      A('Don’t say that. You have so much going for you — think about your family.', 'Shuts the disclosure down and adds guilt.'),
      P('I’m so sorry you feel that way. Maybe it’s time to see someone — I can help you find a therapist.', 'Caring, but jumps to a solution and never asks what “no point” means.'),
      V('That sounds really heavy, and I’m glad you told me. When you say there’s no point — are you having thoughts of ending your life?', ASK_DIRECT),
    ],
    mistakes: ['“You have so much to live for.”', '“Other people have it worse.”', '“You’re just tired.”'],
  },
  {
    id: 'friend-altered', pathway: 'friend', register: 'altered',
    text: 'Your friend is certain a five-minute chat means their partner is cheating: “I’ve seen the signs. They’re lying to me. I just know.”',
    responses: [
      A('That’s ridiculous. They’d never cheat. You’re being paranoid.', 'Attacks the belief, so they defend it harder and trust you less.'),
      E('You’re right, that does sound suspicious. You should check their phone.', 'False agreement feels loyal but confirms the distortion and escalates the risk.'),
      P('I can see you’re upset, but we don’t actually know anything. Let’s wait before jumping to conclusions.', 'Reasonable, yet it argues with the belief before the fear is met.'),
      V('You’re terrified of being betrayed by someone you love — that’s an awful place to be. I can’t tell you what’s true, but I’m not going anywhere. What would help tonight?', 'Meets the feeling without agreeing or arguing about the facts.'),
    ],
    mistakes: ['“You’re imagining it.”', '“I always thought they seemed shifty.”', '“Prove it to me.”'],
  },
  {
    id: 'family-anxiety', pathway: 'family', register: 'anxiety',
    text: 'Your brother hasn’t left the house in a week. “Everyone is judging me. I can see it when they look at me. I can’t go out there.”',
    responses: [
      A('Nobody is watching you. You’re being dramatic — come on, we’re going to the shop.', 'Dismisses the fear and forces the issue. Shame goes up, so does hiding.'),
      P('I understand it’s scary, but avoiding it makes it worse. Let’s go for a short walk tomorrow, okay?', WHY_FIX),
      V('It sounds exhausting to feel looked at all the time. You don’t have to go anywhere today. Can I sit with you for a bit?', 'Names the strain, drops the pressure, offers presence.'),
    ],
    mistakes: ['“No one cares what you look like.”', '“You’ll feel better if you just get out.”', '“Think what this is doing to Mum.”'],
  },
  {
    id: 'family-depression', pathway: 'family', register: 'depression',
    text: 'Your sister has slept most of the day for two weeks and hasn’t answered anyone’s texts. When you knock, she says through the door: “I’m fine. Just leave me.”',
    responses: [
      A('You can’t keep doing this. Get up — everyone is worried about you.', 'Pressure and guilt confirm her belief that she is a burden.'),
      P('I’m worried about you. I’ll leave soup outside and book you a doctor’s appointment.', 'Loving and practical, but she is steered rather than met.'),
      V('Okay, I’ll give you space. I’m not upset with you, and I’m not going anywhere. I’ll be in the kitchen if you want company — no talking needed.', 'Respects the boundary while keeping the door open.'),
    ],
    mistakes: ['“You’re just being lazy.”', '“You’re scaring the family.”', '“Just try to be positive.”'],
  },
  {
    id: 'family-altered', pathway: 'family', register: 'altered',
    text: 'Your father is spending his retirement savings on what he calls “spiritually necessary investments”. He is barely sleeping, talks fast, and says: “This is the most important thing I’ve ever done. Don’t get in the way.”',
    responses: [
      A('You’re going to lose everything! This is madness — you need to stop right now.', 'Confrontation reads as an attack on his mission; he hides the spending.'),
      E('If you feel it’s that important, I’m sure you know best. I’ll help you with the paperwork.', 'Support for the belief becomes support for the harm.'),
      P('I can see how much it means to you. Can we at least talk to the bank before you move any more money?', 'Acknowledges, then steers. He hears a plan to stop him.'),
      V('I can hear how alive and certain you feel about this, and I haven’t seen you this driven in a long time. I’m worried about how little you’re sleeping. I’m on your side — can we talk about that?', 'Acknowledges the feeling, states your own concern honestly, does not endorse the plan.'),
    ],
    mistakes: ['“Dad, you’re not thinking straight.”', '“Fine, do what you want.”', '“I’ll call the bank behind your back.”'],
  },
  {
    id: 'work-anxiety', pathway: 'work', register: 'anxiety',
    text: 'Ten minutes before a big presentation you find your colleague in the bathroom, shaking and struggling to breathe: “I can’t do this. I’m going to be sick. I’m going to ruin everything.”',
    responses: [
      A('Pull yourself together — the whole team is waiting. You’ve done this a hundred times.', 'Adds pressure to a body already in alarm.'),
      P('I know it’s scary, but you’re great at this. Let’s go over your first slide.', 'Reassurance and a task. It skips the panic in the room.'),
      V('That sounds really frightening. I’m right here. Let’s slow down together — breathe out long, I’ll count. We can sort the presentation after.', 'Names the fear, stays, and gives the body something to do.'),
    ],
    mistakes: ['“It’s just a presentation.”', '“Everyone gets nervous.”', '“Don’t let anyone see you like this.”'],
  },
  {
    id: 'work-depression', pathway: 'work', register: 'depression',
    text: 'A usually sharp teammate has missed three deadlines and stopped joining lunch. When you ask, they shrug: “I’m fine, just tired. Don’t worry about it.”',
    responses: [
      A('We all get tired. The team is carrying your work, so you need to step up.', 'Moral pressure closes a door they barely opened.'),
      P('Thanks for telling me. Maybe use the employee assistance programme? I can send you the link.', 'Useful, but a handoff before any human contact.'),
      V('I’ve noticed you’ve seemed far away lately, and I’ve missed having you around. You don’t have to explain. If it ever gets heavy, I’d like to hear — and I can help cover the deadline this week.', 'Warm, specific, no demand for disclosure.'),
    ],
    mistakes: ['“You just need a holiday.”', '“Everyone’s stressed.”', '“I’ll have to tell your manager.”'],
  },
  {
    id: 'work-altered', pathway: 'work', register: 'altered',
    text: 'A colleague pulls you aside, whispering: “The office wifi is reading my thoughts. Everyone in the meeting could hear them. Don’t look at me like that — you heard them too.”',
    responses: [
      A('That’s not possible, and you know it. You need to take a break and get some help.', 'Corrects and labels. The person feels more watched, not less.'),
      E('Yes — I did notice something strange in that meeting. Let’s sit away from the router.', 'Joining the belief feels kind but deepens it.'),
      P('That sounds scary, but wifi can’t do that. Let’s go for some fresh air.', 'Shows concern, then argues the facts.'),
      V('That sounds frightening — feeling exposed in front of everyone. I didn’t hear your thoughts, but I can see how scared you are, and I’m here. Would stepping outside for a minute feel safer?', 'One calm, honest statement of your own experience, then back to the feeling.'),
    ],
    mistakes: ['“You’re imagining things.”', '“I hear it too.”', '“I’m telling HR.”'],
  },
  {
    id: 'digital-anxiety', pathway: 'digital', register: 'anxiety',
    text: 'Your partner sends fourteen texts in an hour: “What if she says no? What if I say the wrong thing? What if it all falls apart? I haven’t even had the conversation and I already know it’s going to go badly.”',
    responses: [
      A('You’re spiralling over nothing. Stop texting me about this and wait to see what happens.', 'Cuts them off and labels the worry as the problem.'),
      P('I get it, but you can’t know the future. Let’s write out what you’ll say.', 'Practical but moves quickly past how awful the waiting feels.'),
      V('That sounds like a really hard wait — your mind is playing the worst version on a loop. I’m here. Want to call, or keep texting? No need to solve it.', 'Names it, stays, offers a choice of medium.'),
    ],
    mistakes: ['“Calm down.”', '“It won’t be that bad.”', 'Leaving them on read.'],
  },
  {
    id: 'digital-depression', pathway: 'digital', register: 'depression',
    contentNote: 'A social post about not being missed. Anyone can pass.',
    text: 'You see a public post from a friend: “Nobody would miss me anyway.” Eleven people have liked it. No one has replied.',
    responses: [
      A('Posting this for attention isn’t okay. Think about how it makes people feel.', 'Treats a cry for connection as manipulation.'),
      P('Hey, hope you’re okay! Here if you need anything ❤️', 'Warm, but vague and public — it asks nothing and is easy to ignore.'),
      V('I saw your post and I’m messaging you privately because I care. I would miss you. How are you really doing — are you thinking about ending your life?', ASK_DIRECT),
    ],
    mistakes: ['A public “you’re loved!” comment.', '“You’re just seeking attention.”', 'Liking the post and moving on.'],
  },
  {
    id: 'digital-altered', pathway: 'digital', register: 'altered',
    text: 'At 2am your friend has sent forty messages: “I’ve cracked it. I can fix the economy. I’m quitting tomorrow and you need to put all your savings in — message me back NOW.”',
    responses: [
      A('Have you taken your medication? Stop this. It’s the middle of the night.', 'Assumes illness, dismisses them and ends the contact.'),
      E('Wow, that’s brilliant! I’m in — tell me more.', 'Enthusiasm feels supportive but amplifies a plan that can cause real harm.'),
      P('That’s a big decision. Let’s talk about it tomorrow when we’ve slept.', 'Sensible, but the intensity and the 2am fear go unnamed.'),
      V('I can tell you’re buzzing with energy and certain about this. I care about you, so I’m not putting money in tonight — but I’m glad you messaged me. Can we talk properly in the morning? Have you been able to sleep?', 'Warm, honest about your limit, and gently checks on sleep.'),
    ],
    mistakes: ['“You’re being manic.”', '“Sure, send me the details.”', 'Muting the chat.'],
  },
  {
    id: 'wild-voicenote', pathway: 'digital', register: 'wild',
    text: 'WILD CARD · Your friend sends a seven-minute voice note about a text their ex sent three years ago. They want to know what you think it means. It is 11:47pm.',
    responses: [
      A('It means nothing. Please go to bed.', 'Honest, quick, and it leaves them feeling silly.'),
      P('Hmm, maybe they were just being polite? Anyway, big day tomorrow!', 'Tries to solve the riddle and move on.'),
      V('Seven minutes! You’ve clearly been carrying this around. I’m not going to be able to decode it tonight — but I’m here. What’s the part that’s really bugging you?', 'Laughs with them, names the weight, asks the real question.'),
    ],
    mistakes: ['Replying “lol” and nothing else.', 'Reading it aloud to others.'],
  },
]

export const scenarioById = (id: string) => SCENARIOS.find((s) => s.id === id)
