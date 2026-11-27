import { expect, test } from '@playwright/test'

// Runs against the real JSONPlaceholder API.
test.describe('Posts Explorer', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText('10 usuarios')).toBeVisible()
  })

  test('searches users by a non-visible field', async ({ page }) => {
    await page.getByRole('searchbox', { name: 'Buscar usuarios' }).fill('gwenborough')
    await expect(page.getByText('1 de 10 usuarios')).toBeVisible()
    await expect(page.getByRole('button', { name: /Leanne Graham/ })).toContainText(
      /ciudad:\s*Gwenborough/i,
    )
  })

  test('creates a post through the modal', async ({ page, isMobile }) => {
    await page.getByRole('button', { name: /Leanne Graham/ }).click()
    const posts = page.getByRole('list', { name: 'Publicaciones de Leanne Graham' })
    await expect(posts.getByRole('article')).toHaveCount(10)
    if (isMobile)
      await expect(page.getByRole('searchbox', { name: 'Buscar usuarios' })).toBeHidden()

    await page.getByRole('button', { name: 'Nueva publicación' }).click()
    const dialog = page.getByRole('dialog', { name: 'Nueva publicación' })
    await expect(dialog.getByLabel('Título')).toBeFocused()

    await dialog.getByRole('button', { name: 'Publicar' }).click()
    await expect(dialog.getByText('El título es obligatorio.')).toBeVisible()
    await expect(dialog.getByText('El texto es obligatorio.')).toBeVisible()

    await dialog.getByLabel('Título').fill('Hola desde Playwright')
    await dialog.getByLabel('Texto').fill('Una publicación de prueba.')
    await dialog.getByRole('button', { name: 'Publicar' }).click()

    await expect(dialog).toBeHidden()
    await expect(page.getByText('Publicación creada')).toBeVisible()
    await expect(posts.getByRole('article')).toHaveCount(11)
    await expect(posts.getByRole('article').first()).toContainText('Hola desde Playwright')
  })
})
