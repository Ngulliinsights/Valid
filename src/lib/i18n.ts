import { useSyncExternalStore } from 'react'
import { getItem, setItem } from './storage'

export type Lang = 'en' | 'sw'

/**
 * UI strings. The Kiswahili column is a DRAFT for the safety-critical and pilot surfaces only
 * (briefing, safety net, quick exit, feedback). It needs review by a native speaker with
 * mental-health context before use. Scenario and card content is not yet translated:
 * the Review Pack exports a translation sheet for that.
 */
export const DICT: Record<string, Record<Lang, string>> = {
  'brief.title': { en: 'Before you start', sw: 'Kabla ya kuanza' },
  'brief.what': { en: 'This is a practice game for supporting people who are struggling. It is not therapy, a screening, or advice about your own situation.', sw: 'Huu ni mchezo wa mazoezi wa kuwasaidia watu wanaopitia changamoto. Si tiba, si kipimo, wala ushauri kuhusu hali yako binafsi.' },
  'brief.skip': { en: 'You can skip, pass or stop at any time. You never have to explain.', sw: 'Unaweza kuruka, kuacha au kusimama wakati wowote. Huhitaji kueleza sababu.' },
  'brief.local': { en: 'Your answers stay on this device. Nothing is sent anywhere.', sw: 'Majibu yako yanabaki kwenye kifaa hiki. Hakuna kinachotumwa popote.' },
  'brief.support': { en: 'Some scenarios touch on hard topics. Support and Quick exit are always one tap away.', sw: 'Baadhi ya matukio yanagusa mada nzito. Msaada na Toka haraka vinapatikana kila wakati kwa kugusa mara moja.' },
  'brief.audience': { en: 'Made for adults and older teens (16+). Younger players should play with a parent, teacher or counsellor.', sw: 'Imetengenezwa kwa watu wazima na vijana wakubwa (miaka 16+). Wachezaji wadogo wacheze pamoja na mzazi, mwalimu au mshauri.' },
  'brief.private': { en: 'Private mode: don’t save anything on this device', sw: 'Hali ya faragha: usihifadhi chochote kwenye kifaa hiki' },
  'brief.private.help': { en: 'Good for shared phones. Everything is forgotten when you close the page.', sw: 'Inafaa kwa simu zinazotumiwa na wengi. Kila kitu kinasahaulika ukifunga ukurasa.' },
  'brief.code': { en: 'Participant code (optional)', sw: 'Namba ya mshiriki (si lazima)' },
  'brief.checkin': { en: 'Quick check-in (optional)', sw: 'Tathmini fupi (si lazima)' },
  'brief.ack': { en: 'I understand, let’s start', sw: 'Nimeelewa, tuanze' },
  'item.know': { en: 'I know what to say when someone I care about is struggling.', sw: 'Najua cha kusema mtu ninayemjali anapopitia changamoto.' },
  'item.tell': { en: 'I can tell a supportive response from an unhelpful one.', sw: 'Naweza kutofautisha jibu la kusaidia na lisilosaidia.' },
  'item.present': { en: 'I feel confident staying present instead of rushing to fix.', sw: 'Nina uhakika wa kubaki karibu badala ya kukimbilia kutatua.' },
  'scale.1': { en: 'Strongly disagree', sw: 'Sikubali kabisa' },
  'scale.2': { en: 'Disagree', sw: 'Sikubali' },
  'scale.3': { en: 'Not sure', sw: 'Sina uhakika' },
  'scale.4': { en: 'Agree', sw: 'Nakubali' },
  'scale.5': { en: 'Strongly agree', sw: 'Nakubali kabisa' },
  'exit': { en: 'Quick exit', sw: 'Toka haraka' },
  'support': { en: 'Support', sw: 'Msaada' },
  'support.title': { en: 'Need support, or worried about someone?', sw: 'Unahitaji msaada, au una wasiwasi kuhusu mtu?' },
  'support.intro': { en: 'If anyone is in immediate danger, contact local emergency services. Hours vary.', sw: 'Ikiwa mtu yeyote yuko hatarini sasa hivi, wasiliana na huduma za dharura. Saa za huduma hutofautiana.' },
  'close': { en: 'Close', sw: 'Funga' },
  'nudge.self': { en: 'That sounded heavy. If this is about you or someone you know, you don’t have to carry it alone.', sw: 'Hilo linaonekana zito. Kama linahusu wewe au mtu unayemjua, huhitaji kulibeba peke yako.' },
  'nudge.abuse': { en: 'That sounds frightening. If this is about a real relationship, you deserve support, and it’s okay to talk to someone.', sw: 'Hilo linatisha. Kama linahusu uhusiano halisi, unastahili msaada, na ni sawa kuzungumza na mtu.' },
  'nudge.show': { en: 'Show support options', sw: 'Onyesha msaada unaopatikana' },
  'fb.title': { en: 'How was that?', sw: 'Ilikuwaje?' },
  'fb.clear': { en: 'It was clear', sw: 'Ilieleweka vizuri' },
  'fb.comfort': { en: 'It felt comfortable to play', sw: 'Ilikuwa rahisi kuicheza' },
  'fb.comment': { en: 'Anything we should change? (optional)', sw: 'Kuna jambo tubadilishe? (si lazima)' },
  'fb.send': { en: 'Send feedback', sw: 'Tuma maoni' },
  'fb.thanks': { en: 'Thank you. That helps.', sw: 'Asante. Hilo linasaidia.' },
  'fb.after': { en: 'And now, after playing', sw: 'Na sasa, baada ya kucheza' },
  'err.title': { en: 'Something didn’t load', sw: 'Kuna kitu hakikupakia' },
  'err.body': { en: 'Check your connection and try again. Your answers on this device are safe.', sw: 'Angalia mtandao wako kisha ujaribu tena. Majibu yako kwenye kifaa hiki ni salama.' },
  'err.reload': { en: 'Try again', sw: 'Jaribu tena' },
  'lang.switch': { en: 'Kiswahili', sw: 'English' },
}

const initial = (): Lang => {
  const saved = getItem('valid_lang')
  if (saved === 'en' || saved === 'sw') return saved
  return typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('sw') ? 'sw' : 'en'
}
let lang: Lang = initial()
const subs = new Set<() => void>()
export const getLang = () => lang
export function setLang(l: Lang) { lang = l; setItem('valid_lang', l); subs.forEach((s) => s()) }
const subscribe = (s: () => void) => { subs.add(s); return () => { subs.delete(s) } }

export const t = (key: string, l: Lang = lang): string => DICT[key]?.[l] ?? DICT[key]?.en ?? key
/** Re-renders on language change. */
export function useT() { const l = useSyncExternalStore(subscribe, getLang); return (key: string) => t(key, l) }
