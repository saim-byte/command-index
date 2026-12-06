import { Check, Copy } from 'lucide-react'
import type { CommandEntry } from '../data/types'
import { shellLabel } from '../data/index'

const BADGE: Record<string, string> = {
  linux: 'bg-badge-linux-bg text-badge-linux-text',
  windows: 'bg-badge-win-bg text-badge-win-text',
  macos: 'bg-control text-body',
  all: 'bg-badge-cross-bg text-badge-cross-text',
}

function platformName(p: string) {
  if (p === 'all') return 'Cross-platform'
  if (p === 'macos') return 'macOS'
  return p.charAt(0).toUpperCase() + p.slice(1)
}

export function CommandList({
  commands,
  onCopy,
  copiedId,
}: {
  commands: CommandEntry[]
  onCopy: (cmd: CommandEntry) => void
  copiedId: string | null
}) {
  if (commands.length === 0) {
    return (
      <div className="rounded-lg border border-line bg-surface px-8 py-16 text-center text-body">
        <p className="font-medium text-heading">No commands found</p>
        <p className="mt-1 text-sm text-tertiary">Try a keyword like “make folder”, “list files”, or “kill process”.</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-surface">
      <table className="w-full min-w-[700px] border-collapse text-left">
        <thead>
          <tr className="border-b border-line bg-[#2b2823]">
            <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-wider text-body">Command</th>
            <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-wider text-body">What it does</th>
            <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-wider text-body">Platform / Shell</th>
            <th className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-wider text-body">Category</th>
            <th className="px-5 py-3.5 text-right text-[10px] font-semibold uppercase tracking-wider text-body">Copy</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {commands.map((cmd) => (
            <tr key={cmd.id} className="transition-colors hover:bg-control/60">
              <td className="px-5 py-3.5 align-top">
                <span className="inline-flex max-w-full items-center gap-2 rounded-md border border-line bg-control px-2.5 py-1 font-mono text-[13px] leading-snug text-heading">
                  <span className="shrink-0 text-accent">$</span>
                  <span className="break-all">{cmd.command}</span>
                </span>
              </td>
              <td className="max-w-[360px] px-5 py-3.5 align-top text-sm text-body">{cmd.what}</td>
              <td className="px-5 py-3.5 align-top">
                <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded px-2 py-1 text-[11px] font-medium ${BADGE[cmd.platform] ?? BADGE.all}`}>
                  {platformName(cmd.platform)} · {shellLabel(cmd.shell)}
                </span>
              </td>
              <td className="px-5 py-3.5 align-top text-sm capitalize text-body">{cmd.category}</td>
              <td className="px-5 py-3.5 align-top text-right">
                <button
                  type="button"
                  onClick={() => onCopy(cmd)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                    copiedId === cmd.id
                      ? 'border-accent/50 bg-filter-active text-filter-active-text'
                      : 'border-line bg-control text-body hover:border-tertiary hover:text-heading'
                  }`}
                  aria-label={copiedId === cmd.id ? 'Copied' : `Copy ${cmd.command}`}
                >
                  {copiedId === cmd.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedId === cmd.id ? 'Copied' : 'Copy'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
