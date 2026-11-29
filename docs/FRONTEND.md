# Frontend design

## Visual direction

**Warm Frame** — a warm, editorial Sydney celebration site built on the owner-approved orange,
cream and espresso palette. Fraunces headings with italic orange accents sit beside real event
photography, white rounded cards and a peach packages band. The system is documented in
[DESIGN.md](../DESIGN.md); tokens and components live in `site/assets/css/styles.css`.

The opening is a white hero with a faint camera pattern, a left-aligned headline and two actions,
a tilted three-photo collage and a feature row. Below it, four service cards lead into nine package
cards, a 43-photo gallery and a three-step process panel. The page closes with an orange gradient
enquiry panel and an espresso footer.

| Design role | Value |
| --- | --- |
| Page background | Cream `#FFF8F2` |
| Cards, header and form | White `#FFFFFF` |
| Packages band and open rows | Peach `#FDEDE0` |
| Headings and body | Ink `#2A1B14` |
| Secondary text | Slate `#6B5145` |
| Main action, links and kickers | Brand orange `#C2410C` |
| Hover and footer | Deep orange `#9A3412` |
| Icons and featured border | Bright orange `#F07A2E` |
| Hero and enquiry accent | Cream `#FFE2C2` on the orange gradient |

Fraunces 600 (normal and italic) is used for headings and the wordmark; Barlow for body, controls,
prices and metadata. Both are self-hosted OFL font files.

## Page structure

| Section | Layout and behaviour |
| --- | --- |
| Header and `#home` | Sticky white header with logo, seven section links, active-link underline and a compact **Book now** action. Below 1080 px the links use a native `<details>` disclosure. The hero holds the headline, quote/gallery actions, a three-photo collage and a four-item feature row. |
| `#services` | Four equal-height service cards: Premium Photobooth, Roaming Photobooth, 360 Video Booth and Backdrops. Each has a photo, icon, summary, native “Learn more” disclosure with its own inclusions and an enquiry action. |
| `#packages` | Peach band with nine catalogue cards in a three-column grid on desktop. Cards carry a gradient border, optional ribbon sticker and badge, duration, large price, full inclusion list and a Book now action. The Three-Hour Photo Booth is featured. Below 1080 px the cards become a snap strip with a counter and progress dots. |
| `#gallery` | Three-column masonry grid of 43 photos with tall tiles and descriptive alt text. The first 10 are shown; **View more** reveals the rest. Below 1080 px it becomes a snap strip with a counter and progress bar. |
| `#how-it-works` | Peach process panel with three numbered steps: Book Now, Plan, Celebrate. |
| `#faq` | Two-column FAQ with a sticky intro and native disclosure rows; the first answer starts open. |
| `#enquiry` | Orange gradient panel beside a white form card. The form includes contact details, event date, venue, service, package, an always-visible “must-try” $130 roving photographer add-on whose controls enable only for the Roaming Photobooth, message, spam check, inline errors and a privacy notice. |
| Footer | Espresso closing block with a **Ready to plan your celebration?** band, white logo tile, Explore/Services/Get in touch link groups, photo note, copyright and back-to-top action. |

## Typography and readability

- Body 17 px (16 px on the narrowest breakpoint), line-height 1.65.
- Kickers are uppercase 13 px with letter-spacing; functional text stays at 12 px or above.
- Display headings use Fraunces with balanced wrapping; cards and prices use Barlow.
- Package inclusion text is 14 px; controls and metadata remain readable at 320 px.
- Headings use balanced wrapping; paragraphs use pretty wrapping.

## Components and tokens

- Colour, type, spacing, radius, elevation and motion tokens are defined in `:root`.
- Buttons share one family: primary, bright, outline, on-dark, compact, header and submit variants.
  Every button carries an icon; primary actions are at least 52 px.
- Service cards, package cards, check lists, badges, ribbons and the gallery grid are shared patterns.
- Hero and gallery photos are lightbox links. `site.js` opens them in a native `<dialog>` with
  previous/next/close controls, arrow keys, Escape and focus return; without JS the image opens directly.
- The mobile navigation is a native `<details>` disclosure. `site.js` closes it on initial mobile load
  and after link activation, and Escape closes it only at the mobile breakpoint. On desktop Escape is
  left to the browser so the open navigation and focus are never lost.
- A mobile sticky **Book now** bar appears after the hero and hides over the form and footer. It is
  hidden without JavaScript.
- Form primitives keep the existing validation, status, spam-check and fail-closed behaviour.

## Accessibility and responsive behaviour

- One main heading and a logical heading order; skip link; visible 3 px focus ring (white on orange).
- All controls retain at least 44 px targets; primary CTA at least 52 px.
- Full-border error, success and uncertain states; no colour-only feedback.
- No horizontal page overflow at 320, 390, 768, 1024 or 1440 px; 200% text at 768 px; a 304 px
  reCAPTCHA widget is contained at 320 px.
- No-JS navigation, service details and FAQ fallback; reduced-motion support; images reserve space,
  use descriptive alt text and load lazily below the first screen.
- Preview builds are noindex and carry a blank EmailJS configuration, so a regenerated preview cannot
  switch to live sending even if production settings are present. The production page stays indexable.
