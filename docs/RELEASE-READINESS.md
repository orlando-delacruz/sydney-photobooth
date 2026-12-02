# Release readiness

**Updated:** 1 December 2026  
**Target:** <https://photoboothsydneyhire.com.au/>  
**Status:** Deployed on 1 December 2026 at <https://photoboothsydneyhire.com.au/>. The SSL certificate
is installed, Force HTTPS and the apex canonical redirect are active, and one labelled live enquiry
was accepted by EmailJS and reCAPTCHA. The test email arrived at the Sydney inbox, and its Reply-To
addresses the visitor at `website-test@example.com`.

On 1 December 2026 the site was uploaded over FTPS, the `@` and `www` DNS records were pointed at the
Namecheap hosting server, a dedicated FTP account and four GitHub Actions secrets were created, the
Standard SSL certificate was installed, and one live test enquiry was submitted. MX/email-forwarding
records were not changed.

## Package and image update (2 December 2026)

- Added **Backdrop Styling** as a ninth package card: From $450, no duration, custom theme/colour
  palette, balloon garlands and arches, personalised names/numbers/signage, delivery/setup/pack-down.
- Removed the public “Australian dollars” / “AUD” sentences. The “$” symbol remains; structured data
  keeps `priceCurrency: AUD` because the business is priced in Australian dollars.
- Replaced the event photography with the nine client-supplied images in
  `C:\Users\SSD-ORLANDO\Pictures\Sydney`. The 43-photo gallery, old hero/service photos and ribbon
  stickers were removed from `site/`. The logo, favicon and the approved 360 service photo remain as
  documented brand/product exceptions.
- The gallery now shows all nine photos with no View more control.
- Local verification after the change: Node 63/63, Auckland 24/24, browser 54/54, Lighthouse 100/100/100.
- Deployed on 2 December 2026 with GitHub Actions run `46807688866`. The retired image files were
  deleted from the document root; live checks show nine package cards, nine gallery tiles, the
  Backdrop Styling card and its form prefill, no “Australian dollars” copy, and 404 responses for the
  old gallery/hero image URLs. Sitemap `lastmod` is `2026-12-02`.

## Live deployment (1 December 2026)

- **Live URL:** <https://photoboothsydneyhire.com.au/>.
- **Deployment:** GitHub Actions run `46578374701` passed the live-config gate and FTPS upload.
- **SEO remediation:** run `46587669500` deployed the 155-character meta description, `LocalBusiness` JSON-LD with the Backdrops `AggregateOffer`, and the sitemap `lastmod`. `/index.html` and `https://www` redirect to the apex.
- **Search Console:** property `https://photoboothsydneyhire.com.au/` verified by HTML meta tag; sitemap `https://photoboothsydneyhire.com.au/sitemap.xml` submitted successfully with one discovered page. Indexing was requested; URL inspection currently reports “Discovered — currently not indexed”. After the property transfer, the original verification tag became an unused ownership token and was removed in run `46595767671` to prevent the previous owner from re-verifying.
- **DNS:** `@` A record points to `162.0.235.4`; `www` CNAME points to the apex. MX/email forwarding unchanged.
- **FTP:** dedicated `sydney-deploy` account restricted to `public_html`; four GitHub Actions secrets added.
- **TLS:** Namecheap Standard SSL installed; certificate covers apex and `www`. The old domain-validation file was removed from `.well-known/pki-validation/` on 1 December 2026; the directory remains and the file URL now returns 404.
- **HTTPS/canonical:** HTTP redirects to HTTPS; `www` and `/index.html` redirect to the apex. `http://www` still takes two hops because LiteSpeed applies a same-host HTTPS redirect before `.htaccess`; cPanel reports Force HTTPS Off and exposes no toggle, so this needs a host-level LiteSpeed change. JavaScript revalidates (`Cache-Control: no-cache, must-revalidate`).
- **Live test:** one labelled enquiry was submitted to the live form; EmailJS/reCAPTCHA accepted it and the page showed “Enquiry sent.” The test email arrived at the Sydney inbox on 1 December 2026 with the expected fields and EmailJS footer. Replying to it addresses `website-test@example.com`, confirming Reply-To.

## Owner approvals (29 November 2026)

See [APPROVALS.md](APPROVALS.md). Production upload, all 43 gallery photos plus hero/service imagery
(superseded 2 December 2026 by the nine supplied photos),
the privacy notice, the approved business claims and one labelled live test are approved. The scope
changed on 1 December 2026 to three services, with Backdrops from $450 and no photographer offer.
The designated Sydney inbox is `photoboothsydneyhire@gmail.com`. WordPress is rejected; the owner
wants GitHub-connected automatic deployment to Namecheap.

## Current public domain state (read-only check)

Checked from this machine on 29 November 2026; the state was unchanged from 28 November:

| Item | Observed |
| --- | --- |
| A record | `192.64.119.73` |
| Nameservers | `dns1.registrar-servers.com`, `dns2.registrar-servers.com` |
| MX | `eforward1`–`eforward5.registrar-servers.com` (Namecheap email forwarding) |
| HTTP | `200`, Namecheap parking page, `Server: nginx/1.28.3 (Ubuntu)` |
| HTTPS | Connection timed out; no working HTTPS response observed |
| Hosting product | **Not confirmed** — no cPanel/EasyWP product, document root or account access available |
| Existing site files | A Namecheap parking page is public. Capture the hosting account’s document root and DNS settings before changing anything. |

The MX records must be preserved unless the client explicitly asks for an email migration.

## Scope change (1 December 2026)

- Removed the Roaming Photobooth service, the Photographer W/ Instant Print package and the $130
  add-on, including its form field, validation and email payload.
- Backdrops is now priced **from $450**, including delivery, setup and pack-down. The client
  confirmed delivery is automatic at that price.
- 360 Booth keeps the existing company photos. New backdrop photos are still being produced, so
  imagery is unchanged.
- No photographer or roaming copy appears on the public page.

## Review remediation (29 November 2026)

The items below were completed before the 1 December scope change; the roving/photographer entries
are superseded by the section above.

- **Live sender contract:** both sender factories now return `{ send }`. A browser regression loads
  the production page with fake live settings, mocks reCAPTCHA and the EmailJS endpoint, and confirms
  exactly one request and the live success state.
- **Preview live-mode isolation:** the preview builder now writes a blank `emailjs-config.js`, and the
  controller ignores live settings when `data-preview="true"`. A preview with copied live settings
  still simulates on loopback and never contacts EmailJS.
- **Preview network isolation:** `npm run serve`, the README command and the builder usage now bind
  Python’s server to `127.0.0.1`. A shared preview needs an approved, access-controlled host.
- **Desktop keyboard navigation:** Escape-to-close and focus restoration now run only at the mobile
  breakpoint. On desktop the navigation stays open and focus stays on the current link.
- **Roving photographer template:** the EmailJS template specification now includes
  `{{roving_photographer}}` in the payload, body, field contract and live delivery checklist.
- **Scoped photographer add-on:** the owner confirmed $130 for the Roaming Photobooth only. The form
  states that scope and no longer advertises “any booth package”.
- **Documentation alignment:** the frontend specification, requirements and release records
  describe the current Warm Frame design, three services and 43-photo gallery.

## Earlier remediation (29 November 2026)

- **Public form fail-closed:** simulation is limited to loopback/local preview. A public host with
  missing or disabled EmailJS configuration disables every field and the submit button and shows an
  unavailable message. It never simulates or clears visitor details.
- **Date validation:** date-only values are checked as calendar dates. “Today” and the input minimum
  use `Australia/Sydney`, not the visitor’s local noon/UTC conversion.
- **Cache:** `deploy/htaccess.example` revalidates JavaScript instead of caching it for a month.
  Mutable EmailJS configuration must not be held by a stale cache.
- **Preview protection:** `node scripts/build-preview.mjs` generates `preview/` with noindex robots
  metadata and a disallow-all robots file. `preview/` is gitignored and is not the production upload.
  Staging-only header and robots examples are in `deploy/`.
- **Spam widget:** reCAPTCHA v2 renders compact at 420 px and below, and the widget container has
  internal overflow so a normal-size widget cannot widen the page.
- **Package copy:** setup/styling/pack-down is now scoped to booth and 360 packages, not the
  instant-print photographer.

## Release gates and blockers

| # | Blocker | Why it matters | Status |
| --- | --- | --- | --- |
| 1 | Written production approval | Uploading, DNS changes and real test sends are explicitly gated | **Given 29 Nov 2026** |
| 2 | Namecheap account access and hosting product | Need the exact document root and FTP/SFTP details; WordPress is rejected | **Configured: `public_html` on server292** |
| 3 | Dedicated Sydney EmailJS service and template | Live sending must not reuse the older sites' template or inbox | **Configured; live test accepted** |
| 4 | Sydney inbox address | The template must have a fixed, monitored client recipient | **Confirmed: photoboothsydneyhire@gmail.com** |
| 5 | reCAPTCHA v2 site/secret keys | The live form must require the spam check | **Configured; live test accepted** |
| 6 | Photo approval for Sydney reuse | All 43 gallery photos plus hero and service imagery | **Given 29 Nov 2026** |
| 7 | Privacy notice approval | The notice beside the form before public collection | **Given 29 Nov 2026** |
| 8 | Claim confirmations | Public liability cover, travel fee, 360 extension rate, space/power, setup wording, badges and Backdrops copy | **Given 29 Nov 2026** |
| 9 | HTTPS and canonical host | No HTTPS response today; decide apex vs `www` and install a certificate | **Active: SSL installed, Force HTTPS and apex canonical verified** |
| 10 | Backup and rollback capture | Preserve current DNS, mailbox forwarding and any hosting files before upload | **DNS/MX recorded; no file backup** |
| 11 | One labelled live test enquiry | Only after a working Sydney EmailJS path and inbox | **Submitted 1 Dec 2026; form success; inbox and Reply-To confirmed** |
| 12 | Actual live cache headers | Confirm JavaScript revalidation after the host applies the configuration | **Verified: `no-cache, must-revalidate`** |
| 13 | Photographer bundle price | Roaming Photobooth and the $130 add-on were removed on 1 December 2026 | **Closed** |
| 14 | GitHub-to-Namecheap deployment | GitHub Actions FTPS workflow prepared; repository, hosting details and secrets still needed | **Configured; run 46578374701 passed** |

### If the plan is WordPress-only

If the Namecheap product is EasyWP or another managed WordPress plan, **stop before changing the
build**. The site is a static HTML/CSS/JS page and cannot be dropped into a WordPress document root
as a normal static site without a hosting decision. Options would be a static-capable shared plan,
a subdomain/VPS, or rebuilding as a WordPress theme. That decision belongs to the owner.

## Pre-release checklist

1. Get written approval for the production upload and the live test enquiry.
2. Confirm the Namecheap product, domain document root, cPanel/FTP/SFTP access, SSL availability and
   mailbox routing. Confirm the plan is not WordPress-only.
3. Capture a backup:
   - current DNS zone (A, CNAME, MX, TXT),
   - Namecheap email forwarding rules,
   - existing document-root files and `.htaccess` if present,
   - any current hosting settings that will change.
4. Create the dedicated Sydney EmailJS service and template, fixed recipient, Reply-To, subject
   and reCAPTCHA v2. Collect the four public values and set `liveSending: true` only when the
   template and inbox are ready.
5. Record the photo, privacy and claim approvals in [APPROVALS.md](APPROVALS.md). Keep the approved
   copy as published; do not add unapproved phone, social, review or travel claims.
6. Upload **only the contents of `site/`** to the confirmed document root. Do not upload `docs/`,
   `tests/`, `scripts/`, `preview/`, the reference projects, screenshots or local preview files.
7. Configure HTTPS and choose one canonical host. The page currently uses
   `https://photoboothsydneyhire.com.au/` (apex, no `www`). Either redirect `www` to the apex or
   change the canonical and redirects consistently.
8. Verify the live page, assets, section links, package prefill, mobile layout, security headers and
   the actual JavaScript `Cache-Control` response. Confirm that changing a public config is visible
   after a reload in a browser that loaded the site before the change.
9. Send one labelled test enquiry. Confirm it arrives at `photoboothsydneyhire@gmail.com` with the
   expected fields, subject and visitor Reply-To. Record the result.
10. Keep the DNS/MX backup until the live site and email have been stable through a rollback window.

## Hosting and security notes

- The site is static. No PHP, database, WordPress, build step or server-side form handler is needed.
- `site/robots.txt` allows indexing and points at the sitemap. The production page should be
  indexable. The generated `preview/` copy is noindex and disallows crawling; a public staging host
  must still use access protection and approved photos.
- The form posts to EmailJS from the browser. Use a dedicated template, fixed recipient, origin
  restrictions and reCAPTCHA. Never put an EmailJS private key, SMTP password or CAPTCHA secret in
  `site/`. Setting `liveSending:false` on a public host disables the form; it does not simulate.
- If the confirmed host is Apache/LiteSpeed, `deploy/htaccess.example` can be reviewed for HTTPS,
  basic security headers and JavaScript revalidation. It is outside `site/` so it cannot be uploaded
  accidentally. If the host is nginx, configure the equivalent in the hosting panel.
- Preserve MX records and email forwarding. Publishing a website does not require changing them.
- Do not add analytics, tracking pixels or social embeds without a privacy review.

## Rollback

1. Restore the saved document-root files, or remove the new site files and restore the parking page
   if that is the correct previous state.
2. Restore the saved DNS zone and `.htaccess` if they were changed.
3. Re-check HTTP/HTTPS and MX records.
4. If the enquiry flow is the only failure, restore the last known-good EmailJS configuration and
   template. If live sending cannot be restored, leave the public form in its disabled unavailable
   state. **Do not enable simulation on the public site.** Setting `liveSending:false` on a public
   host now fails closed automatically.
5. Record the rollback and the remaining issue in this document.

## Local evidence

- Protected preview: `http://127.0.0.1:4173/` (generated noindex copy)
- Browser results: `docs/verification/browser-results.json` (54/54 checks, 1 December 2026)
- Unit tests: 63/63 passing, including 24/24 with `TZ=Pacific/Auckland`
- Deployment gate: `node scripts/check-live-config.mjs` exits 0 with the configured public IDs
- Lighthouse 13.6.0: Accessibility 100, Best Practices 100, SEO 100 on the production build
  (`docs/verification/lighthouse.json`, 1 December 2026)
- Design system: [DESIGN.md](../DESIGN.md) and [PRODUCT.md](../PRODUCT.md)
- Screenshots: `docs/verification/screenshots/` including the public-host fail-closed state
- Review report: `docs/review/implementation-review.md`
- Owner approvals: `docs/APPROVALS.md`
- Deployment setup: `docs/DEPLOYMENT.md`
- Detailed results: [VERIFICATION-RESULTS.md](VERIFICATION-RESULTS.md)

## Photo library, badges and pricing approvals

- All 43 gallery photos, including the third-party names and places listed in `docs/CONTENT-CHECKLIST.md`, are approved for Sydney reuse as of 29 November 2026.
- The "Best seller", "Top rated", "Basic", "Most Popular", "Best Value" and "360 experience" ribbons and badges are approved.
- Backdrops is approved from $450, including delivery, setup and pack-down.
- The Roaming Photobooth, Photographer W/ Instant Print package and $130 add-on were removed on 1 December 2026; the EmailJS payload no longer carries `roving_photographer`.
- New backdrop photos are still being produced; the approved existing imagery stays until they arrive.
