import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { project, orderedScenarios } from '../data/scenarios.js'

export default function Home() {
  return (
    <main className="mx-auto max-w-shell px-10 pb-24 pt-16">
      <div className="caps mb-6 text-label tracking-capsWide text-accent">
        Final year project &middot; {project.year} &middot; Demonstration viewer
      </div>

      <h1 className="mb-7 max-w-[24ch] text-[58px] font-semibold leading-[1.1] tracking-[-0.02em]">
        {project.title}
      </h1>

      <p className="mb-10 max-w-[78ch] text-lead text-body">
        {project.abstract}
      </p>

      <div className="mb-12 grid grid-cols-4 border border-line bg-surface">
        {project.facts.map((f, i) => (
          <div
            key={f.k}
            className={i < project.facts.length - 1 ? 'border-r border-line px-6 py-6' : 'px-6 py-6'}
          >
            <div className="font-mono text-[34px] font-medium leading-none">
              {f.v}
            </div>
            <div className="caps mt-2.5 text-meta text-muted">{f.k}</div>
          </div>
        ))}
      </div>

      <Link
        to="/scenarios"
        className="mb-16 inline-flex items-center gap-3.5 border border-accent bg-accent px-8 py-4 text-[19px] font-semibold text-surface hover:border-ink hover:bg-ink"
      >
        Open the {orderedScenarios.length} scenarios
        <ArrowRight className="h-5 w-5" strokeWidth={2} />
      </Link>

      <div className="grid grid-cols-2 border-t border-line">
        <div className="border-r border-line py-7 pr-8">
          <div className="caps mb-4 text-meta text-muted">Project group</div>
          <ul className="m-0 grid list-none gap-2.5 p-0">
            {project.authors.map((a) => (
              <li key={a.reg} className="flex items-baseline justify-between gap-4">
                <span className="text-[20px]">{a.name}</span>
                <span className="font-mono text-label text-muted">{a.reg}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="py-7 pl-8">
          <div className="caps mb-4 text-meta text-muted">Supervision</div>
          <ul className="m-0 grid list-none gap-2.5 p-0">
            {project.supervisors.map((s) => (
              <li key={s.name} className="flex items-baseline justify-between gap-4">
                <span className="text-[20px]">{s.name}</span>
                <span className="font-mono text-label text-muted">{s.role}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 font-mono text-meta leading-normal text-muted">
            {project.department}
            <br />
            {project.university}
          </div>
        </div>
      </div>
    </main>
  )
}
