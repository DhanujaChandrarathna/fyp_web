import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export default function ScenarioCard({ scenario }) {
  const steps = scenario.selectors.length

  return (
    <Link
      to={`/scenarios/${scenario.id}`}
      className="group flex flex-col border border-line bg-surface px-6 pb-5 pt-6 text-ink transition-colors hover:border-accent"
    >
      <div className="mb-3.5 flex items-baseline justify-between gap-3">
        <span className="font-mono text-meta tracking-[0.1em] text-muted">
          {scenario.code}
        </span>
        <span className="caps border border-line px-2 py-0.5 text-micro text-muted">
          {steps} {steps === 1 ? 'step' : 'steps'}
        </span>
      </div>

      <div className="mb-2.5 text-[23px] font-semibold leading-[1.25]">
        {scenario.title}
      </div>

      <p className="mb-5 text-[17px] leading-normal text-soft">
        {scenario.summary}
      </p>

      <span className="mt-auto flex items-center gap-2 font-mono text-meta text-accent">
        Open
        <ArrowRight
          className="h-4 w-4 transition-transform group-hover:translate-x-1"
          strokeWidth={2}
        />
      </span>
    </Link>
  )
}
