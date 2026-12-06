export interface HistoryItem {
  id: string
  command: string
  timestamp: number
}

const HISTORY_KEY = 'command_index_history'

export function getHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    return raw ? (JSON.parse(raw) as HistoryItem[]) : []
  } catch {
    return []
  }
}

export function addHistory(command: string): HistoryItem[] {
  try {
    const items = getHistory()
    const next = [
      { id: Math.random().toString(36).slice(2), command, timestamp: Date.now() },
      ...items.filter((i) => i.command !== command),
    ].slice(0, 60)
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next))
    return next
  } catch {
    return getHistory()
  }
}

export function clearHistory(): HistoryItem[] {
  try {
    localStorage.removeItem(HISTORY_KEY)
  } catch {
    /* ignore */
  }
  return []
}
