/**
 * Deployment gate: refuse to upload a production build whose enquiry form is
 * disabled or missing public EmailJS/reCAPTCHA settings.
 *
 * Run: node scripts/check-live-config.mjs
 * Optional: EMAILJS_CONFIG_PATH=path/to/config.mjs node scripts/check-live-config.mjs
 */
import { resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const CONFIG_KEYS = ['serviceId', 'templateId', 'publicKey', 'recaptchaSiteKey']

export function validateLiveConfig(config = {}) {
  if (config.liveSending !== true) {
    return { ok: false, message: 'liveSending must be true.' }
  }

  const missing = CONFIG_KEYS.filter((key) => !String(config[key] ?? '').trim())
  if (missing.length) {
    return { ok: false, message: `Missing public setting(s): ${missing.join(', ')}.` }
  }

  return { ok: true, message: 'Live EmailJS and reCAPTCHA settings are present.' }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const configPath = process.env.EMAILJS_CONFIG_PATH
    ? resolve(process.env.EMAILJS_CONFIG_PATH)
    : fileURLToPath(new URL('../site/assets/js/emailjs-config.js', import.meta.url))

  try {
    const { EMAILJS } = await import(`${pathToFileURL(configPath).href}?deploy=${Date.now()}`)
    const result = validateLiveConfig(EMAILJS)

    if (!result.ok) {
      console.error('Deployment stopped: live enquiries are not configured.')
      console.error(result.message)
      console.error('Fill site/assets/js/emailjs-config.js and set liveSending to true before deploying.')
      process.exit(1)
    }

    console.log(result.message)
  } catch (error) {
    console.error('Deployment stopped: could not read the EmailJS configuration.')
    console.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  }
}
