import { LogoMark } from './Icons'

export type View = 'home' | 'categories' | 'popular' | 'history' | 'category' | 'tool'

interface HeaderProps {
  view: View
  onNavigate: (view: View) => void
  onQuickSearch: () => void
}

const linkBase = 'whitespace-nowrap text-xs font-medium uppercase tracking-wider transition-colors'

export function Header({ view, onNavigate, onQuickSearch }: HeaderProps) {
  const exploreActive = view === 'home' || view === 'category' || view === 'tool'

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-nav/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5"
          aria-label="Command Index home"
        >
          <span className="grid h-8 w-8 place-items-center rounded-md bg-accent-strong text-accent-ink">
            <LogoMark className="h-4 w-4" />
          </span>
          <span className="text-base font-semibold tracking-tight text-heading">Command Index</span>
        </button>

        <nav className="hidden items-center gap-4 md:flex lg:gap-6">
          <button
            onClick={() => onNavigate('home')}
            className={`${linkBase} ${exploreActive ? 'text-accent' : 'text-body hover:text-heading'}`}
          >
            Explore
          </button>
          <button
            onClick={() => onNavigate('categories')}
            className={`${linkBase} ${view === 'categories' ? 'text-accent' : 'text-body hover:text-heading'}`}
          >
            Categories
          </button>
          <button
            onClick={() => onNavigate('popular')}
            className={`${linkBase} ${view === 'popular' ? 'text-accent' : 'text-body hover:text-heading'}`}
          >
            Popular commands
          </button>
          <button
            onClick={() => onNavigate('history')}
            className={`${linkBase} ${view === 'history' ? 'text-accent' : 'text-body hover:text-heading'}`}
          >
            Copied history
          </button>
        </nav>

        <button
          onClick={onQuickSearch}
          className="flex items-center gap-2 rounded-md border border-line bg-surface px-3 py-1.5 text-xs text-body transition-colors hover:text-heading"
          aria-label="Focus search"
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
          <span className="hidden lg:inline">Quick search</span>
          <span className="ml-1 rounded border border-line bg-control px-1.5 py-0.5 font-mono text-[10px] text-accent">/</span>
        </button>
      </div>
    </header>
  )
}
