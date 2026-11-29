import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  PREVIEW_EMAILJS_MODULE,
  PREVIEW_ROBOTS,
  buildPreviewHtml,
} from '../scripts/build-preview.mjs'

const html = readFileSync(join(process.cwd(), 'site', 'index.html'), 'utf8')
const preview = buildPreviewHtml(html)

test('the production page remains indexable', () => {
  assert.match(html, /<meta name="robots" content="index, follow" \/>/)
})

test('the local preview build is noindex and marked as non-production', () => {
  assert.match(preview, /<meta name="robots" content="noindex, nofollow, noarchive" \/>/)
  assert.doesNotMatch(preview, /content="index, follow"/)
  assert.match(preview, /data-preview="true"/)
  assert.match(preview, /Local preview build - not for publication/)
  assert.match(preview, /rel="canonical"/)
})

test('the preview robots file disallows all crawling', () => {
  assert.match(PREVIEW_ROBOTS, /User-agent: \*/)
  assert.match(PREVIEW_ROBOTS, /Disallow: \//)
})

test('the preview build cannot use live EmailJS settings', () => {
  assert.match(PREVIEW_EMAILJS_MODULE, /liveSending:\s*false/)
  assert.match(PREVIEW_EMAILJS_MODULE, /isLiveEmailJsConfigured[\s\S]*return false/)
  assert.doesNotMatch(PREVIEW_EMAILJS_MODULE, /serviceId:\s*['"][^'"]+/)
})

test('documented preview commands bind to loopback only', () => {
  const pkg = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8'))
  assert.match(pkg.scripts.serve, /--bind 127\.0\.0\.1/)
  const readme = readFileSync(join(process.cwd(), 'README.md'), 'utf8')
  assert.match(readme, /http\.server 4173 --bind 127\.0\.0\.1 --directory preview/)
})
