import type { CommandEntry } from '../data/types'

interface CommandCardProps {
  entry: CommandEntry
}

const PLATFORM_STYLE: Record<string, string> = {
  linux: 'bg-green-500/10 text-green-300 border-green-500/20',
  windows: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  macos: 'bg-slate-500/10 text-slate-300 border-slate-500/20',
  all: 'bg-gray-700/30 text-gray-400 border-gray-700/30',
}

export function CommandCard({ entry }: CommandCardProps) {
  const handleCopy = async () => {
    await navigator.clipboard.writeText(entry.command)
  }

  return (
    <article className="group bg-gray-850 border border-gray-800/60 rounded-xl p-5 hover:border-purple-500/40 transition-all duration-200">
      <div className="flex items-start justify-between gap-3 mb-2">
        <code className="font-mono text-sm text-purple-300 break-all">{entry.command}</code>
        <button
          onClick={handleCopy}
          className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 text-gray-500 hover:text-purple-400 text-xs"
          aria-label={`Copy ${entry.command}`}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
            />
          </svg>
        </button>
      </div>
      <p className="text-gray-400 text-sm mb-3">{entry.what}</p>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`text-xs font-medium px-2 py-0.5 rounded border ${PLATFORM_STYLE[entry.platform] ?? PLATFORM_STYLE.all}`}>
          {entry.platform === 'all' ? 'ALL' : entry.platform.toUpperCase()}
        </span>
        <span className="text-xs text-gray-500">{entry.shell}</span>
        {entry.admin && <span className="text-xs text-amber-400">admin</span>}
      </div>
    </article>
  )
}
