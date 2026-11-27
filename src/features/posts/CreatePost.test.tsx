import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { App } from '../../App'
import { API_URL } from '../../api/client'
import { server } from '../../test/server'
import { renderWithProviders } from '../../test/utils'

async function openCreateForm() {
  const utils = renderWithProviders(<App />)
  await utils.user.click(await screen.findByRole('button', { name: /leanne graham/i }))
  await screen.findByRole('list', { name: /publicaciones de/i })
  await utils.user.click(screen.getByRole('button', { name: /nueva publicación/i }))
  return utils
}

const postTitles = () =>
  within(screen.getByRole('list', { name: /publicaciones de/i }))
    .getAllByRole('heading')
    .map((heading) => heading.textContent)

describe('create post', () => {
  test('opens a modal focused on the title; Esc closes it and restores focus', async () => {
    const { user } = await openCreateForm()

    const dialog = screen.getByRole('dialog', { name: /nueva publicación/i })
    expect(dialog).toHaveAccessibleDescription(/se publicará como leanne graham/i)
    expect(within(dialog).getByLabelText(/título/i)).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /nueva publicación/i })).toHaveFocus()
  })

  test('validates required fields without calling the API', async () => {
    const onPost = vi.fn()
    server.use(http.post(`${API_URL}/posts`, onPost))
    const { user } = await openCreateForm()

    const title = screen.getByLabelText(/título/i)
    await user.type(title, '   ') // whitespace only doesn't count
    await user.click(screen.getByRole('button', { name: /^publicar$/i }))

    expect(screen.getByText('El título es obligatorio.')).toBeInTheDocument()
    expect(screen.getByText('El texto es obligatorio.')).toBeInTheDocument()
    expect(title).toHaveAttribute('aria-invalid', 'true')
    expect(title).toHaveFocus()
    expect(onPost).not.toHaveBeenCalled()

    // Fixing a field clears its error as you type.
    await user.type(title, 'Hola')
    expect(screen.queryByText('El título es obligatorio.')).not.toBeInTheDocument()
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

    await user.type(screen.getByLabelText(/título/i), '  Mi primera publicación ')
    await user.type(screen.getByLabelText(/texto/i), 'Hola mundo')
    await user.click(screen.getByRole('button', { name: /^publicar$/i }))

    const submit = screen.getByRole('button', { name: /publicando/i })
    expect(submit).toBeDisabled()
    expect(screen.getByLabelText(/título/i)).toBeDisabled()

    release()
    expect(await screen.findByText('Publicación creada')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(postTitles()[0]).toBe('Mi primera publicación') // trimmed, on top
    expect(screen.getByText('Nueva')).toBeInTheDocument()
    expect(screen.getByText('3 publicaciones')).toBeInTheDocument()
  })

  test('keeps several new posts even though the API always returns id 101', async () => {
    const { user } = await openCreateForm()

    for (const title of ['Primera', 'Segunda']) {
      if (title === 'Segunda') {
        await user.click(screen.getByRole('button', { name: /nueva publicación/i }))
      }
      await user.type(screen.getByLabelText(/título/i), title)
      await user.type(screen.getByLabelText(/texto/i), 'Texto')
      await user.click(screen.getByRole('button', { name: /^publicar$/i }))
      await screen.findByRole('heading', { name: title })
    }

    expect(postTitles().slice(0, 2)).toEqual(['Segunda', 'Primera'])
    expect(screen.getAllByText('Nueva')).toHaveLength(2)
  })

  test('reports an API error and keeps what the user typed', async () => {
    server.use(http.post(`${API_URL}/posts`, () => new HttpResponse(null, { status: 500 })))
    const { user } = await openCreateForm()

    await user.type(screen.getByLabelText(/título/i), 'No se perderá')
    await user.type(screen.getByLabelText(/texto/i), 'Texto')
    await user.click(screen.getByRole('button', { name: /^publicar$/i }))

    expect(await screen.findByText('No se pudo publicar')).toBeInTheDocument()
    expect(screen.getByLabelText(/título/i)).toHaveValue('No se perderá')
    expect(screen.getByRole('button', { name: /^publicar$/i })).toBeEnabled()
    expect(postTitles()).toHaveLength(2)
  })
})
