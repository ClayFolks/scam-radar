import { deflateSync } from 'node:zlib'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c >>> 0
  }
  return table
})()

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length, 0)
  const name = Buffer.from(type)
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(Buffer.concat([name, data])), 0)
  return Buffer.concat([length, name, data, crc])
}

function encodePng(size, pixels) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  const raw = Buffer.alloc((size * 4 + 1) * size)
  for (let y = 0; y < size; y++) {
    const row = y * (size * 4 + 1)
    raw[row] = 0
    pixels.copy(raw, row + 1, y * size * 4, (y + 1) * size * 4)
  }
  return Buffer.concat([signature, chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}

function blend(dst, src) {
  const alpha = src[3] / 255
  const dstA = dst[3] / 255
  const outA = alpha + dstA * (1 - alpha)
  if (outA === 0) return [0, 0, 0, 0]
  const channel = (index) => Math.round((src[index] * alpha + dst[index] * dstA * (1 - alpha)) / outA)
  return [channel(0), channel(1), channel(2), Math.round(outA * 255)]
}

function insideRound(x, y, size, radius) {
  if (radius <= 0) return true
  const cx = x < radius ? radius : x > size - radius ? size - radius : x
  const cy = y < radius ? radius : y > size - radius ? size - radius : y
  return (x - cx) ** 2 + (y - cy) ** 2 <= radius * radius
}

function paint(size, maskable) {
  const pixels = Buffer.alloc(size * size * 4)
  const pine = [12, 107, 82, 255]
  const cream = [243, 239, 230, 255]
  const gold = [231, 163, 23, 255]
  const radius = maskable ? 0 : size * 0.22
  const reach = size * (maskable ? 0.26 : 0.32)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const index = (y * size + x) * 4
      if (!insideRound(x + 0.5, y + 0.5, size, radius)) continue
      let color = pine
      const dx = x + 0.5 - size / 2
      const dy = y + 0.5 - size / 2
      const distance = Math.hypot(dx, dy)
      for (const ring of [0.42, 0.7, 1]) {
        if (Math.abs(distance - reach * ring) < size * 0.012) color = cream
      }
      const angle = Math.atan2(dy, dx)
      if (distance < reach && angle > -2.55 && angle < -0.85) color = blend(color, [...gold, 200])
      if (distance < reach && Math.abs(angle + 0.85) < 0.045) color = gold
      const blipX = size / 2 + reach * 0.38
      const blipY = size / 2 - reach * 0.22
      if (Math.hypot(x - blipX, y - blipY) < size * 0.045) color = gold
      if (Math.hypot(x - blipX, y - blipY) < size * 0.018) color = cream
      if (distance < size * 0.03) color = cream
      pixels[index] = color[0]
      pixels[index + 1] = color[1]
      pixels[index + 2] = color[2]
      pixels[index + 3] = color[3]
    }
  }
  return pixels
}

function downscale(src, srcSize, dstSize) {
  const factor = srcSize / dstSize
  const dst = Buffer.alloc(dstSize * dstSize * 4)
  for (let y = 0; y < dstSize; y++) {
    for (let x = 0; x < dstSize; x++) {
      let r = 0
      let g = 0
      let b = 0
      let a = 0
      let n = 0
      const x0 = Math.floor(x * factor)
      const x1 = Math.floor((x + 1) * factor)
      const y0 = Math.floor(y * factor)
      const y1 = Math.floor((y + 1) * factor)
      for (let yy = y0; yy < y1; yy++) {
        for (let xx = x0; xx < x1; xx++) {
          const index = (yy * srcSize + xx) * 4
          const alpha = src[index + 3] / 255
          r += src[index] * alpha
          g += src[index + 1] * alpha
          b += src[index + 2] * alpha
          a += alpha
          n++
        }
      }
      const out = (y * dstSize + x) * 4
      if (a === 0 || n === 0) continue
      dst[out] = Math.round(r / a)
      dst[out + 1] = Math.round(g / a)
      dst[out + 2] = Math.round(b / a)
      dst[out + 3] = Math.round((a / n) * 255)
    }
  }
  return dst
}

const outDir = path.resolve('public/icons')
await mkdir(outDir, { recursive: true })

async function writeIcon(name, size, maskable) {
  const sample = size * 2
  const pixels = downscale(paint(sample, maskable), sample, size)
  await writeFile(path.join(outDir, name), encodePng(size, pixels))
}

await writeIcon('icon-192.png', 192, false)
await writeIcon('icon-512.png', 512, false)
await writeIcon('icon-maskable-512.png', 512, true)
console.log('Wrote icons to public/icons')
