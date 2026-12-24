import { useEffect, useId, useState } from 'react'
import { quizById, tryExamples } from '../data/content'
import { analyze } from '../engine/analyze'
import { buildSafetyChecklist, generateScamScenario, type ScenarioKind } from '../engine/advice'
import { groupHits, HIGH_AT, levelLabel, MEDIUM_AT, shareSummary } from '../engine/score'
import type { Analysis } from '../engine/types'
import { HighlightedText } from './Highlighted'
import { ScoreDial } from './ScoreDial'
import { downloadShareCard } from './shareImage'
import { ProPill, requirePro, usePro } from '../pro'
import type { ThemeName } from './theme'

export function Analyzer({ theme }: { theme: ThemeName }) {
  const fieldId = useId()
  const [text, setText] = useState('')
  const [result, setResult] = useState<Analysis | null>(null)
  const [shareUrl, setShareUrl] = useState<string | null>(null)
  const pro = usePro()
  const [shareError, setShareError] = useState('')
  const [copied, setCopied] = useState(false)
  const [manualCopy, setManualCopy] = useState('')

  useEffect(() => {
    return () => {
      if (shareUrl) URL.revokeObjectURL(shareUrl)
    }
  }, [shareUrl])

  function run(next = text) {
    const value = next.trim()
    if (!value) return
    setResult(analyze(next))
    setCopied(false)
    setManualCopy('')
    setShareError('')
    if (shareUrl) URL.revokeObjectURL(shareUrl)
    setShareUrl(null)
    window.setTimeout(() => {
      document.getElementById('check-result')?.scrollIntoView({ block: 'start' })
    }, 30)
  }

  async function saveCard() {
    if (!result) return
    setShareError('')
    try {
      const url = await downloadShareCard(result, theme)
      setShareUrl((current) => {
        if (current) URL.revokeObjectURL(current)
        return url
      })
    } catch {
      setShareError('The image could not be created in this browser. Copy the summary instead.')
    }
  }

  async function copySummary() {
    if (!result) return
    const summary = shareSummary(result)
    try {
      await navigator.clipboard.writeText(summary)
      setCopied(true)
      setManualCopy('')
    } catch {
      setCopied(false)
      setManualCopy(summary)
    }
  }

  const grouped = result ? groupHits(result.hits) : []

  function downloadChecklist() {
    if (!result) return
    const content = buildSafetyChecklist(result.score, levelLabel(result.level), grouped.map((g) => g.title))
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'scam-radar-safety-checklist.txt'
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 id="view-title" tabIndex={-1} className="font-display text-3xl text-ink sm:text-4xl">
              Check a message
            </h1>
            <p className="mt-2 max-w-prose text-muted">
              Paste a text, email, DM, or link. The score is a checklist, not a promise, and it stays on this device.
            </p>
          </div>
        </div>
        <label htmlFor={fieldId} className="mt-5 block text-sm font-semibold text-ink">
          Suspicious message
        </label>
        <div className="composer-wrap mt-2">
          <textarea
            id={fieldId}
            data-testid="message-input"
            className="composer"
            value={text}
            placeholder="Paste the message here. Links are shown as text so you do not open them by accident."
            onChange={(event) => {
              setText(event.target.value)
              setResult(null)
            }}
            onKeyDown={(event) => {
              if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
                event.preventDefault()
                run()
              }
            }}
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2" aria-label="Examples">
          {tryExamples.map((example) => (
            <button
              key={example.id}
              type="button"
              className="chip"
              onClick={() => {
                const sample = quizById(example.quizId)
                if (!sample) return
                setText(sample.text)
                run(sample.text)
              }}
            >
              {example.label}
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Practice scenario generator">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">Generate practice scam:</span>
          {(['delivery', 'bank', 'support', 'job'] as ScenarioKind[]).map((kind) => {
            const sc = generateScamScenario(kind)
            return (
              <button
                key={kind}
                type="button"
                className="chip"
                onClick={() => {
                  setText(sc.text)
                  run(sc.text)
                }}
              >
                ⚡ {sc.label}
              </button>
            )
          })}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-primary" data-testid="analyze-button" disabled={!text.trim()} onClick={() => run()}>
            Check message
          </button>
          <p className="text-sm text-muted">
            <span className="hidden sm:inline">Ctrl or Cmd + Enter. </span>
            Nothing is uploaded.
          </p>
        </div>
      </section>

      <section className="card p-5 sm:p-6" aria-live="polite" id="check-result" data-testid="result">
        {!result ? (
          <div>
            <h2 className="font-display text-2xl text-ink">What you get</h2>
            <ol className="mt-4 space-y-4 text-ink">
              <li>
                <p className="font-semibold">A plain risk label</p>
                <p className="text-muted">Low, medium, or high, plus the number behind it.</p>
              </li>
              <li>
                <p className="font-semibold">The words that raised it</p>
                <p className="text-muted">Highlighted in the message, with a short reason you can tap.</p>
              </li>
              <li>
                <p className="font-semibold">A next step</p>
                <p className="text-muted">What to do before you pay, tap, or reply. Then a card you can send without the original text.</p>
              </li>
            </ol>
          </div>
        ) : (
          <div>
            <div className="flex flex-wrap items-center gap-4">
              <ScoreDial score={result.score} level={result.level} />
              <div className="min-w-0 flex-1">
                <h2 className={`font-display text-4xl tone-${result.level}`}>{levelLabel(result.level)}</h2>
                <p className="mt-2 text-lg leading-7 text-ink">{result.summary}</p>
                <p className="mt-2 text-sm text-muted">
                  Low is under {MEDIUM_AT}. Medium is {MEDIUM_AT}–{HIGH_AT - 1}. High starts at {HIGH_AT}.
                </p>
              </div>
            </div>

            <h3 className="mt-6 text-sm font-semibold uppercase tracking-[0.14em] text-muted">Message</h3>
            <p className="mt-1 text-sm text-muted">Highlighted words are the clues. Tap or focus one for the reason. Links stay as text.</p>
            <div className="mt-3 rounded-2xl border border-line bg-[var(--bg)] p-4">
              <HighlightedText text={text.slice(0, 20_000)} hits={result.hits} />
            </div>

            <h3 className="mt-6 text-sm font-semibold uppercase tracking-[0.14em] text-muted">Clues</h3>
            {grouped.length === 0 ? (
              <p className="mt-2 text-ink">No wording or link pattern from the checklist showed up.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {grouped.map((hit) => (
                  <li key={hit.ruleId} className="rounded-2xl border border-line px-4 py-3">
                    <p className="font-semibold text-ink">{hit.title}</p>
                    <p className="mt-1 text-muted">{hit.explanation}</p>
                  </li>
                ))}
              </ul>
            )}

            <h3 className="mt-6 text-sm font-semibold uppercase tracking-[0.14em] text-muted">
              What to do next {!pro && <ProPill />}
            </h3>
            {pro ? (
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-ink">
                {result.advice.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ol>
            ) : (
              <button
                type="button"
                className="mt-3 w-full rounded-2xl border border-dashed border-line px-4 py-4 text-left text-muted"
                onClick={() => requirePro("'What to do next' advice")}
              >
                Tailored next steps for this message are part of Pro. <span className="font-semibold text-[var(--accent)]">Unlock Pro</span>
              </button>
            )}

            {result.links.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">Links in the message</h3>
                <ul className="mt-3 space-y-3">
                  {result.links.map((link) => (
                    <li key={link.raw} className="rounded-2xl border border-line px-4 py-3">
                      <p className="break-all font-semibold text-ink">{link.hostname ?? link.raw}</p>
                      <p className="mt-1 break-all text-sm text-muted">{link.raw}</p>
                      {link.flags.length === 0 ? (
                        <p className="mt-2 text-sm text-muted">No address trick stood out on its own.</p>
                      ) : (
                        <p className="mt-2 text-sm text-ink">{link.flags.map((flag) => flag.title).join(' · ')}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  if (!pro && !requirePro('Share-card PNG export')) return
                  void saveCard()
                }}
              >
                Download share card {!pro && <ProPill />}
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => void copySummary()}>
                {copied ? 'Summary copied' : 'Copy summary'}
              </button>
              <button type="button" className="btn btn-ghost" onClick={downloadChecklist}>
                Download Safety Checklist
              </button>
            </div>
            <p className="mt-3 text-sm text-muted">The card and the summary leave out the message, so you can warn someone without forwarding the scam.</p>
            {shareError && <p className="mt-2 text-sm text-[var(--danger)]">{shareError}</p>}
            {manualCopy && (
              <textarea className="composer mt-3 min-h-28" readOnly value={manualCopy} aria-label="Summary to copy by hand" />
            )}
            {shareUrl && (
              <img src={shareUrl} alt="Share card showing the risk label and clue titles, without the original message." className="mt-4 w-full rounded-2xl border border-line" />
            )}
            <p className="mt-4 text-sm text-muted">Educational aid, not a guarantee. A careful scam can score low, and a messy real message can score high.</p>
          </div>
        )}
      </section>
    </div>
  )
}
