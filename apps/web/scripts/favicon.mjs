// Gera o ícone "jg/" usado em todos os projetos.
// Uso: bun scripts/favicon.mjs <pasta public> <caminho do favicon.ico>
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { crc32, deflateSync } from 'node:zlib'

// Traços numa grade de 32x32: "jg" em branco e a barra em cinza.
const STROKE = 3
const DOT = { x: 6.6, y: 6.6, radius: 1.9 }
const circle = Array.from({ length: 49 }, (_, i) => {
  const angle = (i / 48) * 2 * Math.PI
  return [14.5 + 4 * Math.cos(angle), 16.5 + 4 * Math.sin(angle)]
})
// Curva suave entre a base da haste e a ponta da perna do "j" e do "g".
const curve = (from, control, to) =>
  Array.from({ length: 25 }, (_, i) => {
    const t = i / 24
    return from.map(
      (value, k) => (1 - t) ** 2 * value + 2 * (1 - t) * t * control[k] + t * t * to[k],
    )
  })
const LETTERS = [
  [[6.6, 12.2], ...curve([6.6, 21.8], [6.6, 25.8], [3.7, 25.8])],
  circle,
  [[18.5, 12.5], ...curve([18.5, 21.4], [18.5, 25.8], [13.2, 25.8])],
]
const SLASH = [
  [
    [22.7, 25.6],
    [28.2, 6.4],
  ],
]

const BACKGROUND = [10, 10, 10]
const WHITE = [250, 250, 250]
const GRAY = [128, 128, 128]

function distance(x, y, lines) {
  let nearest = Number.POSITIVE_INFINITY

  for (const line of lines) {
    for (let i = 1; i < line.length; i++) {
      const [ax, ay] = line[i - 1]
      const [bx, by] = line[i]
      const length = (bx - ax) ** 2 + (by - ay) ** 2
      const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / length))
      nearest = Math.min(nearest, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)))
    }
  }

  return nearest
}

// Quanto do pixel está dentro da forma, para as bordas saírem suaves.
const coverage = (inside, scale) => Math.min(1, Math.max(0, inside * scale + 0.5))

const mix = (from, to, amount) =>
  from.map((value, i) => Math.round(value + (to[i] - value) * amount))

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data])
  const frame = Buffer.alloc(8)
  frame.writeUInt32BE(data.length, 0)
  frame.writeUInt32BE(crc32(body), 4)
  return Buffer.concat([frame.subarray(0, 4), body, frame.subarray(4)])
}

function png(size, rounded) {
  const scale = size / 32
  const radius = rounded ? size * 0.1875 : 0
  const rows = Buffer.alloc(size * (size * 4 + 1))

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / scale
      const v = (y + 0.5) / scale
      const dot = DOT.radius - Math.hypot(u - DOT.x, v - DOT.y)
      const white = Math.max(dot, STROKE / 2 - distance(u, v, LETTERS))
      const gray = STROKE / 2 - distance(u, v, SLASH)
      const color = mix(mix(BACKGROUND, GRAY, coverage(gray, scale)), WHITE, coverage(white, scale))
      const dx = Math.max(radius - x - 0.5, x + 0.5 - (size - radius), 0)
      const dy = Math.max(radius - y - 0.5, y + 0.5 - (size - radius), 0)
      const alpha = radius ? Math.round(255 * coverage(radius - Math.hypot(dx, dy), 1)) : 255
      rows.set([...color, alpha], y * (size * 4 + 1) + 1 + x * 4)
    }
  }

  const header = Buffer.alloc(13)
  header.writeUInt32BE(size, 0)
  header.writeUInt32BE(size, 4)
  header.set([8, 6], 8)

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(rows)),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

function ico(sizes) {
  const images = sizes.map((size) => png(size, true))
  const directory = Buffer.alloc(6 + 16 * sizes.length)
  directory.writeUInt16LE(1, 2)
  directory.writeUInt16LE(sizes.length, 4)

  let offset = directory.length

  for (const [index, image] of images.entries()) {
    const entry = 6 + 16 * index
    directory.set([sizes[index], sizes[index]], entry)
    directory.writeUInt16LE(1, entry + 4)
    directory.writeUInt16LE(32, entry + 6)
    directory.writeUInt32LE(image.length, entry + 8)
    directory.writeUInt32LE(offset, entry + 12)
    offset += image.length
  }

  return Buffer.concat([directory, ...images])
}

const [folder, icoFile] = process.argv.slice(2)

if (!folder || !icoFile) {
  console.error('Uso: bun scripts/favicon.mjs <pasta public> <caminho do favicon.ico>')
  process.exit(1)
}

// iOS e Android recortam o ícone sozinhos: esses ficam quadrados.
const FILES = [
  ['favicon-16x16.png', 16, true],
  ['favicon-32x32.png', 32, true],
  ['apple-touch-icon.png', 180, false],
  ['android-chrome-192x192.png', 192, false],
  ['android-chrome-512x512.png', 512, false],
]

for (const [name, size, rounded] of FILES) writeFileSync(join(folder, name), png(size, rounded))

writeFileSync(icoFile, ico([16, 32, 48]))

console.log(`${FILES.length + 1} ícones gerados`)
