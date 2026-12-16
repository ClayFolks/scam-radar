import type { FlagHit } from './types'

export interface Segment {
  text: string
  hits: FlagHit[]
}

export function segmentText(text: string, hits: FlagHit[]): Segment[] {
  const valid = hits.filter((hit) => hit.start >= 0 && hit.end <= text.length && hit.start < hit.end)
  const points = new Set<number>([0, text.length])
  for (const hit of valid) {
    points.add(hit.start)
    points.add(hit.end)
  }
  const sorted = [...points].sort((a, b) => a - b)
  const segments: Segment[] = []
  for (let i = 0; i < sorted.length - 1; i++) {
    const start = sorted[i]
    const end = sorted[i + 1]
    if (end <= start) continue
    const covering = valid.filter((hit) => hit.start <= start && hit.end >= end)
    const seen = new Set<string>()
    const unique: FlagHit[] = []
    for (const hit of covering) {
      if (seen.has(hit.ruleId)) continue
      seen.add(hit.ruleId)
      unique.push(hit)
    }
    unique.sort((a, b) => b.weight - a.weight)
    segments.push({ text: text.slice(start, end), hits: unique })
  }
  return segments
}
