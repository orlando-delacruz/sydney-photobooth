# Sydney Photobooth design system

## World

**Warm Frame.** A warm orange editorial system adapted from the owner's reference mock: a white hero with a faint
SVG camera pattern, an orange gradient enquiry panel on cream, a peach packages band, white rounded cards, serif headings
with italic orange accents and real event photography. Brand, copy, prices and claims stay Sydney
Photobooth's own; the reference's contact details are not used, and business claims follow the owner
approval record in [docs/APPROVALS.md](docs/APPROVALS.md).

**Anti-goals:** invented contact details, socials or claims; gradient text; hard offset shadows;
decorative grid overlays.

## Colour tokens

| Token | Value | Role |
| --- | --- | --- |
| `--bg` | `#FFF8F2` | Cream page background |
| `--paper` | `#FFFFFF` | Cards, header, form |
| `--peach` | `#FDEDE0` | Packages band, process panel, open FAQ row |
| `--ink` | `#2A1B14` | Headings and body text |
| `--slate` | `#6B5145` | Secondary text |
| `--brand` | `#C2410C` | Buttons with white text (5.2:1), links, kickers |
| `--brand-deep` | `#9A3412` | Hover, footer |
| `--brand-bright` | `#F07A2E` | Icons and the featured card border |
| `--cream-accent` | `#FFE2C2` | Italic hero accent on the orange gradient |
| `--red` / `--green` / `--amber` | `#B42318` / `#0E6B45` / `#8A4B07` | Form feedback |

Hero and enquiry gradients run `#A63307` to `#E8742A`; text always sits on the dark end (white 5.3:1+).

## Type

Self-hosted **Fraunces** 600 (normal and italic) for h1/h2 and the wordmark; **Barlow** for body,
card titles, controls and prices (SIL Open Font License). Body 17 px (16 px on the narrowest
breakpoint). Kickers are uppercase 13 px with letter-spacing. Functional text stays at 12 px or above.

## Layout

Shell `min(1200px, 100% - 6vw)`. Order: sticky white header (orange logo, active underline, Book
now), white patterned hero with tilted three-photo collage and a feature row, services (4 cards, native
"Learn more"), packages (nine Shot and Prints-style cards on peach: gradient border, ribbon sticker, pill badge, big price, full inclusions, rounded Enquire button; three columns on desktop, snap strip with counter and dots below 1080 px),
gallery (all 43 photos in a three-column masonry grid with tall tiles, first 10 shown with "View more", snap strip with counter and progress bar below 1080 px), process panel (3 steps), FAQ
accordion (first answer open), orange enquiry panel with white form card, privacy block, footer.
Radii: 8 px controls, 14 px cards, 22 px panels.

## Components

- **Button** `.button` with `--primary` (brand), `--bright` (white fill, deep-orange label, for orange surfaces), `--outline`, `--on-dark`,
  `--compact`, `--submit`. Primary 52 px minimum; compact 46 px. The hero uses orange `--primary` and `--outline`; the white
  `--bright` variant is for the dark footer only.
- **Kicker**, **section head** (h2 with `<em>` accent plus a lede beside a vertical rule).
- **Service card** `.service-card`; **package card** `.package-row` inside `.package-grid`
  (`--featured` has the gold border and is lifted); **gallery tile** `.gallery-tile` inside `.gallery-strip`.
- **Sticky Book now bar** `.sticky-cta`: under 760 px only, shown after the hero, hidden over the
  form and footer, hidden without JS.
- **Active nav link** via `aria-current="true"` from `site.js`.
- **Logo**: `logo-320/640.webp` in the header and, on a white tile, in the footer.
- **Lightbox**: hero and gallery photos are `a.lightbox-link` elements to the 960 px image; `site.js`
  opens them in a native `<dialog>` with previous/next/close icon buttons, arrow keys, Esc and focus
  return. Without JS the link opens the image.
- **Button rule**: every button carries an icon (`.button`, `.package-action`, lightbox controls).
- Form primitives (`.field`, `.form-status`, `.button--submit`) are unchanged in behaviour.

## Accessibility

One h1, skip link, 3 px focus ring (white on orange surfaces), 44 px minimum targets, native
disclosures that work without JS, full-border error and success states, 320 px and 200% text reflow.

## Source of truth

`site/assets/css/styles.css` (tokens, components), `site/index.html` (content),
`site/assets/js/site.js` (nav disclosure, active link, sticky bar), `enquiry.js` and
`enquiry-core.js` (form), `PRODUCT.md` and `docs/` (product truth).

## Motion

Tokens: `--duration` 180 ms (colour and small moves), `--dur-med` 420 ms (cards, shadows),
`--dur-slow` 700 ms (reveals, image zoom), `--stagger` 80 ms, `--ease` (ease-out) and
`--ease-spring` (icons and logo). Only `transform` and `opacity` animate, plus disclosure height.

- **Hero load:** copy, prints and feature row rise in with short staggers (CSS keyframes).
- **Scroll reveals:** `site.js` tags section heads, cards, steps, FAQ rows, panels and footer columns
  with `data-reveal` and adds `is-visible` once on entry. Hidden states exist only under `.js-motion`
  (added by JS), so no-JS pages are fully visible; a 2 s safety net reveals everything if the
  observer never reports.
- **Hover:** cards lift 6 px, service and gallery photos zoom, hero prints straighten, icons pop,
  outline buttons fill left to right, footer links underline, rows and FAQ items tint. Lifts are limited
  to `(hover: hover)` devices.
- **Expand and collapse:** `site.js` animates the content after the `<summary>` (height, padding and
  opacity, 380 ms) for service details, package details, the gallery, FAQ rows and the mobile menu;
  `open` stays the source of truth and rapid toggles reverse cleanly.
- **Reduced motion:** with `prefers-reduced-motion: reduce` no reveal, animation, smooth scroll or
  disclosure animation runs. `scroll-behavior: smooth` is enabled only for `no-preference`.

## Footer and service grid (latest)

- **Footer:** dark espresso (`#24150F` to `#1A0F0A`) with an orange CTA band ("Ready to plan your celebration?"), a white logo tile, and three link groups (Explore, Services, Get in touch). Links are 40 px targets with a sliding orange bar on hover; the bottom bar has the copyright, photo note and a round back-to-top button.
- **Service grid:** four equal-height cards (4 columns above 1180 px, 2 from 761 px, 1 below); "Learn more" sits at the bottom of every card.
- **Card hover:** service and package cards lift 6 px with a deeper shadow through one transform and shadow transition (`--dur-med`), only on hover-capable devices.
