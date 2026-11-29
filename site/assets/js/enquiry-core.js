/**
 * Enquiry data and pure validation/send helpers.
 *
 * This module has no DOM dependencies so it can be unit tested with Node's
 * built-in test runner. The browser controller lives in enquiry.js.
 */

export const SERVICES = ['Premium Photobooth', 'Roaming Photobooth', '360 Video Booth', 'Backdrops']

/** The $130 roving photographer add-on is approved for this service only. */
export const ROVING_SERVICE = 'Roaming Photobooth'

export const PACKAGES = [
  { name: 'The Two-Hour Photo Booth', service: 'Premium Photobooth' },
  { name: 'The Three-Hour Photo Booth', service: 'Premium Photobooth' },
  { name: 'The Four Hours Photobooth', service: 'Premium Photobooth' },
  { name: 'The Five Hours Photobooth', service: 'Premium Photobooth' },
  { name: 'The 360 Video Booth — 2 Hours', service: '360 Video Booth' },
  { name: 'The 360 Video Booth — 3 Hours', service: '360 Video Booth' },
  { name: 'The 360 Video Booth — 4 Hours', service: '360 Video Booth' },
  { name: 'The 360 Video Booth — 5 Hours', service: '360 Video Booth' },
  { name: 'Photographer W/ Instant Print', service: '' },
]

const NAME_MAX = 80
const EMAIL_MAX = 160
const VENUE_MAX = 120
const MESSAGE_MAX = 1200

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export class SendError extends Error {
  constructor(kind, message) {
    super(message)
    this.name = 'SendError'
    this.kind = kind
  }
}

export function packageService(packageName) {
  return PACKAGES.find((item) => item.name === packageName)?.service ?? ''
}

function clean(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function cleanMessage(value) {
  return clean(value).replace(/\r\n/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
}

const SYDNEY_TIME_ZONE = 'Australia/Sydney'
const LOCAL_PREVIEW_HOSTS = new Set(['localhost', '127.0.0.1', '0.0.0.0', '::1', '[::1]'])

/**
 * Return a calendar date (YYYY-MM-DD) in a named time zone. Date-only values
 * are deliberately never round-tripped through local noon or UTC midnight.
 */
export function dateInTimeZone(now, timeZone = SYDNEY_TIME_ZONE) {
  const parts = new Intl.DateTimeFormat('en-AU', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(now))
  const value = (type) => parts.find((part) => part.type === type)?.value ?? ''
  return `${value('year')}-${value('month')}-${value('day')}`
}

export function sydneyTodayIso(now = new Date()) {
  return dateInTimeZone(now, SYDNEY_TIME_ZONE)
}

export function isCalendarDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (month < 1 || month > 12 || day < 1) return false
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  return day <= days[month - 1]
}

/**
 * Simulation is only for the documented local preview. A public host with
 * incomplete EmailJS settings must fail closed rather than accept details.
 */
export function isLocalPreviewLocation({ hostname = '', protocol = '' } = {}) {
  if (protocol === 'file:') return true
  const host = String(hostname).toLowerCase()
  return LOCAL_PREVIEW_HOSTS.has(host) || host.endsWith('.localhost')
}

export function captchaSizeForWidth(width) {
  return Number(width) <= 420 ? 'compact' : 'normal'
}

/**
 * Validate the visible form contract. Returns the cleaned values and errors
 * keyed by field. A non-empty errors object means nothing may be sent.
 */
export function validateEnquiry(
  input,
  {
    requireCaptcha = false,
    captchaToken = '',
    today = new Date(),
    services = SERVICES,
    packages = PACKAGES,
  } = {}
) {
  const values = {
    name: clean(input.name),
    email: clean(input.email),
    event_date: clean(input.event_date),
    venue: clean(input.venue),
    service: clean(input.service),
    package: clean(input.package),
    roving_photographer: clean(input.roving_photographer),
    message: cleanMessage(input.message),
  }
  const errors = {}

  if (!values.name) {
    errors.name = 'Enter your name.'
  } else if (values.name.length > NAME_MAX) {
    errors.name = `Keep your name to ${NAME_MAX} characters or fewer.`
  }

  if (!values.email) {
    errors.email = 'Enter your email address.'
  } else if (values.email.length > EMAIL_MAX || !EMAIL_PATTERN.test(values.email)) {
    errors.email = 'Enter a valid email address, for example name@example.com.'
  }

  if (values.event_date) {
    if (!isCalendarDate(values.event_date)) {
      errors.event_date = 'Choose a valid date.'
    } else if (values.event_date < sydneyTodayIso(today)) {
      errors.event_date = 'Choose today or a future date.'
    }
  }

  if (values.venue.length > VENUE_MAX) {
    errors.venue = `Keep the venue or suburb to ${VENUE_MAX} characters or fewer.`
  }

  if (values.service && !services.includes(values.service)) {
    errors.service = 'Choose a service from the list.'
  }

  if (values.package && !packages.some((item) => item.name === values.package)) {
    errors.package = 'Choose a package from the list.'
  }

  if (!errors.package && values.package && values.service) {
    const expectedService = packageService(values.package)
    if (expectedService && expectedService !== values.service) {
      errors.service = 'Choose a package that matches the service.'
    }
  }

  if (values.roving_photographer && !['Yes', 'No'].includes(values.roving_photographer)) {
    errors.roving_photographer = 'Choose Yes or No.'
  } else if (values.roving_photographer && values.service !== ROVING_SERVICE) {
    errors.roving_photographer =
      'The roving photographer add-on is only available with the Roaming Photobooth.'
  }

  if (values.message.length > MESSAGE_MAX) {
    errors.message = `Keep your message to ${MESSAGE_MAX} characters or fewer.`
  }

  if (requireCaptcha && !captchaToken) {
    errors.captcha = 'Complete the spam check before sending.'
  }

  return { ok: Object.keys(errors).length === 0, values, errors }
}

/**
 * Only the fields the Sydney EmailJS template expects. Double-bracket EmailJS
 * variables ({{name}}, {{message}}, ...) are HTML-escaped by EmailJS, so the
 * template must not use triple brackets for visitor input.
 */
export function buildTemplateParams(values, captchaToken) {
  const rovingAnswer =
    values.service === ROVING_SERVICE && ['Yes', 'No'].includes(values.roving_photographer)
      ? values.roving_photographer
      : 'Not answered'

  return {
    name: values.name,
    email: values.email,
    event_date: values.event_date || 'Not provided',
    venue: values.venue || 'Not provided',
    service: values.service || 'Not sure yet',
    package: values.package || 'Not sure yet',
    roving_photographer: rovingAnswer,
    message: values.message || 'No message provided.',
    'g-recaptcha-response': captchaToken || '',
  }
}

/**
 * EmailJS REST sender with a hard timeout. The payload is never logged.
 */
export function createEmailJsSender(
  config,
  { fetchImpl = globalThis.fetch, timeoutMs = 15000 } = {}
) {
  async function send(params) {
    if (!config.serviceId || !config.templateId || !config.publicKey) {
      throw new SendError('unconfigured', 'EmailJS is not configured.')
    }

    const controller = new AbortController()
    let timedOut = false
    const timer = setTimeout(() => {
      timedOut = true
      controller.abort()
    }, timeoutMs)
    let response

    try {
      response = await fetchImpl('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          service_id: config.serviceId,
          template_id: config.templateId,
          user_id: config.publicKey,
          template_params: params,
        }),
      })
    } catch {
      if (timedOut || controller.signal.aborted) {
        throw new SendError('timeout', 'The enquiry service did not respond in time.')
      }
      throw new SendError('network', 'The enquiry service could not be reached.')
    } finally {
      clearTimeout(timer)
    }

    if (!response || !response.ok) {
      throw new SendError('rejected', 'The enquiry service did not accept the request.')
    }

    return { status: response.status }
  }

  return { send }
}

/**
 * Deterministic local sender used in preview and verification. It never
 * performs a network request and keeps a request count so a test can prove a
 * double submit produces one in-flight request.
 */
export function createSimulatedSender(outcome = 'success', { delayMs = 450 } = {}) {
  let requestCount = 0
  let activeOutcome = outcome

  async function send() {
    requestCount += 1
    const delay = activeOutcome === 'slow' ? Math.max(delayMs, 1200) : delayMs
    await new Promise((resolve) => setTimeout(resolve, delay))

    if (activeOutcome === 'reject') {
      throw new SendError('rejected', 'Simulated rejection.')
    }
    if (activeOutcome === 'timeout') {
      throw new SendError('timeout', 'Simulated timeout.')
    }
    if (activeOutcome === 'network') {
      throw new SendError('network', 'Simulated network failure.')
    }
    return { status: 200 }
  }

  return {
    send,
    getRequestCount: () => requestCount,
    setOutcome: (nextOutcome) => {
      activeOutcome = nextOutcome
    },
  }
}
