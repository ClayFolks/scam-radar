const SAME_LENGTH: Record<string, string> = {
  '\u00a0': ' ',
  '\u2019': "'",
  '\u2018': "'",
  '\u02bc': "'",
  '\u201c': '"',
  '\u201d': '"',
}

function isZeroWidth(ch: string): boolean {
  return ch === '\u200b' || ch === '\u200c' || ch === '\u200d' || ch === '\ufeff'
}

export interface PreparedText {
  scan: string
  map: number[]
}

export function prepare(original: string): PreparedText {
  let scan = ''
  const map: number[] = []
  for (let i = 0; i < original.length; i++) {
    const ch = original[i]
    if (isZeroWidth(ch)) continue
    map.push(i)
    scan += SAME_LENGTH[ch] ?? ch
  }
  return { scan, map }
}

export function mapSpan(prep: PreparedText, originalLength: number, start: number, end: number): { start: number; end: number } {
  if (prep.map.length === 0 || start >= prep.map.length) {
    return { start: originalLength, end: originalLength }
  }
  const safeStart = Math.max(0, start)
  const oStart = prep.map[safeStart]
  if (end <= safeStart) return { start: oStart, end: oStart }
  if (end >= prep.map.length) return { start: oStart, end: originalLength }
  return { start: oStart, end: prep.map[end - 1] + 1 }
}
