import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { App } from '../../App'
import { API_URL } from '../../api/client'
import { server } from '../../test/server'
import { renderWithProviders } from '../../test/utils'

async function openCreateForm() {
  const utils = renderWithProviders(<App />)
  await utils.user.click(await screen.findByRole('button', { name: /leanne graham/i }))
  await screen.findByRole('list', { name: /posts by/i })
  await utils.user.click(screen.getByRole('button', { name: /new post/i }))
  return utils
}

const postTitles = () =>
  within(screen.getByRole('list', { name: /posts by/i }))
    .getAllByRole('heading')
    .map((heading) => heading.textContent)

describe('create post', () => {
  test('opens a modal focused on the title; Esc closes it and restores focus', async () => {
    const { user } = await openCreateForm()

    const dialog = screen.getByRole('dialog', { name: /new post/i })
    expect(dialog).toHaveAccessibleDescription(/published as leanne graham/i)
    expect(within(dialog).getByLabelText(/title/i)).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /new post/i })).toHaveFocus()
  })

  test('validates required fields without calling the API', async () => {
    const onPost = vi.fn()
    server.use(http.post(`${API_URL}/posts`, onPost))
    const { user } = await openCreateForm()

    const title = screen.getByLabelText(/title/i)
    await user.type(title, '   ') // whitespace only doesn't count
    await user.click(screen.getByRole('button', { name: /^publish$/i }))

    expect(screen.getByText('Title is required.')).toBeInTheDocument()
    expect(screen.getByText('Body is required.')).toBeInTheDocument()
    expect(title).toHaveAttribute('aria-invalid', 'true')
    expect(title).toHaveFocus()
    expect(onPost).not.toHaveBeenCalled()

    // Fixing a field clears its error as you type.
    await user.type(title, 'Hello')
    expect(screen.queryByText('Title is required.')).not.toBeInTheDocument()
  })

  test('shows a loading button, then adds the post on top with a toast', async () => {
    const { promise: released, resolve: release } = Promise.withResolvers<void>()
    server.use(
      http.post(`${API_URL}/posts`, async ({ request }) => {
        await released
        return HttpResponse.json({ ...((await request.json()) as object), id: 101 })
      }),
    )
    const { user } = await openCreateForm()

    await user.type(screen.getByLabelText(/title/i), '  My first post ')
    await user.type(screen.getByLabelText(/body/i), 'Hello world')
    await user.click(screen.getByRole('button', { name: /^publish$/i }))

    const submit = screen.getByRole('button', { name: /publishing/i })
    expect(submit).toBeDisabled()
    expect(screen.getByLabelText(/title/i)).toBeDisabled()

    release()
    expect(await screen.findByText('Post published')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(postTitles()[0]).toBe('My first post') // trimmed, on top
    expect(screen.getByText('New')).toBeInTheDocument()
    expect(screen.getByText('3 posts')).toBeInTheDocument()
  })

  test('keeps several new posts even though the API always returns id 101', async () => {
    const { user } = await openCreateForm()

    for (const title of ['First', 'Second']) {
      if (title === 'Second') {
        await user.click(screen.getByRole('button', { name: /new post/i }))
      }
      await user.type(screen.getByLabelText(/title/i), title)
      await user.type(screen.getByLabelText(/body/i), 'Body')
      await user.click(screen.getByRole('button', { name: /^publish$/i }))
      await screen.findByRole('heading', { name: title })
    }

    expect(postTitles().slice(0, 2)).toEqual(['Second', 'First'])
    expect(screen.getAllByText('New')).toHaveLength(2)
  })

  test('reports an API error and keeps what the user typed', async () => {
    server.use(http.post(`${API_URL}/posts`, () => new HttpResponse(null, { status: 500 })))
    const { user } = await openCreateForm()

    await user.type(screen.getByLabelText(/title/i), 'Not lost')
    await user.type(screen.getByLabelText(/body/i), 'Body')
    await user.click(screen.getByRole('button', { name: /^publish$/i }))

    expect(await screen.findByText("Couldn't publish the post")).toBeInTheDocument()
    expect(screen.getByLabelText(/title/i)).toHaveValue('Not lost')
    // Focus returns to the submit button so retrying is one keypress away.
    expect(screen.getByRole('button', { name: /^publish$/i })).toHaveFocus()
    expect(postTitles()).toHaveLength(2)
  })
})
