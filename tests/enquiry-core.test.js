import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  PACKAGES,
  SERVICES,
  buildTemplateParams,
  captchaSizeForWidth,
  createEmailJsSender,
  createSimulatedSender,
  dateInTimeZone,
  isCalendarDate,
  isLocalPreviewLocation,
  packageService,
  sydneyTodayIso,
  validateEnquiry,
} from '../site/assets/js/enquiry-core.js'

const TODAY = new Date('2026-11-28T12:00:00')

function valid(overrides = {}) {
  return {
    name: 'Alex Example',
    email: 'alex@example.com',
    event_date: '2027-03-14',
    venue: 'Test venue',
    service: 'Premium Photobooth',
    package: 'The Three-Hour Photo Booth',
    message: 'A 40th birthday with 80 guests.',
    ...overrides,
  }
}

test('catalogue keeps four services and nine packages', () => {
  assert.deepEqual(SERVICES, ['Premium Photobooth', 'Roaming Photobooth', '360 Video Booth', 'Backdrops'])
  assert.equal(PACKAGES.length, 9)
  assert.equal(packageService('The 360 Video Booth — 2 Hours'), '360 Video Booth')
  assert.equal(packageService('Photographer W/ Instant Print'), '')
})

test('valid enquiry passes and trims text', () => {
  const result = validateEnquiry(valid({ name: '  Alex Example  ', venue: '  Sydney  ' }), {
    today: TODAY,
  })
  assert.equal(result.ok, true)
  assert.equal(result.values.name, 'Alex Example')
  assert.equal(result.values.venue, 'Sydney')
})

test('required fields reject blank and whitespace-only input', () => {
  const blank = validateEnquiry(valid({ name: '   ', email: '' }), { today: TODAY })
  assert.equal(blank.ok, false)
  assert.match(blank.errors.name, /name/i)
  assert.match(blank.errors.email, /email/i)
})

test('invalid email is rejected', () => {
  const result = validateEnquiry(valid({ email: 'not-an-email' }), { today: TODAY })
  assert.equal(result.ok, false)
  assert.match(result.errors.email, /valid email/i)
})

test('optional fields can be omitted', () => {
  const result = validateEnquiry(
    valid({ event_date: '', venue: '', service: '', package: '', message: '' }),
    { today: TODAY }
  )
  assert.equal(result.ok, true)
})

test('invalid service and package values are rejected', () => {
  const result = validateEnquiry(
    valid({ service: 'Fireworks Display', package: 'Mystery Package' }),
    { today: TODAY }
  )
  assert.equal(result.ok, false)
  assert.match(result.errors.service, /service from the list/i)
  assert.match(result.errors.package, /package from the list/i)
})

test('a package must match the selected service', () => {
  const result = validateEnquiry(
    valid({ service: '360 Video Booth', package: 'The Two-Hour Photo Booth' }),
    { today: TODAY }
  )
  assert.equal(result.ok, false)
  assert.match(result.errors.service, /matches the service/i)
})

test('a past event date is rejected', () => {
  const result = validateEnquiry(valid({ event_date: '2020-01-01' }), { today: TODAY })
  assert.equal(result.ok, false)
  assert.match(result.errors.event_date, /today or a future date/i)
})

test('calendar dates are validated without local-to-UTC conversion', () => {
  assert.equal(isCalendarDate('2026-12-15'), true)
  assert.equal(isCalendarDate('2028-02-29'), true)
  assert.equal(isCalendarDate('2026-02-29'), false)
  assert.equal(isCalendarDate('2026-04-31'), false)
  assert.equal(isCalendarDate('2026-13-01'), false)
  assert.equal(isCalendarDate('not-a-date'), false)
})

test('Sydney date boundaries are stable at midnight', () => {
  assert.equal(sydneyTodayIso(new Date('2026-11-28T12:30:00Z')), '2026-11-28')
  assert.equal(sydneyTodayIso(new Date('2026-11-28T13:30:00Z')), '2026-11-29')
  assert.equal(dateInTimeZone(new Date('2026-11-28T13:30:00Z'), 'Pacific/Auckland'), '2026-11-29')
})

test('a valid future date passes with an Auckland clock in daylight saving', () => {
  const result = validateEnquiry(valid({ event_date: '2026-12-15' }), {
    today: new Date('2026-11-29T12:00:00+13:00'),
  })
  assert.equal(result.ok, true)
})

test('the Sydney form date boundary accepts today and rejects yesterday', () => {
  const sydneyJustAfterMidnight = new Date('2026-11-28T13:30:00Z')

  const today = validateEnquiry(valid({ event_date: '2026-11-29' }), {
    today: sydneyJustAfterMidnight,
  })
  assert.equal(today.ok, true)

  const yesterday = validateEnquiry(valid({ event_date: '2026-11-28' }), {
    today: sydneyJustAfterMidnight,
  })
  assert.equal(yesterday.ok, false)
  assert.match(yesterday.errors.event_date, /today or a future date/i)
})

test('missing spam token blocks a live send', () => {
  const result = validateEnquiry(valid(), {
    today: TODAY,
    requireCaptcha: true,
    captchaToken: '',
  })
  assert.equal(result.ok, false)
  assert.match(result.errors.captcha, /spam check/i)

  const withToken = validateEnquiry(valid(), {
    today: TODAY,
    requireCaptcha: true,
    captchaToken: 'token',
  })
  assert.equal(withToken.ok, true)
})

test('template params contain only the expected enquiry fields', () => {
  const params = buildTemplateParams(
    {
      name: 'Alex',
      email: 'alex@example.com',
      event_date: '',
      venue: '',
      service: '',
      package: '',
      message: '',
    },
    'token'
  )
  assert.deepEqual(Object.keys(params).sort(), [
    'email',
    'event_date',
    'g-recaptcha-response',
    'message',
    'name',
    'package',
    'roving_photographer',
    'service',
    'venue',
  ])
  assert.equal(params.roving_photographer, 'Not answered')
  assert.equal(params.event_date, 'Not provided')
  assert.equal(params['g-recaptcha-response'], 'token')
})

test('EmailJS sender posts the public IDs and params, then accepts a 200', async () => {
  let captured
  const sender = createEmailJsSender(
    {
      serviceId: 'service_test',
      templateId: 'template_test',
      publicKey: 'public_test',
    },
    {
      fetchImpl: async (url, options) => {
        captured = { url, options }
        return { ok: true, status: 200 }
      },
    }
  )

  const result = await sender.send({ name: 'Alex' })
  assert.equal(result.status, 200)
  assert.equal(captured.url, 'https://api.emailjs.com/api/v1.0/email/send')
  const body = JSON.parse(captured.options.body)
  assert.equal(body.service_id, 'service_test')
  assert.equal(body.template_id, 'template_test')
  assert.equal(body.user_id, 'public_test')
  assert.deepEqual(body.template_params, { name: 'Alex' })
})

test('EmailJS sender treats a non-OK response as rejected', async () => {
  const sender = createEmailJsSender(
    { serviceId: 's', templateId: 't', publicKey: 'p' },
    { fetchImpl: async () => ({ ok: false, status: 400 }) }
  )
  await assert.rejects(() => sender.send({}), (error) => error.kind === 'rejected')
})

test('EmailJS sender reports a network failure', async () => {
  const sender = createEmailJsSender(
    { serviceId: 's', templateId: 't', publicKey: 'p' },
    {
      fetchImpl: async () => {
        throw new TypeError('offline')
      },
    }
  )
  await assert.rejects(() => sender.send({}), (error) => error.kind === 'network')
})

test('EmailJS sender reports a timeout without retrying', async () => {
  const sender = createEmailJsSender(
    { serviceId: 's', templateId: 't', publicKey: 'p' },
    {
      timeoutMs: 20,
      fetchImpl: (url, { signal }) =>
        new Promise((resolve, reject) => {
          signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')))
        }),
    }
  )
  await assert.rejects(() => sender.send({}), (error) => error.kind === 'timeout')
})

test('live and simulated senders expose the same send interface', () => {
  const live = createEmailJsSender({ serviceId: 's', templateId: 't', publicKey: 'p' })
  const simulated = createSimulatedSender()
  assert.equal(typeof live.send, 'function')
  assert.equal(typeof simulated.send, 'function')
})

test('unconfigured EmailJS never calls the network', async () => {
  let called = false
  const sender = createEmailJsSender(
    { serviceId: '', templateId: '', publicKey: '' },
    {
      fetchImpl: async () => {
        called = true
        return { ok: true, status: 200 }
      },
    }
  )
  await assert.rejects(() => sender.send({}), (error) => error.kind === 'unconfigured')
  assert.equal(called, false)
})

test('simulation is limited to local preview hosts', () => {
  assert.equal(isLocalPreviewLocation({ hostname: 'localhost', protocol: 'http:' }), true)
  assert.equal(isLocalPreviewLocation({ hostname: '127.0.0.1', protocol: 'http:' }), true)
  assert.equal(isLocalPreviewLocation({ hostname: '[::1]', protocol: 'http:' }), true)
  assert.equal(isLocalPreviewLocation({ hostname: 'app.localhost', protocol: 'http:' }), true)
  assert.equal(isLocalPreviewLocation({ hostname: '', protocol: 'file:' }), true)
  assert.equal(isLocalPreviewLocation({ hostname: 'photoboothsydneyhire.com.au', protocol: 'https:' }), false)
  assert.equal(isLocalPreviewLocation({ hostname: 'staging.example.com', protocol: 'https:' }), false)
})

test('the spam widget uses compact mode below the mobile threshold', () => {
  assert.equal(captchaSizeForWidth(320), 'compact')
  assert.equal(captchaSizeForWidth(390), 'compact')
  assert.equal(captchaSizeForWidth(420), 'compact')
  assert.equal(captchaSizeForWidth(421), 'normal')
  assert.equal(captchaSizeForWidth(1440), 'normal')
})

test('the simulated sender counts one request per call and supports failures', async () => {
  const sender = createSimulatedSender('success', { delayMs: 1 })
  await sender.send()
  await sender.send()
  assert.equal(sender.getRequestCount(), 2)

  sender.setOutcome('reject')
  await assert.rejects(() => sender.send(), (error) => error.kind === 'rejected')
  sender.setOutcome('timeout')
  await assert.rejects(() => sender.send(), (error) => error.kind === 'timeout')
  assert.equal(sender.getRequestCount(), 4)
})

test('the $130 roving photographer add-on is limited to the Roaming Photobooth', () => {
  const base = { name: 'Alex', email: 'alex@example.com', service: 'Roaming Photobooth' }
  for (const answer of ['', 'Yes', 'No']) {
    assert.equal(validateEnquiry({ ...base, roving_photographer: answer }).ok, true, answer)
  }

  for (const service of ['Premium Photobooth', '360 Video Booth', 'Backdrops', '']) {
    const result = validateEnquiry({ ...base, service, roving_photographer: 'Yes' })
    assert.equal(result.ok, false, service || 'no service')
    assert.match(result.errors.roving_photographer, /Roaming Photobooth/)
  }

  const bad = validateEnquiry({ ...base, roving_photographer: 'Maybe' })
  assert.equal(bad.ok, false)
  assert.equal(bad.errors.roving_photographer, 'Choose Yes or No.')

  assert.equal(
    buildTemplateParams({ ...base, roving_photographer: 'Yes' }, '').roving_photographer,
    'Yes'
  )
  assert.equal(
    buildTemplateParams(
      { ...base, service: 'Premium Photobooth', roving_photographer: 'Yes' },
      ''
    ).roving_photographer,
    'Not answered'
  )
})
