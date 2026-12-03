import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const site = join(process.cwd(), 'site')
const html = readFileSync(join(site, 'index.html'), 'utf8')
const sitemap = readFileSync(join(site, 'sitemap.xml'), 'utf8')

function graph() {
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)
  assert.ok(match, 'JSON-LD block is missing')
  return JSON.parse(match[1])['@graph']
}

function assertWellFormedXml(xml) {
  const tokens = xml.replace(/<\?xml[\s\S]*?\?>/, '').match(/<[^>]+>|[^<]+/g) || []
  const stack = []
  for (const token of tokens) {
    if (token.startsWith('</')) {
      const name = token.slice(2, -1).trim()
      assert.equal(stack.pop(), name, `mismatched closing tag ${name}`)
    } else if (token.startsWith('<')) {
      const selfClosing = token.endsWith('/>')
      const name = token.slice(1, selfClosing ? -2 : -1).trim().split(/\s+/)[0]
      if (!selfClosing) stack.push(name)
    }
  }
  assert.deepEqual(stack, [], 'unclosed XML tags')
}

test('the search title describes the Sydney booth, 360 and backdrop services', () => {
  const title = /<title>([^<]+)<\/title>/.exec(html)?.[1]
  assert.ok(title, 'search title is missing')
  assert.match(title, /Sydney.*photo booth hire/i)
  assert.match(title, /360.*backdrops/i)
})

test('the meta description fits a typical search snippet', () => {
  const match = html.match(/<meta\s+name="description"\s+content="([^"]*)"/)
  assert.ok(match, 'meta description is missing')
  const description = match[1]
  assert.ok(
    description.length >= 150 && description.length <= 160,
    `description length is ${description.length}`
  )
  assert.match(description, /Sydney/i)
  assert.match(description, /Blacktown/i)
  assert.match(description, /photo booth/i)
  assert.match(description, /360/i)
  assert.match(description, /backdrop/i)
  assert.match(description, /enquir/i)
})

test('structured data describes the local business and all three services', () => {
  const nodes = graph()
  const business = nodes.find((node) => node['@type'] === 'LocalBusiness')
  assert.ok(business, 'LocalBusiness node is missing')
  assert.equal(business['@id'], 'https://photoboothsydneyhire.com.au/#business')
  assert.equal(business.areaServed.name, 'Sydney')
  assert.equal(business.priceRange, '$300-$750')
  assert.match(business.logo, /logo-640\.webp$/)
  assert.equal(business.makesOffer.length, 9)

  const backdrops = business.makesOffer.find((offer) => offer.name === 'Backdrops')
  assert.ok(backdrops, 'Backdrops offer is missing')
  assert.equal(backdrops['@type'], 'AggregateOffer')
  assert.equal(backdrops.lowPrice, '450')
  assert.equal(backdrops.priceCurrency, 'AUD')

  const offers = business.makesOffer.filter((offer) => offer['@type'] === 'Offer')
  assert.deepEqual(
    offers.map((offer) => offer.price),
    ['350', '450', '550', '650', '300', '450', '600', '750']
  )

  const faq = nodes.find((node) => node['@type'] === 'FAQPage')
  assert.ok(faq, 'FAQPage node is missing')
  assert.equal(faq.mainEntity.length, 7)
  const faqSection = html.split('id="faq"')[1].split('id="enquiry-section"')[0]
  assert.equal((faqSection.match(/<details\b/g) || []).length, 7)
  for (const question of faq.mainEntity) {
    assert.ok(faqSection.includes(question.name), `visible FAQ is missing: ${question.name}`)
  }
})

test('the travel FAQ gives Blacktown and Sydney visitors the same quote guidance in visible and structured content', () => {
  const question = /<summary>([^<]*Blacktown[^<]*)<\/summary>\s*<div class="faq-answer">\s*<p>([^<]+)<\/p>/i.exec(html)
  assert.ok(question, 'visible Blacktown travel FAQ is missing')
  const [, heading, answer] = question
  const visibleAnswer = answer.replace(/\s+/g, ' ').trim()
  assert.match(heading, /Sydney/i)
  assert.match(visibleAnswer, /venue or suburb/i)
  assert.match(visibleAnswer, /confirm availability and any travel fee/i)

  const faq = graph().find((node) => node['@type'] === 'FAQPage')
  const entry = faq.mainEntity.find((item) => item.name === heading)
  assert.equal(entry?.acceptedAnswer.text, visibleAnswer)
})

test('the sitemap is well-formed and exposes a lastmod without ignored hints', () => {
  assertWellFormedXml(sitemap)
  assert.match(sitemap, /^<\?xml version="1\.0" encoding="UTF-8"\?>/)
  assert.equal((sitemap.match(/<url>/g) || []).length, 1)
  assert.equal((sitemap.match(/<\/url>/g) || []).length, 1)

  const loc = sitemap.match(/<loc>([^<]+)<\/loc>/)
  assert.ok(loc, 'sitemap loc is missing')
  assert.equal(loc[1], 'https://photoboothsydneyhire.com.au/')

  const lastmod = sitemap.match(/<lastmod>([^<]+)<\/lastmod>/)
  assert.ok(lastmod, 'sitemap lastmod is missing')
  assert.match(lastmod[1], /^\d{4}-\d{2}-\d{2}$/)
  assert.ok(!Number.isNaN(Date.parse(lastmod[1])), 'sitemap lastmod is not a date')
  assert.doesNotMatch(sitemap, /<changefreq>|<priority>/)
})
