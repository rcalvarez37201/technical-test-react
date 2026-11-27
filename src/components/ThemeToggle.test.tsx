import { screen } from '@testing-library/react'
import { App } from '../App'
import { renderWithProviders } from '../test/utils'

afterEach(() => {
  localStorage.clear()
  document.documentElement.classList.remove('dark')
})

test('switches between light, dark and system themes and remembers the choice', async () => {
  const { user } = renderWithProviders(<App />)
  const html = document.documentElement

  expect(screen.getByRole('button', { name: 'System theme' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )

  await user.click(screen.getByRole('button', { name: 'Dark theme' }))
  expect(html).toHaveClass('dark')
  expect(localStorage.getItem('theme')).toBe('dark')

  await user.click(screen.getByRole('button', { name: 'Light theme' }))
  expect(html).not.toHaveClass('dark')
  expect(localStorage.getItem('theme')).toBe('light')

  // "System" forgets the override and follows the OS (light in jsdom).
  await user.click(screen.getByRole('button', { name: 'System theme' }))
  expect(localStorage.getItem('theme')).toBeNull()
  expect(html).not.toHaveClass('dark')
})
