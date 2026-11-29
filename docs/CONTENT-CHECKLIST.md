# Content and asset checklist

Checked 28 November 2026 against the read-only Shot and Prints reference project, especially
`shot-and-prints/src/content/site.js` and `shot-and-prints/Events/`. Rechecked 29 November 2026 after
the whole-codebase review remediation.

## Catalogue audit (R2)

All four services and all nine priced packages are present on the page with the source name,
duration, price and price unit. Prices are AUD.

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
| Instant print | Photographer W/ Instant Print | `photographer-instant-print` | `package-d0e0b0d8` | 1 hour | $200 | per hour |

The four services are **Premium Photobooth**, **Roaming Photobooth**, **360 Video Booth** and
**Backdrops**. Backdrops is unpriced pending client confirmation.

## Inclusion groups

The four experiences remain distinct. Do not copy a 360 feature into the standard print list or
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

The package introduction was corrected during review: it now says “Photo booth and 360 packages
include setup, styling and pack-down.” It no longer applies booth setup to the instant-print
photographer package.

### Photographer W/ Instant Print

- One professional roving photographer with an assistant
- Unlimited shots with one print per session
- Personalised photo layout
- Polaroid-style, high-quality prints
- Customised layout design
- Online gallery for all photos
- Soft copies sent via WeTransfer or Google Drive
- Travel fee may apply depending on your venue — **confirm the Sydney condition**
- The $200 hourly rate is shown in the price column instead of repeated as an inclusion

### Service summaries

The four service cards use the source feature lists: eight for Premium, four for Roaming, seven for
360 and four for Backdrops. They intentionally do not repeat the package-level public liability line.

## Photo shortlist

**Status: approved 29 November 2026.** Every photo below comes from the client's Shot and Prints
event folder. Written approval for Sydney reuse and the required model permissions is recorded in
[APPROVALS.md](APPROVALS.md). Keep the site unpublished until the deployment steps are complete.

No photo is described as a Sydney event. Alt text, captions and metadata describe the setup or the
guests without claiming the event location.

| Use | Site file | Source file | Subject / crop | Visible branding check | Approval |
| --- | --- | --- | --- | --- | --- |
| Hero 01, booth setup | `hero-booth-*.webp` | `polished-event-photobooth-setup.webp` | White booth, silver sequin backdrop, red carpet and bollards, 4:3 | No older logo legible at display size; the booth screen shows a photo and there is a small blue sticker on the base to check on the original | Approved 29 Nov 2026 |
| Hero 02, guests | `hero-guests-*.webp` | `img-3243.webp` | Group in suits with novelty glasses, 4:3 | No event branding text visible | Approved 29 Nov 2026 |
| Hero 03, 360 | `hero-360-*.webp` | `360-booth.webp` | 360 platform, ring light, gold bollards, 4:3 | Platform says “360 PHOTO BOOTH” generically | Approved 29 Nov 2026 |
| Premium service | `service-premium-*.webp` | `882cf40f-826e-4cf9-8bb8-4d6e75cafac0.webp` | Guest using the wooden booth, 4:3 | “Marshall” speaker visible; no older company logo | Approved 29 Nov 2026 |
| Roaming service | `service-roaming-*.webp` | `ccd4d8de-3476-4372-9899-b4cfec954f44.webp` | Candid group with props and glasses, 4:3 | No older company logo | Approved 29 Nov 2026 |
| 360 service | `service-360-*.webp` | `360-booth-1.webp` | 360 platform with guests waiting, 4:3 | Laptop shows generic “Capture Mode”; no older logo | Approved 29 Nov 2026 |
| Gallery 01 | `gallery-booth-guests-*.webp` | `187fca97-e3c8-43d1-a1aa-a180d79852a8.webp` | Five guests at a white booth, square | No older logo legible; the booth screen is a photo, confirm on the original | Approved 29 Nov 2026 |
| Gallery 02 | `gallery-props-*.webp` | `img-3231.webp` | Three guests with props, square | “Welcome” and “Danger! Photo booth is here” props only | Approved 29 Nov 2026 |
| Gallery 03 | `gallery-guest-*.webp` | `img-3245.webp` | Guest dancing beside a booth, square | No older logo; no event text | Approved 29 Nov 2026 |
| Gallery 04 | `gallery-gold-*.webp` | `golden-glamour-photo-booth-setup.webp` | Wooden booth and gold curtain, square | No older logo | Approved 29 Nov 2026 |
| Gallery 05 | `gallery-print-*.webp` | `4d74ee91-2b5a-45b7-abda-853be55cf5c8.webp` | Guests at the booth with printer, square | No older logo | Approved 29 Nov 2026 |
| Gallery 06 | `gallery-setup-*.webp` | `img-3253.webp` | Silver backdrop setup with props table, square | No older logo | Approved 29 Nov 2026 |
| Social share | `og-sydney-photobooth.jpg` | Derived from `img-3243.webp` | 1200 × 630 crop of the guest group | No text added | Approved 29 Nov 2026 |

There was no clear dedicated roaming-photographer frame in the supplied folder. The roaming card
uses a candid group frame as the closest representative image; it must be approved as such, or
replaced with an actual roaming photo before publication.

### Image optimisation

- Hero: 480 / 720 / 960 px wide WebP at 4:3, quality 78.
- Services: 480 / 720 / 960 px wide WebP at 4:3.
- Gallery: 400 / 640 / 960 px square WebP.
- Share image: 1200 × 630 JPEG, quality 82.
- All images have explicit dimensions, descriptive alt text, and lazy loading below the first screen.
- Initial local page load at 390 px is about 368 KB across 16 requests (HTML, CSS, JS, fonts and the
  three hero images), measured with Chromium transfer sizes on the local server after the redesign.
  The 960 px service and gallery variants are below-fold/retina extras, not part of the initial mobile
  payload.
- The Warm Frame redesign added interface labels and the owner-supplied package ribbons/badges.
  Badges such as “Best seller”, “Top rated”, “Basic”, “Most Popular”, “Best Value” and “360
  experience” remain marketing claims for owner confirmation (see below).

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
| Photos | 43 gallery photos plus hero/service imagery | Approved for Sydney reuse |

## Held back until confirmed

Phone numbers, public email address, social links, reviews/testimonials, ABN, street address,
exact travel areas, deposit/cancellation/refund policies, response-time promises, and the older
websites’ EmailJS service, template or inbox are not published.

The public page was scanned for “Melbourne”, “Shot and Prints”, phone patterns, social links,
review language and booking-policy language; the content test suite passes.

## Gallery photos and package badges (owner-supplied)

The gallery shows 43 unique photos (`scripts/gallery.json`): 9 from `Pictures/Sydney Photobooth`
and 34 from `Pictures/Shot and Prints`, with both logo files excluded and one byte-identical
duplicate skipped. They are approved for Sydney reuse as of 29 November 2026.

The owner approved the third-party names and places called out in the review, including the Mernda
CFA open day prints, the "Melbourne, Australia" strip, the "Hosanna in the highest" banners, the
"TBG 80th Anniversary" backdrop, "boundless gratitude" and the personalised birthday backdrops.

The package badges and ribbon stickers — "Basic", "Most Popular", "Best Value", "360 experience",
"Best seller" and "Top rated" — are also approved.

## Backdrops service (approved 29 November 2026)

Drafted from the owner's balloon-arch and themed backdrop photos; no price is published.
- Description: "Themed backdrops and balloon styling that set the scene for your photos, from birthday numbers and names to colour-matched arches for weddings and corporate events."
- Inclusions: Custom theme and colour palette; Balloon garlands and arches; Personalised names, numbers and signage; Professional setup and pack-down.
- The enquiry form accepts "Backdrops" as a service. The current wording and inclusions are approved; no price was supplied, so the service remains unpriced.

## Roving photographer add-on (approved 29 November 2026)

The enquiry form shows "Must-try roving photographer add-on — $130" with Yes and No pills. The
answer is optional and is sent to EmailJS as `roving_photographer` ("Yes", "No" or "Not answered").
- The $130 price is approved **for the Roaming Photobooth only**. The block stays visible as a
  promotion, but its controls are disabled until that service is selected, cleared when disabled, and
  rejected by validation for every other service.
- The template specification includes `{{roving_photographer}}`. Add it to the live Sydney EmailJS
  template and confirm the answer reaches the inbox.
