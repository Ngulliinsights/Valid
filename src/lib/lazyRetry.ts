import { lazy } from 'react'
import type { ComponentType } from 'react'

/** React.lazy with two quiet retries, for flaky connections. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function lazyRetry<T extends ComponentType<any>>(factory: () => Promise<{ default: T }>) {
  return lazy(async () => {
    for (let i = 0; ; i++) {
      try { return await factory() } catch (e) {
        if (i >= 2) throw e
        await new Promise((r) => setTimeout(r, 600 * (i + 1)))
      }
    }
  })
}
