import { expect, test } from '@playwright/test'

test('is installable and keeps working offline after the first visit', async ({
  page,
  context,
  isMobile,
}) => {
  test.skip(isMobile, 'Service worker behaviour is the same on both projects')

  await page.goto('/')
  const manifest = await page.evaluate(async () => {
    const href = document.querySelector<HTMLLinkElement>('link[rel="manifest"]')?.href
    return href ? (await fetch(href)).json() : null
  })
  expect(manifest).toMatchObject({ name: 'Posts Explorer', display: 'standalone' })

  // Wait for the service worker to take control, then load data once online.
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await expect(page.getByText('10 users')).toBeVisible()

  await context.setOffline(true)
  await page.reload()
  await expect(page.getByText('10 users')).toBeVisible()
  await context.setOffline(false)
})
