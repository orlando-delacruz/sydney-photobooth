# Verification results

**Run:** 29 November 2026 (whole-codebase review remediation + Warm Frame verification)  
**Protected preview:** <http://127.0.0.1:4173/>  
**Production build used for Lighthouse:** `http://127.0.0.1:4174/` (served from `site/`)  
**Environment:** Windows 11 Home 10.0.26300, Node 24.19.0, Python 3.15.0, Chromium 153.0.8010.12
via Playwright 1.63.0.

> **Superseded in part (1 December 2026):** the Roaming Photobooth, Photographer W/ Instant Print
> package and $130 add-on were removed, and Backdrops is now priced from $450. The 29 November
> results below remain the historical record; see the 1 December re-verification at the end.

## Summary

| Suite | Result |
| --- | --- |
| Node catalogue / validation / date / preview / deployment / send seam | **60 passed, 0 failed** |
| Auckland time-zone enquiry suite (`TZ=Pacific/Auckland`) | **24 passed, 0 failed** |
| Browser checks (`scripts/verify.mjs`) against the protected preview | **54 passed, 0 failed** |
| Lighthouse 13.6.0 on the production build | **Accessibility 100, Best Practices 100, SEO 100** |
| Real EmailJS delivery | **Not tested** — settings and Sydney inbox missing |
| Live HTTPS / domain | **Not tested successfully** — domain is parked, HTTPS timed out |

Commands:

```powershell
node --test tests/*.test.js
$env:TZ='Pacific/Auckland'; node --test tests/enquiry-core.test.js
node scripts/verify.mjs
```

`node scripts/verify.mjs` uses `http://127.0.0.1:4173/` (the generated noindex preview) and a
`preview.example` host mapped to loopback for the fail-closed check. Results:
`docs/verification/browser-results.json`.

## Verification matrix

| Check | Expected result | Actual local result | Requirement |
| --- | --- | --- | --- |
| Public page and navigation | One public page at `/`; all section links, package actions and assets resolve | **Pass.** One production `index.html`; section links resolve; nine package actions resolve to `#enquiry`; local assets return 200. The generated `preview/` copy is noindex. | R1, R4 |
| Catalogue audit | Four services and nine priced packages; every name, price, unit, duration and inclusion matches the source | **Pass.** Automated checks confirm four services, all nine rows and all distinct inclusion groups. Backdrops remains unpriced because no price was supplied. See [CONTENT-CHECKLIST.md](CONTENT-CHECKLIST.md). | R2 |
| Branding and content audit | Sydney copy, approved photos, accurate captions, no older-brand or Melbourne leftovers | **Pass.** No “Melbourne”, “Shot and Prints”, phone, social, review or booking-policy text. Package setup/styling/pack-down wording applies only to booth and 360 groups. Photos, privacy and claims were approved on 29 November 2026 in [APPROVALS.md](APPROVALS.md). | R3 |
| Layout | 320 px, phone, tablet, desktop and 200% text; no horizontal page scrolling | **Pass.** 320 × 740, 390 × 844, 768 × 1024 and 1440 × 1000 pass; 1024 px spot-checked. 200% text at 768 px passes. A simulated 304 px spam widget is contained at 320 px. The native mobile disclosure opens and closes without page overflow, including with JavaScript disabled. | R5 |
| Keyboard and accessibility | Skip link, navigation, disclosures, package actions and form work by keyboard; focus and feedback visible; contrast and zoom checked | **Pass.** Skip link is first; focus rings visible; FAQ toggles with Enter; package action works with Enter; labels and heading order pass. Escape closes only the mobile disclosure, so desktop navigation and focus remain intact. Lighthouse Accessibility 100. | R5 |
| Preview isolation | A regenerated preview cannot use live EmailJS settings | **Pass.** The builder writes a blank `emailjs-config.js`, and the controller forces preview mode from `data-preview`. A browser check copies fake live settings into the preview, submits, gets the simulated result and records zero provider requests. Preview commands bind to `127.0.0.1`. | R4, R5 |
| Simulated form validation | Blank name, invalid email, missing spam token, invalid option values and invalid dates cause no send | **Pass.** Browser blocks blank name, invalid email, past dates, tampered values and service/package mismatches with request count 0. Node blocks missing reCAPTCHA tokens. Auckland DST and Sydney midnight cases pass. | R4 |
| Public fail-closed state | A public host with incomplete EmailJS settings never simulates or accepts details | **Pass.** On `http://preview.example:4173/`, the preview note is hidden, all fields and the submit button are disabled, an unavailable status is shown, and `window.__sydneyEnquiry` is undefined. | R4, R5 |
| Simulated send results | Success, rejection, network failure and timeout preserve entries; a double-click makes one in-flight request | **Pass.** Preview success clears the form and says it was simulated. Rejection, timeout and network failure keep every entry. Two `requestSubmit()` calls during a slow send produced one request. | R4, R5 |
| Configured live send | A valid enquiry reaches EmailJS once and shows success only after acceptance | **Pass with stubs.** Production HTML plus fake live IDs, a mocked reCAPTCHA callback and an intercepted EmailJS endpoint produced exactly one request, the expected public IDs, the roving answer and the live success state. Real provider delivery is not tested. | R4 |
| Deployment gate | A push cannot upload a build whose live enquiry form is disabled or missing public settings | **Pass.** `node scripts/check-live-config.mjs` exits 1 on the current blank config and 0 with a complete test config. The workflow runs it before `lftp`; a unit test checks the order. | R4, R6 |
| Email template contract | The template specification carries every visible field | **Pass.** The documented payload, body and delivery checklist include `{{roving_photographer}}`. The live Sydney template must still be updated and tested. | R4 |
| Metadata and images | Sydney title, description, heading and canonical; usable image dimensions and alt text; preview protected from search | **Pass.** Production title/description/canonical and sitemap are present; preview is `noindex, nofollow, noarchive` with disallow-all robots. OG image is 1200 × 630; the 43 gallery photos and hero/service images have dimensions/alt text and load. | R1, R3, R5 |
| Live delivery and domain | HTTPS; one labelled test enquiry arrives in the Sydney inbox with expected details and reply address | **Blocked on setup.** Production is approved; the inbox is `photoboothsydneyhire@gmail.com`. Sydney EmailJS IDs and reCAPTCHA keys are still missing. The domain serves a Namecheap parking page over HTTP; HTTPS timed out. No real enquiry sent. | R6 |

## Warm Frame design

- The page uses the owner-approved warm editorial system: white patterned hero with a tilted
  three-photo collage, four service cards, peach package band with nine cards, 43-photo masonry
  gallery, process panel, FAQ accordion, orange enquiry panel and espresso footer.
- Fraunces headings with italic orange accents sit beside Barlow body text. Body copy is 17 px
  (16 px on the narrowest breakpoint); functional labels stay at 12 px or above.
- Service and package cards lift on hover-capable devices; scroll reveals are skipped under reduced
  motion and without JavaScript. All content remains visible without JS.
- The mobile navigation is a native `<details>` disclosure. Escape is scoped to the mobile
  breakpoint; desktop Escape no longer hides the menu or moves focus to the body.
- The gallery shows 10 of 43 photos initially and reveals the rest with **View more**. Below 1080 px
  the package cards and gallery become snap strips with a counter and progress indicator.
- The preview build strips live EmailJS configuration, and the controller honours `data-preview`, so
  copied production settings cannot turn a regenerated preview into a live sender.
- The $130 roving photographer add-on is published as an always-visible “must-try” promotion. Its
  controls are enabled only for the Roaming Photobooth and are disabled and cleared for other services.

## Review remediation evidence

- **IR-4C6D93B94CABC1E2 — live sender:** `createEmailJsSender()` now returns `{ send }`, matching the
  simulator. Node tests call the same `.send()` interface. A browser check loads production HTML with
  fake live IDs, mocks reCAPTCHA and EmailJS, and confirms one request and the live success message.
- **IR-07B238DC6091F6D0 — preview bind:** `package.json`, `README.md` and the builder usage now use
  `python -m http.server 4173 --bind 127.0.0.1 --directory preview`. A unit test asserts the command.
- **IR-43BA42AFD6565EFE — desktop Escape:** the Escape handler requires `mobile.matches`. A 1440 px
  browser check focuses a nav link, presses Escape, and confirms the menu stays open and focus stays
  on the link.
- **IR-5E54FBFE32C0999C — preview live mode:** the builder writes a blank EmailJS module, and the
  controller ignores live configuration when `data-preview="true"`. A browser check injects fake live
  settings and confirms simulation with zero provider requests.
- **IR-8C447D5C03E622F9 — template field:** `docs/EMAILJS-TEMPLATE.md` now includes
  `{{roving_photographer}}` in the sample payload, body, field contract and delivery checklist. A
  content test enforces the documented variable.
- **IR-971AEDC8C8443E20 — $130 bundle:** the owner confirmed $130 for the Roaming Photobooth only.
  The block is always visible as a “must-try” add-on, but its controls are disabled and cleared for
  other services. Validation rejects any answer without the Roaming Photobooth and the email payload
  normalises it to “Not answered”. Node, content and browser tests enforce the scope.
- **Deployment gate:** `scripts/check-live-config.mjs` blocks the workflow unless `liveSending` is true
  and all four public settings are present. The workflow runs it before the FTPS upload; a test checks
  the order.
- **IR-24ED934B83D8CA9C — docs:** `docs/FRONTEND.md`, `docs/REQUIREMENTS.md`, `docs/VERIFICATION.md`,
  `docs/README.md` and `docs/RELEASE-READINESS.md` now describe Warm Frame, four services and the
  43-photo scope.

## Evidence detail

- Screenshots: `docs/verification/screenshots/` (desktop and mobile hero, gallery, packages,
  enquiry, mobile menu, sticky CTA, 404, preview success/error and public fail-closed).
- Lighthouse report: `docs/verification/lighthouse.json` and `lighthouse.html`, run on the current
  production build with zero contrast failures.
- Browser log: `docs/verification/browser-results.json` (54 checks, 0 failed).
- The preview is served from generated `preview/`; it is gitignored, noindex and not the production
  upload.
- No new dependencies were added.

## Production-only checks (completed 1 December 2026)

- Real EmailJS delivery through the dedicated Sydney service/template and confirmed inbox.
- Live reCAPTCHA v2 rendering and validation at 320 px and desktop.
- HTTPS, canonical host, redirects, security headers and actual JavaScript `Cache-Control`.
- One labelled test enquiry with Reply-To verification.
- Live confirmation that the published photos, privacy notice, claims and Backdrops $450 price
  match the approvals in [APPROVALS.md](APPROVALS.md).
- Cross-browser checks in Firefox/Safari remain optional.

## Re-verification after the 1 December 2026 scope change

**Run:** 1 December 2026
**Preview:** <http://127.0.0.1:4173/> rebuilt from the current `site/`.

| Suite | Result |
| --- | --- |
| Node catalogue / validation / date / SEO / preview / deployment / send seam | **63 passed, 0 failed** |
| Auckland time-zone enquiry suite (`TZ=Pacific/Auckland`) | **24 passed, 0 failed** |
| Browser checks (`scripts/verify.mjs`) against the protected preview | **54 passed, 0 failed** |
| Lighthouse 13.6.0 (production build, mobile) | Accessibility 100, Best Practices 100, SEO 100, zero contrast failures |

The regenerated evidence is in `docs/verification/browser-results.json`,
`lighthouse.json` and `lighthouse.html`. The three-service scope, eight package cards, Backdrops
“From $450” and the absence of photographer/roaming copy were checked in the browser suite.

## Live deployment (1 December 2026)

- **URL:** <https://photoboothsydneyhire.com.au/>.
- **GitHub Actions:** run `46578374701` completed; the live-config gate and FTPS upload passed.
- **Live page:** returned HTTP 200 with the three services, eight packages and Backdrops “From $450”.
- **Live form:** reCAPTCHA v2 and the EmailJS configuration loaded; one labelled test enquiry
  (`TEST — Sydney Photobooth website verification`) was submitted and the page returned
  **“Enquiry sent.”**
- **HTTPS:** Namecheap Standard SSL installed; apex and `www` return HTTP 200 over TLS.
- **SSL validation cleanup:** removed `01a210b5-e363-731d-a680-f3b5e673b08a.txt` from `.well-known/pki-validation/`; the directory remains and the file URL returns 404.
- **Redirects:** HTTP → HTTPS and `www` → apex both return 301.
- **Cache:** `emailjs-config.js` returns `Cache-Control: no-cache, must-revalidate`.
- **Inbox receipt:** confirmed 1 December 2026 at 13:06. The test email “Sydney Photobooth enquiry — Website Test” arrived at the Sydney inbox with the expected name, email, event date, venue, service, package and message, plus the EmailJS footer.
- **Reply-To:** confirmed. Opening Reply in Gmail addressed the response to `website-test@example.com`, not the sending inbox.
- **Remaining optional checks:** Firefox/Safari and the one-hop `http://www` redirect.

## SEO remediation (1 December 2026)

- **Meta description:** shortened to 155 characters; title remains 50 characters.
- **Structured data:** `LocalBusiness` with `priceRange` and nine offers, including the Backdrops `AggregateOffer` at 450 AUD; the logo now uses `logo-640.webp`.
- **Sitemap:** one canonical URL with `lastmod` `2026-12-01`; `changefreq` and `priority` removed.
- **Tests:** new `tests/seo.test.js` parses the JSON-LD, checks the FAQ and offer data, validates the sitemap XML and enforces the description length. Node suite **63/63**, Auckland **24/24**, browser **54/54**.
- **Live deployment:** GitHub Actions run `46587669500` completed; the live sitemap has the new `lastmod`, and `/index.html` plus `https://www` redirect to the apex. The root `.htaccess` was updated manually and is not part of the site upload. Run `46595767671` removed the old Search Console verification tag after it became an unused ownership token.
- **Search Console:** property `https://photoboothsydneyhire.com.au/` was verified by HTML meta tag on 1 December 2026. Sitemap `https://photoboothsydneyhire.com.au/sitemap.xml` submitted; status **Success**, one discovered page. Indexing was requested; URL inspection currently reports “Discovered — currently not indexed”. The live page no longer contains the removed tag.
- **Remaining redirect:** `http://www` still takes two hops because LiteSpeed applies a same-host HTTPS redirect before `.htaccess`; cPanel reports Force HTTPS Off and exposes no toggle, so this needs a host-level LiteSpeed change. The canonical result is correct.

## Package and image update (2 December 2026)

**Run:** 2 December 2026
**Preview:** <http://127.0.0.1:4173/> rebuilt from the current `site/`.

| Suite | Result |
| --- | --- |
| Node catalogue / validation / date / SEO / preview / deployment / send seam | **63 passed, 0 failed** |
| Auckland time-zone enquiry suite (`TZ=Pacific/Auckland`) | **24 passed, 0 failed** |
| Browser checks (`scripts/verify.mjs`) against the protected preview | **54 passed, 0 failed** |
| Lighthouse 13.6.0 (production build, mobile) | Accessibility 100, Best Practices 100, SEO 100 |

- Added the **Backdrop Styling** package: From $450, no duration, four Backdrops inclusions; the form
  option and package/service validation are wired.
- Removed the public “Australian dollars” / “AUD” sentences; `priceCurrency: AUD` remains in the
  JSON-LD.
- Replaced the event photography with the nine supplied images. The gallery shows all nine with no
  View more control. The old gallery, hero/service photos and ribbon stickers are gone from `site/`;
  the logo, favicon and approved 360 service photo remain as documented exceptions.
- Regenerated the browser screenshots and `browser-results.json`.
- **Live deployment:** GitHub Actions run `46807688866` passed. Live checks: nine package cards,
  nine gallery tiles, Backdrop Styling form prefill, no AUD wording, all 100 retired image URLs return
  404, new photos return 200, sitemap `lastmod` `2026-12-02`.
- Deployment and live smoke checks are recorded in [RELEASE-READINESS.md](RELEASE-READINESS.md).

## Sydney local SEO (`sydney-local-seo`) — 3 December 2026

- The homepage invites enquiries from Blacktown and elsewhere in Sydney. The travel FAQ and its structured data use the same venue-based quote wording. The search title names all three services. The homepage remains the sole sitemap entry, with `lastmod` set to `2026-12-03`.
- Local checks: Node 65/65, Auckland time-zone suite 24/24, Chromium preview 54/54 and the live enquiry configuration check passed. Chromium ran from the existing local executable after the Playwright browser revision mismatch. Email delivery was simulated in the preview.
- Namecheap production deployment [run 47013682688](https://github.com/orlando-delacruz/sydney-photobooth/actions/runs/47013682688) passed for `dc98953`, including the enquiry configuration check, upload and retired-image cleanup.
- Live confirmation: the homepage, `robots.txt` and sitemap returned HTTP 200 and matched the release files. The `www` and `/index.html` URLs returned HTTP 301 to the homepage. The Blacktown FAQ opened, the Backdrop Styling button selected the correct service and package, and reCAPTCHA rendered. No live test enquiry was sent for this release.
- With the Sydney Google account, URL Inspection confirmed the homepage is indexed. Google last crawled it on 2 December and accepted the 3 December request to crawl the update. Search Console showed one impression and zero clicks for the selected three-month view, with no query breakdown. The submitted sitemap had status **Success**.
- The existing Google Business Profile points to the correct HTTPS homepage. After review, the profile editor showed the new description with the three approved services and venue-based Blacktown and Sydney quote wording. The public Google Search listing still showed the old description on refresh. No changes were made to the location, hours or service-area settings.
