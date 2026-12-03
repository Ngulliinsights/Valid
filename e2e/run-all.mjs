// Runs every browser suite against a running server (npm run build && npx vite preview --port 4173).
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
const suites = ['social', 'pro', 'rf', 'rf2', 'journal', 'pilot', 'kbd']
let failed = []
for (const s of suites) {
  console.log(`\n▶ ${s}`)
  const r = spawnSync('node', [fileURLToPath(new URL(`./${s}.mjs`, import.meta.url))], { stdio: 'inherit', env: process.env })
  if (r.status !== 0) failed.push(s)
}
console.log(failed.length ? `\n✗ failed: ${failed.join(', ')}` : '\n✓ all browser suites passed')
process.exit(failed.length ? 1 : 0)
