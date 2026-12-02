# Sydney Photobooth

One-page marketing site for Sydney Photobooth, built as semantic HTML, CSS and browser JavaScript in `site/`.

**Local preview:** <http://127.0.0.1:4173/> while the local server is running.

**Production URL (intended):** <https://photoboothsydneyhire.com.au/>

## Current status

- Local build, responsive layout, keyboard behaviour, catalogue, image loading, the Warm Frame redesign and the simulated enquiry flow are complete and verified.
- The page is **published** at <https://photoboothsydneyhire.com.au/>. Owner approvals are recorded in [docs/APPROVALS.md](docs/APPROVALS.md). The live enquiry test was accepted by EmailJS and reCAPTCHA; inbox delivery and Reply-To were confirmed on 1 December 2026.
- The catalogue has three services and nine package cards, including **Backdrop Styling from $450**. The site uses the nine photos supplied in `C:\Users\SSD-ORLANDO\Pictures\Sydney`; the old 43-photo gallery was removed.
- Live sending is enabled in `site/assets/js/emailjs-config.js`. The local preview still writes a blank config and simulates; a public host with incomplete configuration disables the form instead of accepting details.
- The local preview is generated into `preview/` with noindex metadata and a disallow-all robots file. The production page in `site/` stays indexable.
- Read [docs/RELEASE-READINESS.md](docs/RELEASE-READINESS.md) before any deployment.

## Run locally

```powershell
node scripts/build-preview.mjs
python -m http.server 4173 --bind 127.0.0.1 --directory preview
```

Then open <http://127.0.0.1:4173/>. Rebuild `preview/` after changing `site/`. `npm run serve` starts the protected preview server.

The form supports a local test switch while EmailJS is disconnected:

- `?sim=success` (default)
- `?sim=reject`
- `?sim=timeout`
- `?sim=network`
- `?sim=slow` (for testing repeat clicks)

These query values only choose a simulated response. Form details are never written to the URL, browser storage or logs.

## Tests

```powershell
node --test tests/*.test.js
```

This runs 63 catalogue, validation, date/time-zone, SEO, preview-protection, deployment and send-seam checks without a browser.

For browser verification, the preview server must be running:

```powershell
node scripts/verify.mjs
```

The script needs Playwright. It uses the cached package in this environment, or set `PLAYWRIGHT_PATH` to another local Playwright package. It runs **54** browser checks against the protected preview. Results are written to `docs/verification/browser-results.json`, with screenshots in `docs/verification/screenshots/`.

A Lighthouse 13.6 run on the local production build (served separately from `site/`) scored 100 for
Accessibility, Best Practices and SEO. The saved reports are in `docs/verification/lighthouse.json`
and `lighthouse.html`. The noindex preview is intentionally not the SEO audit target.

## Rebuild images

```powershell
node scripts/build-images.mjs
```

This reads the hero and service photos from the sibling Shot and Prints project (read-only), and the full gallery from the owner's two Pictures folders listed in `scripts/gallery.json` and writes responsive WebP files into `site/assets/img/`. Adjust the source path in the script if the reference project moves.

## Structure

```text
site/                     Publishable production web root
  index.html
  404.html
  robots.txt
  sitemap.xml
  assets/
    css/styles.css        Tokens, components, sections and responsive rules
    js/site.js            Progressive mobile-nav disclosure
    js/enquiry.js         Form controller and package prefill
    js/enquiry-core.js    Pure validation, dates and EmailJS send seam
    js/emailjs-config.js  Public IDs only; blank until Sydney settings exist
    img/                  Responsive event photos (480/720/960 and 400/640/960)
    fonts/                Self-hosted Barlow and Fraunces (OFL)
preview/                  Generated local-only preview (noindex; gitignored)
.github/workflows/        GitHub Actions FTPS deployment to Namecheap
docs/                     Specifications, approvals, verification and release notes
scripts/                  Image build, protected preview build and browser verification
tests/                    Node test runner checks
PRODUCT.md                Product truth and boundaries
DESIGN.md                 Warm Frame design system
```

Deployment setup is documented in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). Owner approvals are in
[docs/APPROVALS.md](docs/APPROVALS.md).

Reference projects (`shot-and-prints`, `melbourne-photobooth-hire`) are read-only and are not part of this deployment.

