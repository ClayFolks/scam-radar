import type { RiskLevel } from '../engine/types'

export function ScoreDial({ score, level }: { score: number; level: RiskLevel }) {
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference
  return (
    <div className="relative grid h-36 w-36 place-items-center" aria-hidden="true">
      <svg width="144" height="144" viewBox="0 0 144 144" className="dial">
        <circle className="dial-track" cx="72" cy="72" r={radius} />
        <circle
          className={`dial-value dial-${level}`}
          cx="72"
          cy="72"
          r={radius}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute text-center">
        <p className="font-display text-4xl leading-none text-ink">{score}</p>
        <p className="mt-1 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-muted">out of 100</p>
      </div>
    </div>
  )
}
