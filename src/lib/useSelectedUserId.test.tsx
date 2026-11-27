import { act, screen } from '@testing-library/react'
import { App } from '../App'
import { renderWithProviders } from '../test/utils'

describe('selected user in the URL', () => {
  test('opens the user from ?user= on load', async () => {
    window.history.replaceState(null, '', '/?user=2')
    renderWithProviders(<App />)
    expect(await screen.findByRole('list', { name: /posts by ervin howell/i })).toBeInTheDocument()
  })

  test('selecting a user updates the URL and the browser back button returns to the list', async () => {
    const { user } = renderWithProviders(<App />)
    await user.click(await screen.findByRole('button', { name: /leanne graham/i }))
    expect(window.location.search).toBe('?user=1')

    // Simulate the browser back button.
    act(() => {
      window.history.replaceState(null, '', '/')
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
    expect(await screen.findByText(/select a user/i)).toBeInTheDocument()
  })

  test('the in-app back button pops history instead of stacking entries', async () => {
    const { user } = renderWithProviders(<App />)
    const startLength = window.history.length
    await user.click(await screen.findByRole('button', { name: /leanne graham/i }))
    await user.click(await screen.findByRole('button', { name: /ervin howell/i })) // switch: replace
    expect(window.history.length).toBe(startLength + 1)

    await user.click(screen.getByRole('button', { name: /^users$/i }))
    expect(await screen.findByText(/select a user/i)).toBeInTheDocument()
    expect(window.location.search).toBe('')
  })

  test('an unknown user id shows a toast and cleans the URL', async () => {
    window.history.replaceState(null, '', '/?user=999')
    renderWithProviders(<App />)
    expect(await screen.findByText('User not found')).toBeInTheDocument()
    expect(window.location.search).toBe('')
  })
})
