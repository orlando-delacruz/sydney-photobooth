import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { PACKAGES as CORE_PACKAGES } from '../site/assets/js/enquiry-core.js'

const site = join(process.cwd(), 'site')
const html = readFileSync(join(site, 'index.html'), 'utf8')

const visible = html
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/&[a-z]+;/g, ' ')
  .replace(/\s+/g, ' ')

const EXPECTED_PACKAGES = [
  ['The Two-Hour Photo Booth', '2 hours', '$350', 'total', false],
  ['The Three-Hour Photo Booth', '3 hours', '$450', 'total', false],
  ['The Four Hours Photobooth', '4 hours', '$550', 'total', false],
  ['The Five Hours Photobooth', '5 hours', '$650', 'total', false],
  ['The 360 Video Booth — 2 Hours', '2 hours', '$300', 'total', false],
  ['The 360 Video Booth — 3 Hours', '3 hours', '$450', 'total', false],
  ['The 360 Video Booth — 4 Hours', '4 hours', '$600', 'total', false],
  ['The 360 Video Booth — 5 Hours', '5 hours', '$750', 'total', false],
  ['Backdrop Styling', null, '$450', null, true],
]

test('the first process step is labelled Book Now', () => {
  assert.match(html, /<h3>1\. Book Now<\/h3>/)
})

test('the page has one H1 and the required section landmarks', () => {
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1)
  for (const id of ['home', 'services', 'packages', 'gallery', 'how-it-works', 'faq', 'enquiry']) {
    assert.match(html, new RegExp(`id="${id}"`), `missing #${id}`)
  }
  assert.doesNotMatch(html, /class="eyebrow"/)
  assert.doesNotMatch(html, /group-number/)
})

test('three services appear with distinct names', () => {
  for (const name of ['Premium Photobooth', '360 Video Booth', 'Backdrops']) {
    assert.match(visible, new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
  }
  assert.doesNotMatch(visible, /roaming|photographer/i)
})

test('nine package rows match the catalogue', () => {
  const articles = [...html.matchAll(/<article class="package-row[^"]*"[\s\S]*?<\/article>/g)].map(
    (match) => match[0]
  )
  assert.equal(articles.length, 9)

  const rows = articles.map((block) => {
    const name = block.match(/<h3>([^<]+)<\/h3>/)?.[1].trim()
    const duration =
      block.match(/<p class="package-duration"><span>Duration<\/span>([^<]+)<\/p>/)?.[1].trim() ?? null
    const priceBlock = block.match(/<p class="package-price">([\s\S]*?)<\/p>/)?.[1] ?? ''
    const from = /<small>From<\/small>/.test(priceBlock)
    const price = priceBlock.match(/<span>([^<]+)<\/span>/)?.[1].trim()
    const text = priceBlock.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
    const unit = from ? null : text.replace(price, '').trim() || null
    return [name, duration, price, unit, from]
  })

  assert.deepEqual(rows, EXPECTED_PACKAGES)
})

test('every package action carries the exact package name and its service', () => {
  const actions = [...html.matchAll(/<a class="package-action"[^>]*data-package="([^"]+)"(?: data-service="([^"]*)")?[^>]*>/g)]
  assert.equal(actions.length, 9)
  const names = actions.map((match) => match[1])
  assert.deepEqual(names, EXPECTED_PACKAGES.map(([name]) => name))
  assert.equal(actions.filter((match) => match[2]).length, 9)
})

test('form package options match the catalogue exactly', () => {
  const options = [...html.matchAll(/<option value="([^"]+)">/g)].map((match) => match[1])
  for (const [name] of EXPECTED_PACKAGES) {
    assert.ok(options.includes(name), `missing form option: ${name}`)
  }
  assert.deepEqual(
    CORE_PACKAGES.map((item) => item.name),
    EXPECTED_PACKAGES.map(([name]) => name)
  )
})

function chunk(startId, endId) {
  const start = html.indexOf(`id="${startId}"`)
  const end = endId ? html.indexOf(`id="${endId}"`) : html.length
  assert.ok(start !== -1 && end !== -1 && end > start, `missing chunk ${startId}`)
  return html.slice(start, end)
}

function inclusionItems(source, className) {
  const match = source.match(new RegExp(`<ul class="${className}">([\\s\\S]*?)</ul>`))
  assert.ok(match, `missing inclusion list ${className}`)
  return [...match[1].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((item) =>
    item[1].replace(/&amp;/g, '&').trim()
  )
}

test('package inclusion groups keep booth, 360 and backdrop features distinct', () => {
  const booth = inclusionItems(chunk('packages-booth', 'packages-360'), 'check-list check-list--grid')
  const threeSixty = inclusionItems(chunk('packages-360', 'packages-backdrops'), 'check-list check-list--grid')
  const backdrops = inclusionItems(chunk('packages-backdrops', null), 'check-list check-list--grid')

  assert.deepEqual(booth, [
    'Professional setup and styling',
    'Studio-quality photos with custom templates',
    'Personalised event branding and photo layouts',
    'Luxury backdrops and fun props',
    'Instant photo printing and digital sharing',
    'Unlimited photo sessions',
    'Red carpet and gold bollard setup',
    'Professional setup and pack-down',
    'Public liability insured',
  ])
  assert.deepEqual(threeSixty, [
    '360 slow-motion video capture',
    'Personalised video overlays and event branding',
    'Fun props and guest interaction',
    'Instant digital sharing via QR code',
    'Professional lighting for premium videos',
    'Red carpet and gold bollard setup',
    'Professional setup and pack-down',
    'Public liability insured',
  ])
  assert.deepEqual(backdrops, [
    'Custom theme and colour palette',
    'Balloon garlands and arches',
    'Personalised names, numbers and signage',
    'Delivery, setup and pack-down',
  ])
  assert.ok(booth.includes('Instant photo printing and digital sharing'))
  assert.ok(!booth.includes('360 slow-motion video capture'))
  assert.ok(!threeSixty.includes('Instant photo printing and digital sharing'))
  assert.ok(!backdrops.includes('360 slow-motion video capture'))
})

test('service inclusion lists remain distinct', () => {
  const premium = inclusionItems(chunk('service-premium', 'service-360'), 'check-list')
  const threeSixty = inclusionItems(chunk('service-360', 'service-backdrops'), 'check-list')
  const backdrops = inclusionItems(chunk('service-backdrops', null), 'check-list')

  assert.equal(premium.length, 8)
  assert.equal(threeSixty.length, 7)
  assert.ok(premium.includes('Instant photo printing and digital sharing'))
  assert.ok(threeSixty.includes('Instant digital sharing via QR code'))
  assert.ok(!threeSixty.includes('Instant photo printing and digital sharing'))
  assert.ok(backdrops.includes('Delivery, setup and pack-down'))
})

test('section links all resolve to page IDs', () => {
  const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map((match) => match[1]))
  const links = [...html.matchAll(/href="#([^"]*)"/g)].map((match) => match[1]).filter(Boolean)
  for (const link of links) {
    assert.ok(ids.has(link), `broken section link: #${link}`)
  }
})

test('local images and asset references exist', () => {
  const refs = new Set()
  for (const match of html.matchAll(/(?:src|href)="((?!https?:|#|mailto:|tel:)[^"]+)"/g)) {
    refs.add(match[1])
  }
  for (const match of html.matchAll(/(?:srcset|imagesrcset)="([^"]+)"/g)) {
    for (const candidate of match[1].split(',')) {
      const url = candidate.trim().split(/\s+/)[0]
      if (url && !url.startsWith('http')) refs.add(url)
    }
  }
  for (const ref of refs) {
    assert.ok(existsSync(join(site, ref)), `missing asset: ${ref}`)
  }
})

test('all raster images have dimensions, lazy-loading below the fold and useful alt text', () => {
  const images = [...html.matchAll(/<img\b[^>]*>/g)].map((match) => match[0])
  assert.equal(images.length, 17)
  for (const image of images) {
    assert.match(image, /alt="[^"]+"/)
    assert.match(image, /width="\d+"/)
    assert.match(image, /height="\d+"/)
    assert.doesNotMatch(image, /alt="(?:image|photo|picture)"/i)
  }
  assert.ok(images.filter((image) => /loading="lazy"/.test(image)).length >= 9)
})

test('the production robots file and sitemap point at the Sydney domain', () => {
  const robots = readFileSync(join(site, 'robots.txt'), 'utf8')
  const sitemap = readFileSync(join(site, 'sitemap.xml'), 'utf8')
  assert.match(robots, /Allow: \//)
  assert.match(robots, /Sitemap: https:\/\/photoboothsydneyhire\.com\.au\/sitemap\.xml/)
  assert.match(sitemap, /<loc>https:\/\/photoboothsydneyhire\.com\.au\/<\/loc>/)
})

test('metadata identifies Sydney and the intended domain', () => {
  assert.match(html, /<title>[^<]*Sydney[^<]*<\/title>/)
  assert.match(html, /<meta\s+name="description"\s+content="[^"]*Sydney[^"]*"/i)
  assert.match(html, /<meta\s+name="twitter:description"\s+content="[^"]*backdrop styling[^"]*"/i)
  assert.match(html, /<meta name="robots" content="index, follow" \/>/)
  assert.match(html, /rel="canonical" href="https:\/\/photoboothsydneyhire\.com\.au\/"/)
  assert.match(html, /property="og:image" content="https:\/\/photoboothsydneyhire\.com\.au\/assets\/img\/og-sydney-photobooth-2026\.jpg"/)
})

test('the package introduction scopes setup to booth and 360 packages', () => {
  assert.doesNotMatch(visible, /every package includes setup, styling and pack-down/i)
  assert.match(visible, /Photo booth and 360 packages include setup, styling and pack-down/i)
})

test('no older-brand, Melbourne or unverified contact claims are published', () => {
  const forbidden = [
    /Melbourne/i,
    /Victoria/i,
    /Shot and Prints/i,
    /Instagram/i,
    /Facebook/i,
    /Google review/i,
    /testimonial/i,
    /ABN/i,
    /deposit/i,
    /cancellation/i,
    /refund/i,
    /\b04\d{2}[\s-]?\d{3}[\s-]?\d{3}\b/,
    /\+61/,
  ]
  for (const pattern of forbidden) {
    assert.doesNotMatch(visible, pattern)
  }
  assert.equal((visible.match(/Sydney/g) || []).length >= 5, true)
})

test('the enquiry form uses the agreed field names and a non-URL submission method', () => {
  for (const name of ['name', 'email', 'event_date', 'venue', 'service', 'package', 'message']) {
    assert.match(html, new RegExp(`name="${name}"`))
  }
  assert.match(html, /<form id="enquiry-form"[^>]*method="post"[^>]*novalidate/)
  assert.match(html, /id="enquiry-submit"[^>]*disabled/)
  assert.match(html, /id="recaptcha"/)
})

test('live EmailJS and reCAPTCHA settings are configured', () => {
  const config = readFileSync(join(site, 'assets/js/emailjs-config.js'), 'utf8')
  assert.match(config, /serviceId: 'service_[^']+'/)
  assert.match(config, /templateId: 'template_[^']+'/)
  assert.match(config, /publicKey: '[^']+'/)
  assert.match(config, /recaptchaSiteKey: '6L[^']+'/)
  assert.match(config, /liveSending: true/)
})

test('publishable text files contain no Melbourne reference', () => {
  const queue = [site]
  while (queue.length) {
    const current = queue.pop()
    for (const entry of readdirSync(current)) {
      const full = join(current, entry)
      if (statSync(full).isDirectory()) {
        queue.push(full)
      } else if (/\.(html|css|js|txt|xml|json|svg)$/i.test(entry)) {
        assert.doesNotMatch(readFileSync(full, 'utf8'), /Melbourne/i, full)
      }
    }
  }
})

test('the mobile sticky enquiry bar links to the form and is hidden by default', () => {
  assert.match(html, /<div class="sticky-cta" id="sticky-cta">\s*<a class="button button--primary" href="#enquiry">/)
  const css = readFileSync(join(site, 'assets/css/styles.css'), 'utf8')
  assert.match(css, /\.sticky-cta\s*\{\s*display:\s*none;/)
  assert.match(css, /\.sticky-cta\s*\{[^}]*visibility:\s*hidden;/)
})

test('the warm brand tokens and serif heading font are in place', () => {
  const css = readFileSync(join(site, 'assets/css/styles.css'), 'utf8')
  assert.match(css, /--brand:\s*#c2410c/i)
  assert.match(css, /--brand-bright:\s*#f07a2e/i)
  assert.match(css, /font-family:\s*"Fraunces"/)
  assert.ok(existsSync(join(site, 'assets/fonts/fraunces-600-normal.woff2')))
  assert.ok(existsSync(join(site, 'assets/fonts/fraunces-600-italic.woff2')))
  assert.doesNotMatch(css, /--cobalt|--flame/)
})

test('the page shows no invented phone, email or social links', () => {
  assert.doesNotMatch(html, /href="(?:tel|mailto):/i)
  assert.doesNotMatch(html, /(?:instagram|facebook|tiktok|linkedin)\.com/i)
})

test('motion honours reduced-motion and never hides content without JS', () => {
  const css = readFileSync(join(site, 'assets/css/styles.css'), 'utf8')
  const js = readFileSync(join(site, 'assets/js/site.js'), 'utf8')
  assert.match(js, /prefers-reduced-motion: reduce/)
  assert.match(css, /@media \(prefers-reduced-motion: no-preference\)/)
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/)
  // Hidden reveal states must only exist behind the JS-added class.
  assert.doesNotMatch(css.replace(/\.js-motion \[data-reveal\][^{]*\{[^}]*\}/g, ''), /\[data-reveal\]\s*\{[^}]*opacity:\s*0/)
})

test('photos open in a lightbox and every button carries an icon', () => {
  const links = [...html.matchAll(/<a class="lightbox-link[^"]*" href="([^"]+)" data-lightbox="(hero|gallery)"/g)]
  assert.equal(links.length, 12)
  assert.equal(links.filter((link) => link[2] === 'hero').length, 3)
  assert.equal(links.filter((link) => link[2] === 'gallery').length, 9)
  for (const [, href] of links) assert.ok(existsSync(join(site, href)), `missing lightbox image ${href}`)
  assert.doesNotMatch(html, /package-details|package-card/)
  const controls = [...html.matchAll(/<(a|button|summary)\b[^>]*class="[^"]*\bbutton\b[^"]*"[^>]*>[\s\S]*?<\/\1>/g)]
  assert.ok(controls.length >= 10)
  for (const [control] of controls) assert.match(control, /<svg\b/, control.slice(0, 120))
  assert.equal((html.match(/<article class="package-row/g) || []).length, 9)
  const notFound = readFileSync(join(site, '404.html'), 'utf8')
  assert.match(notFound, /class="button[^"]*"[^>]*>[^<]*<svg/)
})

test('Backdrops is priced from $450 and the photographer offer is gone', () => {
  const backdrops = chunk('service-backdrops', null)
  assert.match(backdrops, /From \$450/)
  assert.doesNotMatch(visible, /roaming|photographer|roving|\$130/i)
  assert.doesNotMatch(html, /roving-field|roving_photographer/)
})

test('the documented EmailJS template no longer carries the photographer answer', () => {
  const template = readFileSync(join(process.cwd(), 'docs', 'EMAILJS-TEMPLATE.md'), 'utf8')
  assert.doesNotMatch(template, /roving_photographer/)
})

test('primary docs describe the current design and photo scope', () => {
  const frontend = readFileSync(join(process.cwd(), 'docs', 'FRONTEND.md'), 'utf8')
  const requirements = readFileSync(join(process.cwd(), 'docs', 'REQUIREMENTS.md'), 'utf8')
  const release = readFileSync(join(process.cwd(), 'docs', 'RELEASE-READINESS.md'), 'utf8')
  assert.match(frontend, /Warm Frame/)
  assert.match(requirements, /[Tt]hree services/)
  assert.match(release, /Backdrop Styling/)
  assert.match(release, /nine supplied images|nine client-supplied images|nine photos/)
})

test('the Backdrops service is offered on its card, in the footer and in the form', () => {
  assert.match(html, /id="service-backdrops"/)
  assert.match(html, /data-service="Backdrops"/)
  assert.match(html, /<option value="Backdrops">Backdrops<\/option>/)
  assert.match(html, /href="#service-backdrops"/)
  const footer = html.slice(html.indexOf('<footer'))
  assert.doesNotMatch(footer, /href="(?:tel|mailto):/i)
})

test('the footer review action links directly to the Sydney Google review form in the same tab', () => {
  const footer = html.slice(html.indexOf('<footer'))
  const reviewLinks = [...footer.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)]
    .filter(([, , content]) => /\bLeave a review on Google\b/.test(content))
  assert.equal(reviewLinks.length, 1)
  const [, attributes] = reviewLinks[0]
  assert.match(attributes, /\bhref="https:\/\/g\.page\/r\/CYmiDpE-q2KhEAI\/review"/)
  assert.doesNotMatch(attributes, /\btarget=/)
})
