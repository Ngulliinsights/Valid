/**
 * One storage layer for every edition.
 *
 * - Private mode keeps everything in memory for the session and writes nothing to the device.
 * - resetAll() wipes every VALID key (for shared devices between participants).
 * - exportAll()/importAll() back up and restore a device's data as a single JSON file.
 * All access is guarded: storage can be blocked or full, and must never crash the app.
 */
const PREFIX = 'valid_'
const PRIVATE_FLAG = 'valid_private_session'
const mem = new Map<string, string>()

const safe = <T,>(fn: () => T, fallback: T): T => { try { return fn() } catch { return fallback } }

export const isPrivate = (): boolean => safe(() => sessionStorage.getItem(PRIVATE_FLAG) === '1', false)

export function setPrivate(on: boolean): void {
  safe(() => { if (on) sessionStorage.setItem(PRIVATE_FLAG, '1'); else sessionStorage.removeItem(PRIVATE_FLAG) }, undefined)
  mem.clear() // switching mode never carries data across
  listeners.forEach((l) => l())
}

const listeners = new Set<() => void>()
export const subscribePrivate = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }

export function getItem(key: string): string | null {
  if (isPrivate()) return mem.get(key) ?? null
  return safe(() => localStorage.getItem(key), null)
}

/** @returns false if the value could not be stored */
export function setItem(key: string, value: string): boolean {
  if (isPrivate()) { mem.set(key, value); return true }
  return safe(() => { localStorage.setItem(key, value); return true }, false)
}

export function removeItem(key: string): void {
  mem.delete(key)
  safe(() => localStorage.removeItem(key), undefined)
}

const deviceKeys = (): string[] =>
  safe(() => Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)), [] as string[])

/** Every VALID key currently saved on this device. */
export function exportAll(): Record<string, string> {
  const out: Record<string, string> = {}
  for (const k of deviceKeys()) { const v = safe(() => localStorage.getItem(k), null); if (v !== null) out[k] = v }
  return out
}

/** Restore keys from a backup. Only VALID keys are accepted, and values must be strings. @returns number restored */
export function importAll(data: unknown): number {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return 0
  let n = 0
  for (const [k, v] of Object.entries(data as Record<string, unknown>)) {
    if (k.startsWith(PREFIX) && k !== PRIVATE_FLAG && typeof v === 'string' && setItem(k, v)) n++
  }
  return n
}

/** Wipe all VALID data, the session flags, and the private-mode memory. */
export function resetAll(): void {
  mem.clear()
  for (const k of deviceKeys()) safe(() => localStorage.removeItem(k), undefined)
  safe(() => { sessionStorage.removeItem(PRIVATE_FLAG); sessionStorage.removeItem('valid_briefed'); sessionStorage.removeItem('valid_code') }, undefined)
  listeners.forEach((l) => l())
}
