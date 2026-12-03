import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import ScreenInputGuard from '../components/ScreenInputGuard'

describe('screen input guard', () => {
  it('blocks clicks for 380ms after a screen change, but allows them after the guard expires', () => {
    const now = vi.spyOn(performance, 'now').mockReturnValue(1_000)
    const onClick = vi.fn()
    const { rerender } = render(
      <ScreenInputGuard screen="first">
        <button onClick={onClick}>Continue</button>
      </ScreenInputGuard>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(onClick).toHaveBeenCalledTimes(1)

    rerender(
      <ScreenInputGuard screen="second">
        <button onClick={onClick}>Continue</button>
      </ScreenInputGuard>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(onClick).toHaveBeenCalledTimes(1)

    now.mockReturnValue(1_380)
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(onClick).toHaveBeenCalledTimes(2)
    now.mockRestore()
  })

  it('does not delay clicks when the screen has not changed', () => {
    const now = vi.spyOn(performance, 'now').mockReturnValue(1_000)
    const onClick = vi.fn()
    render(
      <ScreenInputGuard screen="same">
        <button onClick={onClick}>Continue</button>
      </ScreenInputGuard>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(onClick).toHaveBeenCalledTimes(2)
    now.mockRestore()
  })
})
