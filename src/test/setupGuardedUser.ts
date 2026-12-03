import userEvent from '@testing-library/user-event'

type User = ReturnType<typeof userEvent.setup>

export function setupGuardedUser(): User {
  const user = userEvent.setup()
  const click = user.click.bind(user)
  return new Proxy(user, {
    get(target, property, receiver) {
      if (property === 'click') {
        return async (...args: Parameters<User['click']>) => {
          const activeScreen = () => document.querySelector('[data-screen-input-guard]')?.getAttribute('data-screen-input-guard')
          const previous = activeScreen()
          await click(...args)
          if (activeScreen() !== previous) await new Promise((resolve) => setTimeout(resolve, 390))
        }
      }
      return Reflect.get(target, property, receiver)
    },
  })
}
