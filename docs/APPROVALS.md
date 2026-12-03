# Owner approvals and launch inputs

**Recorded:** 29 November 2026  
**Source:** Written answers supplied by the owner in the project conversation.  
**Approver:** Business owner (name not recorded in this file).

## Answers received

| # | Item | Answer |
| --- | --- | --- |
| 1 | Production release and one labelled live test enquiry | **Approved** |
| 2 | All 43 gallery photos plus hero and service imagery, including required permissions | **Approved** |
| 3 | Privacy notice beside the enquiry form | **Approved** |
| 4 | Business claims listed in the approval request | **Approved**. This covers public liability, travel, 360 rate, setup/space/power, package badges and the Backdrops wording/inclusions/pricing as currently presented. |
| 5 | $130 roving photographer add-on | **Approved for the Roving Photobooth only.** The page uses the catalogue name **Roaming Photobooth** for this service. **Superseded 1 December 2026 — service and add-on removed.** |
| 6 | Sydney enquiry inbox | **photoboothsydneyhire@gmail.com** — owner-designated destination. |
| 7 | Hosting | **Static hosting approved; WordPress explicitly rejected.** Owner wants GitHub-connected automatic deployment to Namecheap, similar to `vercel --prod`. |

## Scope change (1 December 2026)

The client confirmed a three-service scope, which supersedes item 5 above:

- Three services only: **Premium Photobooth**, **360 Video Booth** and **Backdrops**.
- Remove the Roaming Photobooth service and the **Photographer W/ Instant Print** package.
- Remove the **$130 roving photographer add-on** from the enquiry form and email payload.
- **Backdrops is priced from $450**, with delivery, setup and pack-down. The client confirmed on
  1 December 2026 that delivery is automatic at that price.
- The public page carries no photographer or roaming copy.
- 360 Booth keeps the existing company photos. New backdrop photos are still being produced and
  are not part of this change.

## Scope change (2 December 2026)

The client supplied `C:\Users\SSD-ORLANDO\Pictures\Sydney` and instructed:

- Replace every event photograph with the nine supplied images.
- Add a **Backdrop Styling** package to the packages section, priced **From $450**, with no duration
  and the four Backdrops inclusions.
- Remove the remaining photographer/photo-service wording. The Photographer W/ Instant Print package
  and roaming copy were already removed on 1 December 2026; the booth’s own photo features stay.
- Keep the “$” symbol and remove the public “Australian dollars” / “AUD” wording.

The old 43-photo gallery, hero/service photography and ribbon stickers are retired. The logo and
favicon stay as brand assets because the supplied folder contains no replacement. The approved
360 service photo stays because no 360 booth photo exists in the new folder.

## What this authorises

- Uploading the contents of `site/` to the approved Namecheap document root.
- Publishing the approved gallery, hero and service photography.
- Publishing the current privacy notice and the approved business claims.
- Advertising Backdrop styling from $450.
- Sending one labelled live test enquiry after the EmailJS template reCAPTCHA check is enabled and the site is deployed.

## Launch setup (completed 1 December 2026)

These were setup inputs, not new approvals, and are now complete:

- EmailJS template and reCAPTCHA v2 configured; live test accepted and inbox/Reply-To confirmed.
- Namecheap hosting, FTP account and document root `public_html` configured.
- HTTPS, canonical host and DNS/MX backups verified.
- GitHub repository and deployment secrets configured; Actions deployment passed.
- One labelled live test enquiry delivered to the approved inbox.

## Boundaries

- Do not publish phone numbers, social links, reviews or travel areas that were not part of the approved copy.
- The Roaming Photobooth was removed on 1 December 2026; do not reintroduce it or photographer offers without new approval.
- Do not put the inbox password, EmailJS private key or reCAPTCHA secret in the repository or website.
- The local preview remains loopback-only and noindex.

## Sydney local SEO coverage (3 December 2026)

The owner approved inviting enquiries from Blacktown and elsewhere in Sydney. Confirm availability and any travel fee for each venue in the quote. Keep this wording consistent in the homepage copy and search metadata.

## Google review link (3 December 2026)

The owner approved a footer link labelled “Leave a review on Google” using the official Photobooth Sydney Hire review form. Ratings and customer quotes are outside this approval.
