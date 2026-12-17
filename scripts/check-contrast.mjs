// Checks WCAG contrast of the color tokens in src/index.css, in both themes.
// Run: npm run check:contrast   (exit code 1 if anything fails)
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8')
const block = (sel) => {
  const m = css.match(new RegExp(`(?:^|\\n)${sel.replace('.', '\\.')}\\s*\\{([^}]*)\\}`))
  if (!m) throw new Error(`No ${sel} block in index.css`)
  return Object.fromEntries([...m[1].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((x) => [x[1], x[2]]))
}
const light = block(':root')
const dark = { ...light, ...block('.dark') }

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }

// [foreground, background, minimum, what it's used for]
const checks = [
  ['fg', 'bg', 4.5, 'body text'],
  ['fg', 'surface', 4.5, 'text on surface'],
  ['muted', 'bg', 4.5, 'secondary text, labels'],
  ['muted', 'surface', 4.5, 'secondary text on surface'],
  ['accent', 'bg', 3, 'accent: focus ring, underline, dots (non-text, 3:1)'],
  ['accent', 'surface', 3, 'accent on surface (non-text, 3:1)'],
  ['accent-ink', 'accent', 4.5, 'text on accent fill'],
  ['accent-text', 'bg', 4.5, 'small accent text (eyebrows, links)'],
  ['accent-text', 'surface', 4.5, 'small accent text on surface'],
  ['border-strong', 'bg', 1.5, 'strong border (decorative, sanity check only)'],
]

let failed = 0
for (const [name, theme] of [['LIGHT', light], ['DARK', dark]]) {
  console.log(`\n${name}`)
  for (const [f, b, min, use] of checks) {
    const r = ratio(theme[f], theme[b])
    const ok = r >= min
    if (!ok) failed++
    console.log(`  ${ok ? 'pass' : 'FAIL'}  ${r.toFixed(2).padStart(5)}:1  (min ${min})  ${f} on ${b}  ${theme[f]} / ${theme[b]}  ${use}`)
  }
}
console.log(failed ? `\n${failed} check(s) failed.` : '\nAll checks pass.')
process.exit(failed ? 1 : 0)
