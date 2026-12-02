# Sydney Photobooth — product context

## Product

Sydney Photobooth is a single-page landing site for a Sydney photo booth, 360 video booth and
backdrop styling business. The page helps event organisers compare three services and eight
published packages, see real event photography, and send an availability or quote enquiry.

**Intended domain:** <https://photoboothsydneyhire.com.au/>  
**Surface mode:** Persuade — the visitor decides and acts.  
**Primary action:** Make an enquiry.

## Audience and job

People planning Sydney weddings, corporate events, birthdays, engagements, school formals and
private celebrations. They need to answer three questions quickly:

1. Which setup suits my venue and crowd?
2. What does it cost and what is included?
3. Can I check availability without a long sales process?

## Product truth

- Three services: **Premium Photobooth**, **360 Video Booth** and **Backdrops** (from $450,
  including delivery, setup and pack-down).
- Nine packages: eight across photo booth hire and 360 video, plus a **Backdrop Styling** package
  from $450. Names, durations, prices, units and inclusions come from the client's catalogue. The
  Roaming Photobooth, Photographer W/ Instant Print package and $130 add-on were removed on
  1 December 2026. See [docs/CONTENT-CHECKLIST.md](docs/CONTENT-CHECKLIST.md).
- The page is one scrolling document with section links. There is no booking engine, payment flow or
  client dashboard.
- Enquiries are validated in the browser and delivered by a dedicated Sydney EmailJS template when
  live settings are confirmed. Until then the local preview simulates; public hosts with missing
  settings fail closed.
- All event photos are supplied client images marked preview-only pending written Sydney reuse
  approval. The privacy notice and several business claims also need owner confirmation before
  publication.

## Boundaries

- Do not invent phone numbers, email addresses, social links, reviews, travel areas, booking terms,
  response times, insurance or other business claims.
- Preserve the catalogue and the enquiry contract.
- The production release is gated by the items in [docs/RELEASE-READINESS.md](docs/RELEASE-READINESS.md).
- Keep the public site to one page.

## Success

A visitor can understand the three services, compare packages without hunting, see credible event
photography, and reach a usable enquiry form from any relevant CTA. The page must remain fast,
keyboard accessible and readable on a 320 px screen.

The design system is documented in [DESIGN.md](DESIGN.md).
