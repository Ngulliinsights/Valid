import { getItem, setItem, removeItem } from '../lib/storage'
import { getLang } from '../lib/i18n'
import { PILOT } from './config'

export type EventKind = 'pre' | 'post' | 'session' | 'feedback'
export type Edition = 'redflags' | 'social' | 'professional' | 'all'
export type EventData = Record<string, string | number | boolean>
export interface PilotEvent {
  id: string; ts: number; code: string; lang: string; contentVersion: string
  edition: Edition; kind: EventKind; data: EventData
}

const KEY = 'valid_pilot_v1'
const CODE_KEY = 'valid_code'
export const BRIEFED_KEY = 'valid_briefed'
export const isBriefed = () => { try { return sessionStorage.getItem(BRIEFED_KEY) === '1' } catch { return false } }

export const getCode = (): string => { try { return sessionStorage.getItem(CODE_KEY) ?? '' } catch { return '' } }
export const setCode = (c: string) => { try { sessionStorage.setItem(CODE_KEY, c.trim().slice(0, 20)) } catch { /* unavailable */ } }

export function loadEvents(): PilotEvent[] {
  try {
    const j = JSON.parse(getItem(KEY) ?? '[]')
    return Array.isArray(j) ? (j as PilotEvent[]) : []
  } catch { return [] }
}

/** Never put free-text answers from the games in here. Only scores, ids and explicit feedback. */
export function recordEvent(edition: Edition, kind: EventKind, data: EventData): PilotEvent {
  const ev: PilotEvent = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`, ts: Date.now(),
    code: getCode(), lang: getLang(), contentVersion: PILOT.contentVersion, edition, kind, data,
  }
  setItem(KEY, JSON.stringify([...loadEvents(), ev]))
  return ev
}

export const clearEvents = () => removeItem(KEY)

/** Spreadsheet apps run cells starting with = + - @ as formulas. Neutralise them, and quote safely. */
const cell = (v: unknown): string => {
  let s = v === undefined || v === null ? '' : String(v)
  if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function toCSV(events: readonly PilotEvent[]): string {
  const fixed = ['id', 'timestamp', 'code', 'lang', 'content_version', 'edition', 'kind']
  const dataKeys = [...new Set(events.flatMap((e) => Object.keys(e.data)))].sort()
  const rows = events.map((e) => [e.id, new Date(e.ts).toISOString(), e.code, e.lang, e.contentVersion, e.edition, e.kind, ...dataKeys.map((k) => e.data[k])])
  return [[...fixed, ...dataKeys], ...rows].map((r) => r.map(cell).join(',')).join('\n')
}

export function download(filename: string, text: string, mime = 'text/plain') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: `${mime};charset=utf-8` }))
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
