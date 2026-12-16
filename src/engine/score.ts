import type { FlagHit, RiskLevel } from './types'

export const MAX_INPUT = 20_000
export const MEDIUM_AT = 25
export const HIGH_AT = 55

export function levelFor(score: number): RiskLevel {
  if (score >= HIGH_AT) return 'high'
  if (score >= MEDIUM_AT) return 'medium'
  return 'low'
}

export function levelLabel(level: RiskLevel): string {
  if (level === 'high') return 'High risk'
  if (level === 'medium') return 'Medium risk'
  return 'Low risk'
}

export function scoreHits(hits: Array<{ ruleId: string; weight: number }>): number {
  const base = new Map<string, number>()
  const extra = new Map<string, number>()
  for (const hit of hits) {
    if (!base.has(hit.ruleId)) base.set(hit.ruleId, hit.weight)
    else extra.set(hit.ruleId, Math.min(6, (extra.get(hit.ruleId) ?? 0) + 3))
  }
  let sum = 0
  for (const [id, weight] of base) sum += weight + (extra.get(id) ?? 0)
  return Math.max(0, Math.min(100, sum))
}

export function uniqueTitles(hits: Array<{ title: string }>, limit = 3): string[] {
  const titles: string[] = []
  const seen = new Set<string>()
  for (const hit of hits) {
    if (seen.has(hit.title)) continue
    seen.add(hit.title)
    titles.push(hit.title)
    if (titles.length >= limit) break
  }
  return titles
}

export function summarize(level: RiskLevel, hits: FlagHit[]): string {
  const titles = uniqueTitles([...hits].sort((a, b) => b.weight - a.weight), 3)
  if (titles.length === 0) return 'No common scam pattern stood out in this message.'
  const list = titles.join(', ')
  if (level === 'high') return `This reads like a scam. Strongest signs: ${list}.`
  if (level === 'medium') return `This has some warning signs: ${list}.`
  return `A few weak signals showed up (${list}). They are not enough, on their own, to call this a scam.`
}

export function shareSummary(analysis: { level: RiskLevel; score: number; hits: Array<{ title: string; weight?: number }> }): string {
  const titles = uniqueTitles([...analysis.hits].sort((a, b) => (b.weight ?? 0) - (a.weight ?? 0)), 5)
  return [
    `Scam Radar: ${levelLabel(analysis.level)} (${analysis.score}/100)`,
    titles.length ? `Clues: ${titles.join('; ')}` : 'Clues: none of the usual patterns',
    'The original message is not included.',
    'Checked privately on this device.',
    'Educational aid, not a guarantee.',
  ].join('\n')
}

export function groupHits(hits: FlagHit[]): FlagHit[] {
  const map = new Map<string, FlagHit>()
  for (const hit of hits) {
    if (!map.has(hit.ruleId)) map.set(hit.ruleId, hit)
  }
  return [...map.values()].sort((a, b) => b.weight - a.weight || a.title.localeCompare(b.title))
}
