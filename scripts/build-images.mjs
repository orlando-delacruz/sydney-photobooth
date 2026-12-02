// Build responsive WebP variants from the client's Sydney photo folder.
//
// Source: C:/Users/SSD-ORLANDO/Pictures/Sydney (read-only). This is the only
// photo source for the site. The nine supplied JPEGs replace the previous
// gallery and hero/service photography.
//
// Usage: node scripts/build-images.mjs
import { mkdir, readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const sharp = require('C:/Users/SSD-ORLANDO/Documents/Project/shot-and-prints/node_modules/sharp')

const here = dirname(fileURLToPath(import.meta.url))
const source = 'C:/Users/SSD-ORLANDO/Pictures/Sydney'
const output = join(here, '..', 'site', 'assets', 'img')

// The nine supplied photos, in gallery order.
const gallery = JSON.parse(await readFile(join(here, 'gallery.json'), 'utf8'))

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

for (const photo of gallery) {
  for (const width of [480, 960]) {
    await sharp(photo.source)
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

console.log(`Built ${gallery.length} gallery photos, ${slots.length} hero/service sets and one social image in ${output}`)
