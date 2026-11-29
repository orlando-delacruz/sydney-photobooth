/**
 * Public EmailJS configuration.
 *
 * Only browser-safe IDs belong here: service ID, template ID, public key and
 * the reCAPTCHA v2 site key. Never add an EmailJS private key, SMTP password,
 * CAPTCHA secret or inbox password to this file.
 *
 * The Sydney EmailJS service, template and inbox are not confirmed yet, so
 * liveSending stays false and the form uses its simulated sender. Do not reuse
 * the older websites' service, template or inbox as a fallback.
 *
 * To enable live sending after the Sydney account, template, recipient and
 * reCAPTCHA key are confirmed and production is approved:
 *   1. Fill all four public values below.
 *   2. Set liveSending to true.
 *   3. Run the live verification in docs/VERIFICATION.md.
 */
export const EMAILJS = {
  serviceId: '',
  templateId: '',
  publicKey: '',
  recaptchaSiteKey: '',
  liveSending: false,
}

export function isLiveEmailJsConfigured(config = EMAILJS) {
  return Boolean(
    config.liveSending &&
      config.serviceId &&
      config.templateId &&
      config.publicKey &&
      config.recaptchaSiteKey
  )
}
