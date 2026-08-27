import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import {
  getScenario,
  groupLabels,
  orderedScenarios,
} from '../data/scenarios.js'
import ParamTable from '../components/ParamTable.jsx'
import SelectorChain from '../components/SelectorChain.jsx'
import ResultViewer from '../components/ResultViewer.jsx'
import FigureFrame from '../components/FigureFrame.jsx'
import FigureLightbox from '../components/FigureLightbox.jsx'

/**
 * One component for all six scenarios. Everything on this page comes out of
 * scenarios.js — adding a scenario must never mean touching this file.
 */
export default function ScenarioDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const scenario = getScenario(id)

  const [answers, setAnswers] = useState({})
  const [zoom, setZoom] = useState(false)

  // Moving to another scenario starts from an empty selection.
  useEffect(() => {
    setAnswers({})
    setZoom(false)
  }, [id])

  const pick = useCallback(
    (stepId, v) => {
      setAnswers((prev) => {
        const next = { ...prev, [stepId]: v }
        // Answering a step invalidates every step after it.
        const from = scenario.selectors.findIndex((s) => s.id === stepId)
        scenario.selectors.slice(from + 1).forEach((s) => delete next[s.id])
        return next
      })
      setZoom(false)
    },
    [scenario]
  )

  const index = orderedScenarios.findIndex((s) => s.id === id)
  const prev = index > 0 ? orderedScenarios[index - 1] : null
  const next =
    index >= 0 && index < orderedScenarios.length - 1
      ? orderedScenarios[index + 1]
      : null

  // Left/right arrows step between scenarios, unless the lightbox owns the
  // keyboard or the user is inside a control.
  useEffect(() => {
    const onKey = (e) => {
      if (zoom || e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target
      if (
        t?.isContentEditable ||
        ['INPUT', 'SELECT', 'TEXTAREA'].includes(t?.tagName)
      ) {
        return
      }
      if (e.key === 'ArrowLeft' && prev) navigate(`/scenarios/${prev.id}`)
      if (e.key === 'ArrowRight' && next) navigate(`/scenarios/${next.id}`)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [zoom, prev, next, navigate])

  const complete = useMemo(
    () => !!scenario && scenario.selectors.every((s) => answers[s.id]),
    [scenario, answers]
  )

  const result = useMemo(() => {
    if (!scenario || !complete) return null
    const key = scenario.selectors.map((s) => answers[s.id]).join('|')
    return scenario.results[key] ?? null
  }, [scenario, answers, complete])

  // A chosen option may carry its own block diagram; the last one wins.
  const diagram = useMemo(() => {
    if (!scenario) return null
    let src = scenario.blockDiagram
    let caption = scenario.blockDiagramCaption
    for (const step of scenario.selectors) {
      const chosen = step.options.find((o) => o.v === answers[step.id])
      if (chosen?.blockDiagram) {
        src = chosen.blockDiagram
        caption = chosen.blockDiagramCaption ?? caption
      }
    }
    return { src, caption }
  }, [scenario, answers])

  if (!scenario) {
    return (
      <main className="mx-auto max-w-shell px-10 pb-24 pt-16">
        <h1 className="mb-4 text-[40px] font-semibold">Scenario not found</h1>
        <p className="mb-8 text-lead text-body">
          No scenario is registered under{' '}
          <span className="font-mono text-ink">{id}</span>.
        </p>
        <Link to="/scenarios" className="font-mono text-accent underline">
          Back to the scenario index
        </Link>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-shell px-10 pb-24 pt-8">
      <div className="mb-8 flex items-center justify-between gap-6 border-b border-line pb-4">
        <Link
          to="/scenarios"
          className="flex items-center gap-2.5 font-mono text-label tracking-[0.06em] text-accent hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2} /> Scenarios /{' '}
          <span className="text-muted">{scenario.code}</span>
        </Link>

        <div className="flex gap-2">
          <NavButton to={prev && `/scenarios/${prev.id}`} label="Prev" side="left" />
          <NavButton to={next && `/scenarios/${next.id}`} label="Next" side="right" />
        </div>
      </div>

      <div className="mb-5 flex flex-wrap items-baseline gap-4">
        <h1 className="text-[42px] font-semibold tracking-[-0.01em]">
          {scenario.title}
        </h1>
        <span className="caps border border-line px-2.5 py-1 text-label text-muted">
          {groupLabels[scenario.group]}
        </span>
      </div>

      <div className="mb-10 max-w-[82ch]">
        {scenario.description.map((p, i) => (
          <p key={i} className="mb-4 text-[19px] leading-relaxed text-body">
            {p}
          </p>
        ))}
      </div>

      <section className="panel mb-10">
        <div className="panel-head">
          <span className="panel-title">Network / control model</span>
          <span className="font-mono text-meta text-muted">
            {diagram.caption}
          </span>
        </div>
        <div className="p-5">
          <div className="h-[400px]">
            <FigureFrame
              src={diagram.src}
              alt={diagram.caption}
              missingLabel="Block diagram not yet available"
              onClick={() => setZoom('diagram')}
            />
          </div>
        </div>
      </section>

      <div className="grid grid-cols-[400px_minmax(0,1fr)] items-start gap-8">
        <div className="grid gap-7">
          <SelectorChain
            selectors={scenario.selectors}
            answers={answers}
            onPick={pick}
          />
          <ParamTable params={scenario.eventParams} />
        </div>

        <ResultViewer
          complete={complete}
          result={result}
          onEnlarge={() => setZoom('result')}
        />
      </div>

      <FigureLightbox
        open={!!zoom}
        src={zoom === 'diagram' ? diagram.src : result?.img}
        caption={zoom === 'diagram' ? diagram.caption : (result?.caption ?? '')}
        onClose={() => setZoom(false)}
      />
    </main>
  )
}

function NavButton({ to, label, side }) {
  const inner = (
    <>
      {side === 'left' && <ArrowLeft className="h-4 w-4" strokeWidth={2} />}
      {label}
      {side === 'right' && <ArrowRight className="h-4 w-4" strokeWidth={2} />}
    </>
  )

  if (!to) {
    return (
      <span className="flex cursor-not-allowed items-center gap-2 border border-line px-4 py-2 font-mono text-label text-line-strong">
        {inner}
      </span>
    )
  }

  return (
    <Link
      to={to}
      className="flex items-center gap-2 border border-line px-4 py-2 font-mono text-label text-ink hover:border-ink"
    >
      {inner}
    </Link>
  )
}
