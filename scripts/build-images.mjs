// Build responsive WebP variants from the client's Sydney photo folder.
//
// Source: C:/Users/SSD-ORLANDO/Pictures/Sydney (read-only). This is the only
// photo source for the site. The nine supplied JPEGs replace the previous
// gallery and hero/service photography.
//
// Usage: node scripts/build-images.mjs
import { mkdir } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const sharp = require('C:/Users/SSD-ORLANDO/Documents/Project/shot-and-prints/node_modules/sharp')

const here = dirname(fileURLToPath(import.meta.url))
const source = 'C:/Users/SSD-ORLANDO/Pictures/Sydney'
const output = join(here, '..', 'site', 'assets', 'img')

// The nine supplied photos, in gallery order.
const photos = [
  {
    id: 'photo-01',
    file: 'WhatsApp Image 2026-12-01 at 5.17.06 PM (1).jpeg',
    alt: 'Pink and gold balloon styling for an 18th birthday, with a lit number 18 and a floral backdrop',
  },
  {
    id: 'photo-02',
    file: 'WhatsApp Image 2026-12-01 at 5.17.06 PM.jpeg',
    alt: 'Pink and gold balloon garlands around a personalised 16th birthday backdrop',
  },
  {
    id: 'photo-03',
    file: 'WhatsApp Image 2026-12-01 at 5.17.07 PM (1).jpeg',
    alt: 'Three celebration backdrops: a purple sequin 16th birthday, a Christmas arch and a New Year balloon display',
  },
  {
    id: 'photo-04',
    file: 'WhatsApp Image 2026-12-01 at 5.17.07 PM (2).jpeg',
    alt: 'Blue and silver balloon arch around a shimmering 80th anniversary backdrop',
  },
  {
    id: 'photo-05',
    file: 'WhatsApp Image 2026-12-01 at 5.17.07 PM.jpeg',
    alt: 'Blue and pink balloon arches and personalised pillars for a joint 13th and 15th birthday',
  },
  {
    id: 'photo-06',
    file: 'WhatsApp Image 2026-12-01 at 5.17.20 PM (1).jpeg',
    alt: 'Group of guests wearing novelty glasses posing around a wooden Sydney Photobooth booth',
  },
  {
    id: 'photo-07',
    file: 'WhatsApp Image 2026-12-01 at 5.17.20 PM.jpeg',
    alt: 'Wooden Sydney Photobooth booth with a ring light, printer and branded table at an outdoor event',
  },
  {
    id: 'photo-08',
    file: 'WhatsApp Image 2026-12-01 at 5.17.21 PM (1).jpeg',
    alt: 'Wooden photo booth with a floral curtain, props table and printer at an indoor venue',
  },
  {
    id: 'photo-09',
    file: 'WhatsApp Image 2026-12-01 at 5.17.21 PM.jpeg',
    alt: 'Two guests posing with props in front of a gold 26 balloon backdrop beside a wooden booth',
  },
]

// Hero and service card images. These are cropped to the site's 4:3 frame.
const slots = [
  {
    name: 'hero-setup',
    file: 'WhatsApp Image 2026-12-01 at 5.17.20 PM.jpeg',
    widths: [480, 720, 960],
    ratio: [4, 3],
    position: 'centre',
  },
  {
    name: 'hero-group',
    file: 'WhatsApp Image 2026-12-01 at 5.17.20 PM (1).jpeg',
    widths: [480, 720, 960],
    ratio: [4, 3],
    position: 'centre',
  },
  {
    name: 'hero-styling',
    file: 'WhatsApp Image 2026-12-01 at 5.17.21 PM.jpeg',
    widths: [480, 720, 960],
    ratio: [4, 3],
    position: 'centre',
  },
  {
    name: 'service-booth',
    file: 'WhatsApp Image 2026-12-01 at 5.17.21 PM (1).jpeg',
    widths: [480, 720, 960],
    ratio: [4, 3],
    position: 'centre',
  },
  {
    name: 'service-styling',
    file: 'WhatsApp Image 2026-12-01 at 5.17.07 PM (2).jpeg',
    widths: [480, 720, 960],
    ratio: [4, 3],
    position: 'centre',
  },
]

await mkdir(output, { recursive: true })

for (const photo of photos) {
  for (const width of [480, 960]) {
    await sharp(join(source, photo.file))
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 76, effort: 5 })
      .toFile(join(output, `${photo.id}-${width}.webp`))
  }
}

for (const photo of slots) {
  for (const width of photo.widths) {
    const height = Math.round((width * photo.ratio[1]) / photo.ratio[0])
    await sharp(join(source, photo.file))
      .rotate()
      .resize(width, height, {
        fit: 'cover',
        position: photo.position ?? 'centre',
      })
      .webp({ quality: 78, effort: 5 })
      .toFile(join(output, `${photo.name}-${width}.webp`))
  }
}

// Social share image (JPG for broad crawler support).
await sharp(join(source, 'WhatsApp Image 2026-12-01 at 5.17.21 PM.jpeg'))
  .rotate()
  .resize(1200, 630, { fit: 'cover', position: 'centre' })
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(join(output, 'og-sydney-photobooth-2026.jpg'))

console.log(`Built ${photos.length} gallery photos, ${slots.length} hero/service sets and one social image in ${output}`)
