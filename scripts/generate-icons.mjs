// Renders every app icon from the same mark used in the header (public/favicon.svg):
// the PWA icons in public/ and the Capacitor sources in assets/, which
// `npx capacitor-assets generate --android` turns into all Android densities.
// Usage: node scripts/generate-icons.mjs  (needs Google Chrome or a Playwright Chromium)
import { chromium } from '@playwright/test'

const BRAND = '#4f46e5'
const LIGHT_BG = '#f8fafc' // slate-50, the app background
const DARK_BG = '#020617' // slate-950

// The three lines of the logo, scaled around the center (1 = as in the favicon).
const lines = (scale) =>
  `<path d="M18 20h28M18 32h28M18 44h16" stroke="#fff" stroke-width="5" stroke-linecap="round"
     transform="translate(${32 - 32 * scale} ${32 - 32 * scale}) scale(${scale})"/>`
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${body}</svg>`

const rounded = svg(`<rect width="64" height="64" rx="14" fill="${BRAND}"/>${lines(1)}`)
// Full-bleed square, artwork inside the maskable safe zone (inner 80%).
const maskable = svg(`<rect width="64" height="64" fill="${BRAND}"/>${lines(0.75)}`)
// Android adaptive icon: the launcher crops to the inner ~66%, so keep the mark small.
const foreground = svg(lines(0.6))
const background = svg(`<rect width="64" height="64" fill="${BRAND}"/>`)
// Splash: the rounded logo, small, centered on the app background.
const splash = (bg) =>
  svg(`<rect width="64" height="64" fill="${bg}"/>
       <g transform="translate(26 26) scale(0.1875)"><rect width="64" height="64" rx="14" fill="${BRAND}"/>${lines(1)}</g>`)

const outputs = [
  ['public/pwa-192x192.png', rounded, 192],
  ['public/pwa-512x512.png', rounded, 512],
  ['public/maskable-512x512.png', maskable, 512],
  ['public/apple-touch-icon.png', maskable, 180],
  ['assets/icon-only.png', maskable, 1024],
  ['assets/icon-foreground.png', foreground, 1024],
  ['assets/icon-background.png', background, 1024],
  ['assets/splash.png', splash(LIGHT_BG), 2732],
  ['assets/splash-dark.png', splash(DARK_BG), 2732],
]

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'chrome' })
const page = await browser.newPage()
for (const [file, image, size] of outputs) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(
    `<style>*{margin:0}svg{display:block;width:100vw;height:100vh}</style>${image}`,
  )
  await page.screenshot({ path: file, omitBackground: true })
  console.log('wrote', file)
}
await browser.close()
