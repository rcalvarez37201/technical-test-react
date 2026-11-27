import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { App } from '../../App'
import { API_URL } from '../../api/client'
import { users } from '../../test/fixtures'
import { server } from '../../test/server'
import { renderWithProviders } from '../../test/utils'

async function renderUsers() {
  const utils = renderWithProviders(<App />)
  expect(screen.getByRole('status', { name: /cargando usuarios/i })).toBeInTheDocument()
  const list = await screen.findByRole('list')
  return { ...utils, list }
}

describe('users list', () => {
  test('shows every user sorted by name once loaded', async () => {
    const { list } = await renderUsers()
    const buttons = within(list).getAllByRole('button')
    expect(buttons).toHaveLength(3)
    expect(buttons[0]).toHaveAccessibleName(/^Ervin Howell/)
    expect(buttons[1]).toHaveAccessibleName(/^José Martínez/)
    expect(buttons[2]).toHaveAccessibleName(/^Leanne Graham/)
    expect(screen.getByText('3 usuarios')).toBeInTheDocument()
  })

  test('searches across fields, ignoring case and accents, and says where it matched', async () => {
    const { user, list } = await renderUsers()
    const search = screen.getByRole('searchbox', { name: /buscar usuarios/i })

    // "malaga" only appears in José's city (stored as "Málaga").
    await user.type(search, 'MALAGA')
    const buttons = within(list).getAllByRole('button')
    expect(buttons).toHaveLength(1)
    expect(buttons[0]).toHaveTextContent('José Martínez')
    expect(buttons[0]).toHaveTextContent(/ciudad:\s*Málaga/i)
    expect(screen.getByText('1 de 3 usuarios')).toBeInTheDocument()

    // Every word must match somewhere: name + company.
    await user.clear(search)
    await user.type(search, 'leanne romaguera')
    expect(within(list).getAllByRole('button')).toHaveLength(1)
    expect(within(list).getByRole('button')).toHaveTextContent('Leanne Graham')
  })

  test('shows an empty state that clears the search', async () => {
    const { user } = await renderUsers()
    await user.type(screen.getByRole('searchbox', { name: /buscar usuarios/i }), 'zzz')

    expect(screen.getByText(/ningún usuario coincide/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /^limpiar búsqueda$/i }))
    expect(screen.getByText('3 usuarios')).toBeInTheDocument()
  })

  test('shows a visible error and recovers when retrying', async () => {
    let calls = 0
    server.use(
      http.get(`${API_URL}/users`, () => {
        calls += 1
        return calls === 1 ? new HttpResponse(null, { status: 500 }) : HttpResponse.json(users)
      }),
    )
    const { user } = renderWithProviders(<App />)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(/no se pudieron cargar los usuarios/i)
    expect(alert).toHaveTextContent('(500)')

    await user.click(within(alert).getByRole('button', { name: /reintentar/i }))
    expect(await screen.findByText('3 usuarios')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
