import { expect, test } from '@playwright/test'

// Runs against the real JSONPlaceholder API.
test.describe('Posts Explorer', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText('10 users')).toBeVisible()
  })

  test('searches users by a non-visible field', async ({ page }) => {
    await page.getByRole('searchbox', { name: 'Search users' }).fill('gwenborough')
    await expect(page.getByText('1 of 10 users')).toBeVisible()
    await expect(page.getByRole('button', { name: /Leanne Graham/ })).toContainText(
      /city:\s*Gwenborough/i,
    )
  })

  test('creates a post through the modal', async ({ page, isMobile }) => {
    await page.getByRole('button', { name: /Leanne Graham/ }).click()
    const posts = page.getByRole('list', { name: 'Posts by Leanne Graham' })
    await expect(posts.getByRole('article')).toHaveCount(10)
    if (isMobile) await expect(page.getByRole('searchbox', { name: 'Search users' })).toBeHidden()

    await page.getByRole('button', { name: 'New post' }).click()
    const dialog = page.getByRole('dialog', { name: 'New post' })
    await expect(dialog.getByLabel('Title')).toBeFocused()

    await dialog.getByRole('button', { name: 'Publish' }).click()
    await expect(dialog.getByText('Title is required.')).toBeVisible()
    await expect(dialog.getByText('Body is required.')).toBeVisible()

    await dialog.getByLabel('Title').fill('Hello from Playwright')
    await dialog.getByLabel('Body').fill('A test post.')
    await dialog.getByRole('button', { name: 'Publish' }).click()

    await expect(dialog).toBeHidden()
    await expect(page.getByText('Post published')).toBeVisible()
    await expect(posts.getByRole('article')).toHaveCount(11)
    await expect(posts.getByRole('article').first()).toContainText('Hello from Playwright')
  })
})
