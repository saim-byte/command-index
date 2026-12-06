import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, ArrowUp, ArrowUpRight, Check, Copy, Trash2 } from 'lucide-react'
import { Header, type View } from './components/Header'
import { SearchBar } from './components/SearchBar'
import { CommandList } from './components/CommandList'
import { CategoryIcon, LogoMark } from './components/Icons'
import { CATEGORIES, COMMANDS, PLATFORMS, POPULAR, countByCategory } from './data/index'
import type { CategoryId, CommandEntry, PlatformId } from './data/types'
import { addHistory, clearHistory, getHistory, type HistoryItem } from './lib/history'
import { filterCommands } from './lib/commands'

export default function App() {
  const [view, setView] = useState<View>('home')
  const [category, setCategory] = useState<CategoryId | null>(null)
  const [tool, setTool] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [pageQuery, setPageQuery] = useState('')
  const [platform, setPlatform] = useState<PlatformId | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const [history, setHistory] = useState<HistoryItem[]>(() => getHistory())
  const homeSearchRef = useRef<HTMLInputElement | null>(null)

  const allTools = useMemo(() => Array.from(new Set(COMMANDS.map((c) => c.shell))).sort(), [])

  const homeResults = useMemo(
    () => filterCommands(COMMANDS, { q: query, platform }),
    [query, platform]
  )

  const categoryCommands = useMemo(
    () => (category ? COMMANDS.filter((c) => c.category === category) : []),
    [category]
  )
  const toolCommands = useMemo(
    () => (tool ? COMMANDS.filter((c) => c.shell.toLowerCase() === tool.toLowerCase()) : []),
    [tool]
  )
  const categoryResults = useMemo(
    () => filterCommands(categoryCommands, { q: pageQuery }),
    [categoryCommands, pageQuery]
  )
  const toolResults = useMemo(
    () => filterCommands(toolCommands, { q: pageQuery }),
    [toolCommands, pageQuery]
  )

  const activeCategory = category ? CATEGORIES.find((c) => c.id === category) : null

  const flash = (key: string) => {
    setCopied(key)
    window.setTimeout(() => setCopied((cur) => (cur === key ? null : cur)), 1500)
  }

  const handleCopy = (cmd: CommandEntry) => {
    void navigator.clipboard?.writeText(cmd.command).catch(() => {})
    setHistory(addHistory(cmd.command))
    flash(cmd.id)
  }

  const copyHistory = (item: HistoryItem) => {
    void navigator.clipboard?.writeText(item.command).catch(() => {})
    flash(`hist-${item.id}`)
  }

  const navigate = (next: View) => {
    setView(next)
    setQuery('')
    setPageQuery('')
    if (next !== 'category') setCategory(null)
    if (next !== 'tool') setTool(null)
    window.scrollTo({ top: 0 })
  }

  const openCategory = (id: CategoryId) => {
    setCategory(id)
    setPageQuery('')
    setPlatform(null)
    setView('category')
    window.scrollTo({ top: 0 })
  }

  const openTool = (name: string) => {
    setTool(name)
    setPageQuery('')
    setView('tool')
    window.scrollTo({ top: 0 })
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      const typing = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)
      if (e.key === '/' && !typing) {
        e.preventDefault()
        if (view !== 'home') navigate('home')
        window.setTimeout(() => homeSearchRef.current?.focus(), 40)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [view])

  return (
    <div className="min-h-[100svh] bg-page text-body">
      <Header view={view} onNavigate={navigate} onQuickSearch={() => { navigate('home'); window.setTimeout(() => homeSearchRef.current?.focus(), 40) }} />

      {view === 'home' && (
        <>
          <section className="border-b border-line bg-hero">
            <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
              <div className="grid items-center gap-10 md:grid-cols-2 md:gap-12">
                <div>
                  <p className="mb-5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    01 — The command line reference
                  </p>
                  <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight text-heading sm:text-6xl">
                    Find the right
                    <br />
                    <span className="text-accent">command.</span>
                  </h1>
                  <p className="mt-5 max-w-md text-base leading-relaxed text-body sm:text-lg">
                    A searchable reference for Linux and Windows commands. Browse by task, shell, or
                    tool — including Kali Linux security tooling.
                  </p>

                  <div className="mt-8 flex max-w-xl flex-col gap-2 sm:flex-row">
                    <div className="min-w-0 flex-1">
                      <SearchBar
                        variant="hero"
                        value={query}
                        onChange={setQuery}
                        inputRef={homeSearchRef}
                        placeholder="Search commands, tools, or tasks…"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => homeSearchRef.current?.focus()}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent-strong px-5 py-3 text-sm font-semibold text-accent-ink transition-colors hover:bg-[#f0b295]"
                    >
                      Search
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-tertiary">Try:</span>
                    {['make folder', 'list files', 'check ip', 'Get-Process', 'git status'].map((t) => (
                      <button
                        key={t}
                        onClick={() => setQuery(t)}
                        className="rounded-md border border-line bg-control px-2.5 py-1 text-body transition-colors hover:text-heading"
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="min-w-0">
                  {query.trim() ? (
                    <LiveResults
                      query={query}
                      commands={homeResults}
                      onCopy={handleCopy}
                      copiedId={copied}
                      platform={platform}
                      onPlatform={setPlatform}
                    />
                  ) : (
                    <TerminalPreview />
                  )}
                </div>
              </div>
            </div>
          </section>

          {!query.trim() && (
            <>
              <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
                <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">02 — Command library</p>
                    <h2 className="mt-2 text-3xl font-bold text-heading">Browse by category</h2>
                    <p className="mt-1 text-sm text-body">Start with a task, or narrow the library by operating system.</p>
                  </div>
                  <PlatformFilter value={platform} onChange={setPlatform} />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {CATEGORIES.slice(0, 6).map((cat) => (
                    <CategoryCard key={cat.id} cat={cat} onClick={() => openCategory(cat.id)} />
                  ))}
                </div>
              </section>

              <section className="border-t border-line bg-nav">
                <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
                  <div className="mb-8">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">03 — By tool</p>
                    <h2 className="mt-2 text-3xl font-bold text-heading">Browse commands by tool</h2>
                    <p className="mt-1 text-sm text-body">Pick a shell or utility to see every command we list for it.</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {allTools.map((t) => (
                      <button
                        key={t}
                        onClick={() => openTool(t)}
                        className="rounded-md border border-line bg-control px-3 py-1.5 font-mono text-xs text-body transition-colors hover:border-tertiary hover:text-heading"
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              <section className="border-t border-line bg-nav">
                <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
                  <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">04 — Quick reference</p>
                      <h2 className="mt-2 text-3xl font-bold text-heading">Popular commands</h2>
                      <p className="mt-1 text-sm text-body">Common commands for everyday tasks, with examples to copy.</p>
                    </div>
                    <button
                      onClick={() => navigate('popular')}
                      className="inline-flex items-center gap-2 self-start rounded-md border border-line bg-control px-3.5 py-2 text-xs font-medium text-accent transition-colors hover:border-tertiary sm:self-auto"
                    >
                      View all commands
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <CommandList commands={POPULAR} onCopy={handleCopy} copiedId={copied} />
                </div>
              </section>
            </>
          )}

          {query.trim() && (
            <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
              <div className="mb-5 flex items-center justify-between gap-4">
                <p className="text-sm text-body">
                  <span className="font-semibold text-heading">{homeResults.length}</span> results for{' '}
                  <span className="text-heading">“{query}”</span>
                </p>
                <button onClick={() => setQuery('')} className="text-xs text-accent hover:underline">
                  Clear search
                </button>
              </div>
              <CommandList commands={homeResults} onCopy={handleCopy} copiedId={copied} />
            </section>
          )}
        </>
      )}

      {view === 'categories' && (
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <SectionHead eyebrow="All categories" title="Browse the full library" copy="Every command is grouped by task. Open a category to search inside it." />
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((cat) => (
              <CategoryCard key={cat.id} cat={cat} onClick={() => openCategory(cat.id)} />
            ))}
          </div>
        </section>
      )}

      {view === 'popular' && (
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <SectionHead eyebrow="Quick reference" title="Popular commands" copy="The commands people reach for most often, ready to copy." />
          <div className="mt-8">
            <CommandList commands={POPULAR} onCopy={handleCopy} copiedId={copied} />
          </div>
        </section>
      )}

      {view === 'category' && activeCategory && (
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <BackLink label="All categories" onClick={() => navigate('categories')} />
          <SectionHead
            eyebrow={`${countByCategory(activeCategory.id)} commands`}
            title={activeCategory.title}
            copy={activeCategory.blurb}
            icon={activeCategory.icon}
          />
          <div className="mt-8 max-w-xl">
            <SearchBar value={pageQuery} onChange={setPageQuery} placeholder={`Search in ${activeCategory.title}…`} />
          </div>
          <div className="mt-6">
            <CommandList commands={categoryResults} onCopy={handleCopy} copiedId={copied} />
          </div>
        </section>
      )}

      {view === 'tool' && tool && (
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <BackLink label="Explore" onClick={() => navigate('home')} />
          <SectionHead eyebrow={`${toolCommands.length} commands`} title={tool} copy="Every command in the index that belongs to this tool or shell." />
          <div className="mt-8 max-w-xl">
            <SearchBar value={pageQuery} onChange={setPageQuery} placeholder={`Search ${tool} commands…`} />
          </div>
          <div className="mt-6">
            <CommandList commands={toolResults} onCopy={handleCopy} copiedId={copied} />
          </div>
        </section>
      )}

      {view === 'history' && (
        <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHead eyebrow="Clipboard" title="Copied history" copy="Commands you copied are saved here so you can grab them again." />
            {history.length > 0 && (
              <button
                onClick={() => setHistory(clearHistory())}
                className="inline-flex items-center gap-2 self-start rounded-md border border-line bg-control px-3.5 py-2 text-xs font-medium text-body transition-colors hover:text-heading"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear history
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="mt-8 rounded-lg border border-line bg-surface px-8 py-16 text-center">
              <p className="font-medium text-heading">Nothing copied yet</p>
              <p className="mt-1 text-sm text-tertiary">Copy any command and it will show up here.</p>
            </div>
          ) : (
            <ul className="mt-8 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
              {history.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <code className="block break-all font-mono text-[13px] text-heading">{item.command}</code>
                    <span className="mt-1 block text-[11px] uppercase tracking-wider text-tertiary">
                      {new Date(item.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <button
                    onClick={() => copyHistory(item)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                      copied === `hist-${item.id}`
                        ? 'border-accent/50 bg-filter-active text-filter-active-text'
                        : 'border-line bg-control text-body hover:border-tertiary hover:text-heading'
                    }`}
                  >
                    {copied === `hist-${item.id}` ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied === `hist-${item.id}` ? 'Copied' : 'Copy again'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <footer className="border-t border-line bg-footer">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-[#3c2c25] text-accent">
              <LogoMark className="h-3.5 w-3.5" />
            </span>
            <span className="text-sm font-semibold text-heading">Command Index</span>
          </div>
          <p className="text-center text-xs text-body">A searchable command reference for Linux and Windows.</p>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
          >
            Back to top
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </footer>
    </div>
  )
}

/* ---------------------------------------------------------------- pieces */

function SectionHead({
  eyebrow,
  title,
  copy,
  icon,
}: {
  eyebrow: string
  title: string
  copy: string
  icon?: string
}) {
  return (
    <div>
      <div className="flex items-center gap-2">
        {icon && (
          <span className="grid h-8 w-8 place-items-center rounded-md bg-tile text-tile-icon">
            <CategoryIcon icon={icon as never} className="h-4 w-4" />
          </span>
        )}
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">{eyebrow}</p>
      </div>
      <h1 className="mt-2 text-3xl font-bold text-heading sm:text-4xl">{title}</h1>
      <p className="mt-1 max-w-2xl text-sm text-body">{copy}</p>
    </div>
  )
}

function BackLink({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-tertiary transition-colors hover:text-accent">
      <ArrowRight className="h-3.5 w-3.5 rotate-180" />
      {label}
    </button>
  )
}

function PlatformFilter({ value, onChange }: { value: PlatformId | null; onChange: (v: PlatformId | null) => void }) {
  const options: { id: PlatformId | null; label: string }[] = [
    { id: null, label: 'All platforms' },
    ...PLATFORMS.map((p) => ({ id: p.id as PlatformId, label: p.label })),
  ]
  return (
    <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-line bg-control p-1">
      {options.map((opt) => {
        const active = value === opt.id
        return (
          <button
            key={opt.label}
            onClick={() => onChange(opt.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              active ? 'bg-filter-active text-filter-active-text' : 'text-body hover:text-heading'
            }`}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

function CategoryCard({ cat, onClick }: { cat: (typeof CATEGORIES)[number]; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="group flex items-start gap-4 rounded-lg border border-line bg-surface p-5 text-left transition-colors hover:border-tertiary"
    >
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-tile text-tile-icon">
        <CategoryIcon icon={cat.icon} className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className="text-base font-semibold text-heading">{cat.title}</span>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-tertiary transition-colors group-hover:text-accent" />
        </span>
        <span className="mt-1 block text-sm text-body">{cat.blurb}</span>
        <span className="mt-2 block text-[11px] font-medium uppercase tracking-wider text-tertiary">
          {countByCategory(cat.id)} commands
        </span>
      </span>
    </button>
  )
}

function TerminalPreview() {
  return (
    <div className="overflow-hidden rounded-xl border border-term-border bg-term-body shadow-xl">
      <div className="flex items-center justify-between border-b border-term-divider bg-term-bar px-4 py-2.5">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-term-dot-1" />
          <span className="h-2.5 w-2.5 rounded-full bg-term-dot-2" />
          <span className="h-2.5 w-2.5 rounded-full bg-term-dot-3" />
        </div>
        <span className="text-[10px] uppercase tracking-[0.18em] text-term-title">Terminal / preview</span>
      </div>
      <div className="space-y-5 p-5 font-mono text-[13px]">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="rounded bg-term-linux-bg px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-term-linux-text">Linux / Bash</span>
            <span className="text-[10px] text-term-count">01</span>
          </div>
          <p className="text-term-text">
            <span className="text-term-linux-text">$ </span>ls -la
          </p>
          <p className="mt-1 text-xs text-term-title">List all files, including hidden ones.</p>
        </div>
        <div className="border-t border-term-divider" />
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="rounded bg-term-win-bg px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-term-win-text">Windows / PowerShell</span>
            <span className="text-[10px] text-term-count">02</span>
          </div>
          <p className="text-term-text">
            <span className="text-term-win-text">PS&gt; </span>Get-ChildItem -Force
          </p>
          <p className="mt-1 text-xs text-term-title">List items, including hidden ones.</p>
        </div>
      </div>
    </div>
  )
}

function LiveResults({
  query,
  commands,
  onCopy,
  copiedId,
  platform,
  onPlatform,
}: {
  query: string
  commands: CommandEntry[]
  onCopy: (cmd: CommandEntry) => void
  copiedId: string | null
  platform: PlatformId | null
  onPlatform: (v: PlatformId | null) => void
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-body">
          {commands.length} matches for “{query}”
        </span>
        <PlatformFilter value={platform} onChange={onPlatform} />
      </div>
      {commands.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <p className="font-medium text-heading">No commands found</p>
          <p className="mt-1 text-sm text-tertiary">Try a keyword like “make folder”, “list files”, or “kill process”.</p>
        </div>
      ) : (
        <ul className="max-h-[440px] divide-y divide-line overflow-y-auto">
          {commands.slice(0, 60).map((cmd) => (
            <li key={cmd.id} className="flex items-start justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <code className="block break-all font-mono text-[13px] text-heading">{cmd.command}</code>
                <p className="mt-1 line-clamp-2 text-xs text-tertiary">{cmd.what}</p>
              </div>
              <button
                onClick={() => onCopy(cmd)}
                className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-medium transition-colors ${
                  copiedId === cmd.id
                    ? 'border-accent/50 bg-filter-active text-filter-active-text'
                    : 'border-line bg-control text-body hover:text-heading'
                }`}
                aria-label={`Copy ${cmd.command}`}
              >
                {copiedId === cmd.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
