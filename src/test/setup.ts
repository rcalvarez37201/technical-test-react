import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { toast } from 'sonner'
import { server } from './server'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  // sonner keeps toasts in a module-level store; clear it so they don't leak between tests.
  toast.dismiss()
  cleanup()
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
