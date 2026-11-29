import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { validateLiveConfig } from '../scripts/check-live-config.mjs'

const root = process.cwd()
const read = (path) => readFileSync(join(root, path), 'utf8')

test('the hosting example revalidates mutable JavaScript', () => {
  const htaccess = read('deploy/htaccess.example')
  assert.doesNotMatch(htaccess, /application\/javascript[^\n]*1 month/i)
  assert.match(htaccess, /application\/javascript[^\n]*0 seconds/i)
  assert.match(htaccess, /<FilesMatch "\\\.js\$">/)
  assert.match(htaccess, /Cache-Control "no-cache, must-revalidate"/)
})

test('the staging example sends noindex and disallows crawling', () => {
  assert.match(read('deploy/htaccess-preview.example'), /X-Robots-Tag "noindex, nofollow, noarchive"/)
  assert.match(read('deploy/robots-preview.txt'), /Disallow: \//)
})

test('the deployment gate rejects disabled or incomplete EmailJS configuration', () => {
  const complete = {
    serviceId: 'service_test',
    templateId: 'template_test',
    publicKey: 'public_test',
    recaptchaSiteKey: 'site_test',
    liveSending: true,
  }
  assert.equal(validateLiveConfig(complete).ok, true)
  assert.equal(validateLiveConfig({ ...complete, liveSending: false }).ok, false)
  for (const key of ['serviceId', 'templateId', 'publicKey', 'recaptchaSiteKey']) {
    assert.equal(validateLiveConfig({ ...complete, [key]: '' }).ok, false, key)
  }
})

test('the workflow verifies the live EmailJS configuration before uploading', () => {
  const workflow = read('.github/workflows/deploy.yml')
  const gate = workflow.indexOf('check-live-config.mjs')
  const upload = workflow.indexOf('lftp -c')
  assert.ok(gate > 0, 'missing live configuration gate')
  assert.ok(upload > gate, 'upload must run after the configuration gate')
})
