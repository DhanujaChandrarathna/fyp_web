import { groupLabels, scenariosByGroup } from '../data/scenarios.js'
import ScenarioCard from '../components/ScenarioCard.jsx'

function Group({ group }) {
  const list = scenariosByGroup(group)
  if (!list.length) return null

  return (
    <section className="mb-14 last:mb-0">
      <div className="mb-5 flex items-center gap-4">
        <span className="caps text-label font-semibold text-ink">
          {groupLabels[group]}
        </span>
        <span className="h-px flex-1 bg-line" />
        <span className="font-mono text-label text-muted">
          {list.length} {list.length === 1 ? 'scenario' : 'scenarios'}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-5">
        {list.map((s) => (
          <ScenarioCard key={s.id} scenario={s} />
        ))}
      </div>
    </section>
  )
}

export default function ScenarioIndex() {
  return (
    <main className="mx-auto max-w-shell px-10 pb-24 pt-14">
      <h1 className="mb-3 text-[40px] font-semibold tracking-[-0.01em]">
        Simulation scenarios
      </h1>
      <p className="mb-12 max-w-[76ch] text-[20px] text-body">
        Each scenario runs on the same modified IEEE 9-bus system, once without
        the BESS and once with the droop-controlled 40&nbsp;MW unit connected at
        bus 6. Choose a scenario, make the selections, and the exported figure
        appears with its key metrics.
      </p>

      <Group group="primary" />
      <Group group="secondary" />
    </main>
  )
}
