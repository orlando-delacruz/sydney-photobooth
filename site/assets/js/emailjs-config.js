/**
 * Public EmailJS configuration.
 *
 * Only browser-safe IDs belong here: service ID, template ID, public key and
 * the reCAPTCHA v2 site key. Never add an EmailJS private key, SMTP password,
 * CAPTCHA secret or inbox password to this file.
 *
 * The Sydney public settings are configured below. The EmailJS template must
 * still have reCAPTCHA v2 enabled with the matching secret key before the
 * approved live test.
 */
export const EMAILJS = {
  serviceId: 'service_qtebtga',
  templateId: 'template_pkexl8s',
  publicKey: '4aML82bg9JkrVUP1d',
  recaptchaSiteKey: '6LeDGTsuAAAAAE8EGHmjrWJbSEfhrSs4LaCCu0nM',
  liveSending: true,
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
