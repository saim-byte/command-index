import {
  FolderClosed,
  Cpu,
  Network,
  Users,
  Package,
  Code2,
  GitBranch,
  Terminal,
  Database,
  Monitor,
  Laptop,
  Apple,
  type LucideIcon,
} from 'lucide-react'
import type { Category } from '../data/index'

const MAP: Record<Category['icon'], LucideIcon> = {
  folder: FolderClosed,
  cpu: Cpu,
  network: Network,
  users: Users,
  package: Package,
  code: Code2,
  git: GitBranch,
  terminal: Terminal,
  database: Database,
  windows: Monitor,
  linux: Laptop,
  apple: Apple,
}

export function CategoryIcon({
  icon,
  className = 'w-5 h-5',
}: {
  icon: Category['icon']
  className?: string
}) {
  const Component = MAP[icon] ?? Terminal
  return <Component className={className} strokeWidth={1.6} />
}

export function LogoMark({ className = 'w-5 h-5' }: { className?: string }) {
  return <Terminal className={className} strokeWidth={1.9} />
}
