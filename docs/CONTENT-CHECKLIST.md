# Content and asset checklist

Checked 28 November 2026 against the read-only Shot and Prints reference project, especially
`shot-and-prints/src/content/site.js` and `shot-and-prints/Events/`. Rechecked 29 November 2026 after
the whole-codebase review remediation, and updated 1 December 2026 for the three-service scope.

## Catalogue audit (R2)

All three services and all nine priced packages are present on the page with the source name,
duration, price and price unit. Prices are AUD internally; the public page shows the “$” symbol
without an explicit currency sentence. Backdrops is offered from $450 as both a service and the
**Backdrop Styling** package.

| Group | Package on page | Source key | Source inquiry ID | Duration | Price | Unit |
| --- | --- | --- | --- | --- | --- | --- |
| Photo booth | The Two-Hour Photo Booth | `two-hour` | `starter` | 2 hours | $350 | total |
| Photo booth | The Three-Hour Photo Booth | `three-hour` | `standard` | 3 hours | $450 | total |
| Photo booth | The Four Hours Photobooth | `four-hour` | `package-2f448986` | 4 hours | $550 | total |
| Photo booth | The Five Hours Photobooth | `five-hour` | `package-67ecd9dc` | 5 hours | $650 | total |
| 360 video | The 360 Video Booth — 2 Hours | `360-two-hour` | `package-6e84ea58` | 2 hours | $300 | total |
| 360 video | The 360 Video Booth — 3 Hours | `360-three-hour` | `premium` | 3 hours | $450 | total |
| 360 video | The 360 Video Booth — 4 Hours | `360-four-hour` | `package-0689298e` | 4 hours | $600 | total |
| 360 video | The 360 Video Booth — 5 Hours | `360-five-hour` | `package-2f49d866` | 5 hours | $750 | total |
| Backdrops | Backdrop Styling | — | — | — | From $450 | from |

The three services are **Premium Photobooth**, **360 Video Booth** and **Backdrops**. Backdrops is
offered from $450. The Roaming Photobooth and Photographer W/ Instant Print package were removed on
1 December 2026.

## Inclusion groups

The three experiences remain distinct. Do not copy a 360 feature into the standard print list or
vice versa.

### Photo booth packages (2, 3, 4 and 5 hours)

- Professional setup and styling
- Studio-quality photos with custom templates
- Personalised event branding and photo layouts
- Luxury backdrops and fun props
- Instant photo printing and digital sharing
- Unlimited photo sessions
- Red carpet and gold bollard setup
- Professional setup and pack-down
- Public liability insured — **confirm the cover applies to Sydney bookings before publication**

### 360 Video Booth packages (2, 3, 4 and 5 hours)

- 360 slow-motion video capture
- Personalised video overlays and event branding
- Fun props and guest interaction
- Instant digital sharing via QR code
- Professional lighting for premium videos
- Red carpet and gold bollard setup
- Professional setup and pack-down
- Public liability insured — **same confirmation needed**

The source lists extended 360 hire at **$150 per additional hour**. It is shown as a group note.
Confirm the Sydney rate before publication.

The package introduction says "Photo booth and 360 packages include setup, styling and pack-down; backdrop styling includes delivery, setup and pack-down."

### Service summaries

The three service cards use the source feature lists: eight for Premium, seven for 360 and four for
Backdrops. They intentionally do not repeat the package-level public liability line.

## Photo shortlist

**Status: approved 29 November 2026.** Every photo below comes from the client's Shot and Prints
event folder. Written approval for Sydney reuse and the required model permissions is recorded in
[APPROVALS.md](APPROVALS.md). Keep the site unpublished until the deployment steps are complete.

No photo is described as a Sydney event. Alt text, captions and metadata describe the setup or the
guests without claiming the event location.

| Use | Site file | Source file | Subject / crop | Approval |
| --- | --- | --- | --- | --- |
| Hero 01, booth setup | `hero-setup-*.webp` | `WhatsApp Image 2026-12-01 at 5.17.20 PM.jpeg` | Wooden booth, ring light, printer and branded table, 4:3 | Supplied by client 2 Dec 2026 |
| Hero 02, guests | `hero-group-*.webp` | `WhatsApp Image 2026-12-01 at 5.17.20 PM (1).jpeg` | Guests with novelty glasses around the booth, 4:3 | Supplied by client 2 Dec 2026 |
| Hero 03, backdrop | `hero-styling-*.webp` | `WhatsApp Image 2026-12-01 at 5.17.21 PM.jpeg` | Couple at the booth with a gold “26” balloon backdrop, 4:3 | Supplied by client 2 Dec 2026 |
| Premium service | `service-booth-*.webp` | `WhatsApp Image 2026-12-01 at 5.17.21 PM (1).jpeg` | Booth with floral curtain, props and printer, 4:3 | Supplied by client 2 Dec 2026 |
| 360 service | `service-360-*.webp` | Kept from the approved 29 Nov 2026 set | 360 platform, ring light and bollards, 4:3 | Approved 29 Nov 2026 — no 360 photo exists in the new folder |
| Backdrops service | `service-styling-*.webp` | `WhatsApp Image 2026-12-01 at 5.17.07 PM (2).jpeg` | Blue and silver 80th anniversary backdrop, 4:3 | Supplied by client 2 Dec 2026 |
| Gallery | `photo-01-*.webp` … `photo-09-*.webp` | The nine files in `C:\Users\SSD-ORLANDO\Pictures\Sydney` | Five backdrop setups and four booth/guest photos | Supplied by client 2 Dec 2026 |
| Social share | `og-sydney-photobooth-2026.jpg` | Derived from `…5.17.21 PM.jpeg` | 1200 × 630 crop of the couple and booth | Supplied by client 2 Dec 2026 |

The logo (`logo-320/640.webp`) and favicon (`assets/favicon.svg`) are brand assets, not event
photography, and remain in place because the supplied folder contains no replacement. The package
ribbon stickers were removed; package cards keep their text badges.

Model-release permission for the identifiable guests in the group and couple photos is not separately
recorded in this file; the client supplied the folder and instructed its use on 2 December 2026.


### Image optimisation

- Hero: 480 / 720 / 960 px wide WebP at 4:3, quality 78.
- Services: 480 / 720 / 960 px wide WebP at 4:3.
- Gallery: 480 / 960 px wide WebP, preserving each photo's aspect ratio.
- Share image: 1200 × 630 JPEG, quality 82.
- All images have explicit dimensions, descriptive alt text, and lazy loading below the first screen.
- Initial local page load at 390 px stays within the browser suite's 450 KB transfer budget (HTML,
  CSS, JS, fonts and the three hero images). The 960 px service and gallery variants are
  below-fold/retina extras, not part of the initial mobile payload.
- The Warm Frame redesign added interface labels and owner-supplied package badges. Badges such as
  “Basic”, “Most Popular”, “Best Value” and “360 experience” remain marketing claims for owner
  confirmation (see below). The ribbon sticker images were removed on 2 December 2026.

## Copy claims (approved 29 November 2026)

| Item | Current copy | Status |
| --- | --- | --- |
| Public liability | "Public liability insured" in booth and 360 inclusions | Approved for Sydney |
| Travel | "Travel fee may apply depending on your venue" and "any travel cost" in the FAQ | Approved; no exact travel areas published |
| 360 extension | "Extended hire is $150 per additional hour" | Approved |
| Space/power | Three by three metres with a power point | Approved |
| Arrival/setup | "We arrive early, set up quietly" | Approved |
| Package popularity | "Most booked", "Most popular" and related badges | Approved |
| Privacy notice | Notice beside the form | Approved |
| Photos | Nine supplied photos plus the retained 360 service photo | Client supplied the folder on 2 Dec 2026 |

## Held back until confirmed

Phone numbers, public email address, social links, reviews/testimonials, ABN, street address,
exact travel areas, deposit/cancellation/refund policies, response-time promises, and the older
websites’ EmailJS service, template or inbox are not published.

The public page was scanned for “Melbourne”, “Shot and Prints”, phone patterns, social links,
review language and booking-policy language; the content test suite passes.

## Gallery photos and package badges (owner-supplied)

The gallery shows the nine photos supplied in `C:\Users\SSD-ORLANDO\Pictures\Sydney`
(`scripts/gallery.json`), replacing the previous 43-photo library. The nine files are a mix of
backdrop styling and booth/guest photos. The client instructed their use on 2 December 2026.

The “TBG 80th Anniversary”, “Annicha 18th”, “Winona 16th” and “Jacob & Charlie / Chloe” backdrops are
included in the supplied set. The old Mernda CFA, Melbourne strip and “Hosanna in the highest”
imagery is no longer published.

The package badges — “Basic”, “Most Popular”, “Best Value”, “360 experience” and “Styling” — remain.
The ribbon sticker images were removed on 2 December 2026.

## Backdrops service and package (priced 1 December 2026)

- Service price: **From $450**.
- Description: "Themed backdrops and balloon styling that set the scene for your photos, from birthday numbers and names to colour-matched arches for weddings and corporate events."
- Package name: **Backdrop Styling**, shown in the packages section as “From $450” with no duration.
- Inclusions: Custom theme and colour palette; Balloon garlands and arches; Personalised names, numbers and signage; Delivery, setup and pack-down.
- The enquiry form accepts "Backdrops" as a service and "Backdrop Styling" as a package; the
  service can still be booked without choosing a package.

## Roving photographer add-on (removed 1 December 2026)

The Roaming Photobooth, Photographer W/ Instant Print package and $130 add-on were removed at the
client's direction. No photographer or roaming copy appears on the public page, and the EmailJS
payload no longer carries `roving_photographer`.
