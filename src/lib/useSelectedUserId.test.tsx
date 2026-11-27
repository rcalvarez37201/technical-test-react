import { act, screen } from '@testing-library/react'
import { App } from '../App'
import { renderWithProviders } from '../test/utils'

describe('selected user in the URL', () => {
  test('opens the user from ?user= on load', async () => {
    window.history.replaceState(null, '', '/?user=2')
    renderWithProviders(<App />)
    expect(await screen.findByRole('list', { name: /posts by ervin howell/i })).toBeInTheDocument()
  })

  test('selecting a user updates the URL and the back button goes back to the list', async () => {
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
})
