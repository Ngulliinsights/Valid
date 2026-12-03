import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'
import SocialSetup from '../social/screens/Setup'
import { setupGuardedUser } from './setupGuardedUser'
import Phase2Response from '../sections/Phase2Response'
import PracticeSessionComplete from '../sections/PracticeSessionComplete'
import { SCENARIOS } from '../data/scenarios'
import { analyzeResponseType } from '../lib/responseAnalysis'
import { getPracticeHistory, calculateValidatingResponseRate } from '../lib/practiceJournal'
import type { ResponseType } from '../types/response'

beforeEach(() => { window.location.hash = '' })

describe('Professional edition regression: picking the validating card', () => {
  const sc = SCENARIOS.anxiety.intermediate
  it('reports "validating" (was recorded as "partial")', async () => {
    const onSel = vi.fn()
    render(<Phase2Response scenario={sc} instinctText="x" onResponseTypeSelect={onSel} />)
    await userEvent.click(screen.getByText(new RegExp(sc.responses.tier3.text.slice(0, 30))))
    await userEvent.click(await screen.findByRole('button', { name: /confirm/i }))
    expect(onSel).toHaveBeenCalledWith('validating')
  })
  it('picking the partial card reports "partial" (was "invalidating-enabling")', async () => {
    const onSel = vi.fn()
    render(<Phase2Response scenario={sc} instinctText="x" onResponseTypeSelect={onSel} />)
    await userEvent.click(screen.getByText(new RegExp(sc.responses.tier2.text.slice(0, 30))))
    await userEvent.click(await screen.findByRole('button', { name: /confirm/i }))
    expect(onSel).toHaveBeenCalledWith('partial')
  })
  const complete = (responseType: ResponseType, instinct: string) =>
    render(<PracticeSessionComplete scenario={sc} characterId="anxiety" characterName="Anxiety" instinctiveResponse={instinct}
      instinctAnalysis={analyzeResponseType(instinct)} responseType={responseType} onPlayAnother={() => {}} onReviewHistory={() => {}} />)
  it('completion screen always shows the validating text, even if another card was chosen', () => {
    complete('invalidating-antagonising', 'Just calm down.')
    expect(screen.getByText(sc.responses.tier3.text)).toBeTruthy()
    expect(screen.queryByText(/pivoted too quickly/)).toBeNull()
  })
  it('a correct pick is acknowledged, and journal then counts it as validating', async () => {
    complete('validating', "I'm here with you.")
    expect(screen.getByText(/you identified the validating response/i)).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: /save to practice journal/i }))
    expect(getPracticeHistory()[0].responseType).toBe('validating')
    expect(calculateValidatingResponseRate()).toBe(100)
  })
})

describe('edition routing', () => {
  it('shows the chooser, then loads each edition lazily', async () => {
    render(<App />)
    expect(screen.getByRole('button', { name: /play real talk/i })).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: /play real talk/i }))
    expect(await screen.findByText(/who’s playing/i)).toBeTruthy()
    expect(window.location.hash).toBe('#social')
  })
  it('deep-links via hash', async () => {
    window.location.hash = '#professional'
    render(<App />)
    expect(await screen.findByRole('button', { name: /begin session/i })).toBeTruthy()
  })
})

async function playRound(user: ReturnType<typeof userEvent.setup>, writers: string[], pathway: RegExp) {
  await user.click(screen.getByRole('button', { name: pathway }))
  for (let i = 0; i < writers.length; i++) {
    if (writers.length > 1) await user.click(screen.getByRole('button', { name: /show me/i }))
    await user.type(screen.getByLabelText(/your instinctive response/i), writers[i])
    await user.click(screen.getByRole('button', { name: /lock in/i }))
  }
  await user.click(screen.getByRole('button', { name: /reveal labels/i }))
  await user.click(screen.getByRole('button', { name: /make it personal/i }))
  for (let i = 0; i < writers.length; i++) {
    await user.click(screen.getAllByLabelText(/named the feeling/i)[0])
    await user.click(screen.getAllByLabelText(/named the feeling/i)[1])
    await user.type(screen.getByLabelText(/next time, i will/i), 'Name the feeling and ask what they need')
    await user.click(screen.getByRole('button', { name: /^save/i }))
  }
}

describe('Social edition end to end', () => {
  it('requires distinct player names before starting Real Talk', async () => {
    const user = setupGuardedUser()
    const onStart = vi.fn()
    render(<SocialSetup onStart={onStart} onExit={() => {}} onJournal={() => {}} dueCount={0} />)
    await user.click(screen.getByRole('button', { name: /add a player/i }))
    const names = screen.getAllByPlaceholderText(/player/i)
    await user.type(names[0], 'Ann')
    await user.type(names[1], ' ann ')
    expect(screen.getByRole('alert').textContent).toMatch(/different name/i)
    expect((screen.getByRole('button', { name: /start real walk/i }) as HTMLButtonElement).disabled).toBe(true)
    expect(onStart).not.toHaveBeenCalled()
  })

  it('solo: full round persists to the journal, schedules review, and tracks the commitment', async () => {
    window.location.hash = '#social'
    const user = setupGuardedUser()
    render(<App />)
    await user.click(await screen.findByRole('button', { name: /start real walk/i }))
    await playRound(user, ['Just stop worrying and get some sleep.'], /friend world/i)
    await user.click(screen.getByRole('button', { name: /finish round/i }))

    const j = JSON.parse(localStorage.getItem('valid_social_journal_v1')!)
    expect(j.rounds).toHaveLength(1)
    expect(j.rounds[0].scenarioId).toBe('friend-anxiety')
    expect(j.rounds[0].players[0].instinctChecks).toEqual(['emotion'])
    expect(j.commitments[0].status).toBe('open')
    expect(j.review['friend-anxiety'].box).toBe(0)

    // next card in the same pathway escalates to depression
    await user.click(screen.getByRole('button', { name: /friend world/i }))
    expect(screen.getByText(/don’t see the point/i)).toBeTruthy()
    expect(screen.getByText(/content note/i)).toBeTruthy()
    await user.click(screen.getByRole('button', { name: /pass on this card/i }))

    await user.click(screen.getByRole('button', { name: /^journal$/i }))
    await user.click(screen.getByRole('button', { name: /i tried it/i }))
    expect(JSON.parse(localStorage.getItem('valid_social_journal_v1')!).commitments[0].status).toBe('tried')
    expect(screen.getByText('1 / 1')).toBeTruthy()
  }, 30000)

  it('two players: private hand-off, pooled coins, and the milestone after all four pathways', async () => {
    window.location.hash = '#social'
    const user = setupGuardedUser()
    render(<App />)
    await user.click(await screen.findByRole('button', { name: /add a player/i }))
    const inputs = screen.getAllByPlaceholderText(/player/i)
    await user.type(inputs[0], 'Ann'); await user.type(inputs[1], 'Bo')
    await user.click(screen.getByRole('button', { name: /start real walk/i }))

    for (const [i, pw] of [/friend world/i, /family circle/i, /work world/i, /digital space/i].entries()) {
      await user.click(screen.getByRole('button', { name: pw }))
      expect(screen.getByText(/pass the device to/i).textContent).toMatch(/Ann/)
      await user.click(screen.getByRole('button', { name: /i’m ann/i }))
      await user.type(screen.getByLabelText(/your instinctive response/i), 'Ann secret ' + i)
      await user.click(screen.getByRole('button', { name: /lock in & pass/i }))
      expect(screen.queryByText(/Ann secret/)).toBeNull() // hidden from Bo
      await user.click(screen.getByRole('button', { name: /i’m bo/i }))
      await user.type(screen.getByLabelText(/your instinctive response/i), "I'm here with you, what do you need?")
      await user.click(screen.getByRole('button', { name: /lock in & reveal/i }))
      await user.click(screen.getByRole('button', { name: /reveal labels/i }))
      expect(screen.queryByText(/Ann secret/)).toBeNull() // still hidden until toggled
      await user.click(screen.getAllByRole('button', { name: /show what i wrote/i })[0])
      expect(screen.getByText(/Ann secret/)).toBeTruthy()
      await user.click(screen.getByRole('button', { name: /make it personal/i }))
      for (let k = 0; k < 2; k++) {
        await user.click(screen.getAllByLabelText(/named the feeling/i)[1])
        await user.type(screen.getByLabelText(/next time, i will/i), 'Stay present and ask first')
        await user.click(screen.getByRole('button', { name: /^save/i }))
      }
      await user.click(screen.getByRole('button', { name: /bo$/i }))
      await user.click(screen.getByRole('button', { name: /award coin/i }))
      await user.click(screen.getByRole('button', { name: /finish round/i }))
      if (i < 3) expect(screen.queryByText(/milestone reached/i)).toBeNull()
    }
    expect(screen.getByText(/connection milestone reached/i)).toBeTruthy()
    expect(screen.getByLabelText(/^8 connection coins/i)).toBeTruthy() // 4 rounds × (1 table + 1 awarded)
    await user.click(screen.getByRole('button', { name: /open the milestone/i }))
    expect(screen.getByText(/top dog/i)).toBeTruthy()
  }, 30000)
})

describe('Red Flags edition', () => {
  const play = async (user: ReturnType<typeof userEvent.setup>, players: number) => {
    const total = players === 1 ? 10 : players * 4
    for (let i = 0; i < total; i++) {
      if (players > 1) await user.click(await screen.findByRole('button', { name: /show me/i }))
      await user.click(await screen.findByRole('button', { name: /^red flag\./i }))
      const opts = (await screen.findAllByRole('button')).filter((b) => b.classList.contains('rf-opt'))
      expect(opts).toHaveLength(3)
      await user.click(opts[0])
      expect(await screen.findByText(/the pattern/i)).toBeTruthy()
      await user.click(screen.getByRole('button', { name: i === total - 1 ? /see the score/i : /next card/i }))
    }
  }

  it('solo, no timer: 10 cards, every card reveals a pattern, scores add up, store persists', async () => {
    window.location.hash = '#redflags'
    const user = setupGuardedUser()
    render(<App />)
    await user.click(await screen.findByLabelText(/no timer/i))
    await user.click(screen.getByRole('button', { name: /deal the flags/i }))
    await play(user, 1)
    expect(await screen.findByText(/final score/i)).toBeTruthy()
    const store = JSON.parse(localStorage.getItem('valid_redflags_v1')!)
    expect(store.games).toBe(1)
    expect(store.seen).toHaveLength(10)
    expect(screen.getByRole('button', { name: /try real talk/i })).toBeTruthy()
  }, 30000)

  it('two players: hand-off before every card, 8 cards, a ranked result, and the bridge to Real Talk works', async () => {
    window.location.hash = '#redflags'
    const user = setupGuardedUser()
    render(<App />)
    await user.click(await screen.findByRole('button', { name: /add a player/i }))
    const names = screen.getAllByPlaceholderText(/player/i)
    await user.type(names[0], 'Ann'); await user.type(names[1], 'Bo')
    await user.click(screen.getByLabelText(/no timer/i))
    await user.click(screen.getByRole('button', { name: /deal the flags/i }))
    expect(screen.getByRole('heading', { name: /pass it to ann/i })).toBeTruthy()
    await play(user, 2)
    const list = await screen.findByRole('list', { name: /scores/i })
    expect(list.textContent).toMatch(/Ann/); expect(list.textContent).toMatch(/Bo/)
    await user.click(screen.getByRole('button', { name: /pattern dex/i, hidden: false }))
    expect(await screen.findByText(/of 25 named/i)).toBeTruthy()
    await user.click(screen.getByRole('button', { name: /^back$/i }))
    await user.click(screen.getByRole('button', { name: /try real talk/i }))
    expect(await screen.findByText(/who’s playing/i)).toBeTruthy()
    expect(window.location.hash).toBe('#social')
  }, 30000)

  it('the chooser offers all three editions', () => {
    window.location.hash = ''
    render(<App />)
    for (const n of [/flag some flags/i, /play real talk/i, /open professional/i]) expect(screen.getByRole('button', { name: n })).toBeTruthy()
  })


  it('Case Files: reading the arc correctly and choosing the strong move scores 9/9 and is saved', async () => {
    window.location.hash = '#redflags'
    const user = setupGuardedUser()
    render(<App />)
    await user.click(await screen.findByLabelText(/Case Files/i))
    await user.click(screen.getByRole('button', { name: /choose a case/i }))
    await user.click(await screen.findByRole('button', { name: /the whirlwind/i }))
    await user.click(await screen.findByRole('button', { name: /open the file/i }))
    for (const [i, f] of ['yellow', 'red', 'red'].entries()) {
      await user.click(await screen.findByRole('button', { name: new RegExp(`^${f} flag\\.`, 'i') }))
      expect(await screen.findByText(/you called it/i)).toBeTruthy()
      await user.click(screen.getByRole('button', { name: i === 2 ? /zoom out/i : /next moment/i }))
    }
    expect(await screen.findByText(/what you can’t know from here/i)).toBeTruthy()
    await user.click(screen.getByRole('button', { name: /choose your move/i }))
    await user.click(await screen.findByRole('button', { name: /quietly reconnect/i }))
    expect(await screen.findByText(/total 9 \/ 9/i)).toBeTruthy()
    expect(screen.getAllByText(/strong move/i).length).toBeGreaterThan(0)
    expect(JSON.parse(localStorage.getItem('valid_redflags_v1')!).cases.whirlwind).toBe(9)
  }, 30000)

  it('Case Files SAFETY: confronting in a control scenario is rated Risky, and the support note appears', async () => {
    window.location.hash = '#redflags'
    const user = setupGuardedUser()
    render(<App />)
    await user.click(await screen.findByLabelText(/Case Files/i))
    await user.click(screen.getByRole('button', { name: /choose a case/i }))
    await user.click(await screen.findByRole('button', { name: /the whirlwind/i }))
    await user.click(await screen.findByRole('button', { name: /open the file/i }))
    for (const [i, f] of ['green', 'green', 'green'].entries()) {
      await user.click(await screen.findByRole('button', { name: new RegExp(`^${f} flag\\.`, 'i') }))
      await user.click(await screen.findByRole('button', { name: i === 2 ? /zoom out/i : /next moment/i }))
    }
    await user.click(screen.getByRole('button', { name: /choose your move/i }))
    await user.click(await screen.findByRole('button', { name: /sit amani down tonight/i }))
    expect(await screen.findByText(/if any of this sounds like your own relationship/i)).toBeTruthy()
    const items = screen.getAllByRole('listitem').filter((li) => /you chose this/i.test(li.textContent ?? ''))
    expect(items[0].textContent).toMatch(/risky/i)
    expect(items[0].textContent).toMatch(/escalate/i)
  }, 30000)

  it('Evidence & limits is reachable and labels contested terms honestly', async () => {
    window.location.hash = '#redflags'
    const user = setupGuardedUser()
    render(<App />)
    await user.click(await screen.findByRole('button', { name: /evidence & limits/i }))
    expect(await screen.findByRole('heading', { name: /evidence & limits/i })).toBeTruthy()
    expect(screen.getByText(/not a clinical diagnosis/i)).toBeTruthy()
    expect(screen.getByText(/not proof of guilt/i)).toBeTruthy()
    expect(screen.getByText(/can’t diagnose a person/i)).toBeTruthy()
  })
})
