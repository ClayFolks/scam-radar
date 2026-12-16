import { buildAdvice } from './advice'
import { prepare, mapSpan } from './prepare'
import { collectLinkReports, detectScanHits } from './rules'
import { levelFor, MAX_INPUT, scoreHits, summarize } from './score'
import type { Analysis } from './types'

export function analyze(rawInput: string): Analysis {
  const raw = typeof rawInput === 'string' ? rawInput : ''
  const truncated = raw.length > MAX_INPUT
  const sliced = truncated ? raw.slice(0, MAX_INPUT) : raw
  const prep = prepare(sliced)
  const hits = detectScanHits(prep.scan)
    .map((hit) => {
      const span = mapSpan(prep, sliced.length, hit.start, hit.end)
      return { ...hit, start: span.start, end: span.end, text: sliced.slice(span.start, span.end) }
    })
    .filter((hit) => hit.start >= 0 && hit.end > hit.start && hit.end <= sliced.length)
    .sort((a, b) => a.start - b.start || b.weight - a.weight)

  const score = scoreHits(hits)
  const level = levelFor(score)
  return {
    inputLength: raw.length,
    truncated,
    score,
    level,
    hits,
    links: collectLinkReports(prep.scan),
    advice: buildAdvice(hits, level, truncated),
    summary: summarize(level, hits),
  }
}
