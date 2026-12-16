import { useEffect, useRef, useState } from 'react'
import { About } from './ui/About'
import { Analyzer } from './ui/Analyzer'
import { Guides } from './ui/Guides'
import { LinkCheck } from './ui/LinkCheck'
import { Quiz } from './ui/Quiz'
import { applyTheme, readTheme, type ThemeName } from './ui/theme'

const VIEWS = ['check', 'links', 'quiz', 'guides', 'about'] as const
type View = (typeof VIEWS)[number]

const NAV: Array<{ id: View; label: string }> = [
  { id: 'check', label: 'Check' },
  { id: 'links', label: 'Links' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'guides', label: 'Guides' },
  { id: 'about', label: 'About' },
]

function readView(): View {
  const id = location.hash.replace(/^#/, '')
  return VIEWS.includes(id as View) ? (id as View) : 'check'
}

function Mark() {
  return (
    <svg className="h-10 w-10 text-[var(--accent)]" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="18" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="24" cy="24" r="10" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.7" />
      <circle cx="24" cy="24" r="3" fill="currentColor" />
      <path className="radar-sweep" d="M24 24 L40 16 A18 18 0 0 0 24 6 Z" fill="currentColor" opacity="0.9" />
    </svg>
  )
}

export function App() {
  const [view, setView] = useState<View>(readView)
  const [theme, setTheme] = useState<ThemeName>(readTheme)
  const skipFirstScroll = useRef(true)

  useEffect(() => {
    const onHash = () => setView(readView())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    if (skipFirstScroll.current) {
      skipFirstScroll.current = false
      return
    }
    window.scrollTo(0, 0)
  }, [view])

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    applyTheme(next)
    setTheme(next)
  }

  return (
    <div className="min-h-dvh">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="topbar sticky top-0 z-30 border-b border-line">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <a href="#check" className="flex items-center gap-3 text-ink">
            <Mark />
            <span>
              <span className="block font-display text-2xl leading-none">Scam Radar</span>
              <span className="mt-1 block text-sm text-muted">Check it here. Nothing leaves the device.</span>
            </span>
          </a>
          <button
            type="button"
            className="btn btn-ghost shrink-0 whitespace-nowrap px-3 text-sm sm:px-4 sm:text-base"
            aria-pressed={theme === 'dark'}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={toggleTheme}
          >
            <span className="sm:hidden">{theme === 'dark' ? 'Light' : 'Dark'}</span>
            <span className="hidden sm:inline">{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          </button>
        </div>
        <nav className="mx-auto hidden max-w-6xl gap-2 px-4 pb-3 md:flex" aria-label="Primary">
          {NAV.map((item) => (
            <a key={item.id} href={`#${item.id}`} className="nav-link" aria-current={view === item.id ? 'page' : undefined} data-testid={`nav-${item.id}`}>
              {item.label}
            </a>
          ))}
        </nav>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-4 py-6 pb-28 md:pb-12">
        {view === 'check' && <Analyzer theme={theme} />}
        {view === 'links' && <LinkCheck />}
        {view === 'quiz' && <Quiz />}
        {view === 'guides' && <Guides />}
        {view === 'about' && <About />}
        <footer className="mt-10 text-sm text-muted">
          <p>Educational aid, not a guarantee. A low score can still be a scam.</p>
          <p className="mt-1">ClayFolks</p>
        </footer>
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-[var(--bg-elev)] px-2 pt-2 md:hidden" style={{ paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom))' }} aria-label="Primary">
        <div className="grid grid-cols-5 gap-1">
          {NAV.map((item) => (
            <a key={item.id} href={`#${item.id}`} className="nav-tab" aria-current={view === item.id ? 'page' : undefined}>
              {item.label}
            </a>
          ))}
        </div>
      </nav>
    </div>
  )
}
