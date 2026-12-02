// Progressive enhancements. Without JS the navigation stays open and the sticky bar stays hidden.
const navDetails = document.querySelector('.nav-details')

if (navDetails) {
  const mobile = window.matchMedia('(max-width: 1080px)')
  let lastMobile = null

  const syncDisclosure = () => {
    const isMobile = mobile.matches
    if (isMobile === lastMobile) return
    lastMobile = isMobile
    navDetails.toggleAttribute('open', !isMobile)
  }

  syncDisclosure()
  mobile.addEventListener?.('change', syncDisclosure)

  navDetails.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobile.matches && navDetails.open) {
      navDetails.open = false
      navDetails.querySelector('summary')?.focus()
    }
  })

  navDetails.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      if (mobile.matches) navDetails.open = false
    })
  })
}

// Mark the nav link for the section in view.
if ('IntersectionObserver' in window) {
  const links = new Map(
    [...document.querySelectorAll('.primary-nav a[href^="#"]')].map((link) => [link.getAttribute('href').slice(1), link])
  )
  const setCurrent = (id) => {
    links.forEach((link, key) => {
      if (key === id) link.setAttribute('aria-current', 'true')
      else link.removeAttribute('aria-current')
    })
  }
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setCurrent(entry.target.id)
      })
    },
    { rootMargin: '-35% 0px -60% 0px' }
  )
  links.forEach((_, id) => {
    const section = document.getElementById(id)
    if (section) sectionObserver.observe(section)
  })
}

// Mobile sticky Book now bar: show after the hero, hide over the form and footer.
const stickyCta = document.getElementById('sticky-cta')
const stickyHero = document.getElementById('home')

if (stickyCta && stickyHero && 'IntersectionObserver' in window) {
  const state = { hero: true, form: false, footer: false }
  const update = () => stickyCta.classList.toggle('is-visible', !state.hero && !state.form && !state.footer)
  const watch = (element, key) => {
    if (!element) return
    new IntersectionObserver(([entry]) => {
      state[key] = entry.isIntersecting
      update()
    }).observe(element)
  }
  watch(stickyHero, 'hero')
  watch(document.getElementById('enquiry-section'), 'form')
  watch(document.querySelector('.site-footer'), 'footer')
}

// Motion enhancements. All of this is skipped under prefers-reduced-motion, and the page works without it.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

// Header gains a deeper shadow once the page is scrolled.
const siteHeader = document.querySelector('.site-header')
if (siteHeader) {
  let ticking = false
  const syncHeader = () => {
    siteHeader.classList.toggle('is-scrolled', window.scrollY > 8)
    ticking = false
  }
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(syncHeader)
      }
    },
    { passive: true }
  )
  syncHeader()
}

// Scroll reveals: tag targets, then reveal each once as it enters the viewport.
if (!reduceMotion.matches && 'IntersectionObserver' in window) {
  const selectors = [
    '.section-head',
    '.process-head',
    '.faq-intro',
    '.service-card',
    '.package-row',
    '.package-footnote',
    '.gallery-tile',
    '.process-panel',
    '.step',
    '.faq-list details',
    '.enquiry-panel',
    '.privacy-block',
    '.footer-grid > *',
  ]
  const targets = new Set()
  selectors.forEach((selector) => {
    document.querySelectorAll(selector).forEach((element) => {
      if (element.closest('.hero') || element.closest('details:not([open]) > :not(summary)')) return
      const siblings = [...(element.parentElement?.children || [])].filter((child) => child.matches(selector))
      element.style.setProperty('--i', String(Math.min(5, Math.max(0, siblings.indexOf(element)))))
      element.setAttribute('data-reveal', '')
      targets.add(element)
    })
  })
  let fired = false
  const revealObserver = new IntersectionObserver(
    (entries) => {
      fired = true
      entries.forEach((entry) => {
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          entry.target.classList.add('is-visible')
          revealObserver.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
  )
  document.documentElement.classList.add('js-motion')
  targets.forEach((element) => revealObserver.observe(element))
  // Safety net: if the observer never reports, show everything rather than leave content hidden.
  setTimeout(() => {
    if (!fired) targets.forEach((element) => element.classList.add('is-visible'))
  }, 2000)
}

// Smooth expand and collapse for native <details>. `open` stays the source of truth.
const DETAILS_MS = 380
const animatedDetails = ['.more', '.faq-list details', '.nav-details']

animatedDetails.forEach((selector) => {
  document.querySelectorAll(selector).forEach((details) => {
    const summary = details.querySelector(':scope > summary')
    const content = summary?.nextElementSibling
    if (!summary || !content || typeof content.animate !== 'function') return
    let animation = null

    const run = (opening) => {
      const style = getComputedStyle(content)
      const startHeight = animation || details.open ? content.getBoundingClientRect().height : 0
      const startOpacity = animation ? Number(style.opacity) : opening ? 0 : 1
      const startPad = animation || !opening ? [style.paddingTop, style.paddingBottom] : ['0px', '0px']
      animation?.cancel()
      if (opening) details.open = true
      const natural = getComputedStyle(content)
      const endHeight = opening ? content.scrollHeight : 0
      const pad = opening ? [natural.paddingTop, natural.paddingBottom] : ['0px', '0px']
      if (opening) delete details.dataset.closing
      else details.dataset.closing = ''
      content.style.overflow = 'hidden'
      animation = content.animate(
        [
          { height: `${startHeight}px`, opacity: startOpacity, paddingTop: startPad[0], paddingBottom: startPad[1] },
          { height: `${endHeight}px`, opacity: opening ? 1 : 0, paddingTop: pad[0], paddingBottom: pad[1] },
        ],
        { duration: DETAILS_MS, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' }
      )
      const current = animation
      current.onfinish = () => {
        if (animation !== current) return
        animation = null
        content.style.overflow = ''
        if (!opening) details.open = false
        delete details.dataset.closing
      }
    }

    summary.addEventListener('click', (event) => {
      if (reduceMotion.matches) return
      event.preventDefault()
      const closing = 'closing' in details.dataset
      run(!details.open || closing)
    })
  })
})

// Lightbox for the hero and gallery photos. Without JS the links open the large image directly.
const lightboxLinks = [...document.querySelectorAll('.lightbox-link')]

if (lightboxLinks.length && typeof HTMLDialogElement === 'function') {
  let dialog
  let image
  let caption
  let count
  let group = []
  let index = 0
  let opener = null

  const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"></use></svg>`

  const build = () => {
    if (dialog) return
    dialog = document.createElement('dialog')
    dialog.className = 'lightbox'
    dialog.setAttribute('aria-label', 'Photo viewer')
    dialog.innerHTML = `
      <button class="lightbox-btn lightbox-close" type="button" aria-label="Close photo viewer">${icon('close')}</button>
      <button class="lightbox-btn lightbox-prev" type="button" aria-label="Previous photo">${icon('arrow-left')}</button>
      <button class="lightbox-btn lightbox-next" type="button" aria-label="Next photo">${icon('arrow-right')}</button>
      <figure class="lightbox-figure">
        <img class="lightbox-img" alt="" />
        <figcaption class="lightbox-caption"></figcaption>
        <p class="lightbox-count" aria-live="polite"></p>
      </figure>`
    document.body.append(dialog)
    image = dialog.querySelector('.lightbox-img')
    caption = dialog.querySelector('.lightbox-caption')
    count = dialog.querySelector('.lightbox-count')
    dialog.querySelector('.lightbox-close').addEventListener('click', () => dialog.close())
    dialog.querySelector('.lightbox-prev').addEventListener('click', () => show(index - 1))
    dialog.querySelector('.lightbox-next').addEventListener('click', () => show(index + 1))
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close()
    })
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') show(index - 1)
      if (event.key === 'ArrowRight') show(index + 1)
    })
    dialog.addEventListener('close', () => {
      document.body.classList.remove('lightbox-open')
      opener?.focus()
    })
  }

  const show = (next) => {
    index = (next + group.length) % group.length
    const link = group[index]
    const alt = link.querySelector('img')?.alt || ''
    image.classList.add('is-swapping')
    image.onload = () => image.classList.remove('is-swapping')
    image.src = link.getAttribute('href')
    image.alt = alt
    caption.textContent = alt
    count.textContent = `${index + 1} / ${group.length}`
  }

  lightboxLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault()
      opener = link
      group = lightboxLinks.filter((item) => item.dataset.lightbox === link.dataset.lightbox)
      build()
      show(group.indexOf(link))
      document.body.classList.add('lightbox-open')
      dialog.showModal()
    })
  })
}

// Snap strips (packages and gallery on mobile and tablet): live position indicator.
const bindStrip = (strip, meta) => {
  if (!strip || !meta) return
  const items = [...strip.children]
  const count = meta.querySelector('.strip-count')
  const bar = meta.querySelector('.strip-bar')
  const dots = meta.querySelector('.strip-dots')
  if (dots) items.forEach(() => dots.append(document.createElement('span')))
  let ticking = false
  const update = () => {
    ticking = false
    const middle = strip.scrollLeft + strip.clientWidth / 2
    let active = 0
    let best = Infinity
    items.forEach((item, i) => {
      if (!item.offsetWidth) return
      const distance = Math.abs(item.offsetLeft - strip.offsetLeft + item.offsetWidth / 2 - middle)
      if (distance < best) {
        best = distance
        active = i
      }
    })
    if (strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 4) active = items.length - 1
    if (strip.scrollLeft <= 4) active = 0
    if (count) count.textContent = `${active + 1} / ${items.length}`
    if (bar) bar.style.width = `${((active + 1) / items.length) * 100}%`
    dots?.querySelectorAll('span').forEach((dot, i) => dot.classList.toggle('is-active', i === active))
  }
  strip.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(update)
      }
    },
    { passive: true }
  )
  window.addEventListener('resize', update)
  meta.hidden = false
  update()
}
bindStrip(document.getElementById('package-strip'), document.getElementById('package-meta'))
bindStrip(document.getElementById('gallery-strip'), document.getElementById('gallery-meta'))

// Desktop gallery: show the first 10 photos, then "View more" / "Show less".
const galleryStrip = document.getElementById('gallery-strip')
const galleryToggle = document.getElementById('gallery-toggle')
const galleryCount = document.getElementById('gallery-count')
if (galleryStrip && galleryToggle && galleryCount) {
  const total = galleryStrip.children.length
  const initial = 10
  let expanded = false
  if (total > initial) {
    const syncGallery = () => {
      galleryStrip.classList.toggle('is-collapsed', !expanded)
      galleryToggle.setAttribute('aria-expanded', String(expanded))
      galleryToggle.querySelector('.toggle-label').textContent = expanded ? 'Show less' : `View more (${total - initial} more)`
      galleryCount.textContent = `Showing ${expanded ? total : initial} of ${total} photos`
    }
    galleryToggle.hidden = false
    galleryToggle.addEventListener('click', () => {
      expanded = !expanded
      syncGallery()
      if (!expanded) galleryStrip.closest('section')?.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth' })
    })
    syncGallery()
  } else {
    galleryStrip.classList.remove('is-collapsed')
    galleryToggle.hidden = true
    galleryCount.textContent = `Showing all ${total} photos`
  }
}
