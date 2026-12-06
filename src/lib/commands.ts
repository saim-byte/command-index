import type { CategoryId, CommandEntry, PlatformId } from '../data/types'

export interface SearchState {
  q?: string
  category?: CategoryId | null
  platform?: PlatformId | null
}

/* ------------------------------------------------------------------ *
 * Keyword search
 *
 * The search is intent based, not literal. A command is indexed with
 * the words from its command, description, shell, category and
 * platform, plus synonyms for every one of those words. That lets a
 * query like "make folder" or "create directory" find `mkdir` even
 * though neither of those words appears in the command itself.
 * ------------------------------------------------------------------ */

const STOPWORDS = new Set([
  'a', 'an', 'the', 'to', 'for', 'of', 'in', 'on', 'at', 'with', 'and', 'or',
  'is', 'are', 'am', 'be', 'i', 'me', 'my', 'we', 'our', 'you', 'your', 'it',
  'this', 'that', 'these', 'those', 'how', 'do', 'does', 'did', 'can', 'could',
  'would', 'should', 'want', 'need', 'please', 'command', 'commands', 'cmd',
  'terminal', 'shell', 'using', 'use', 'via', 'from', 'into', 'what', 'which',
  'way', 'ways', 'there', 'here',
])

const SYNONYM_GROUPS: string[][] = [
  // actions
  ['make', 'create', 'new', 'generate', 'build', 'setup', 'init', 'initialize', 'produce', 'mkdir'],
  ['delete', 'remove', 'del', 'erase', 'destroy', 'clean', 'cleanup', 'uninstall', 'rmdir', 'trash', 'wipe', 'purge'],
  ['copy', 'duplicate', 'clone', 'backup', 'mirror', 'replicate'],
  ['move', 'rename', 'relocate', 'transfer', 'ren'],
  ['list', 'show', 'display', 'view', 'print', 'see', 'inspect', 'check', 'output', 'cat', 'dir'],
  ['find', 'search', 'locate', 'lookup', 'look', 'grep', 'query', 'filter', 'whereis', 'which', 'select'],
  ['open', 'launch', 'start', 'run', 'execute', 'begin'],
  ['edit', 'editor', 'vim', 'nano', 'notepad', 'write', 'modify', 'change', 'alter', 'set', 'configure', 'config'],
  ['download', 'fetch', 'retrieve', 'wget', 'curl', 'http', 'https', 'url'],
  ['upload', 'push', 'send', 'put', 'post', 'sync'],
  ['install', 'deploy', 'apt', 'yum', 'dnf', 'brew', 'choco', 'winget', 'snap', 'flatpak', 'pkg', 'package', 'packages'],
  ['update', 'upgrade', 'refresh', 'patch', 'latest'],
  ['kill', 'terminate', 'stop', 'end', 'exit', 'close', 'killall', 'taskkill', 'halt'],
  ['scan', 'scanner', 'nmap', 'recon', 'enumerate', 'discover', 'probe', 'sweep'],
  ['exploit', 'payload', 'vulnerability', 'vuln', 'metasploit', 'msfvenom', 'meterpreter'],
  ['sniff', 'capture', 'packet', 'packets', 'tcpdump', 'wireshark', 'tshark', 'pcap'],
  ['wifi', 'wireless', 'wlan', 'aircrack', 'airmon', 'airodump'],

  // places / things
  ['folder', 'directory', 'directories', 'dir', 'mkdir', 'md'],
  ['file', 'files', 'filename', 'document', 'doc', 'txt', 'text'],
  ['process', 'processes', 'task', 'tasks', 'tasklist', 'pid', 'daemon', 'proc'],
  ['service', 'services', 'daemon', 'systemctl', 'restart', 'enable', 'disable', 'status'],
  ['network', 'networking', 'net', 'ip', 'ipconfig', 'ifconfig', 'address', 'addr', 'interface', 'adapter', 'nic'],
  ['connect', 'connection', 'reach', 'reachability', 'test', 'ping', 'latency'],
  ['port', 'ports', 'listen', 'listening', 'netstat', 'socket', 'sockets', 'bind'],
  ['user', 'users', 'account', 'accounts', 'login', 'whoami', 'adduser', 'useradd', 'usermod', 'identity'],
  ['permission', 'permissions', 'chmod', 'chown', 'chgrp', 'access', 'rights', 'mode', 'owner', 'ownership', 'privilege', 'sudo', 'root', 'grant'],
  ['password', 'passwd', 'passwords', 'credential', 'credentials', 'secret', 'secrets'],
  ['disk', 'disks', 'df', 'du', 'storage', 'space', 'drive', 'volume', 'partition', 'filesystem', 'mount'],
  ['memory', 'ram', 'mem', 'free', 'usage', 'resource', 'resources', 'cpu'],
  ['log', 'logs', 'journalctl', 'journal', 'event', 'events', 'history', 'syslog', 'dmesg'],
  ['archive', 'archive', 'zip', 'unzip', 'tar', 'compress', 'extract', 'gzip', 'bundle'],
  ['system', 'os', 'kernel', 'version', 'uname', 'info', 'specs', 'hardware', 'machine'],
  ['date', 'time', 'clock', 'calendar', 'timestamp', 'now'],
  ['environment', 'env', 'variable', 'variables', 'path', 'export'],
  ['web', 'website', 'server', 'site', 'apache', 'nginx'],
  ['database', 'db', 'sql', 'sqlite', 'mysql', 'postgres', 'psql', 'mongo', 'mongodb', 'redis', 'table', 'tables', 'schema'],
  ['json', 'csv', 'data', 'jq', 'csvkit', 'parse', 'format'],
  ['container', 'docker', 'containers', 'image', 'images', 'compose', 'podman'],
  ['kubernetes', 'kubectl', 'k8s', 'pod', 'pods', 'deployment'],
  ['ssh', 'remote', 'scp', 'sftp', 'rsync', 'secure', 'host'],
  ['firewall', 'ufw', 'iptables', 'allow', 'deny', 'block'],
  ['git', 'commit', 'branch', 'repo', 'repository', 'merge', 'rebase', 'stash', 'tag', 'remote', 'checkout', 'pull', 'clone'],
  ['hidden', 'dotfile', 'dotfiles'],
]

// word -> every word from the groups it belongs to
const SYNONYMS = new Map<string, Set<string>>()
for (const group of SYNONYM_GROUPS) {
  for (const word of group) {
    let set = SYNONYMS.get(word)
    if (!set) {
      set = new Set()
      SYNONYMS.set(word, set)
    }
    for (const member of group) set.add(member)
  }
}

const TOKEN_SPLIT = /[^a-z0-9]+/

function tokenize(text: string): string[] {
  return text.toLowerCase().split(TOKEN_SPLIT).filter(Boolean)
}

const CATEGORY_WORDS: Partial<Record<CategoryId, string>> = {
  files: 'files',
  system: 'system',
  networking: 'networking',
  users: 'users',
  packages: 'packages',
  devtools: 'devtools',
  git: 'git',
  github: 'github',
  data: 'data',
  linux: 'linux',
  windows: 'windows',
  macos: 'macos',
  kali: 'kali',
}

interface Indexed {
  /** lowercased concatenation used for substring tests */
  raw: string
  /** every word plus its synonyms, used for word-level tests */
  words: Set<string>
  commandWords: Set<string>
}

const indexCache = new WeakMap<CommandEntry, Indexed>()

function indexOf(c: CommandEntry): Indexed {
  const cached = indexCache.get(c)
  if (cached) return cached

  const core = `${c.command} ${c.what} ${c.shell}`.toLowerCase()
  const commandWords = new Set(tokenize(c.command))
  const words = new Set(tokenize(core))
  // fold in synonyms for the words that describe the command itself
  for (const word of Array.from(words)) {
    const syn = SYNONYMS.get(word)
    if (syn) for (const s of syn) words.add(s)
  }

  // category and platform are added literally (no synonym expansion) so an
  // entry tagged "networking" does not match every word in that domain.
  const platform =
    c.platform === 'all' ? 'all linux windows macos' : c.platform
  const extra = `${c.category} ${CATEGORY_WORDS[c.category] ?? ''} ${platform}`
  for (const word of tokenize(extra)) words.add(word)

  const raw = `${core} ${extra}`.toLowerCase()
  const indexed = { raw, words, commandWords }
  indexCache.set(c, indexed)
  return indexed
}

interface TokenResult {
  score: number
}

/** Does a single query token hit this command, and how strongly? */
function matchToken(token: string, c: CommandEntry, idx: Indexed): TokenResult | null {
  const command = c.command.toLowerCase()
  const what = c.what.toLowerCase()

  let score = 0

  if (idx.commandWords.has(token)) score += 14
  else if (command.includes(token)) score += 10
  else if (what.includes(token)) score += 6
  else if (idx.words.has(token)) score += 5
  else {
    // tolerate plurals / partial words, but only for reasonably long tokens
    let fuzzy = false
    if (token.length >= 4) {
      for (const word of idx.words) {
        if (word.length >= 4 && (word.startsWith(token) || token.startsWith(word))) {
          fuzzy = true
          break
        }
      }
    }
    if (!fuzzy) return null
    score += 3
  }

  return { score }
}

function scoreCommand(c: CommandEntry, tokens: string[], phrase: string): number {
  const idx = indexOf(c)
  let score = 0

  for (const token of tokens) {
    const result = matchToken(token, c, idx)
    if (!result) return -1
    score += result.score
  }

  if (phrase) {
    const command = c.command.toLowerCase()
    const what = c.what.toLowerCase()
    if (command.includes(phrase)) score += 40
    else if (what.includes(phrase)) score += 15
  }

  return score
}

export function filterCommands(
  commands: CommandEntry[],
  { q, category, platform }: SearchState
): CommandEntry[] {
  const phrase = q?.trim().toLowerCase() ?? ''
  const tokens = phrase
    .split(TOKEN_SPLIT)
    .filter((t) => t && !STOPWORDS.has(t))

  // No meaningful query: keep the normal category/platform filtering only.
  if (tokens.length === 0) {
    return commands.filter((c) => {
      const matchesCategory = !category || c.category === category
      const matchesPlatform = !platform || c.platform === platform || c.platform === 'all'
      return matchesCategory && matchesPlatform
    })
  }

  const ranked = commands
    .map((c, order) => ({ c, order, score: scoreCommand(c, tokens, phrase) }))
    .filter(
      ({ c, score }) =>
        score >= 0 &&
        (!category || c.category === category) &&
        (!platform || c.platform === platform || c.platform === 'all')
    )
    .sort((a, b) => b.score - a.score || a.order - b.order)

  return ranked.map(({ c }) => c)
}
