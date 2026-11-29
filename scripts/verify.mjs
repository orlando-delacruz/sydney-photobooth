/**
 * Local browser verification for the Sydney Photobooth preview.
 *
 * Usage:
 *   1. node scripts/build-preview.mjs
 *   2. python -m http.server 4173 --bind 127.0.0.1 --directory preview
 *   3. node scripts/verify.mjs
 *
 * Playwright is available from the local npx cache in this environment. Set
 * PLAYWRIGHT_PATH if it lives somewhere else. This script writes screenshots
 * and a JSON result log under docs/verification/.
 */
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..')
const screenshots = join(root, 'docs', 'verification', 'screenshots')
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173/'
const publicBase = process.env.PUBLIC_PREVIEW_URL || 'http://preview.example:4173/'
const productionHtml = await readFile(join(root, 'site', 'index.html'), 'utf8')
const LIVE_EMAILJS_MODULE = `export const EMAILJS = {
  serviceId: 'service_test',
  templateId: 'template_test',
  publicKey: 'public_test',
  recaptchaSiteKey: 'site_test',
  liveSending: true,
}
export function isLiveEmailJsConfigured() { return true }
`

const playwrightCandidates = [
  process.env.PLAYWRIGHT_PATH,
  'playwright',
  'C:/Users/SSD-ORLANDO/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright',
].filter(Boolean)

let playwright
for (const candidate of playwrightCandidates) {
  try {
    playwright = require(candidate)
    break
  } catch {
    /* try the next path */
  }
}
if (!playwright) {
  console.error('Playwright not found. Set PLAYWRIGHT_PATH to the playwright package directory.')
  process.exit(1)
}

const results = []
let currentGroup = ''

async function check(name, fn) {
  try {
    await fn()
    results.push({ group: currentGroup, name, status: 'pass' })
    console.log(`PASS  ${name}`)
  } catch (error) {
    results.push({
      group: currentGroup,
      name,
      status: 'fail',
      error: error instanceof Error ? error.message : String(error),
    })
    console.log(`FAIL  ${name}`)
    console.log(`      ${error instanceof Error ? error.message : error}`)
  }
}

function group(name) {
  currentGroup = name
}

function normal(text) {
  return (text || '').replace(/\s+/g, ' ').trim()
}

async function text(page, selector) {
  return normal(await page.locator(selector).first().innerText())
}

async function open(page, path = '') {
  await page.goto(`${base}${path}`, { waitUntil: 'networkidle' })
  // The desktop gallery starts collapsed to 10 photos; expand it so every photo can be measured.
  await page.evaluate(() =>
    document.querySelector('#gallery-strip')?.classList.remove('is-collapsed')
  )
}

async function primeImages(page) {
  const count = await page.locator('img').count()
  for (let index = 0; index < count; index += 1) {
    const image = page.locator('img').nth(index)
    await image.scrollIntoViewIfNeeded()
    await page.waitForTimeout(80)
    await image.evaluate(async (element) => {
      try {
        await element.decode()
      } catch {
        /* the load assertion below reports the failure */
      }
    })
  }
  await page.waitForTimeout(350)
  await page.evaluate(() => window.scrollTo(0, 0))
}

async function scrollToSection(page, selector, offset = 12) {
  await page.evaluate(
    ({ selector, offset }) => {
      const element = document.querySelector(selector)
      const top = element.getBoundingClientRect().top + window.scrollY
      window.scrollTo(0, Math.max(0, top - offset))
    },
    { selector, offset }
  )
  await page.waitForTimeout(120)
}

async function waitForIdleSubmit(page) {
  await page.waitForFunction(
    () => !document.querySelector('#enquiry-submit').classList.contains('is-sending'),
    { timeout: 6000 }
  )
}

async function fillValid(page, { name = 'Alex Preview', email = 'alex@example.com', date = '' } = {}) {
  await page.fill('#name', name)
  await page.fill('#email', email)
  if (date) await page.fill('#event_date', date)
}

function relativeLuminance(hex) {
  const value = hex.replace('#', '')
  const channels = [0, 2, 4].map((index) => parseInt(value.slice(index, index + 2), 16) / 255)
  const linear = channels.map((channel) =>
    channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  )
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]
}

function contrast(foreground, background) {
  const first = relativeLuminance(foreground)
  const second = relativeLuminance(background)
  const lighter = Math.max(first, second)
  const darker = Math.min(first, second)
  return (lighter + 0.05) / (darker + 0.05)
}

function blend(foreground, background, alpha) {
  const fg = foreground.replace('#', '')
  const bg = background.replace('#', '')
  const channels = [0, 2, 4].map((index) => {
    const f = parseInt(fg.slice(index, index + 2), 16)
    const b = parseInt(bg.slice(index, index + 2), 16)
    return Math.round(f * alpha + b * (1 - alpha))
  })
  return `#${channels.map((value) => value.toString(16).padStart(2, '0')).join('')}`
}

await mkdir(screenshots, { recursive: true })

const browser = await playwright.chromium.launch({
  args: ['--host-resolver-rules=MAP preview.example 127.0.0.1'],
})
const browserVersion = browser.version()
// Layout, screenshot and state checks run with reduced motion so nothing is mid-animation; motion has its own checks below.
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
const page = await context.newPage()

group('Public page and navigation')
await check('the page loads without console errors or failed local requests', async () => {
  const consoleErrors = []
  const pageErrors = []
  const requestFailures = []
  const onConsole = (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text())
  }
  const onPageError = (error) => pageErrors.push(error.message)
  const onRequestFailed = (request) => requestFailures.push(request.url())
  page.on('console', onConsole)
  page.on('pageerror', onPageError)
  page.on('requestfailed', onRequestFailed)
  await open(page)
  await page.waitForTimeout(250)
  page.off('console', onConsole)
  page.off('pageerror', onPageError)
  page.off('requestfailed', onRequestFailed)
  assert.deepEqual(consoleErrors, [])
  assert.deepEqual(pageErrors, [])
  assert.deepEqual(requestFailures, [])
})

await check('the preview has the Sydney title, description, canonical and noindex metadata', async () => {
  await open(page)
  assert.equal(await page.title(), 'Sydney Photobooth Hire | Photo Booth, 360 & Prints')
  const description = await page.getAttribute('meta[name="description"]', 'content')
  assert.match(description, /Sydney/)
  assert.equal(
    await page.getAttribute('link[rel="canonical"]', 'href'),
    'https://photoboothsydneyhire.com.au/'
  )
  assert.equal(await page.locator('h1').count(), 1)
  assert.equal(
    await page.locator('meta[name="robots"]').getAttribute('content'),
    'noindex, nofollow, noarchive'
  )
  assert.equal(await page.locator('html').getAttribute('data-preview'), 'true')
})

await check('a public host with incomplete EmailJS settings disables the form instead of simulating', async () => {
  await page.goto(publicBase, { waitUntil: 'networkidle' })
  assert.equal(await page.locator('#preview-note').isVisible(), false)
  assert.equal(await page.locator('#enquiry-submit').isDisabled(), true)
  assert.equal(await page.locator('#name').isDisabled(), true)
  assert.equal(await page.locator('#enquiry-form').getAttribute('aria-disabled'), 'true')
  assert.match(await text(page, '#form-status'), /Online enquiries are unavailable/)
  assert.equal(await page.evaluate(() => typeof window.__sydneyEnquiry), 'undefined')
  await page.locator('#form-status').scrollIntoViewIfNeeded()
  await page.waitForTimeout(120)
  await page.screenshot({ path: join(screenshots, 'public-host-form-unavailable.png') })
})

await check('a preview build ignores copied live EmailJS settings and stays simulated', async () => {
  const previewContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  })
  await previewContext.addInitScript(() => {
    window.grecaptcha = {
      ready: (callback) => callback(),
      render: (element, options) => {
        setTimeout(() => options.callback('preview-live-token'), 0)
        return 1
      },
      reset: () => {},
    }
  })
  const previewPage = await previewContext.newPage()
  let providerCalls = 0
  await previewPage.route('**/assets/js/emailjs-config.js', (route) =>
    route.fulfill({ contentType: 'application/javascript', body: LIVE_EMAILJS_MODULE })
  )
  await previewPage.route('https://api.emailjs.com/**', (route) => {
    providerCalls += 1
    return route.fulfill({ status: 200, body: 'OK' })
  })
  await previewPage.goto(base, { waitUntil: 'networkidle' })
  const state = await previewPage.evaluate(() => ({
    preview: document.documentElement.dataset.preview,
    isPreview: window.__sydneyEnquiry?.isPreview,
    isLive: window.__sydneyEnquiry?.isLive,
    noteVisible: !document.querySelector('#preview-note').hidden,
    captchaHidden: document.querySelector('#captcha-wrap').hidden,
  }))
  assert.equal(state.preview, 'true')
  assert.equal(state.isPreview, true)
  assert.equal(state.isLive, false)
  assert.equal(state.noteVisible, true)
  assert.equal(state.captchaHidden, true)
  await fillValid(previewPage)
  await previewPage.click('#enquiry-submit')
  await previewPage.waitForSelector('.form-status.is-success')
  assert.match(await text(previewPage, '#form-status'), /Preview: enquiry simulated/)
  assert.equal(providerCalls, 0)
  await previewContext.close()
})

await check('all section links move to a real target', async () => {
  await open(page)
  for (const target of ['services', 'packages', 'gallery', 'how-it-works', 'faq', 'enquiry']) {
    assert.equal(await page.locator(`#${target}`).count(), 1, `missing #${target}`)
  }
  await page.click('header a[href="#packages"]')
  await page.waitForTimeout(80)
  assert.equal(await page.evaluate(() => location.hash), '#packages')
  await page.click('header a[href="#faq"]')
  await page.waitForTimeout(80)
  assert.equal(await page.evaluate(() => location.hash), '#faq')
})

await check('all package rows carry the exact catalogue name, duration, price and unit', async () => {
  await open(page)
  const expected = [
    ['The Two-Hour Photo Booth', '2 hours', '$350', 'total'],
    ['The Three-Hour Photo Booth', '3 hours', '$450', 'total'],
    ['The Four Hours Photobooth', '4 hours', '$550', 'total'],
    ['The Five Hours Photobooth', '5 hours', '$650', 'total'],
    ['The 360 Video Booth — 2 Hours', '2 hours', '$300', 'total'],
    ['The 360 Video Booth — 3 Hours', '3 hours', '$450', 'total'],
    ['The 360 Video Booth — 4 Hours', '4 hours', '$600', 'total'],
    ['The 360 Video Booth — 5 Hours', '5 hours', '$750', 'total'],
    ['Photographer W/ Instant Print', '1 hour', '$200', 'per hour'],
  ]
  const rows = await page.locator('.package-row').evaluateAll((elements) =>
    elements.map((row) => ({
      action: row.querySelector('.package-action')?.dataset.package,
      name: row.querySelector('h3')?.textContent.trim(),
      duration: row.querySelector('.package-duration')?.textContent.replace('Duration', '').trim(),
      price: row.querySelector('.package-price span')?.textContent.trim(),
      unit: row.querySelector('.package-price')?.textContent.replace(row.querySelector('.package-price span')?.textContent, '').trim(),
    }))
  )
  assert.equal(rows.length, 9)
  assert.deepEqual(
    rows.map((row) => [row.name, row.duration, row.price, row.unit]),
    expected
  )
  assert.deepEqual(
    rows.map((row) => row.action),
    expected.map(([name]) => name)
  )
})

group('Package prefill')
await check('every package action preselects its package and matching service', async () => {
  const cases = [
    ['The Two-Hour Photo Booth', 'Premium Photobooth'],
    ['The Three-Hour Photo Booth', 'Premium Photobooth'],
    ['The Four Hours Photobooth', 'Premium Photobooth'],
    ['The Five Hours Photobooth', 'Premium Photobooth'],
    ['The 360 Video Booth — 2 Hours', '360 Video Booth'],
    ['The 360 Video Booth — 3 Hours', '360 Video Booth'],
    ['The 360 Video Booth — 4 Hours', '360 Video Booth'],
    ['The 360 Video Booth — 5 Hours', '360 Video Booth'],
    ['Photographer W/ Instant Print', ''],
  ]
  for (const [packageName, serviceName] of cases) {
    await open(page)
    await page.click(`a[data-package="${packageName}"]`)
    await page.waitForTimeout(60)
    assert.equal(await page.evaluate(() => location.hash), '#enquiry')
    assert.equal(await page.inputValue('#package'), packageName)
    assert.equal(await page.inputValue('#service'), serviceName)
  }
})

await check('choosing another package after the hash is already #enquiry still returns to the form', async () => {
  await open(page)
  await page.click('a[data-package="The Two-Hour Photo Booth"]')
  await page.waitForTimeout(500)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.click('a[data-package="The 360 Video Booth — 2 Hours"]')
  await page.waitForTimeout(700)
  const top = await page.evaluate(() => document.querySelector('#enquiry').getBoundingClientRect().top)
  assert.ok(top >= 0 && top < 180, `form top was ${top}`)
  assert.equal(await page.inputValue('#package'), 'The 360 Video Booth — 2 Hours')
  assert.equal(await page.inputValue('#service'), '360 Video Booth')
})

group('Form and simulated delivery')
await check('a configured live form sends exactly one EmailJS request and shows success', async () => {
  const liveContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  })
  await liveContext.addInitScript(() => {
    window.grecaptcha = {
      ready: (callback) => callback(),
      render: (element, options) => {
        setTimeout(() => options.callback('live-test-token'), 0)
        return 1
      },
      reset: () => {},
    }
  })
  const livePage = await liveContext.newPage()
  const calls = []
  await livePage.route(base, (route) =>
    route.fulfill({ contentType: 'text/html', body: productionHtml })
  )
  await livePage.route('**/assets/js/emailjs-config.js', (route) =>
    route.fulfill({ contentType: 'application/javascript', body: LIVE_EMAILJS_MODULE })
  )
  await livePage.route('https://api.emailjs.com/**', (route) => {
    calls.push(JSON.parse(route.request().postData() || '{}'))
    return route.fulfill({ status: 200, body: 'OK' })
  })
  await livePage.goto(base, { waitUntil: 'networkidle' })
  await fillValid(livePage, { name: 'Alex Live', email: 'alex@example.com' })
  await livePage.selectOption('#service', 'Roaming Photobooth')
  await livePage.locator('input[name="roving_photographer"][value="Yes"]').check({ force: true })
  await livePage.click('#enquiry-submit')
  await livePage.waitForSelector('.form-status.is-success, .form-status.is-error')
  const status = await text(livePage, '#form-status')
  assert.match(status, /Enquiry sent/)
  assert.equal(calls.length, 1)
  assert.equal(calls[0].service_id, 'service_test')
  assert.equal(calls[0].template_id, 'template_test')
  assert.equal(calls[0].template_params.roving_photographer, 'Yes')
  await liveContext.close()
})

await check('a successful send shows success only after the sender resolves, then clears the form', async () => {
  await open(page, '?sim=success')
  assert.equal(await page.locator('#preview-note').isVisible(), true)
  assert.equal(await page.locator('#enquiry-submit').isEnabled(), true)
  await fillValid(page)
  await page.fill('#venue', 'Test venue')
  await page.click('#enquiry-submit')
  await page.waitForSelector('.form-status.is-success')
  await waitForIdleSubmit(page)
  assert.match(await text(page, '#form-status'), /Preview: enquiry simulated/)
  assert.equal(await page.evaluate(() => window.__sydneyEnquiry.getRequestCount()), 1)
  assert.equal(await page.inputValue('#name'), '')
  assert.equal(await page.inputValue('#email'), '')
  assert.equal(await page.evaluate(() => location.search), '?sim=success')
  assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0)
})

await check('optional fields can be omitted on a successful send', async () => {
  await open(page, '?sim=success')
  await fillValid(page)
  await page.click('#enquiry-submit')
  await page.waitForSelector('.form-status.is-success')
  assert.equal(await page.evaluate(() => window.__sydneyEnquiry.getRequestCount()), 1)
})

await check('a rejected send keeps all entries and explains the failure', async () => {
  await open(page, '?sim=reject')
  await fillValid(page)
  await page.fill('#venue', 'Keep this venue')
  await page.selectOption('#service', 'Premium Photobooth')
  await page.selectOption('#package', 'The Three-Hour Photo Booth')
  await page.fill('#message', 'Keep this message.')
  await page.click('#enquiry-submit')
  await page.waitForSelector('.form-status.is-error')
  await waitForIdleSubmit(page)
  assert.match(await text(page, '#form-status'), /wasn’t sent/)
  assert.equal(await page.inputValue('#name'), 'Alex Preview')
  assert.equal(await page.inputValue('#email'), 'alex@example.com')
  assert.equal(await page.inputValue('#venue'), 'Keep this venue')
  assert.equal(await page.inputValue('#package'), 'The Three-Hour Photo Booth')
  assert.equal(await page.inputValue('#message'), 'Keep this message.')
  assert.equal(await page.evaluate(() => window.__sydneyEnquiry.getRequestCount()), 1)
})

await check('a timed-out send preserves entries and warns that delivery is unconfirmed', async () => {
  await open(page, '?sim=timeout')
  await fillValid(page)
  await page.click('#enquiry-submit')
  await page.waitForSelector('.form-status.is-uncertain')
  await waitForIdleSubmit(page)
  assert.match(await text(page, '#form-status'), /couldn’t confirm delivery/)
  assert.equal(await page.inputValue('#name'), 'Alex Preview')
  assert.equal(await page.inputValue('#email'), 'alex@example.com')
  assert.equal(await page.evaluate(() => window.__sydneyEnquiry.getRequestCount()), 1)
})

await check('a network failure preserves entries and explains the failure', async () => {
  await open(page, '?sim=network')
  await fillValid(page)
  await page.click('#enquiry-submit')
  await page.waitForSelector('.form-status.is-error')
  await waitForIdleSubmit(page)
  assert.match(await text(page, '#form-status'), /couldn’t send/)
  assert.equal(await page.inputValue('#name'), 'Alex Preview')
  assert.equal(await page.evaluate(() => window.__sydneyEnquiry.getRequestCount()), 1)
})

await check('two submissions while one is in flight make one request', async () => {
  await open(page, '?sim=slow')
  await fillValid(page)
  await page.evaluate(() => {
    const form = document.querySelector('#enquiry-form')
    form.requestSubmit()
    form.requestSubmit()
  })
  await page.waitForSelector('.form-status.is-success', { timeout: 5000 })
  await waitForIdleSubmit(page)
  assert.equal(await page.evaluate(() => window.__sydneyEnquiry.getRequestCount()), 1)
})

await check('blank name and an invalid email are blocked with inline messages', async () => {
  await open(page, '?sim=success')
  await page.fill('#email', 'not-an-email')
  await page.click('#enquiry-submit')
  await page.waitForSelector('.form-status.is-error')
  assert.match(await text(page, '#name-error'), /Enter your name/)
  assert.match(await text(page, '#email-error'), /valid email/)
  assert.equal(await page.getAttribute('#name', 'aria-invalid'), 'true')
  assert.equal(await page.evaluate(() => window.__sydneyEnquiry.getRequestCount()), 0)
})

await check('a past date is blocked', async () => {
  await open(page, '?sim=success')
  await fillValid(page)
  await page.fill('#event_date', '2020-01-01')
  await page.click('#enquiry-submit')
  await page.waitForSelector('.form-status.is-error')
  assert.match(await text(page, '#event_date-error'), /today or a future date/)
  assert.equal(await page.evaluate(() => window.__sydneyEnquiry.getRequestCount()), 0)
})

await check('tampered option values and a service/package mismatch are blocked', async () => {
  await open(page, '?sim=success')
  await fillValid(page)
  await page.evaluate(() => {
    const select = document.querySelector('#service')
    const option = document.createElement('option')
    option.value = 'Fireworks Display'
    option.textContent = 'Fireworks Display'
    select.append(option)
    select.value = 'Fireworks Display'
  })
  await page.click('#enquiry-submit')
  await page.waitForSelector('.form-status.is-error')
  assert.match(await text(page, '#service-error'), /service from the list/)
  assert.equal(await page.evaluate(() => window.__sydneyEnquiry.getRequestCount()), 0)

  await open(page, '?sim=success')
  await fillValid(page)
  await page.evaluate(() => {
    const service = document.querySelector('#service')
    const pkg = document.querySelector('#package')
    service.value = '360 Video Booth'
    pkg.value = 'The Two-Hour Photo Booth'
  })
  await page.click('#enquiry-submit')
  await page.waitForSelector('.form-status.is-error')
  assert.match(await text(page, '#service-error'), /matches the service/)
  assert.equal(await page.evaluate(() => window.__sydneyEnquiry.getRequestCount()), 0)
})

group('Keyboard and accessibility')
await check('the skip link is first, visible on focus and moves to main', async () => {
  await open(page)
  await page.keyboard.press('Tab')
  const focused = await page.evaluate(() => ({
    className: document.activeElement.className,
    text: document.activeElement.textContent.trim(),
  }))
  assert.match(focused.className, /skip-link/)
  assert.match(focused.text, /Skip to content/)
  await page.keyboard.press('Enter')
  assert.equal(await page.evaluate(() => location.hash), '#main')
})

await check('keyboard focus is visible on navigation and controls', async () => {
  await open(page)
  await page.keyboard.press('Tab')
  for (let index = 0; index < 8; index += 1) {
    await page.keyboard.press('Tab')
    const visible = await page.evaluate(() => {
      const style = getComputedStyle(document.activeElement)
      return {
        text: document.activeElement.textContent.trim(),
        outlineStyle: style.outlineStyle,
        outlineWidth: style.outlineWidth,
      }
    })
    if (visible.text === 'Services') {
      assert.notEqual(visible.outlineStyle, 'none')
      assert.notEqual(visible.outlineWidth, '0px')
      return
    }
  }
  assert.fail('Services link never received keyboard focus')
})

await check('Escape does not hide desktop navigation or move focus away', async () => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await open(page)
  const link = page.locator('.primary-nav a[href="#services"]')
  await link.focus()
  await page.keyboard.press('Escape')
  assert.notEqual(await page.locator('.nav-details').getAttribute('open'), null)
  assert.equal(await link.isVisible(), true)
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('href')), '#services')
  assert.equal(await page.locator('.nav-toggle').isVisible(), false)
})

await check('FAQ disclosures toggle with Enter and keep a visible focus ring', async () => {
  await open(page)
  await page.locator('.faq-intro a').focus()
  await page.keyboard.press('Tab')
  const summary = page.locator('.faq-list summary').first()
  assert.equal(await summary.evaluate((element) => element === document.activeElement), true)
  const outline = await summary.evaluate((element) => getComputedStyle(element).outlineWidth)
  assert.notEqual(outline, '0px')
  assert.notEqual(await page.locator('.faq-list details').first().getAttribute('open'), null, 'first answer starts open')
  await page.keyboard.press('Enter')
  assert.equal(await page.locator('.faq-list details').first().getAttribute('open'), null)
  await page.keyboard.press('Enter')
  assert.notEqual(await page.locator('.faq-list details').first().getAttribute('open'), null)
})

await check('a package action works from the keyboard and lands on the form', async () => {
  await open(page)
  await page.locator('a[data-package="The Four Hours Photobooth"]').focus()
  await page.keyboard.press('Enter')
  await page.waitForTimeout(80)
  assert.equal(await page.evaluate(() => location.hash), '#enquiry')
  assert.equal(await page.inputValue('#package'), 'The Four Hours Photobooth')
  assert.equal(await page.inputValue('#service'), 'Premium Photobooth')
})

await check('the $130 roving photographer option is limited to the Roaming Photobooth', async () => {
  await open(page, '?sim=success')
  const field = page.locator('#roving-field')
  const yes = page.locator('input[name="roving_photographer"][value="Yes"]')
  const no = page.locator('input[name="roving_photographer"][value="No"]')
  assert.equal(await field.isVisible(), true, 'always visible')
  assert.equal(await yes.isDisabled(), true, 'disabled without a service')
  assert.equal(await no.isDisabled(), true, 'disabled without a service')
  assert.match(await text(page, '#roving-note'), /Select Roaming Photobooth/)

  await page.selectOption('#service', 'Roaming Photobooth')
  assert.equal(await field.isVisible(), true, 'still visible for the Roaming Photobooth')
  assert.equal(await yes.isDisabled(), false, 'enabled for the Roaming Photobooth')
  assert.equal(await no.isDisabled(), false, 'enabled for the Roaming Photobooth')
  assert.equal(await page.locator('#roving-note').isVisible(), false, 'hint hidden when available')
  assert.match(await text(page, '#roving-field legend'), /Must-try/)
  assert.match(await text(page, '#roving-field legend'), /\$130/)
  assert.match(await text(page, '#roving-field .choice-text'), /Roaming Photobooth only/)
  await yes.check({ force: true })
  await no.check({ force: true })
  assert.equal(await yes.isChecked(), false)
  assert.equal(await no.isChecked(), true)
  const pill = await page.locator('#roving-field .choice').first().evaluate((el) => el.getBoundingClientRect().height)
  assert.ok(pill >= 44, `pill height ${pill}`)

  await page.selectOption('#service', 'Premium Photobooth')
  assert.equal(await field.isVisible(), true, 'still visible for another service')
  assert.equal(await yes.isDisabled(), true, 'disabled for another service')
  assert.equal(await page.locator('input[name="roving_photographer"]:checked').count(), 0, 'cleared when disabled')
  assert.match(await text(page, '#roving-note'), /Select Roaming Photobooth/)

  await page.selectOption('#service', 'Roaming Photobooth')
  await fillValid(page)
  await yes.check({ force: true })
  await page.click('#enquiry-submit')
  await page.waitForSelector('.form-status.is-success')
  await waitForIdleSubmit(page)
  assert.equal(await field.isVisible(), true, 'still visible after the form resets')
  assert.equal(await yes.isDisabled(), true, 'disabled after the form resets')
  assert.equal(await page.locator('input[name="roving_photographer"]:checked').count(), 0, 'cleared after success')
  assert.match(await text(page, '#roving-note'), /Select Roaming Photobooth/)
})

await check('every form control has an associated label', async () => {
  await open(page)
  const unlabelled = await page.evaluate(() =>
    [...document.querySelectorAll('#enquiry-form input:not([type="hidden"]), #enquiry-form select, #enquiry-form textarea')]
      .filter((control) => !control.labels?.length && !control.getAttribute('aria-label'))
      .map((control) => control.name || control.id)
  )
  assert.deepEqual(unlabelled, [])
})

await check('heading levels are logical and no raster image is missing alt text', async () => {
  await open(page)
  const headings = await page.locator('h1, h2, h3, h4').evaluateAll((elements) =>
    elements.map((element) => Number(element.tagName.slice(1)))
  )
  assert.equal(headings.filter((level) => level === 1).length, 1)
  for (let index = 1; index < headings.length; index += 1) {
    assert.ok(headings[index] - headings[index - 1] <= 1, `heading jump: ${headings.join(',')}`)
  }
  const imagesWithoutAlt = await page.locator('img:not([alt])').count()
  assert.equal(imagesWithoutAlt, 0)
})

await check('the palette pairs meet WCAG AA contrast', async () => {
  const pairs = [
    ['ink on cream', '#2a1b14', '#fff8f2'],
    ['slate on cream', '#6b5145', '#fff8f2'],
    ['slate on peach', '#6b5145', '#fdede0'],
    ['ink on peach', '#2a1b14', '#fdede0'],
    ['brand on cream', '#c2410c', '#fff8f2'],
    ['brand on peach', '#c2410c', '#fdede0'],
    ['brand on white', '#c2410c', '#ffffff'],
    ['white on brand', '#ffffff', '#c2410c'],
    ['white on brand deep', '#ffffff', '#9a3412'],
    ['deep brand on white (footer CTA)', '#9a3412', '#ffffff'],
    ['white on enquiry gradient dark end', '#ffffff', '#a63307'],
    ['slate on white (hero intro)', '#6b5145', '#ffffff'],
    ['brand on white (hero accent)', '#c2410c', '#ffffff'],
    ['footer text on espresso', blend('#ffffff', '#24150f', 0.86), '#24150f'],
    ['footer base text on espresso', blend('#ffffff', '#1a0f0a', 0.78), '#1a0f0a'],
  ]
  for (const [label, foreground, background] of pairs) {
    const ratio = contrast(foreground, background)
    assert.ok(ratio >= 4.5, `${label}: ${ratio.toFixed(2)}`)
  }
})

await check('body copy and primary actions meet the readability floor', async () => {
  await open(page)
  const metrics = await page.evaluate(() => {
    const size = (selector) => parseFloat(getComputedStyle(document.querySelector(selector)).fontSize)
    const height = (selector) => document.querySelector(selector).getBoundingClientRect().height
    return {
      body: size('body'),
      heroIntro: size('.hero-intro'),
      serviceCopy: size('.service-body > p'),
      packageTagline: size('.package-tagline'),
      packageLabel: size('.package-badge'),
      fieldLabel: size('.field label'),
      h1: size('h1'),
      heroCta: height('.hero-actions .button--primary'),
      headerCta: height('.button--header'),
      packageAction: height('.package-action'),
    }
  })
  assert.ok(metrics.body >= 16, `body font ${metrics.body}px`)
  assert.ok(metrics.heroIntro >= 17, `hero intro ${metrics.heroIntro}px`)
  assert.ok(metrics.serviceCopy >= 16, `service copy ${metrics.serviceCopy}px`)
  assert.ok(metrics.packageTagline >= 14, `package tagline ${metrics.packageTagline}px`)
  assert.ok(metrics.packageLabel >= 12, `package label ${metrics.packageLabel}px`)
  assert.ok(metrics.fieldLabel >= 12, `field label ${metrics.fieldLabel}px`)
  assert.ok(metrics.h1 <= 96.5, `h1 ${metrics.h1}px exceeds 6rem`)
  assert.ok(metrics.heroCta >= 52, `hero CTA ${metrics.heroCta}px`)
  assert.ok(metrics.headerCta >= 44, `header CTA ${metrics.headerCta}px`)
  assert.ok(metrics.packageAction >= 44, `package action ${metrics.packageAction}px`)
})

await check('the initial mobile payload stays within the performance budget', async () => {
  // A fresh context keeps the HTTP cache cold; earlier checks load every gallery photo.
  const coldContext = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const coldPage = await coldContext.newPage()
  await coldPage.goto(base, { waitUntil: 'networkidle' })
  const performance = await coldPage.evaluate(() => {
    const resources = performance.getEntriesByType('resource')
    const lcp = performance.getEntriesByType('largest-contentful-paint').at(-1)
    return {
      transferBytes: resources.reduce((total, resource) => total + resource.transferSize, 0),
      requestCount: resources.length,
      names: resources.map((resource) => resource.name.split('/').pop()).join(' '),
      lcp: lcp?.startTime,
    }
  })
  await coldContext.close()
  assert.ok(performance.transferBytes <= 450 * 1024, `${Math.round(performance.transferBytes / 1024)} KB transfer`)
  assert.ok(performance.requestCount <= 28, `${performance.requestCount} requests: ${performance.names}`)
  if (typeof performance.lcp === 'number') {
    assert.ok(performance.lcp < 2500, `LCP ${Math.round(performance.lcp)} ms`)
  }
})

group('Responsive layout and images')
for (const [name, width, height] of [
  ['desktop', 1440, 1000],
  ['tablet', 768, 1024],
  ['mobile', 390, 844],
  ['small', 320, 740],
]) {
  await check(`${name} layout has no horizontal page overflow and all photos load`, async () => {
    await page.setViewportSize({ width, height })
    await open(page)
    await primeImages(page)
    const layout = await page.evaluate(async () => {
      const imageSources = [...document.images]
        .filter((image) => image.complete && image.naturalWidth > 0)
        .map((image) => image.currentSrc)
      const sourceWidths = []
      for (const src of [...new Set(imageSources)]) {
        const blob = await (await fetch(src)).blob()
        const bitmap = await createImageBitmap(blob)
        sourceWidths.push({ src, width: bitmap.width })
        bitmap.close()
      }
      return {
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        images: [...document.images].map((image) => ({
          src: image.getAttribute('src'),
          ok: image.complete && image.naturalWidth > 0,
        })),
        sourceWidths,
      }
    })
    assert.ok(layout.scrollWidth <= layout.clientWidth + 1, `page scrolls horizontally: ${layout.scrollWidth} > ${layout.clientWidth}`)
    assert.deepEqual(layout.images.filter((image) => !image.ok), [])
    assert.deepEqual(
      layout.sourceWidths.filter((image) => image.width < 400 && !/(logo|ribbon)-/.test(image.src)),
      []
    )
  })
}

await check('hero, gallery, packages and enquiry screenshots are captured at desktop and mobile', async () => {
  for (const [name, width, height, offset] of [
    ['desktop', 1440, 1000, 100],
    ['mobile', 390, 844, 88],
  ]) {
    await page.setViewportSize({ width, height })
    await open(page)
    await page.screenshot({ path: join(screenshots, `${name}-hero.png`) })
    await scrollToSection(page, '#gallery', offset)
    await page.waitForTimeout(150)
    await page.screenshot({ path: join(screenshots, `${name}-gallery.png`) })
    await scrollToSection(page, '#packages', offset)
    await page.waitForTimeout(150)
    await page.screenshot({ path: join(screenshots, `${name}-packages.png`) })
    await scrollToSection(page, '#enquiry', offset)
    await page.waitForTimeout(150)
    await page.screenshot({ path: join(screenshots, `${name}-enquiry.png`) })
  }
})

await check('preview success and failure states are captured for review', async () => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page, '?sim=success')
  await fillValid(page)
  await page.click('#enquiry-submit')
  await page.waitForSelector('.form-status.is-success')
  await waitForIdleSubmit(page)
  await page.locator('#form-status').scrollIntoViewIfNeeded()
  await page.waitForTimeout(120)
  await page.screenshot({ path: join(screenshots, 'mobile-preview-success.png') })

  await open(page, '?sim=reject')
  await fillValid(page)
  await page.fill('#venue', 'Keep this venue')
  await page.click('#enquiry-submit')
  await page.waitForSelector('.form-status.is-error')
  await waitForIdleSubmit(page)
  await page.locator('#form-status').scrollIntoViewIfNeeded()
  await page.waitForTimeout(120)
  await page.screenshot({ path: join(screenshots, 'mobile-preview-error.png') })
})

await check('a 304px spam widget cannot widen a 320px page', async () => {
  await page.setViewportSize({ width: 320, height: 740 })
  await open(page)
  await page.evaluate(() => {
    const wrap = document.querySelector('#captcha-wrap')
    const target = document.querySelector('#recaptcha')
    wrap.hidden = false
    const simulatedWidget = document.createElement('div')
    simulatedWidget.style.width = '304px'
    simulatedWidget.style.height = '78px'
    simulatedWidget.style.background = '#e7eeff'
    target.append(simulatedWidget)
  })
  const layout = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    wrapClientWidth: document.querySelector('#captcha-wrap').clientWidth,
    wrapScrollWidth: document.querySelector('#captcha-wrap').scrollWidth,
  }))
  assert.ok(layout.scrollWidth <= layout.clientWidth + 1, `${layout.scrollWidth} > ${layout.clientWidth}`)
  assert.ok(layout.wrapScrollWidth >= layout.wrapClientWidth)
})

await check('320px layout and the mobile disclosure work without page overflow', async () => {
  await page.setViewportSize({ width: 320, height: 740 })
  await open(page)
  assert.equal(await page.locator('.nav-toggle').isVisible(), true)
  assert.equal(await page.locator('.nav-details').getAttribute('open'), null)
  const headerLayout = await page.evaluate(() => {
    const rect = (selector) => {
      const box = document.querySelector(selector).getBoundingClientRect()
      return { left: box.left, right: box.right, top: box.top, bottom: box.bottom }
    }
    return {
      brand: rect('.brand'),
      cta: rect('.button--header'),
      toggle: rect('.nav-toggle'),
    }
  })
  assert.ok(
    headerLayout.toggle.left >= headerLayout.cta.right,
    `menu toggle ${headerLayout.toggle.left} is not right of Book now ${headerLayout.cta.right}`
  )
  assert.ok(
    headerLayout.cta.left >= headerLayout.brand.right,
    'Book now is not right of the brand'
  )
  assert.ok(
    Math.abs(headerLayout.toggle.top - headerLayout.cta.top) < 4,
    'menu toggle and Book now are not on the same row'
  )
  await page.locator('.nav-toggle').click()
  assert.notEqual(await page.locator('.nav-details').getAttribute('open'), null)
  assert.equal(await page.locator('.primary-nav a').count(), 7)
  assert.equal(await page.locator('.primary-nav a').first().isVisible(), true)
  await page.waitForTimeout(120)
  const layout = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    navVisible: getComputedStyle(document.querySelector('.primary-nav')).display !== 'none',
  }))
  assert.ok(layout.scrollWidth <= layout.clientWidth + 1, `${layout.scrollWidth} > ${layout.clientWidth}`)
  assert.equal(layout.navVisible, true)
  await page.screenshot({ path: join(screenshots, 'mobile-menu-open.png') })
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('.nav-details').getAttribute('open'), null)
  await page.screenshot({ path: join(screenshots, 'small-hero.png') })
})

await check('the mobile sticky enquiry bar shows after the hero, hides over the form and is absent without JS', async () => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page)
  const state = () => page.locator('#sticky-cta').evaluate((el) => ({
    visible: el.classList.contains('is-visible'),
    visibility: getComputedStyle(el).visibility,
  }))
  assert.equal((await state()).visibility, 'hidden', 'hidden over the hero')
  await page.locator('#services').scrollIntoViewIfNeeded()
  await page.evaluate(() => window.scrollTo(0, document.querySelector('#services').offsetTop + 200))
  await page.waitForTimeout(400)
  const mid = await state()
  assert.equal(mid.visible, true, 'visible after the hero')
  assert.equal(mid.visibility, 'visible')
  const box = await page.locator('#sticky-cta a').boundingBox()
  assert.ok(box.height >= 52, `sticky CTA ${box.height}px`)
  await page.evaluate(() => document.querySelector('#enquiry-section').scrollIntoView())
  await page.waitForTimeout(400)
  assert.equal((await state()).visible, false, 'hidden over the form')
  await page.screenshot({ path: join(screenshots, 'mobile-sticky-cta.png') })
  const noJsContext = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false })
  const noJsPage = await noJsContext.newPage()
  await noJsPage.goto(base, { waitUntil: 'networkidle' })
  await noJsPage.evaluate(() => window.scrollTo(0, 1500))
  assert.equal(await noJsPage.locator('#sticky-cta').isVisible(), false)
  await noJsContext.close()
})

await check('the active nav link is marked while its section is in view', async () => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await open(page)
  await page.evaluate(() => window.scrollTo(0, document.querySelector('#packages').offsetTop + 100))
  await page.waitForTimeout(400)
  const current = await page.locator('.primary-nav a[aria-current="true"]').evaluateAll((els) => els.map((el) => el.getAttribute('href')))
  assert.deepEqual(current, ['#packages'])
})

await check('with motion allowed, cards stay hidden until scrolled into view, then reveal once', async () => {
  const motionContext = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })
  const motionPage = await motionContext.newPage()
  await motionPage.goto(base, { waitUntil: 'networkidle' })
  assert.equal(await motionPage.evaluate(() => document.documentElement.classList.contains('js-motion')), true)
  const opacity = () => motionPage.locator('.package-row').first().evaluate((el) => Number(getComputedStyle(el).opacity))
  assert.equal(await opacity(), 0, 'package card hidden before it is reached')
  await motionPage.evaluate(() => document.querySelector('#packages').scrollIntoView({ behavior: 'instant' }))
  await motionPage.waitForTimeout(1500)
  assert.equal(await opacity(), 1, 'package card revealed')
  assert.equal(await motionPage.locator('.package-row.is-visible').count() >= 1, true)
  const hero = await motionPage.locator('.hero h1').evaluate((el) => Number(getComputedStyle(el).opacity))
  assert.equal(hero, 1, 'hero headline is visible after the load sequence')
  await motionContext.close()
})

await check('disclosures expand and collapse smoothly and settle in the right state', async () => {
  const motionContext = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })
  const motionPage = await motionContext.newPage()
  await motionPage.goto(base, { waitUntil: 'networkidle' })
  const row = motionPage.locator('.faq-list details').nth(1)
  const summary = row.locator('summary')
  await summary.scrollIntoViewIfNeeded()
  await motionPage.waitForTimeout(1200)
  const answerHeight = () => row.locator('.faq-answer').evaluate((el) => el.getBoundingClientRect().height)
  await summary.click()
  assert.notEqual(await row.getAttribute('open'), null, 'opens immediately')
  await motionPage.waitForTimeout(60)
  const mid = await answerHeight()
  await motionPage.waitForTimeout(500)
  const full = await answerHeight()
  assert.ok(mid < full - 2, `answer is still growing mid-animation (${mid} < ${full})`)
  await summary.click()
  await motionPage.waitForTimeout(120)
  assert.notEqual(await row.getAttribute('open'), null, 'stays open while closing')
  await motionPage.waitForTimeout(500)
  assert.equal(await row.getAttribute('open'), null, 'closed after the animation')
  await summary.click()
  await summary.click()
  await motionPage.waitForTimeout(700)
  assert.equal(await row.getAttribute('open'), null, 'rapid double toggle ends closed')
  await motionContext.close()
})

await check('reduced motion and no JS show every element immediately', async () => {
  const reducedContext = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const reducedPage = await reducedContext.newPage()
  await reducedPage.goto(base, { waitUntil: 'networkidle' })
  assert.equal(await reducedPage.evaluate(() => document.documentElement.classList.contains('js-motion')), false)
  assert.equal(await reducedPage.locator('[data-reveal]').count(), 0)
  await reducedContext.close()
  const noJsContext = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false })
  const noJsPage = await noJsContext.newPage()
  await noJsPage.goto(base, { waitUntil: 'networkidle' })
  const opacity = await noJsPage.locator('.service-card').first().evaluate((el) => Number(getComputedStyle(el).opacity))
  assert.equal(opacity, 1)
  await noJsContext.close()
})

await check('all nine packages are visible cards in a three-column grid on desktop', async () => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto(base, { waitUntil: 'networkidle' })
  const cards = await page.locator('.package-row').evaluateAll((els) =>
    els.map((el) => {
      const box = el.getBoundingClientRect()
      return { w: Math.round(box.width), left: Math.round(box.left), visible: box.width > 200 && box.height > 300 && getComputedStyle(el).visibility === 'visible' }
    })
  )
  assert.equal(cards.length, 9)
  assert.ok(cards.every((card) => card.visible))
  assert.equal(new Set(cards.map((card) => card.left)).size, 3, 'three columns')
  assert.equal(await page.locator('.package-ribbon').count(), 9)
  const badges = await page.locator('.package-badge').allInnerTexts()
  assert.deepEqual(badges, ['Basic', 'Most Popular', 'Best Value', 'Best Value', '360 experience', 'Best Value', 'Best Value', 'Best Value', 'Most Popular'])
})

await check('on mobile the package cards and gallery scroll in snap strips with a position indicator', async () => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(base, { waitUntil: 'networkidle' })
  for (const [id, metaId, total] of [['package-strip', 'package-meta', 9], ['gallery-strip', 'gallery-meta', 43]]) {
    const strip = await page.locator('#' + id).evaluate((el) => ({ overflow: getComputedStyle(el).overflowX, scroll: el.scrollWidth, client: el.clientWidth, snap: getComputedStyle(el).scrollSnapType }))
    assert.equal(strip.overflow, 'auto')
    assert.ok(strip.scroll > strip.client * 2, id + ' should scroll: ' + strip.scroll + ' vs ' + strip.client)
    assert.match(strip.snap, /x/)
    await page.locator('#' + metaId).scrollIntoViewIfNeeded()
    assert.equal(await page.locator('#' + metaId + ' .strip-count').innerText(), '1 / ' + total)
    await page.locator('#' + id).evaluate((el) => { el.scrollLeft = el.scrollWidth })
    await page.waitForTimeout(250)
    assert.equal(await page.locator('#' + metaId + ' .strip-count').innerText(), total + ' / ' + total)
  }
  const page2 = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }))
  assert.ok(page2.sw <= page2.cw + 1, 'page overflow ' + page2.sw + ' > ' + page2.cw)
})

await check('the desktop gallery shows 10 of 43 photos and View more reveals the rest', async () => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto(base, { waitUntil: 'networkidle' })
  const shown = () => page.locator('.gallery-tile').evaluateAll((els) => els.filter((el) => el.offsetParent !== null).length)
  assert.equal(await page.locator('.gallery-tile').count(), 43)
  assert.equal(await shown(), 10)
  assert.equal(await page.locator('#gallery-count').textContent(), 'Showing 10 of 43 photos')
  await page.locator('#gallery-toggle').scrollIntoViewIfNeeded()
  await page.locator('#gallery-toggle').click()
  assert.equal(await shown(), 43)
  assert.equal(await page.locator('#gallery-count').textContent(), 'Showing 43 of 43 photos')
  assert.equal(await page.locator('#gallery-toggle').getAttribute('aria-expanded'), 'true')
  await page.locator('#gallery-toggle').click()
  assert.equal(await shown(), 10)
})

await check('photos open in a lightbox that steps with the keyboard and returns focus', async () => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto(base, { waitUntil: 'networkidle' })
  await page.locator('.hero-print--booth .lightbox-link').click()
  const dialog = page.locator('dialog.lightbox')
  assert.equal(await dialog.evaluate((el) => el.open), true)
  assert.match(await page.locator('.lightbox-img').getAttribute('src'), /hero-booth-960\.webp$/)
  assert.equal(await page.locator('.lightbox-count').innerText(), '1 / 3')
  await page.keyboard.press('ArrowRight')
  assert.equal(await page.locator('.lightbox-count').innerText(), '2 / 3')
  await page.locator('.lightbox-prev').click()
  assert.equal(await page.locator('.lightbox-count').innerText(), '1 / 3')
  await page.keyboard.press('Escape')
  assert.equal(await dialog.evaluate((el) => el.open), false)
  assert.equal(await page.evaluate(() => document.activeElement.classList.contains('lightbox-link')), true)
  await page.locator('.gallery-tile').first().scrollIntoViewIfNeeded()
  await page.locator('.gallery-tile').first().click()
  assert.equal(await page.locator('.lightbox-count').innerText(), '1 / 43')
  await page.keyboard.press('ArrowLeft')
  assert.equal(await page.locator('.lightbox-count').innerText(), '43 / 43')
  await page.locator('.lightbox-close').click()
  assert.equal(await dialog.evaluate((el) => el.open), false)
})

await check('every button carries an icon', async () => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto(base, { waitUntil: 'networkidle' })
  const bare = await page.evaluate(() => {
    const open = (el) => el.getAttribute('aria-label') || el.textContent.trim()
    return [...document.querySelectorAll('.button, .package-action, button')]
      .filter((el) => !el.querySelector('svg') && !el.classList.contains('nav-toggle'))
      .map(open)
  })
  assert.deepEqual(bare, [])
})

await check('service cards share one height per row and Backdrops is a fourth service', async () => {
  for (const [width, columns] of [[1440, 4], [768, 2]]) {
    await page.setViewportSize({ width, height: 1000 })
    await page.goto(base, { waitUntil: 'networkidle' })
    const cards = await page.locator('.service-card').evaluateAll((els) =>
      els.map((el) => ({ h: Math.round(el.getBoundingClientRect().height), left: Math.round(el.getBoundingClientRect().left), top: Math.round(el.getBoundingClientRect().top) }))
    )
    assert.equal(cards.length, 4)
    assert.equal(new Set(cards.map((card) => card.left)).size, columns, `${columns} columns at ${width}px`)
    const rows = {}
    for (const card of cards) (rows[card.top] ||= []).push(card.h)
    for (const heights of Object.values(rows)) {
      assert.ok(Math.max(...heights) - Math.min(...heights) <= 1, `row heights differ at ${width}px: ${heights}`)
    }
  }
  assert.match(await page.locator('#service-backdrops h3').innerText(), /Backdrops/)
})

await check('the Backdrops enquiry button pre-selects the service in the form', async () => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto(base, { waitUntil: 'networkidle' })
  await page.locator('#service-backdrops summary').click()
  await page.locator('#service-backdrops a[data-service="Backdrops"]').click()
  await page.waitForTimeout(150)
  assert.equal(await page.inputValue('#service'), 'Backdrops')
  assert.equal(await page.inputValue('#package'), '')
})

await check('card hover is a smooth transition rather than a jump', async () => {
  const motionContext = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })
  const motionPage = await motionContext.newPage()
  await motionPage.goto(base, { waitUntil: 'networkidle' })
  for (const selector of ['.service-card', '.package-row']) {
    await motionPage.locator(selector).first().scrollIntoViewIfNeeded()
    await motionPage.mouse.move(0, 0)
    await motionPage.waitForTimeout(1400)
    const card = motionPage.locator(selector).first()
    const y = () => card.evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m42)
    assert.equal(await y(), 0, selector + ' rests flat')
    await card.hover()
    await motionPage.waitForTimeout(90)
    const mid = await y()
    await motionPage.waitForTimeout(600)
    const end = await y()
    assert.ok(end < -4, selector + ' lifts on hover: ' + end)
    assert.ok(mid < 0 && mid > end + 0.5, selector + ' is mid-transition after 90ms: ' + mid + ' vs ' + end)
  }
  await motionContext.close()
})

await check('the footer has a CTA band, grouped navigation and no overflow at 320px', async () => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto(base, { waitUntil: 'networkidle' })
  const info = await page.evaluate(() => ({
    band: !!document.querySelector('.footer-cta-band a[href="#enquiry"]'),
    groups: [...document.querySelectorAll('.footer-heading')].map((el) => el.textContent.trim()),
    explore: document.querySelectorAll('.footer-nav[aria-label="Footer"] a').length,
    services: document.querySelectorAll('.footer-nav[aria-label="Footer services"] a').length,
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
    smallTargets: [...document.querySelectorAll('.footer-nav a, .footer-top')].filter((el) => el.getBoundingClientRect().height < 40).length,
  }))
  assert.equal(info.band, true)
  assert.deepEqual(info.groups, ['Explore', 'Services', 'Get in touch'])
  assert.equal(info.explore, 7)
  assert.equal(info.services, 4)
  assert.equal(info.smallTargets, 0)
  assert.ok(info.sw <= info.cw + 1, `footer overflow ${info.sw} > ${info.cw}`)
})

await check('the mobile navigation remains usable with JavaScript disabled', async () => {
  const noJsContext = await browser.newContext({
    viewport: { width: 320, height: 740 },
    javaScriptEnabled: false,
  })
  const noJsPage = await noJsContext.newPage()
  await noJsPage.goto(base, { waitUntil: 'networkidle' })
  assert.equal(await noJsPage.locator('.nav-toggle').isVisible(), true)
  assert.equal(await noJsPage.locator('.primary-nav a').count(), 7)
  assert.equal(await noJsPage.locator('.primary-nav a').first().isVisible(), true)
  await noJsContext.close()
})

await check('200% text size at tablet width does not create horizontal page scrolling', async () => {
  await page.setViewportSize({ width: 768, height: 1024 })
  await open(page)
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '32px'
  })
  await page.waitForTimeout(150)
  const layout = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  assert.ok(layout.scrollWidth <= layout.clientWidth + 1, `${layout.scrollWidth} > ${layout.clientWidth}`)
  await page.evaluate(() => {
    document.documentElement.style.fontSize = ''
  })
})

group('Metadata and assets')
await check('the share image is 1200 by 630 and the preview robots file blocks crawling', async () => {
  await open(page)
  const dimensions = await page.evaluate(async () => {
    const image = new Image()
    image.src = 'assets/img/og-sydney-photobooth.jpg'
    await image.decode()
    return { width: image.naturalWidth, height: image.naturalHeight }
  })
  assert.deepEqual(dimensions, { width: 1200, height: 630 })
  const robots = await page.evaluate(() => fetch('robots.txt').then((response) => response.text()))
  assert.match(robots, /User-agent: \*/)
  assert.match(robots, /Disallow: \//)
})

await context.close()
await browser.close()

const failures = results.filter((result) => result.status === 'fail')
await writeFile(
  join(root, 'docs', 'verification', 'browser-results.json'),
  JSON.stringify(
    {
      ranAt: new Date().toISOString(),
      preview: base,
      browser: `Chromium ${browserVersion} (Playwright)`,
      total: results.length,
      passed: results.length - failures.length,
      failed: failures.length,
      results,
    },
    null,
    2
  )
)

console.log(`\n${results.length - failures.length}/${results.length} checks passed.`)
if (failures.length) {
  console.log('Failures:')
  for (const failure of failures) console.log(`- ${failure.name}: ${failure.error}`)
  process.exitCode = 1
}
