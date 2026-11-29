/**
 * Build a local-only preview copy of site/.
 *
 * The production page stays indexable. This copy adds noindex metadata and a
 * disallow-all robots file, so an accidentally exposed preview is not a search
 * target. It does not grant approval to publish the unapproved event photos.
 *
 * Usage: node scripts/build-preview.mjs
 * Serve: python -m http.server 4173 --bind 127.0.0.1 --directory preview
 */
import { cp, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..')
const production = join(root, 'site')
const preview = join(root, 'preview')

export const PREVIEW_ROBOTS = 'User-agent: *\nDisallow: /\n'

/**
 * The preview must never carry live provider credentials, even if the
 * production config is filled in. The controller also checks data-preview.
 */
export const PREVIEW_EMAILJS_MODULE = `/**
 * Generated local preview configuration. EmailJS is disabled here so a
 * regenerated preview can only simulate while served from loopback.
 */
export const EMAILJS = {
  serviceId: '',
  templateId: '',
  publicKey: '',
  recaptchaSiteKey: '',
  liveSending: false,
}

export function isLiveEmailJsConfigured() {
  return false
}
`

export function buildPreviewHtml(html) {
  let output = html

  output = output.replace(
    '<meta name="robots" content="index, follow" />',
    '<meta name="robots" content="noindex, nofollow, noarchive" />'
  )
  output = output.replace('<html lang="en-AU">', '<html lang="en-AU" data-preview="true">')
  output = output.replace(
    '</head>',
    '    <meta name="generator" content="Local preview build - not for publication" />\n  </head>'
  )

  if (!output.includes('content="noindex, nofollow, noarchive"')) {
    throw new Error('Could not mark the preview page noindex.')
  }

  return output
}

export async function buildPreview() {
  await rm(preview, { recursive: true, force: true })
  await cp(production, preview, { recursive: true })

  const index = await readFile(join(preview, 'index.html'), 'utf8')
  await writeFile(join(preview, 'index.html'), buildPreviewHtml(index), 'utf8')
  await writeFile(
    join(preview, 'assets', 'js', 'emailjs-config.js'),
    PREVIEW_EMAILJS_MODULE,
    'utf8'
  )
  await writeFile(join(preview, 'robots.txt'), PREVIEW_ROBOTS, 'utf8')
  await rm(join(preview, 'sitemap.xml'), { force: true })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await buildPreview()
  console.log(`Built protected local preview in ${preview}`)
}
