import { useLayoutEffect, useRef } from 'react'
import type { MouseEvent, ReactNode } from 'react'

export default function ScreenInputGuard({ screen, children }: { screen: string; children: ReactNode }) {
  const previousScreen = useRef(screen)
  const blockedUntil = useRef(0)

  useLayoutEffect(() => {
    if (previousScreen.current !== screen) {
      previousScreen.current = screen
      blockedUntil.current = performance.now() + 380
    }
  }, [screen])

  const guardClick = (event: MouseEvent<HTMLDivElement>) => {
    if (performance.now() < blockedUntil.current) {
      event.preventDefault()
      event.stopPropagation()
    }
  }

  return <div data-screen-input-guard={screen} onClickCapture={guardClick} style={{ display: 'contents' }}>{children}</div>
}
