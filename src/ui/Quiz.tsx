import { useRef, useState, type PointerEvent } from 'react'
import { quizItems, type QuizItem } from '../data/content'
import { ProPill, requirePro, usePro } from '../pro'

/** Free tier: the first 5 quiz messages. */
export const FREE_QUIZ_COUNT = 5

type Verdict = QuizItem['verdict']

interface Miss {
  item: QuizItem
  picked: Verdict
}

export function Quiz() {
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<Verdict | null>(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [streak, setStreak] = useState(0)
  const [best, setBest] = useState(0)
  const [misses, setMisses] = useState<Miss[]>([])
  const [done, setDone] = useState(false)
  const [drag, setDrag] = useState(0)
  const start = useRef<{ x: number; y: number } | null>(null)
  const locked = useRef(false)
  const item = quizItems[index]
  const pro = usePro()
  const freeDone = !pro && index >= FREE_QUIZ_COUNT

  function reset() {
    setIndex(0)
    setPicked(null)
    setCorrectCount(0)
    setStreak(0)
    setBest(0)
    setMisses([])
    setDone(false)
    setDrag(0)
  }

  function choose(verdict: Verdict) {
    if (!item || picked || done) return
    const correct = verdict === item.verdict
    const nextStreak = correct ? streak + 1 : 0
    setPicked(verdict)
    setCorrectCount((count) => count + (correct ? 1 : 0))
    setStreak(nextStreak)
    setBest((current) => Math.max(current, nextStreak))
    if (!correct) setMisses((current) => [...current, { item, picked: verdict }])
  }

  function next() {
    if (!pro && index + 1 >= FREE_QUIZ_COUNT) {
      setIndex(FREE_QUIZ_COUNT)
      setPicked(null)
      setDrag(0)
      return
    }
    if (index + 1 >= quizItems.length) {
      setDone(true)
      return
    }
    setIndex((current) => current + 1)
    setPicked(null)
    setDrag(0)
  }

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (picked || done) return
    start.current = { x: event.clientX, y: event.clientY }
    locked.current = false
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (!start.current || picked) return
    const dx = event.clientX - start.current.x
    const dy = event.clientY - start.current.y
    if (!locked.current) {
      if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) {
        start.current = null
        return
      }
      if (Math.abs(dx) < 12) return
      locked.current = true
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    setDrag(dx)
  }

  function onPointerUp(event: PointerEvent<HTMLElement>) {
    if (!start.current) return
    const dx = event.clientX - start.current.x
    start.current = null
    locked.current = false
    setDrag(0)
    if (dx <= -80) choose('scam')
    else if (dx >= 80) choose('legit')
  }

  if (freeDone && !done) {
    return (
      <section className="mx-auto max-w-2xl card p-5 sm:p-7" aria-live="polite">
        <h1 id="view-title" tabIndex={-1} className="font-display text-4xl text-ink">
          Free round complete
        </h1>
        <p className="mt-3 text-lg text-ink">
          You finished the first {FREE_QUIZ_COUNT} of {quizItems.length} messages and spotted {correctCount} of {FREE_QUIZ_COUNT}.
        </p>
        <button
          type="button"
          className="mt-5 w-full rounded-2xl border border-dashed border-line px-4 py-5 text-left text-muted"
          onClick={() => requirePro('Quiz messages 6-' + quizItems.length)}
        >
          <span className="font-semibold text-ink">
            Messages {FREE_QUIZ_COUNT + 1}-{quizItems.length}, streaks and full results <ProPill />
          </span>
          <span className="mt-1 block">Unlock Pro to keep playing the rest of the quiz.</span>
        </button>
        <button type="button" className="btn btn-primary mt-6" onClick={reset}>
          Try the free round again
        </button>
      </section>
    )
  }

  if (done) {
    return (
      <section className="mx-auto max-w-2xl card p-5 sm:p-7" aria-live="polite">
        <h1 id="view-title" tabIndex={-1} className="font-display text-4xl text-ink">
          {correctCount === quizItems.length ? 'Clean sweep' : 'Round complete'}
        </h1>
        <p className="mt-3 text-lg text-ink">
          You spotted {correctCount} of {quizItems.length}. Best streak: {best}.
        </p>
        <p className="mt-2 text-muted">A streak counts correct answers in a row. Misses are listed so the lesson is still there.</p>
        {misses.length > 0 && (
          <ul className="mt-5 space-y-4">
            {misses.map((miss) => (
              <li key={miss.item.id} className="rounded-2xl border border-line px-4 py-3">
                <p className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
                  You said {miss.picked}. It was {miss.item.verdict}.
                </p>
                <p className="mt-2 text-ink">{miss.item.lesson}</p>
              </li>
            ))}
          </ul>
        )}
        <button type="button" className="btn btn-primary mt-6" onClick={reset}>
          Try the quiz again
        </button>
      </section>
    )
  }

  if (!item) return null
  const correct = picked === item.verdict

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 id="view-title" tabIndex={-1} className="font-display text-3xl text-ink sm:text-4xl">
            Scam Spotter
          </h1>
          <p className="mt-1 text-muted">Decide if the message is a scam or legit. Then read why.</p>
        </div>
        <dl className="flex gap-4 text-sm">
          <div>
            <dt className="text-muted">Score</dt>
            <dd className="font-semibold text-ink">
              {correctCount}/{quizItems.length}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Streak</dt>
            <dd className="font-semibold text-ink">{streak}</dd>
          </div>
        </dl>
      </div>
      <div
        className="mb-4 h-2 overflow-hidden rounded-full bg-[var(--line)]"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={quizItems.length}
        aria-valuenow={index + 1}
        aria-label="Quiz progress"
      >
        <div className="h-full bg-[var(--accent)]" style={{ width: `${((index + (picked ? 1 : 0)) / quizItems.length) * 100}%` }} />
      </div>
      <article
        className="card touch-pan-y p-5 sm:p-7"
        data-testid="quiz-card"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          start.current = null
          locked.current = false
          setDrag(0)
        }}
        style={{ transform: drag ? `translateX(${drag}px)` : undefined }}
      >
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">
          Message {index + 1} of {quizItems.length}
        </p>
        <p className="mt-4 whitespace-pre-wrap text-lg leading-8 text-ink">{item.text}</p>
        <p className="mt-4 text-sm text-muted">Drag the card left for scam or right for legit, or use the buttons.</p>
      </article>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button type="button" className="choice choice-scam" data-testid="quiz-scam" disabled={picked !== null} onClick={() => choose('scam')}>
          Scam
        </button>
        <button type="button" className="choice choice-legit" data-testid="quiz-legit" disabled={picked !== null} onClick={() => choose('legit')}>
          Legit
        </button>
      </div>
      {picked && (
        <section className="card mt-4 p-5" aria-live="polite" data-testid="quiz-feedback">
          <p className={`level-pill ${correct ? 'level-low' : 'level-high'}`}>{correct ? 'Correct' : 'Not this one'}</p>
          <h2 className="mt-3 font-display text-2xl text-ink">This one is {item.verdict}.</h2>
          <p className="mt-2 text-ink">{item.why}</p>
          <p className="mt-2 text-muted">{item.lesson}</p>
          <button type="button" className="btn btn-primary mt-4" data-testid="quiz-next" onClick={next}>
            {index + 1 === quizItems.length ? 'See score' : 'Next message'}
          </button>
        </section>
      )}
    </div>
  )
}
