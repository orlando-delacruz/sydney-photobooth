import { EMAILJS, isLiveEmailJsConfigured } from './emailjs-config.js'
import {
  buildTemplateParams,
  captchaSizeForWidth,
  createEmailJsSender,
  createSimulatedSender,
  isLocalPreviewLocation,
  packageService,
  ROVING_SERVICE,
  sydneyTodayIso,
  validateEnquiry,
} from './enquiry-core.js'

const form = document.getElementById('enquiry-form')
const formStatus = document.getElementById('form-status')
const submitButton = document.getElementById('enquiry-submit')
const previewNote = document.getElementById('preview-note')
const loadingNote = document.getElementById('form-loading')
const captchaWrap = document.getElementById('captcha-wrap')
const captchaTarget = document.getElementById('recaptcha')
const captchaError = document.getElementById('captcha-error')
const packageSelect = document.getElementById('package')
const serviceSelect = document.getElementById('service')
const rovingField = document.getElementById('roving-field')
const rovingNote = document.getElementById('roving-note')
const dateInput = document.getElementById('event_date')
const year = document.getElementById('year')

if (year) year.textContent = String(new Date().getFullYear())

const previewBuild = document.documentElement.dataset.preview === 'true'
const live = !previewBuild && isLiveEmailJsConfigured(EMAILJS)
const localPreview = !live && isLocalPreviewLocation(window.location)
const simulatedOutcome = new URLSearchParams(window.location.search).get('sim') ?? 'success'
const simulatedSender = localPreview ? createSimulatedSender(simulatedOutcome) : null
const sender = live ? createEmailJsSender(EMAILJS) : simulatedSender

let sending = false
let formUnavailable = false
let captchaToken = ''
let captchaWidgetId = null
let captchaReady = false

const errorFields = ['name', 'email', 'event_date', 'venue', 'service', 'package', 'roving_photographer', 'message', 'captcha']

function setFieldError(field, message) {
  if (field === 'captcha') {
    if (captchaError) {
      captchaError.textContent = message
      captchaError.hidden = false
    }
    return
  }

  const input = form.elements.namedItem(field)
  const error = document.getElementById(`${field}-error`)
  if (input?.setAttribute) input.setAttribute('aria-invalid', 'true')
  if (error) {
    error.textContent = message
    error.hidden = false
  }
}

function clearFieldError(field) {
  const input = form.elements.namedItem(field)
  const error = document.getElementById(`${field}-error`)
  if (input?.removeAttribute) input.removeAttribute('aria-invalid')
  if (error) {
    error.textContent = ''
    error.hidden = true
  }
  if (field === 'captcha' && captchaError) {
    captchaError.textContent = ''
    captchaError.hidden = true
  }
}

function clearAllErrors() {
  errorFields.forEach(clearFieldError)
}

function showStatus(kind, title, message) {
  formStatus.className = 'form-status'
  if (kind) formStatus.classList.add(`is-${kind}`)
  formStatus.replaceChildren()

  if (title) {
    const heading = document.createElement('strong')
    heading.textContent = title
    formStatus.append(heading)
  }

  if (message) {
    const copy = document.createElement('span')
    copy.textContent = message
    formStatus.append(copy)
  }
}

function clearStatus() {
  formStatus.className = 'form-status'
  formStatus.replaceChildren()
}

/**
 * The $130 add-on stays visible as a promotion. Its controls only work when
 * the Roaming Photobooth is selected, and any stale answer is cleared.
 */
function syncRovingField() {
  if (!rovingField || !serviceSelect) return

  const available = serviceSelect.value === ROVING_SERVICE
  const inputs = rovingField.querySelectorAll('input[name="roving_photographer"]')

  rovingField.classList.toggle('is-disabled', !available)
  inputs.forEach((input) => {
    input.disabled = !available
    if (!available) input.checked = false
  })
  if (rovingNote) rovingNote.hidden = available

  if (!available) clearFieldError('roving_photographer')
}

function setSending(value) {
  sending = value
  form.setAttribute('aria-busy', value ? 'true' : 'false')
  submitButton.classList.toggle('is-sending', value)
  submitButton.querySelector('.button-label').textContent = value ? 'Sending…' : 'Send enquiry'
  submitButton.disabled = value || formUnavailable || (live && !captchaReady)
}

function focusFirstError(errors) {
  const field = errorFields.find((name) => errors[name])
  if (!field) return

  if (field === 'captcha') {
    formStatus.setAttribute('tabindex', '-1')
    formStatus.focus({ preventScroll: true })
    return
  }

  const control = form.elements.namedItem(field)
  const input = control instanceof RadioNodeList ? control[0] : control
  if (input && typeof input.focus === 'function') {
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    input.focus({ preventScroll: true })
    input.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' })
  }
}

function applyErrors(errors) {
  clearAllErrors()
  Object.entries(errors).forEach(([field, message]) => setFieldError(field, message))
  showStatus('error', 'Please check the highlighted fields.', 'Nothing has been sent yet.')
  focusFirstError(errors)
}

function readValues() {
  const data = new FormData(form)
  return {
    name: data.get('name'),
    email: data.get('email'),
    event_date: data.get('event_date'),
    venue: data.get('venue'),
    service: data.get('service'),
    package: data.get('package'),
    roving_photographer: data.get('roving_photographer'),
    message: data.get('message'),
  }
}

function scrollToForm() {
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
  document.getElementById('enquiry')?.scrollIntoView({
    block: 'start',
    behavior: reduceMotion ? 'auto' : 'smooth',
  })
  document.getElementById('enquiry-form-title')?.focus({ preventScroll: true })
}

if (dateInput) dateInput.min = sydneyTodayIso()

// Package and service links arrive from anywhere on the page. The anchors work
// without JavaScript; this only preselects the matching form choices.
document.querySelectorAll('[data-package], [data-service]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    if (formUnavailable) {
      window.requestAnimationFrame(scrollToForm)
      return
    }

    const packageName = link.getAttribute('data-package')
    const serviceName = link.getAttribute('data-service')

    if (packageName) {
      const matchingService = packageService(packageName)
      if ([...packageSelect.options].some((option) => option.value === packageName)) {
        packageSelect.value = packageName
      }
      if (matchingService) {
        serviceSelect.value = matchingService
      } else {
        serviceSelect.value = ''
      }
      clearFieldError('package')
      clearFieldError('service')
    } else if (serviceName) {
      if ([...serviceSelect.options].some((option) => option.value === serviceName)) {
        serviceSelect.value = serviceName
      }
      if (packageSelect.value && packageService(packageSelect.value) !== serviceName) {
        packageSelect.value = ''
      }
      clearFieldError('service')
      clearFieldError('package')
    }

    syncRovingField()
    clearStatus()
    window.requestAnimationFrame(scrollToForm)
  })
})

if (packageSelect) {
  packageSelect.addEventListener('change', () => {
    const matchingService = packageService(packageSelect.value)
    if (matchingService) {
      serviceSelect.value = matchingService
      clearFieldError('service')
    }
    if (packageSelect.value === 'Photographer W/ Instant Print') {
      serviceSelect.value = ''
    }
    syncRovingField()
    clearFieldError('package')
  })
}

if (serviceSelect) {
  serviceSelect.addEventListener('change', () => {
    if (
      packageSelect.value &&
      packageService(packageSelect.value) &&
      packageService(packageSelect.value) !== serviceSelect.value
    ) {
      packageSelect.value = ''
      clearFieldError('package')
    }
    syncRovingField()
    clearFieldError('service')
  })
}

syncRovingField()

form.querySelectorAll('input, select, textarea').forEach((field) => {
  const eventName = field.tagName === 'SELECT' || field.type === 'date' ? 'change' : 'input'
  field.addEventListener(eventName, () => {
    if (field.name) clearFieldError(field.name)
    if (!sending && formStatus.textContent) clearStatus()
  })
})

if (localPreview) {
  previewNote.hidden = false
  captchaWrap.hidden = true
  submitButton.disabled = false
  if (loadingNote) loadingNote.hidden = true

  window.__sydneyEnquiry = {
    getRequestCount: () => simulatedSender.getRequestCount(),
    setOutcome: (outcome) => simulatedSender.setOutcome(outcome),
    isSending: () => sending,
    isLive: false,
    isPreview: true,
  }
} else if (!live) {
  // A public host with missing or disabled EmailJS configuration must fail
  // closed. Simulation is reserved for the documented local preview.
  formUnavailable = true
  form.setAttribute('aria-disabled', 'true')
  previewNote.hidden = true
  captchaWrap.hidden = true
  submitButton.disabled = true
  if (loadingNote) loadingNote.hidden = true
  form.querySelectorAll('input, select, textarea, button').forEach((control) => {
    control.disabled = true
  })
  showStatus(
    'error',
    'Online enquiries are unavailable.',
    'The enquiry form is not accepting submissions right now. Please try again later.'
  )
}

function resetCaptcha() {
  captchaToken = ''
  if (live && captchaWidgetId !== null && window.grecaptcha?.reset) {
    try {
      window.grecaptcha.reset(captchaWidgetId)
    } catch {
      /* widget was replaced or removed */
    }
  }
}

function captchaUnavailable(message) {
  captchaReady = false
  captchaToken = ''
  submitButton.disabled = true
  showStatus('error', 'Spam check unavailable.', message)
}

function loadRecaptcha() {
  if (!live) return

  captchaWrap.hidden = false
  submitButton.disabled = true
  if (loadingNote) loadingNote.hidden = true

  const timer = window.setTimeout(() => {
    if (!captchaReady) {
      captchaUnavailable('The spam check did not load. Please check your connection and refresh the page.')
    }
  }, 10000)

  const render = () => {
    if (captchaReady || captchaWidgetId !== null) return
    try {
      captchaWidgetId = window.grecaptcha.render(captchaTarget, {
        sitekey: EMAILJS.recaptchaSiteKey,
        theme: 'light',
        size: captchaSizeForWidth(window.innerWidth),
        callback: (token) => {
          captchaToken = token
          captchaReady = true
          submitButton.disabled = false
          clearFieldError('captcha')
          if (formStatus.classList.contains('is-error')) clearStatus()
        },
        'expired-callback': () => {
          captchaToken = ''
          showStatus('info', 'Spam check expired.', 'Please tick the spam check again before sending.')
        },
        'error-callback': () => {
          captchaUnavailable('The spam check reported an error. Please refresh the page and try again.')
        },
      })
      captchaReady = true
      submitButton.disabled = false
      window.clearTimeout(timer)
    } catch {
      window.clearTimeout(timer)
      captchaUnavailable('The spam check could not start. Please refresh the page and try again.')
    }
  }

  const onReady = () => {
    if (window.grecaptcha?.ready) {
      window.grecaptcha.ready(render)
    } else {
      render()
    }
  }

  if (window.grecaptcha) {
    onReady()
    return
  }

  const script = document.createElement('script')
  script.src = 'https://www.google.com/recaptcha/api.js?render=explicit&hl=en'
  script.async = true
  script.defer = true
  script.addEventListener('load', onReady)
  script.addEventListener('error', () => {
    window.clearTimeout(timer)
    captchaUnavailable('The spam check did not load. Please check your connection and refresh the page.')
  })
  document.head.append(script)
}

if (live) loadRecaptcha()

form.addEventListener('submit', async (event) => {
  event.preventDefault()

  if (sending) return

  if (formUnavailable || !sender) {
    showStatus(
      'error',
      'Online enquiries are unavailable.',
      'The enquiry form is not accepting submissions right now. Please try again later.'
    )
    return
  }

  clearAllErrors()

  const values = readValues()
  const token = live ? captchaToken : localPreview ? 'preview-token' : ''
  const result = validateEnquiry(values, {
    requireCaptcha: live,
    captchaToken: token,
  })

  if (!result.ok) {
    applyErrors(result.errors)
    if (live && result.errors.captcha) resetCaptcha()
    return
  }

  if (live && !captchaReady) {
    showStatus('error', 'Spam check unavailable.', 'Please refresh the page and complete the spam check.')
    return
  }

  setSending(true)
  showStatus('', 'Sending your enquiry…', 'Please keep this page open.')

  try {
    await sender.send(buildTemplateParams(result.values, token))

    if (live) {
      showStatus(
        'success',
        'Enquiry sent.',
        'Thanks — your details are with us. We’ll be in touch about your event.'
      )
    } else {
      showStatus(
        'success',
        'Preview: enquiry simulated.',
        'This local preview did not email anything. Do not publish this build; connect the Sydney EmailJS settings for live enquiries.'
      )
    }

    form.reset()
    syncRovingField()
    clearAllErrors()
    if (live) resetCaptcha()
  } catch (error) {
    const kind = error?.name === 'SendError' ? error.kind : 'network'

    if (kind === 'timeout') {
      showStatus(
        'uncertain',
        'We couldn’t confirm delivery.',
        'Your details are still here. Please wait a moment before trying again, so we don’t receive a duplicate.'
      )
    } else if (kind === 'rejected') {
      showStatus(
        'error',
        'Your enquiry wasn’t sent.',
        'The sending service did not accept it. Your details are still here — please try again.'
      )
    } else if (kind === 'unconfigured') {
      showStatus(
        'error',
        'The enquiry form isn’t connected yet.',
        'Your details are still here. Please try again once the form has been connected.'
      )
    } else {
      showStatus(
        'error',
        'We couldn’t send your enquiry.',
        'Your details are still here. Please check your connection and try again.'
      )
    }

    if (live) resetCaptcha()
  } finally {
    setSending(false)
  }
})
