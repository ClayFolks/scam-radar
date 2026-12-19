import { useState } from 'react'
import { guides } from '../data/content'
import { ProPill, requirePro, usePro } from '../pro'

export function Guides() {
  const pro = usePro()
  const [open, setOpen] = useState(pro ? (guides[0]?.id ?? '') : '')
  return (
    <div className="mx-auto max-w-3xl">
      <h1 id="view-title" tabIndex={-1} className="font-display text-3xl text-ink sm:text-4xl">
        Common scams
      </h1>
      <p className="mt-2 max-w-prose text-muted">
        Short field notes for the messages people forward to family. Open one when you want the signs and the next step.
      </p>
      <div className="mt-6 space-y-3">
        {guides.map((guide) => {
          const expanded = open === guide.id
          return (
            <article key={guide.id} className="card overflow-hidden">
              <h2>
                <button
                  type="button"
                  className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left"
                  aria-expanded={expanded}
                  aria-controls={`guide-${guide.id}`}
                  onClick={() => {
                    if (!pro && !requirePro('Family scam guides')) return
                    setOpen(expanded ? '' : guide.id)
                  }}
                >
                  <span>
                    <span className="block font-display text-2xl text-ink">{guide.title}</span>
                    <span className="mt-1 block text-muted">{guide.lede}</span>
                  </span>
                  <span className="mt-1 text-sm font-semibold text-[var(--accent)]" aria-hidden="true">
                    {!pro ? <ProPill /> : expanded ? 'Close' : 'Open'}
                  </span>
                </button>
              </h2>
              {expanded && (
                <div id={`guide-${guide.id}`} className="grid gap-5 border-t border-line px-5 py-4 sm:grid-cols-2">
                  <div>
                    <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">How it usually looks</h3>
                    <ul className="mt-2 list-disc space-y-2 pl-5 text-ink">
                      {guide.signs.map((sign) => (
                        <li key={sign}>{sign}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">What to do</h3>
                    <ul className="mt-2 list-disc space-y-2 pl-5 text-ink">
                      {guide.actions.map((action) => (
                        <li key={action}>{action}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </article>
          )
        })}
      </div>
    </div>
  )
}
