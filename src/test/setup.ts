import { afterEach, beforeEach } from 'vitest'
import { resetAll } from '../lib/storage'
import { cleanup } from '@testing-library/react'

beforeEach(() => { sessionStorage.setItem('valid_briefed', '1') })
afterEach(() => { cleanup(); localStorage.clear(); resetAll(); sessionStorage.clear() })
// jsdom lacks object URLs
;(URL as unknown as { createObjectURL: () => string }).createObjectURL = () => 'blob:test'
;(URL as unknown as { revokeObjectURL: () => void }).revokeObjectURL = () => {}
// jsdom lacks these
window.scrollTo = (() => {}) as typeof window.scrollTo
class IO { observe() {} unobserve() {} disconnect() {} }
;(globalThis as unknown as { IntersectionObserver: unknown }).IntersectionObserver = IO
