import { CATEGORY_COPY } from '../engine/advice'
import { HIGH_AT, MEDIUM_AT } from '../engine/score'

export function About() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="card p-5 sm:p-7">
        <h1 id="view-title" tabIndex={-1} className="font-display text-3xl text-ink sm:text-4xl">
          How Scam Radar works
        </h1>
        <p className="mt-3 text-lg leading-8 text-ink">
          You paste a message. A checklist looks for the tactics scammers reuse: pressure, payment tricks, fake identities, and slippery links. You get a score, the matching words, and a next step.
        </p>
        <p className="mt-3 text-muted">It is an educational aid, not a guarantee, and not legal or financial advice.</p>
      </section>

      <section className="card p-5 sm:p-7">
        <h2 className="font-display text-2xl text-ink">What the score means</h2>
        <ul className="mt-4 space-y-3 text-ink">
          <li>
            <strong>Low, under {MEDIUM_AT}.</strong> Little or nothing on the checklist matched. Still slow down if money or a code appears.
          </li>
          <li>
            <strong>Medium, {MEDIUM_AT} to {HIGH_AT - 1}.</strong> Some pressure, a risky link, or a payment mention. Check it before you act.
          </li>
          <li>
            <strong>High, {HIGH_AT} and up.</strong> Several strong tactics at once, or a direct ask that is hard to explain away.
          </li>
        </ul>
        <p className="mt-4 text-muted">Repeating the same phrase does not keep adding the full weight. The number stops at 100.</p>
      </section>

      <section className="card p-5 sm:p-7">
        <h2 className="font-display text-2xl text-ink">What the checklist looks for</h2>
        <ul className="mt-4 space-y-3">
          {CATEGORY_COPY.map((category) => (
            <li key={category.id}>
              <p className="font-semibold text-ink">{category.title}</p>
              <p className="text-muted">{category.plain}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-muted">The rules live in the project source, so the score is something a person can read, not a hidden model.</p>
      </section>

      <section className="card p-5 sm:p-7">
        <h2 className="font-display text-2xl text-ink">Privacy</h2>
        <p className="mt-3 text-ink">
          The message is analyzed in this browser. It is not uploaded, not stored on a server, and not tied to an account. There is no tracker and no API key. The share card leaves the original wording out on purpose.
        </p>
        <p className="mt-3 text-muted">After the first visit, the app can open without a connection. Add it to your home screen from the browser menu if you want it there.</p>
      </section>

      <section className="card p-5 sm:p-7">
        <h2 className="font-display text-2xl text-ink">Limits</h2>
        <p className="mt-3 text-ink">
          Scammers change wording. A careful message can score low, and a clumsy note from a real person can score high. Use the result as a second look, then confirm anything important through a number or app you already trust.
        </p>
        <p className="mt-3 text-muted">
          On many US phones you can forward a scam text to 7726, which spells SPAM, and then block the sender. This app does not report anything for you.
        </p>
      </section>

      <section className="card border-[var(--gold)] p-5 sm:p-7">
        <h2 className="font-display text-2xl text-ink">Disclaimer</h2>
        <p className="mt-3 text-ink">
          Scam Radar is an educational aid. It is not a guarantee that a message is safe or dangerous, and it is not a security product you should rely on by itself. When money or personal information is involved, use a channel you already know.
        </p>
        <p className="mt-4 text-sm font-semibold text-muted">A project by ClayFolks.</p>
      </section>
    </div>
  )
}
