import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { App } from '../../App'
import { API_URL } from '../../api/client'
import { server } from '../../test/server'
import { renderWithProviders } from '../../test/utils'

async function openLeanne() {
  const utils = renderWithProviders(<App />)
  await utils.user.click(await screen.findByRole('button', { name: /leanne graham/i }))
  const list = await screen.findByRole('list', { name: /posts by/i })
  return { ...utils, list }
}

const postTitles = () =>
  within(screen.getByRole('list', { name: /posts by/i }))
    .getAllByRole('heading')
    .map((heading) => heading.textContent)

describe('edit, delete and comments', () => {
  // Registered here rather than at the end of a test, so a failing assertion can't leak them.
  afterEach(() => server.events.removeAllListeners())

  test('edits a server post with PATCH and updates the list', async () => {
    const patch = vi.fn()
    server.use(
      http.patch(`${API_URL}/posts/:id`, async ({ params, request }) => {
        patch(params.id, await request.json())
        return HttpResponse.json({ id: Number(params.id) })
      }),
    )
    const { user } = await openLeanne()

    await user.click(screen.getByRole('button', { name: /edit post: qui est esse/i }))
    const dialog = screen.getByRole('dialog', { name: /edit post/i })
    const title = within(dialog).getByLabelText(/title/i)
    expect(title).toHaveValue('qui est esse')

    await user.clear(title)
    await user.type(title, 'Edited title')
    await user.click(within(dialog).getByRole('button', { name: /save changes/i }))

    expect(await screen.findByText('Post updated')).toBeInTheDocument()
    expect(patch).toHaveBeenCalledWith('2', {
      title: 'Edited title',
      body: 'est rerum tempore vitae sequi',
    })
    expect(postTitles()).toContain('Edited title')
    expect(postTitles()).not.toContain('qui est esse')
  })

  test('edits and deletes a post created in this session without calling the API', async () => {
    // The real API answers 404 for ids it never stored; make that loud here.
    const remote = vi.fn(() => new HttpResponse(null, { status: 404 }))
    server.use(
      http.patch(`${API_URL}/posts/:id`, remote),
      http.delete(`${API_URL}/posts/:id`, remote),
    )
    const { user } = await openLeanne()

    await user.click(screen.getByRole('button', { name: /new post/i }))
    await user.type(screen.getByLabelText(/title/i), 'Local post')
    await user.type(screen.getByLabelText(/body/i), 'Body')
    await user.click(screen.getByRole('button', { name: /^publish$/i }))
    await screen.findByRole('heading', { name: 'Local post' })

    await user.click(screen.getByRole('button', { name: /edit post: local post/i }))
    const title = screen.getByLabelText(/title/i)
    await user.clear(title)
    await user.type(title, 'Local post v2')
    await user.click(screen.getByRole('button', { name: /save changes/i }))
    await screen.findByRole('heading', { name: 'Local post v2' })

    await user.click(screen.getByRole('button', { name: /delete post: local post v2/i }))
    await user.click(screen.getByRole('button', { name: /^delete$/i }))
    expect(await screen.findByText('Post deleted')).toBeInTheDocument()
    expect(postTitles()).not.toContain('Local post v2')
    expect(remote).not.toHaveBeenCalled()
  })

  test('asks for confirmation before deleting, and cancel keeps the post', async () => {
    const { user } = await openLeanne()

    await user.click(screen.getByRole('button', { name: /delete post: qui est esse/i }))
    const dialog = screen.getByRole('dialog', { name: /delete post\?/i })
    // Cancel is focused first, so pressing Enter by accident doesn't delete.
    expect(within(dialog).getByRole('button', { name: /cancel/i })).toHaveFocus()
    await user.click(within(dialog).getByRole('button', { name: /cancel/i }))
    expect(postTitles()).toContain('qui est esse')

    await user.click(screen.getByRole('button', { name: /delete post: qui est esse/i }))
    await user.click(screen.getByRole('button', { name: /^delete$/i }))
    expect(await screen.findByText('Post deleted')).toBeInTheDocument()
    expect(postTitles()).toEqual(['sunt aut facere repellat'])
    expect(screen.getByText('1 post')).toBeInTheDocument()
    // The Delete button that opened the modal is gone, so focus lands on the list heading.
    expect(screen.getByRole('heading', { name: 'Posts' })).toHaveFocus()
  })

  test('loads comments only when expanded', async () => {
    const comments = vi.fn()
    server.events.on('request:start', ({ request }) => {
      if (request.url.includes('/comments')) comments(request.url)
    })
    const { user } = await openLeanne()
    expect(comments).not.toHaveBeenCalled()

    const article = screen.getByRole('article', { name: /sunt aut facere/i })
    await user.click(within(article).getByRole('button', { name: /comments/i }))

    expect(await within(article).findByText('id labore ex et quam')).toBeInTheDocument()
    expect(within(article).getByText('eliseo@gardner.biz')).toBeInTheDocument()
    // Author name and avatar are derived from the email, the only author info the API gives.
    expect(within(article).getByText('Eliseo')).toBeInTheDocument()
    expect(within(article).getByText('1 comment')).toBeInTheDocument()
    expect(comments).toHaveBeenCalledTimes(1)
  })
})
