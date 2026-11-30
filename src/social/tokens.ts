import type { ResponseType } from '../types/response'

/** Each response gets a colour, a shape and a name — never colour alone. */
export const TONE: Record<ResponseType, string> = {
  'invalidating-antagonising': 'var(--tomato-t)',
  'invalidating-enabling': 'var(--sun-t)',
  partial: 'var(--sky-t)',
  validating: 'var(--sage-t)',
}
