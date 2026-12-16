import { segmentText } from '../engine/segment'
import type { FlagHit } from '../engine/types'

export function HighlightedText({ text, hits }: { text: string; hits: FlagHit[] }) {
  const segments = segmentText(text, hits)
  return (
    <p className="whitespace-pre-wrap text-[1.05rem] leading-7 text-ink">
      {segments.map((segment, index) => {
        if (segment.hits.length === 0) return <span key={index}>{segment.text}</span>
        const label = segment.hits.map((hit) => `${hit.title}. ${hit.explanation}`).join(' ')
        return (
          <mark
            key={index}
            tabIndex={0}
            className="flag-mark"
            aria-label={label}
            onClick={(event) => event.currentTarget.classList.toggle('is-open')}
          >
            {segment.text}
            <span className="flag-tip" role="tooltip">
              {segment.hits.map((hit) => (
                <span key={hit.ruleId} className="block">
                  <strong className="font-semibold">{hit.title}. </strong>
                  {hit.explanation}
                </span>
              ))}
            </span>
          </mark>
        )
      })}
    </p>
  )
}
