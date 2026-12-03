# Save Session Snapshot

Written by `/save`, read by `/load`. Only the text between the markers changes.

<!-- SESSION_SNAPSHOT_START -->
# Latest Session Snapshot

## 1. Session Metadata

- **Saved at:** 2026-12-03 09:19 +08:00
- **Repository:** `https://github.com/orlando-delacruz/sydney-photobooth` (public).
- **Branch / HEAD:** `main` / `ce5628f` (equal to `origin/main`).
- **Tool and model:** OpenCode; DeepSeek V4.1 Flash 1017 (`deepseek-v4.1-flash`).
- **Objective:** add the Backdrop Styling package, remove the public AUD wording, replace all event photography with the nine client-supplied images, and deploy the result live.
- **Phase:** Deployed and verified on 2 December 2026. The site is live with nine package cards and nine gallery photos. Remaining work is monitoring and optional follow-ups, not implementation.
- **Context notes:** The session started from the `/load` snapshot at `b3127ff` and includes the package, image and deployment work completed afterwards. Older verification records remain historical where marked.

## 2. Current Project State

- **Live site:** `https://photoboothsydneyhire.com.au/` over HTTPS; `/index.html` and `https://www` redirect to the apex. `http://www` still takes two hops at the host level.
- **Catalogue:** three services (Premium Photobooth, 360 Video Booth, Backdrops) and nine package cards. The ninth is **Backdrop Styling**, From $450, no duration.
- **Photography:** the gallery uses the nine files supplied in `C:\Users\SSD-ORLANDO\Pictures\Sydney`. The old 43-photo gallery, old hero/service photos and ribbon stickers are removed. The logo, favicon and approved 360 service photo remain as documented exceptions.
- **Public currency copy:** the “$” symbol remains and the public “Australian dollars” / “AUD” sentences are removed. Structured data keeps `priceCurrency: AUD`.
- **Live form:** `site/assets/js/emailjs-config.js` has the public Sydney IDs and `liveSending: true`; reCAPTCHA v2 renders. The Backdrop Styling card pre-selects `Backdrops` + `Backdrop Styling` in the live form.
- **Hosting:** Namecheap shared cPanel, document root `public_html`, dedicated FTP account, GitHub Actions FTPS deployment.
- **DNS/TLS:** `@` A record `162.0.235.4`; `www` CNAME to the apex. MX/email forwarding unchanged. Standard SSL covers apex and `www`.
- **Server config:** root `.htaccess` enforces HTTPS, apex canonical, security headers and JavaScript revalidation. It is applied manually and is outside the `site/` upload.
- **Repository:** clean apart from this uncommitted snapshot.

## 3. Important Decisions

- Backdrops is both a service and a **Backdrop Styling** package: **From $450**, no duration, with custom theme/colour palette, balloon garlands and arches, personalised names/numbers/signage, and delivery/setup/pack-down.
- The booth and 360 packages are unchanged. No photographer, roaming or photo-service offer is public; the booth’s own photo features stay because they define the product.
- Public prices use “$” without an explicit currency sentence. JSON-LD keeps `priceCurrency: AUD` because the business is priced in Australian dollars.
- Every event photo must come from the supplied Sydney folder. The client’s 2 December instruction supersedes the previous 43-photo approval.
- The logo and favicon are brand assets, not event photography, and stay because the folder has no replacement. The approved 360 service photo stays because the folder has no 360 booth photo.
- New image filenames are used so stale cached images cannot survive the replacement. A deployment cleanup step deletes the retired files from the live document root.
- Deploy via GitHub Actions to Namecheap FTPS; upload `site/` only. The root `.htaccess` must not be deleted by cleanup.
- No new dependencies were added. The image build uses the existing local `sharp` package.

## 4. Completed Work

- Added the **Backdrop Styling** package card, form option, `PACKAGES` validation entry and package/service matching.
- Removed the public “Australian dollars” / “AUD” sentences from the packages intro, package footnote, FAQ and JSON-LD FAQ.
- Rewrote `scripts/build-images.mjs` to source only `C:/Users/SSD-ORLANDO/Pictures/Sydney` and to read the nine gallery entries from `scripts/gallery.json`.
- Generated nine gallery photos (480/960), three hero sets, three service sets and a new 1200×630 OG image. Removed 100 old image paths from `site/`.
- Updated the gallery to nine tiles with no “View more” control, hid the toggle in `site/assets/js/site.js`, and refreshed gallery/hero/OG alt text.
- Removed the package ribbon images and kept the text badges; added the “Styling” badge.
- Updated Node, browser and SEO tests for nine packages, nine photos and the new currency copy.
- Updated `README.md`, `PRODUCT.md`, `DESIGN.md`, `docs/APPROVALS.md`, `docs/CONTENT-CHECKLIST.md`, `docs/FRONTEND.md`, `docs/REQUIREMENTS.md`, `docs/VERIFICATION.md`, `docs/RELEASE-READINESS.md` and `docs/VERIFICATION-RESULTS.md`.
- Added `deploy/obsolete-images.txt` and a GitHub Actions cleanup step that removes the retired image paths after the FTPS upload.
- Set `site/sitemap.xml` `lastmod` to `2026-12-02`.
- Committed and pushed `fe8b539` (package, images, tests, docs), `6c45f21` (deployment record) and `ce5628f` (image build reads `gallery.json`).
- Deployed with GitHub Actions run `46807688866`; the upload and cleanup steps passed.
- Live checks confirmed nine package rows, nine gallery tiles, Backdrop Styling form prefill, no AUD wording, all 100 retired image URLs returning 404, new images returning 200, and the updated sitemap.
- Earlier work retained: live EmailJS/reCAPTCHA, confirmed inbox/Reply-To, SEO remediation, Search Console verification and the review records.

## 5. Git Working Tree

- **Staged:** none.
- **Unstaged:** `workflow/save-session.md` only — this snapshot. It was already modified by an earlier `/save`; `/save` keeps it uncommitted.
- **Untracked:** none.
- **Deleted or renamed:** the old gallery, hero, service, ribbon and OG images were deleted and committed in `fe8b539`.
- **Branch:** `main`, tracking `origin/main`; HEAD `ce5628f`.
- **Unfinished work in the tree:** none apart from this snapshot.

## 6. Pending Tasks

- The 360 service card still uses its previously approved 360 photo because the new folder has no 360 booth image. Replace it when the client supplies one.
- Written model-release permission for the identifiable guests in the group and couple photos is not separately recorded; the client supplied the folder and instructed its use on 2 December 2026.
- Optional: Firefox/Safari cross-browser checks.
- Optional: monitor Search Console indexing after the content change.
- Optional: the one-hop `http://www` redirect requires a host-level LiteSpeed change; cPanel reports Force HTTPS Off.
- No open code bugs are known. `workflow/save-session.md` stays uncommitted by design.

## 7. Verification State

- **Node:** 63/63 passed on 2 December 2026.
- **Auckland:** 24/24 passed on 2 December 2026.
- **Browser:** 54/54 passed on 2 December 2026; evidence in `docs/verification/browser-results.json` and `docs/verification/screenshots/`.
- **Lighthouse 13.6.0:** Accessibility 100, Best Practices 100, SEO 100 on the production build.
- **Deployment:** GitHub Actions run `46807688866` succeeded, including the retired-image cleanup.
- **Live HTTPS:** apex `200`; `/index.html` `301` to apex; `https://www` `301` to apex; `http://www` remains two hops.
- **Live catalogue:** nine package rows; Backdrop Styling text and form prefill verified.
- **Live images:** new hero, gallery, service and OG images return 200; all 100 retired image URLs return 404.
- **Live copy:** no “Australian dollars” or “Prices are in AUD” text; `priceCurrency: AUD` remains in JSON-LD.
- **Sitemap:** `lastmod` `2026-12-02`.
- **Cache:** `assets/js/emailjs-config.js` returns `no-cache, must-revalidate`.
- **Not performed:** EmailJS dashboard history check, Firefox/Safari checks, Search Console reindex request.

## 8. Next Session Instructions

1. Read `docs/RELEASE-READINESS.md`, `docs/VERIFICATION-RESULTS.md`, `docs/CONTENT-CHECKLIST.md` and `docs/APPROVALS.md` before changing anything.
2. If the client supplies a 360 booth photo, add it to `C:/Users/SSD-ORLANDO/Pictures/Sydney`, update the `service-360` slot in `scripts/build-images.mjs`, rebuild images, update alt text/docs, run the suites and deploy.
3. Do not reintroduce the old 43-photo gallery, ribbon stickers, AUD wording or photographer offers without new approval.
4. Keep the root `.htaccess`, logo and favicon in place. The deployment cleanup reads `deploy/obsolete-images.txt`; keep it scoped to retired files only.
5. Do not change MX, email forwarding or the `www`/apex DNS records without approval.
6. After any deploy, check the live package card, form prefill, image URLs and sitemap, then record the run ID.

## 9. Execution Recommendation

- **Mode:** monitoring and small maintenance follow-ups; not a redesign or implementation phase.
- **Model:** DeepSeek V4.1 Flash.
- **Effort:** low.
<!-- SESSION_SNAPSHOT_END -->
