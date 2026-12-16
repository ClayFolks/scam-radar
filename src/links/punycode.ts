const BASE = 36
const TMIN = 1
const TMAX = 26
const SKEW = 38
const DAMP = 700
const INITIAL_BIAS = 72
const INITIAL_N = 128
const MAX_INT = 0x7fffffff

function adapt(delta: number, numPoints: number, firstTime: boolean): number {
  let next = firstTime ? Math.floor(delta / DAMP) : delta >> 1
  next += Math.floor(next / numPoints)
  let k = 0
  while (next > ((BASE - TMIN) * TMAX) >> 1) {
    next = Math.floor(next / (BASE - TMIN))
    k += BASE
  }
  return k + Math.floor(((BASE - TMIN + 1) * next) / (next + SKEW))
}

function digitValue(code: number): number {
  if (code >= 0x30 && code < 0x3a) return 26 + (code - 0x30)
  if (code >= 0x41 && code < 0x5b) return code - 0x41
  if (code >= 0x61 && code < 0x7b) return code - 0x61
  return BASE
}

export function decodePunycode(input: string): string {
  const output: number[] = []
  let i = 0
  let n = INITIAL_N
  let bias = INITIAL_BIAS
  let basic = input.lastIndexOf('-')
  if (basic < 0) basic = 0
  for (let j = 0; j < basic; j++) {
    const code = input.charCodeAt(j)
    if (code >= 0x80) throw new Error('Invalid punycode')
    output.push(code)
  }
  let index = basic > 0 ? basic + 1 : 0
  while (index < input.length) {
    const oldi = i
    let w = 1
    for (let k = BASE; ; k += BASE) {
      if (index >= input.length || w > MAX_INT) throw new Error('Invalid punycode')
      const digit = digitValue(input.charCodeAt(index++))
      if (digit >= BASE) throw new Error('Invalid punycode')
      i += digit * w
      const t = k <= bias ? TMIN : k >= bias + TMAX ? TMAX : k - bias
      if (digit < t) break
      w *= BASE - t
    }
    const out = output.length + 1
    bias = adapt(i - oldi, out, oldi === 0)
    n += Math.floor(i / out)
    i %= out
    if (n > 0x10ffff) throw new Error('Invalid punycode')
    output.splice(i, 0, n)
    i++
  }
  return String.fromCodePoint(...output)
}

export function toUnicodeHost(hostname: string): string {
  return hostname
    .split('.')
    .map((label) => {
      const lower = label.toLowerCase()
      if (!lower.startsWith('xn--')) return label
      try {
        const decoded = decodePunycode(lower.slice(4))
        return decoded || label
      } catch {
        return label
      }
    })
    .join('.')
}
