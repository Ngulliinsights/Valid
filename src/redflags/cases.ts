import type { Flag, Setting } from './data'

export type MoveRating = 'strong' | 'workable' | 'risky' | 'backfires'
export type MoveKind = 'confront' | 'quiet' | 'document' | 'seek-support' | 'boundary' | 'ignore' | 'reflect' | 'clarify' | 'withdraw'

export interface Beat { when: string; text: string; flag: Flag; note: string }
export interface Move { id: string; kind: MoveKind; text: string; rating: MoveRating; why: string }
export interface CaseFile {
  id: string
  title: string
  setting: Setting
  intro: string
  beats: Beat[]
  /** What the arc shows that no single beat does */
  trajectory: string
  /** Honest limits of what the player can know from these snapshots */
  unknown: string
  moves: Move[]
  /** Pattern may involve control or danger: no confrontation can be rated strong or workable */
  safetyCritical?: boolean
  discuss: string[]
}

export const MOVE_POINTS: Record<MoveRating, number> = { strong: 3, workable: 2, risky: 1, backfires: 0 }
export const MOVE_LABEL: Record<MoveRating, string> = { strong: 'Strong move', workable: 'Workable', risky: 'Risky', backfires: 'Likely to backfire' }

export const CASES: CaseFile[] = [
  {
    id: 'whirlwind', title: 'The Whirlwind', setting: 'partner', safetyCritical: true,
    intro: 'You’ve been seeing Amani for ten weeks. Your friends say you’ve gone quiet. You hadn’t noticed.',
    beats: [
      { when: 'Week 1', flag: 'yellow', text: 'Amani sends flowers to your work, then a playlist, then: “I’ve never met anyone like you.”',
        note: 'Warm and fast. Not a flag by itself. Plenty of people are simply enthusiastic. File it, don’t convict.' },
      { when: 'Week 5', flag: 'red', text: '“Why do you need to see Wanjiru on Friday? You have me. I just want you to myself.” You cancel, and Amani’s mood lifts straight away.',
        note: 'Affection that narrows your world, and rewards you when you comply, is isolation in its early form.' },
      { when: 'Week 10', flag: 'red', text: 'Amani knows your location, has your phone passcode “for safety,” and offers to handle your salary. “You’re so bad with money. Let me take care of it.”',
        note: 'Monitoring, money and put-downs together. Each has an excuse. Together they form what researchers call coercive control: a pattern, not an incident.' },
    ],
    trajectory: 'No single beat was dramatic. The arc is: fast intensity, then isolation, then monitoring and control of money. The incident lens lets every beat have an excuse. The trajectory lens doesn’t.',
    unknown: 'From three snapshots you can’t know Amani’s intent, or how they’d react to a firm no. What you can see is the direction: your world is getting smaller and their control is getting wider.',
    moves: [
      { id: 'a', kind: 'seek-support', rating: 'strong', text: 'Quietly reconnect with a trusted friend or family member, tell them what’s been happening, and consider calling a helpline to talk through safety before any big move.',
        why: 'Outside perspective breaks isolation, and advocates can help you plan. Safety guidance is clear that confronting or leaving can be the most dangerous time, so planning first matters.' },
      { id: 'b', kind: 'boundary', rating: 'workable', text: 'Keep your Friday plans, your own money and your passcode, and watch calmly how Amani responds to small “no”s.',
        why: 'How someone handles small limits tells you a lot, and it keeps your world open. But if you feel afraid of how they’ll react, skip this and go to support first.' },
      { id: 'c', kind: 'confront', rating: 'risky', text: 'Sit Amani down tonight: stop checking your phone and managing your money, or you’re leaving.',
        why: 'If this is control, an ultimatum can escalate it, and Amani now knows you’re thinking of leaving. Plan first, with support.' },
      { id: 'd', kind: 'clarify', rating: 'risky', text: 'Explain gently and at length why you feel controlled, hoping Amani will understand.',
        why: 'A long, emotional explanation can work with someone anxious and open. With someone controlling, it often becomes material for another argument.' },
      { id: 'e', kind: 'ignore', rating: 'risky', text: 'Tell yourself it’s early and intense love, and give it time.',
        why: 'Giving the benefit of the doubt is natural, but time alone doesn’t reverse a pattern that is narrowing your world.' },
    ],
    discuss: ['Which beat first made you hesitate, and which excuse would you have made?', 'What would you want a friend to say to you in week 5?'],
  },
  {
    id: 'deadline', title: 'The Moving Deadline', setting: 'work',
    intro: 'New team, new manager, and a project that matters for your review.',
    beats: [
      { when: 'Monday', flag: 'green', text: 'Your manager emails: “Please send the draft by Friday 5pm.”',
        note: 'Clear and in writing. This is what good looks like, and it will matter later.' },
      { when: 'Thursday', flag: 'yellow', text: 'In the corridor: “Why isn’t this done? I said Wednesday.” You never heard Wednesday. The email says Friday.',
        note: 'Could be a slip, a changed mind, or a pattern. One beat can’t tell you which.' },
      { when: 'Next week', flag: 'red', text: 'In the team meeting: “I never said Friday. You must have misunderstood. Maybe pay closer attention?” People look at you.',
        note: 'Denying a documented instruction in front of others, and pointing the doubt at you, is gaslighting-at-work. Your manager controls your review, so power raises the stakes.' },
    ],
    trajectory: 'Written clarity, then a shifting story, then public blame. The power gap matters: your manager decides your review, so the cost of getting this wrong is yours.',
    unknown: 'You don’t know whether your manager is disorganised, under pressure, or deliberately shifting blame. You don’t need to know in order to protect yourself.',
    moves: [
      { id: 'a', kind: 'document', rating: 'strong', text: 'After every instruction, send a polite confirming email (“To confirm: draft due Friday 5pm”) and keep dated notes.',
        why: 'It creates a record without accusing anyone, and it works whether the cause is chaos or intent.' },
      { id: 'b', kind: 'clarify', rating: 'strong', text: 'Ask privately: “Can we confirm deadlines in writing? It helps me prioritise.”',
        why: 'A reasonable, low-conflict ask. How your manager responds is information too.' },
      { id: 'c', kind: 'seek-support', rating: 'workable', text: 'Go to HR now and describe how it felt, without dates or emails.',
        why: 'HR can help, but without a record the conversation is harder. It lands better after documenting. Know your options: HR, a trusted senior colleague, a union.' },
      { id: 'd', kind: 'quiet', rating: 'risky', text: 'Say nothing and quietly work later hours to avoid the problem.',
        why: 'Absorbing it leaves no record and teaches the pattern that it works.' },
      { id: 'e', kind: 'confront', rating: 'backfires', text: 'Challenge your manager in the meeting: “That’s not true, I have the email.”',
        why: 'Public confrontation with someone who holds your review makes you the problem and hands them a story.' },
    ],
    discuss: ['What would you want in writing, and from whom?', 'How does power change what the “safe” move is?'],
  },
  {
    id: 'groupchat', title: 'The Group Chat', setting: 'online',
    intro: 'Eight friends, one chat, and a lot of jokes.',
    beats: [
      { when: 'January', flag: 'green', text: 'Everyone roasts everyone. You roast back. Lots of laughing emojis.',
        note: 'Mutual, symmetrical banter is a love language for many groups.' },
      { when: 'February', flag: 'yellow', text: 'Over a month, most of the roasts are aimed at you: your job, your accent, your ex. The others react with 😂. You’ve stopped posting.',
        note: 'Same format, different direction. Notice who is always the target, and how you feel afterwards.' },
      { when: 'March', flag: 'red', text: 'You post: “That one stung, can we ease off?” Reply: “Wow, can’t take a joke?” Two people leave a 👍.',
        note: 'Objecting gets reframed as your flaw. The escape hatch is the flag, plus social pressure to stay quiet.' },
    ],
    trajectory: 'Banter is a contract: everyone can give, receive, and say “too far.” When one person can’t, it has stopped being banter.',
    unknown: 'You don’t know whether the others are cruel or simply following the crowd. Often one person sets the tone and the rest go along.',
    moves: [
      { id: 'a', kind: 'boundary', rating: 'strong', text: 'Message the ringleader privately: “Your jokes about my job have started landing badly. Can you ease off?”',
        why: 'Private, specific, and it gives them a chance without an audience.' },
      { id: 'b', kind: 'seek-support', rating: 'strong', text: 'Check quietly with one friend you trust: “Is it just me, or has this chat turned on me?”',
        why: 'An outside view helps you calibrate, and it may reveal you’re not the only one uncomfortable.' },
      { id: 'c', kind: 'withdraw', rating: 'workable', text: 'Leave the chat quietly.',
        why: 'Protecting yourself is allowed. But the dynamic stays, and you may lose the other friendships. Consider telling one person why.' },
      { id: 'd', kind: 'confront', rating: 'risky', text: 'Call it out in the chat with a long message about how the group treats you.',
        why: 'Public call-outs invite pile-ons and defensiveness, and a long post is easy to dismiss.' },
      { id: 'e', kind: 'confront', rating: 'backfires', text: 'Fire back with a meaner roast.',
        why: 'You join the game on their terms. It escalates, and you lose the clarity of having objected.' },
    ],
    discuss: ['When does teasing stop being a game?', 'Who in the group would you check with first?'],
  },
  {
    id: 'sunday', title: 'Sunday Lunch', setting: 'family',
    intro: 'In your family, Sunday lunch is non-negotiable. You love your mother. You also have a job that doesn’t care about Sundays.',
    beats: [
      { when: 'Saturday', flag: 'green', text: 'Mum calls: “Are you coming tomorrow? I’m making your favourite.”',
        note: 'Wanting you there, and saying so warmly, is love, not control. In many families, togetherness is the point.' },
      { when: 'Saturday night', flag: 'yellow', text: 'You mention a deadline. Mum: “No, no, work. I understand. I’ll just eat with the neighbours.” Her voice is very small.',
        note: 'No demand was made, but a cost was named. One sigh isn’t a pattern. A pattern is what you’d see over time.' },
      { when: 'Sunday morning', flag: 'red', text: 'Your aunt calls: “Your mother cried all night. I’m not saying anything, but think about her.”',
        note: 'A third person now carries the message, so the pressure feels like everyone’s. That’s triangulation.' },
    ],
    trajectory: 'A warm invitation, then an implied cost, then a family chorus. The question isn’t whether your mother loves you. She does. It’s whether you’re allowed to say no without paying for it.',
    unknown: 'Your mother may not intend any pressure, and your aunt may be genuinely worried. Where family interdependence is a core value, the same words can be love or leverage. Context and pattern decide.',
    moves: [
      { id: 'a', kind: 'boundary', rating: 'strong', text: 'Call your mother: “I love our Sundays and I can’t make this one. Can I come Saturday, and bring you a plate on Sunday?”',
        why: 'Warm, clear, and it offers something real. It honours both the relationship and the limit.' },
      { id: 'b', kind: 'quiet', rating: 'risky', text: 'Say yes to every Sunday from now on to keep the peace.',
        why: 'Peace bought through self-erasure usually leaks out later as resentment.' },
      { id: 'c', kind: 'ignore', rating: 'risky', text: 'Skip lunch silently and hope no one brings it up.',
        why: 'Unspoken, the gap fills with worry and stories.' },
      { id: 'd', kind: 'confront', rating: 'risky', text: 'Tell your aunt to stop interfering in your family life.',
        why: 'Understandable, but it can turn a tension into a feud, and your aunt may be acting out of care.' },
      { id: 'e', kind: 'confront', rating: 'backfires', text: 'Tell your mother she’s guilt-tripping you.',
        why: 'Labels land as accusations. Describe what you need instead of what she’s doing.' },
    ],
    discuss: ['What would “no” cost you in your family, and is that a fair price?', 'How do you tell love from leverage?'],
  },
  {
    id: 'apology', title: 'The Apology', setting: 'partner',
    intro: 'You and Sam had a bad argument about plans. It ended with a slammed door.',
    beats: [
      { when: 'Next morning', flag: 'yellow', text: 'Sam: “I’m sorry you feel that way. I was just being honest.”',
        note: 'It’s about your feelings, not their actions. A clumsy first try, not a verdict.' },
      { when: 'That evening', flag: 'green', text: 'You say, “That didn’t feel like an apology.” Sam: “You’re right. I raised my voice and walked out, and that wasn’t okay. I was overwhelmed and I shouldn’t have taken it out on you.”',
        note: 'This is repair: it names the behaviour, owns it, and attaches no excuse. It also shows Sam can hear feedback.' },
      { when: 'Two weeks later', flag: 'green', text: 'Sam: “I noticed I do that when I’m flooded. Next time I’ll say ‘I need twenty minutes’ instead of leaving.” At the next argument, they do.',
        note: 'Behaviour changed. That’s what makes an apology real.' },
    ],
    trajectory: 'A rupture, a bad apology, a better one, and a change that held. Healthy relationships aren’t free of conflict. They repair, and the repair lasts.',
    unknown: 'One good repair doesn’t guarantee the next. What you’re watching for is whether the change lasts, and whether you’re free to raise it.',
    moves: [
      { id: 'a', kind: 'clarify', rating: 'strong', text: 'Say: “Thank you. That means a lot. I’d like to hear what you’ll do next time.”',
        why: 'You accept the repair while naming what helps. Accepting repair attempts is itself a sign of a lasting relationship.' },
      { id: 'b', kind: 'boundary', rating: 'risky', text: 'Demand a longer, more humble apology before you’ll move on.',
        why: 'Wanting acknowledgement is fair. Extracting grovelling can turn repair into a contest.' },
      { id: 'c', kind: 'ignore', rating: 'risky', text: 'Act as though the argument never happened.',
        why: 'Unspoken hurt doesn’t disappear. It queues.' },
      { id: 'd', kind: 'confront', rating: 'backfires', text: 'Remind Sam of the first bad apology whenever you disagree.',
        why: 'That’s scorekeeping, and it punishes the very repair you wanted.' },
    ],
    discuss: ['What’s the difference between “sorry you feel that way” and “I’m sorry I did that”?', 'What would you need to see for the change to feel real?'],
  },
  {
    id: 'quiet', title: 'Quiet', setting: 'partner',
    intro: 'You and Alex went to a loud birthday party. On the way home, something changed.',
    beats: [
      { when: 'In the car', flag: 'yellow', text: 'Alex goes quiet and answers in single words. You ask, “Are you mad at me?” “No.”',
        note: 'Silence alone can mean many things: overwhelm, tiredness, anger. One beat can’t tell you which.' },
      { when: 'At home', flag: 'green', text: '“I’m not mad. The noise was a lot. I need a quiet hour, then can we talk?” They put on headphones.',
        note: 'They named it, said what they need, and said when they’ll be back. That’s a break, not a punishment.' },
      { when: 'An hour later', flag: 'green', text: 'Alex finds you: “Thanks for waiting. Can we agree a signal for when I’m overloaded, so you don’t think it’s you?”',
        note: 'A repair plan that protects both of you. Silence isn’t the flag. Unexplained, punishing silence is.' },
    ],
    trajectory: 'The same behaviour, going quiet, reads very differently depending on communication and return. That’s why a game about flags needs the word “context.”',
    unknown: 'You can’t tell from silence alone. People who are neurodivergent, overwhelmed or introverted may need quiet without it being about you.',
    moves: [
      { id: 'a', kind: 'clarify', rating: 'strong', text: 'Say: “Take your hour. I’ll be here. I’d love an agreed signal so I don’t have to guess.”',
        why: 'Gives space, stays warm, and turns a guessing game into a shared plan.' },
      { id: 'b', kind: 'quiet', rating: 'workable', text: 'Leave Alex alone and say nothing more.',
        why: 'Space is good, but one warm line (“I’m around when you’re ready”) lets them know you’re not angry.' },
      { id: 'c', kind: 'clarify', rating: 'risky', text: 'Keep asking “What did I do?” until Alex explains.',
        why: 'Chasing reassurance can deepen the overload. Give space first.' },
      { id: 'd', kind: 'withdraw', rating: 'backfires', text: 'Assume it’s the silent treatment and give them the cold shoulder back.',
        why: 'You answer a misread with a real punishment, and create the thing you feared.' },
    ],
    discuss: ['When have you gone quiet for reasons that weren’t about the other person?', 'What signal would work for you?'],
  },
  {
    id: 'itsme', title: 'It’s Me', setting: 'partner',
    intro: 'After an ex cheated on you, you promised yourself you’d never be blindsided again.',
    beats: [
      { when: '1am', flag: 'yellow', text: 'While your partner sleeps, you scroll their phone “just to be sure.” Nothing. You feel relief, then shame.',
        note: 'Your behaviour is the flag here, and it’s also a sign of fear. Both can be true.' },
      { when: 'A week later', flag: 'red', text: 'You see they liked an old friend’s photo. “Who’s she? Why are you liking that?” They look startled. “I haven’t spoken to her in years.”',
        note: 'Questioning built on suspicion rather than evidence is monitoring behaviour, even when it comes from pain.' },
      { when: 'That night', flag: 'green', text: 'Your partner says quietly: “I feel like I’m being watched, and I don’t know what I’m being watched for.”',
        note: 'They told you the truth without attacking you. That’s a gift, not a threat.' },
    ],
    trajectory: 'A mirror case: the one doing the monitoring is you, and the person on the receiving end is communicating well. Your anxiety is real, and so is their experience.',
    unknown: 'Your history makes the fear understandable. It doesn’t make surveillance fair.',
    moves: [
      { id: 'a', kind: 'reflect', rating: 'strong', text: 'Say: “You’re right. I’ve been checking up on you. It comes from my fear after my ex, and I’m sorry. I’m going to work on it, and I’d like to tell you what I need to feel secure.”',
        why: 'You own the behaviour, name the fear underneath, and invite them in. It turns surveillance into honesty.' },
      { id: 'b', kind: 'seek-support', rating: 'strong', text: 'Talk to a therapist or a trusted friend about the anxiety underneath.',
        why: 'Old betrayal often needs its own care. Support for you protects the relationship too.' },
      { id: 'c', kind: 'withdraw', rating: 'risky', text: 'Decide you’re “just a jealous person” and withdraw.',
        why: 'Shame can silence the one thing that helps: talking about it.' },
      { id: 'd', kind: 'confront', rating: 'backfires', text: 'Defend yourself: “If you had nothing to hide, you wouldn’t mind.”',
        why: 'It turns your fear into their guilt. It’s a DARVO-shaped move, and it ends the honesty they just offered.' },
      { id: 'e', kind: 'quiet', rating: 'backfires', text: 'Promise to stop checking, but do it more carefully.',
        why: 'Secret monitoring deepens both the problem and the distrust.' },
    ],
    discuss: ['What does it feel like to be the one doing the flagged behaviour?', 'How would you want to be told?'],
  },
  {
    id: 'slowfade', title: 'The Slow Fade', setting: 'friend',
    intro: 'Your friend Kofi has had a brutal year. You’re glad to be there.',
    beats: [
      { when: 'Spring', flag: 'green', text: 'Kofi calls and vents for two hours about his divorce. You listen. “You’re the only one who gets me.”',
        note: 'Friends in crisis lean on each other. This is care, not a flag.' },
      { when: 'Autumn', flag: 'yellow', text: 'You tell Kofi you got a promotion. “Cool,” he says, and returns to his own news. It has been like this for a while.',
        note: 'Seasons of one-way support are normal. The question is whether the pattern persists after the crisis.' },
      { when: 'December', flag: 'red', text: 'You cancel once because you’re exhausted. “Wow. So you’re abandoning me too.”',
        note: 'One cancellation becomes proof you’re disloyal. Guilt is now the price of having limits.' },
    ],
    trajectory: 'Generosity turned into expectation. Nobody did anything outrageous. It’s the accumulation, and what happens when you set a limit.',
    unknown: 'Kofi may still be in survival mode and not realise. This might be a friend who needs to be told, not a villain.',
    moves: [
      { id: 'a', kind: 'boundary', rating: 'strong', text: 'Tell Kofi: “I care about you and I want to be here. I’m also running low, and I need us to make space for my news too.”',
        why: 'Honest, warm, and it keeps the friendship while naming the need.' },
      { id: 'b', kind: 'seek-support', rating: 'workable', text: 'Suggest Kofi talk to a counsellor about the divorce, so you’re not his only support.',
        why: 'Caring and sustainable, as long as it doesn’t sound like a brush-off. Pair it with your own limit.' },
      { id: 'c', kind: 'quiet', rating: 'risky', text: 'Keep giving and say nothing, until you burn out.',
        why: 'Silent over-giving ends in resentment or a sudden exit, neither of which helps Kofi.' },
      { id: 'd', kind: 'withdraw', rating: 'risky', text: 'Ghost Kofi.',
        why: 'It ends the harm to you, but costs a friendship that may have been repairable.' },
      { id: 'e', kind: 'confront', rating: 'risky', text: 'Only talk about yourself for a month, to teach him a lesson.',
        why: 'Tit-for-tat is scorekeeping. It rarely teaches, and it often wounds.' },
    ],
    discuss: ['When is one-way support okay, and for how long?', 'What would you say to Kofi first?'],
  },
]

const CASE_BY_ID = new Map(CASES.map((c) => [c.id, c]))
export const caseById = (id: string) => CASE_BY_ID.get(id)