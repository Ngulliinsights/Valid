import '@fontsource-variable/space-grotesk/wght.css'
import { PILOT } from './config'

const H = ({ children }: { children: string }) => <h2 className="text-3xl font-extrabold mt-12 mb-4">{children}</h2>
const UL = ({ items }: { items: string[] }) => <ul className="space-y-2 list-disc pl-6 max-w-3xl">{items.map((i) => <li key={i}>{i}</li>)}</ul>

/** Printable facilitator guide for a small, in-person pilot. */
export default function Facilitator() {
  return (
    <main className="min-h-screen bg-white text-black" style={{ fontFamily: "'Space Grotesk Variable', system-ui, sans-serif", fontSize: 18 }}>
      <div className="max-w-[860px] mx-auto px-6 py-10">
        <a href="#" className="underline font-bold print:hidden">← All editions</a>
        <h1 className="text-5xl font-extrabold mt-6 mb-2">Facilitator guide</h1>
        <p className="mb-2" style={{ color: '#444' }}>{PILOT.name} · content version {PILOT.contentVersion} · print this page if you like</p>

        <H>1. Before the session</H>
        <UL items={[
          'Charge every device. Open each edition once while online so it works if the venue Wi-Fi drops (the app caches itself).',
          'On each device open the Pilot page (#pilot) and press “Reset this device” so no one inherits a previous participant’s answers.',
          'Decide on Private mode. On shared phones, turn it on in the briefing: nothing is then saved to the device.',
          'Give each participant a short code (P01, P02…) and write the code, not their name, next to their data.',
          'Know your safeguarding plan before anyone arrives: who you would call, and which local services you would offer.',
          'Choose the language in the briefing screen. Kiswahili is a draft for the briefing, safety and feedback screens only.',
        ]} />

        <H>2. Suggested 90-minute run</H>
        <UL items={[
          '10 min: welcome, read the ground rules aloud, participants complete the briefing and quick check-in.',
          '25 min: Red Flags, Quick Flags in groups of 2–4. Remind people a flag is a reason to look closer, not a verdict.',
          '35 min: Real Talk in groups of 2–4, passing the device. Start with Friend World. Offer the Wild Card mid-way. Leave heavy cards (marked with a content note) away from the end.',
          '10 min: everyone completes the after-play feedback card.',
          '10 min: debrief and close. Never end straight after a heavy card.',
        ]} />
        <p className="mt-4 max-w-3xl"><b>Case Files:</b> run the control case (“The Whirlwind”) as a whole-group discussion led by you, not as solo play. Stop at the “Zoom out” and “Your move” screens to talk. In that case, the safest move is to get support and plan before confronting anyone, so make sure the group sees why.</p>

        <H>3. Ground rules to read aloud</H>
        <UL items={[
          'You can pass on any card, any time, without explaining.',
          'Nobody has to share a personal story. If you choose to, it stays in this room.',
          'We laugh at patterns, never at people.',
          'This is practice, not therapy. If something stirs up something real, tell me or step out. Support and Quick exit are on every screen.',
        ]} />

        <H>4. If someone discloses something real</H>
        <UL items={[
          'Stay calm. Thank them for telling you. Pause the game.',
          'Don’t probe for detail, don’t promise secrecy you can’t keep, and don’t try to fix it in the room.',
          'Ask what they need right now. Offer the Support panel and, if appropriate, a private conversation.',
          'If anyone may be in immediate danger, contact emergency services. Otherwise follow your organisation’s safeguarding policy.',
          'Afterwards, record only what your policy requires. Do not put disclosures into the app’s feedback comments.',
        ]} />

        <H>5. Notes by edition</H>
        <UL items={[
          'Red Flags: 36 quick cards, 8 case files, balanced so it never teaches “everything is a red flag.” Each reveal has “what would change the call.” Use it.',
          'Real Talk: players are scored on honesty, not right answers. Top Dog is a table decision. Content notes warn about hard topics, and every card can be passed.',
          'Professional: for clinicians. After the completion screen, ask them to score their own instinct on the five-point self-check, then discuss the gap.',
        ]} />

        <H>6. Debrief questions</H>
        <UL items={[
          'What surprised you about your first instinct?',
          'Which response would you most want to receive, and why?',
          'Where did context change your call?',
          'What is one thing you will say, or stop saying, this week?',
          'Was anything uncomfortable, and what would have made it easier?',
        ]} />

        <H>7. After the session</H>
        <UL items={[
          'Open #pilot on each device and download the CSV (and JSON backup if you want one). Private-mode data must be exported before the page is closed.',
          'Press “Reset this device” before the next group.',
          'Note the content version printed above next to your data.',
        ]} />

        <H>8. Known limits, for honesty</H>
        <UL items={[
          'The “reads as…” pattern hint is a keyword heuristic, works in English only, and can be wrong. Players check it themselves.',
          'Scenario and card content has not yet been clinically reviewed. Use the Review Pack (#review) to do that before the pilot.',
          'All data stays on the device. There are no accounts, no sync, and no remote play.',
        ]} />
      </div>
    </main>
  )
}
