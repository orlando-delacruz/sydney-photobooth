// Build responsive WebP variants from the client's event photos.
//
// Source: the sibling Shot and Prints project (read-only). These photos are
// used in the local preview pending written approval for Sydney reuse.
//
// Usage: node scripts/build-images.mjs
import { copyFile, mkdir, readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const sharp = require('C:/Users/SSD-ORLANDO/Documents/Project/shot-and-prints/node_modules/sharp')

const here = dirname(fileURLToPath(import.meta.url))
const source = 'C:/Users/SSD-ORLANDO/Documents/Project/shot-and-prints/Events'
const output = join(here, '..', 'site', 'assets', 'img')

const photos = [
  {
    name: 'hero-booth',
    file: 'polished-event-photobooth-setup.webp',
    widths: [480, 720, 960],
    ratio: [4, 3],
  },
  {
    name: 'hero-guests',
    file: 'img-3243.webp',
    widths: [480, 720, 960],
    ratio: [4, 3],
  },
  {
    name: 'hero-360',
    file: '360-booth.webp',
    widths: [480, 720, 960],
    ratio: [4, 3],
    position: 'centre',
  },
  {
    name: 'service-premium',
    file: '882cf40f-826e-4cf9-8bb8-4d6e75cafac0.webp',
    widths: [480, 720, 960],
    ratio: [4, 3],
    position: 'centre',
  },
  {
    name: 'service-360',
    file: '360-booth-1.webp',
    widths: [480, 720, 960],
    ratio: [4, 3],
    position: 'centre',
  },
]

await mkdir(output, { recursive: true })

for (const photo of photos) {
  const input = join(source, photo.file)
  for (const width of photo.widths) {
    const height = Math.round((width * photo.ratio[1]) / photo.ratio[0])
    const target = join(output, `${photo.name}-${width}.webp`)
    await sharp(input)
      .rotate()
      .resize(width, height, {
        fit: 'cover',
        position: photo.position ?? 'centre',
      })
      .webp({ quality: 78, effort: 5 })
      .toFile(target)
  }
}

// Full photo library from the owner's folders (scripts/gallery.json: source, alt text, size).
// Photos narrower than 960 px get a single 480 px file so nothing is upscaled.
const gallery = JSON.parse(await readFile(join(here, 'gallery.json'), 'utf8'))
for (const item of gallery) {
  for (const width of [480, 960]) {
    if (width === 960 && item.width < 960) continue
    await sharp(item.source)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 76, effort: 5 })
      .toFile(join(output, `${item.id}-${width}.webp`))
  }
}

// Service images taken from the gallery library: Backdrops (pink and gold balloon arch) and
// Roaming Photobooth (instant event prints on cream satin).
for (const [name, id] of [['service-backdrops', 'gallery-06'], ['service-roaming', 'gallery-37']]) {
  const item = gallery.find((photo) => photo.id === id)
  for (const width of [480, 720, 960]) {
    await sharp(item.source)
      .rotate()
      .resize(width, Math.round((width * 3) / 4), { fit: 'cover', position: 'centre' })
      .webp({ quality: 78, effort: 5 })
      .toFile(join(output, `${name}-${width}.webp`))
  }
}

// Logo (transparent) and package ribbon stickers.
const logoSource = 'C:/Users/SSD-ORLANDO/Pictures/Sydney Photobooth/logo-nobg.png'
for (const width of [320, 640]) {
  await sharp(logoSource).resize({ width }).webp({ quality: 88, effort: 5 }).toFile(join(output, `logo-${width}.webp`))
}
await copyFile(join(source, 'best-seller-224.webp'), join(output, 'ribbon-best-seller.webp'))
await copyFile(join(source, 'top-rated-224.webp'), join(output, 'ribbon-top-rated.webp'))

// Social share image (JPG for broad crawler support).
await sharp(join(source, 'img-3243.webp'))
  .rotate()
  .resize(1200, 630, { fit: 'cover', position: 'centre' })
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(join(output, 'og-sydney-photobooth.jpg'))

console.log(`Built ${photos.length} responsive photo sets and ${gallery.length} gallery photos in ${output}`)

