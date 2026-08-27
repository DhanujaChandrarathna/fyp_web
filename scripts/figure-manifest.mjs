/**
 * Walks scenarios.js and emits every image path the viewer can reference.
 * Used to generate placeholder PNGs and the README export checklist.
 *
 *   node scripts/figure-manifest.mjs           -> human-readable checklist
 *   node scripts/figure-manifest.mjs --json    -> JSON array of records
 */
import { scenarios, orderedScenarios } from '../src/data/scenarios.js'

const records = []
const seen = new Set()
const push = (r) => {
  if (seen.has(r.path)) return
  seen.add(r.path)
  records.push(r)
}

for (const sc of orderedScenarios) {
  const of = (extra) => ({ scenario: sc.id, code: sc.code, title: sc.title, ...extra })

  push({
    scenario: sc.id,
    code: sc.code,
    title: sc.title,
    kind: 'block diagram',
    key: '—',
    path: sc.blockDiagram,
    caption: sc.blockDiagramCaption,
  })

  for (const sel of sc.selectors) {
    for (const op of sel.options) {
      if (op.blockDiagram) {
        push(of({
          kind: 'block diagram',
          key: `${sel.id}=${op.v}`,
          path: op.blockDiagram,
          caption: op.blockDiagramCaption ?? '',
        }))
      }
      if (op.panel) {
        push(of({
          kind: 'selector panel',
          key: `${sel.id}=${op.v}`,
          path: op.panel,
          caption: op.panelCaption ?? '',
        }))
      }
    }
  }

  for (const [key, res] of Object.entries(sc.results)) {
    push(of({ kind: 'result', key, path: res.img, caption: res.caption }))
  }
}

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(records, null, 2))
} else {
  let current = null
  for (const r of records) {
    if (r.scenario !== current) {
      current = r.scenario
      const sc = scenarios.find((s) => s.id === current)
      console.log(`\n${sc.code}  ${sc.title}  (${current})`)
    }
    console.log(`  [ ] public/${r.path}`.padEnd(56) + `${r.kind}  ${r.key}`)
  }
  console.log(`\n${records.length} figures total.`)
}
