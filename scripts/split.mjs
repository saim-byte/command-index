import { readFileSync, writeFileSync } from 'node:fs'

const src = readFileSync('command-index/src/data/commands.ts', 'utf8')
const body = src.slice(src.indexOf('export const COMMANDS = [') + 'export const COMMANDS = ['.length)
const end = body.lastIndexOf('];')

// Split into sections by the `// ---- NAME` markers
const sections = []
const re = /\/\/\s*-+\s*(.+?)\n([\s\S]*?)(?=\/\/\s*-+|$)/g
let m
while ((m = re.exec(body)) !== null) {
  sections.push({ title: m[1].trim(), text: m[2] })
}
// drop last bracket remainder
if (sections.length) sections[sections.length - 1].text = sections[sections.length - 1].text.replace(end, '')

const map = {
  'FILES & DIRECTORIES': 'files',
  'SYSTEM & PROCESSES': 'system',
  NETWORKING: 'networking',
  'USERS & PERMISSIONS': 'users',
  'PACKAGES & SOFTWARE': 'packages',
  'DEVELOPER TOOLS': 'devtools',
  'DATA / SQL / DB': 'data',
  'GITHUB (gh CLI)': 'github',
  'WINDOWS SPECIFIC': 'windows',
  'LINUX SPECIFIC': 'linux',
  'MACOS SPECIFIC': 'macos',
}

const out = {}
for (const s of sections) {
  const cat = map[s.title]
  if (!cat) {
    console.error('UNMAPPED', s.title)
    continue
  }
  out[cat] = s.text.trim()
}

let result = `// Master command index. Sections map 1:1 to categories.\n// Row: [command, what, platform?, shell?, admin?]\nexport const RAW_COMMANDS = {\n`
for (const [k, v] of Object.entries(out)) {
  result += `  ${k}: [\n${v}\n  ],\n`
}
result += `}\n`

writeFileSync('command-index/src/data/commands.ts', result)
console.log(Object.entries(out).map(([k, v]) => `${k}: ${v.split('\n').length} lines`).join('\n'))
