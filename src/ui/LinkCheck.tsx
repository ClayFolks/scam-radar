import { useId, useState } from 'react'
import { inspectLink } from '../links/inspect'
import { levelLabel } from '../engine/score'
import type { LinkReport } from '../engine/types'
import { ScoreDial } from './ScoreDial'

export function LinkCheck() {
  const fieldId = useId()
  const [value, setValue] = useState('')
  const [report, setReport] = useState<LinkReport | null>(null)

  function run(next = value) {
    if (!next.trim()) return
    setReport(inspectLink(next))
  }

  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <section className="card p-5 sm:p-6">
        <h1 id="view-title" tabIndex={-1} className="font-display text-3xl text-ink sm:text-4xl">
          Inspect a link
        </h1>
        <p className="mt-2 text-muted">
          Paste a web address. Scam Radar looks for disguised letters, a brand on the wrong site, shorteners, raw IP numbers, an @ trick, a long chain of subdomains, and risky endings.
        </p>
        <label htmlFor={fieldId} className="mt-5 block text-sm font-semibold text-ink">
          Web address
        </label>
        <div className="composer-wrap mt-2">
          <input
            id={fieldId}
            data-testid="url-input"
            className="composer min-h-0 py-3"
            inputMode="url"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="https://example.com"
            value={value}
            onChange={(event) => {
              setValue(event.target.value)
              setReport(null)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                run()
              }
            }}
          />
        </div>
        <button type="button" className="btn btn-primary mt-4" data-testid="inspect-button" disabled={!value.trim()} onClick={() => run()}>
          Inspect link
        </button>
      </section>

      {report && (
        <section className="card p-5 sm:p-6" aria-live="polite" data-testid="link-result">
          {!report.ok ? (
            <p className="text-lg text-ink">{report.error}</p>
          ) : (
            <div>
              <div className="flex flex-wrap items-center gap-4">
                <ScoreDial score={report.score} level={report.level} />
                <div>
                  <p className={`level-pill level-${report.level}`}>{levelLabel(report.level)}</p>
                  <h2 className="mt-3 break-all font-display text-3xl text-ink">{report.hostname}</h2>
                </div>
              </div>
              <dl className="mt-6 grid gap-3 sm:grid-cols-3">
                <div>
                  <dt className="text-sm font-semibold text-muted">Scheme</dt>
                  <dd className="text-ink">{report.protocol?.replace(':', '')}</dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold text-muted">Site</dt>
                  <dd className="break-all text-ink">{report.hostname}</dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold text-muted">Path</dt>
                  <dd className="break-all text-ink">{report.pathname || '/'}</dd>
                </div>
              </dl>
              {report.flags.length === 0 ? (
                <p className="mt-6 text-ink">
                  Nothing in this address matches the usual tricks. That does not make the message safe. Read the words around the link too.
                </p>
              ) : (
                <ul className="mt-6 space-y-3">
                  {report.flags.map((flag) => (
                    <li key={flag.id} className="rounded-2xl border border-line px-4 py-3">
                      <p className="font-semibold text-ink">{flag.title}</p>
                      <p className="mt-1 text-muted">{flag.explanation}</p>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-4 text-sm text-muted">The address is not turned into a link you can tap.</p>
            </div>
          )}
        </section>
      )}
    </div>
  )
}
