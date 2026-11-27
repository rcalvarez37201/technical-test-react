import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { App } from '../../App'
import { API_URL } from '../../api/client'
import { postsByUser } from '../../test/fixtures'
import { server } from '../../test/server'
import { renderWithProviders } from '../../test/utils'

async function selectUser(name: RegExp) {
  const utils = renderWithProviders(<App />)
  await utils.user.click(await screen.findByRole('button', { name }))
  return utils
}

describe('user posts', () => {
  test('selecting a user shows a loading state, then their details and posts', async () => {
    // Hold the response so the loading state can be asserted deterministically.
    const { promise: released, resolve: release } = Promise.withResolvers<void>()
    server.use(
      http.get(`${API_URL}/users/:id/posts`, async () => {
        await released
        return HttpResponse.json(postsByUser[1])
      }),
    )
    await selectUser(/leanne graham/i)

    expect(screen.getByRole('status', { name: /loading posts/i })).toBeInTheDocument()
    release()
    const list = await screen.findByRole('list', { name: /posts by leanne graham/i })
    expect(within(list).getAllByRole('article')).toHaveLength(2)
    expect(screen.getByText('sincere@april.biz')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /leanne graham/i })).toHaveAttribute(
      'aria-current',
      'true',
    )
  })

  test('searches posts by title and body and sorts them', async () => {
    const { user } = await selectUser(/leanne graham/i)
    const list = await screen.findByRole('list', { name: /posts by/i })
    const titles = () =>
      within(list)
        .getAllByRole('heading')
        .map((h) => h.textContent)

    expect(titles()).toEqual(['qui est esse', 'sunt aut facere repellat']) // newest (highest id) first
    await user.click(screen.getByRole('button', { name: /oldest first/i }))
    expect(titles()).toEqual(['sunt aut facere repellat', 'qui est esse'])

    // "tempore" only appears in the body of post 2.
    await user.type(screen.getByRole('searchbox', { name: /search posts/i }), 'tempore')
    expect(titles()).toEqual(['qui est esse'])
    expect(screen.getByText('1 of 2 posts')).toBeInTheDocument()
  })

  test('shows an error when posts fail to load, and retry recovers', async () => {
    let calls = 0
    server.use(
      http.get(`${API_URL}/users/:id/posts`, () => {
        calls += 1
        return calls === 1 ? HttpResponse.error() : HttpResponse.json(postsByUser[1])
      }),
    )
    const { user } = await selectUser(/leanne graham/i)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(/couldn't load posts/i)
    expect(alert).toHaveTextContent(/couldn't reach the server/i) // network error, not HTTP
    await user.click(within(alert).getByRole('button', { name: /try again/i }))
    expect(await screen.findByRole('list', { name: /posts by/i })).toBeInTheDocument()
  })

  test('shows an empty state for a user without posts', async () => {
    await selectUser(/josé martínez/i)
    expect(await screen.findByText(/hasn't published anything/i)).toBeInTheDocument()
  })
})
