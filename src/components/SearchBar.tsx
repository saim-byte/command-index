import { Search } from 'lucide-react'
import type { RefObject } from 'react'

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search commands…',
  variant = 'default',
  inputRef,
  autoFocus,
}: {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  variant?: 'default' | 'hero'
  inputRef?: RefObject<HTMLInputElement | null>
  autoFocus?: boolean
}) {
  const border = variant === 'hero' ? 'border-[#6d5a4e]' : 'border-line'
  return (
    <div className="relative w-full">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-accent" />
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className={`w-full rounded-lg border ${border} bg-surface py-3 pl-10 pr-4 text-sm text-heading outline-none transition-colors placeholder:text-body focus-visible:border-accent`}
        aria-label="Search commands"
      />
    </div>
  )
}
