import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { toast } from 'sonner'
import { server } from './server'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  // sonner keeps toasts in a module-level store; clear it so they don't leak between tests.
  toast.dismiss()
  cleanup()
  // The selected user lives in the URL; start every test from a clean one.
  window.history.replaceState(null, '', '/')
  server.resetHandlers()
})
afterAll(() => server.close())

// jsdom lacks these browser APIs; sonner reads matchMedia for the system theme.
window.scrollTo = () => {}
window.matchMedia ??= (query: string) =>
  ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }) as MediaQueryList
