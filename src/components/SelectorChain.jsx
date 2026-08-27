import { useEffect, useRef, useState } from 'react'
import clsx from 'clsx'
import { ChevronDown, ChevronUp, Check } from 'lucide-react'
import FigureFrame from './FigureFrame.jsx'

/**
 * Renders scenario.selectors in order. A step unlocks only once the step
 * before it has been answered; answering a step clears every answer after it
 * (handled by the owner via onPick). An option carrying `panel` shows that
 * image between its own step and the next one.
 */
export default function SelectorChain({ selectors, answers, onPick }) {
  const [openStep, setOpenStep] = useState(null)
  const rootRef = useRef(null)

  // Close an open dropdown on outside click or Escape.
  useEffect(() => {
    if (!openStep) return
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpenStep(null)
      }
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpenStep(null)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [openStep])

  const answeredCount = selectors.filter((s) => answers[s.id]).length

  // A step is live when every step before it has an answer.
  let unlocked = true

  return (
    <div className="panel" ref={rootRef} data-testid="selector-chain">
      <div className="panel-head">
        <span className="panel-title">Selection</span>
        <span className="font-mono text-meta text-muted">
          {answeredCount} of {selectors.length}
        </span>
      </div>

      {selectors.map((step, i) => {
        const live = unlocked
        const answer = answers[step.id]
        const chosen = step.options.find((o) => o.v === answer)
        const isOpen = live && openStep === step.id
        if (!answer) unlocked = false

        const pick = (v) => {
          onPick(step.id, v)
          setOpenStep(null)
        }

        return (
          <div key={step.id}>
            <div
              className={clsx(
                'border-b border-line-inner px-5 py-5 transition-opacity',
                !live && 'pointer-events-none select-none opacity-40'
              )}
              aria-disabled={!live}
            >
              <div className="mb-3 flex items-center gap-2.5">
                <span
                  className={clsx(
                    'inline-flex h-[26px] w-[26px] items-center justify-center border font-mono text-meta font-semibold',
                    answer
                      ? 'border-accent bg-accent text-surface'
                      : 'border-line-strong text-soft'
                  )}
                >
                  {answer ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : i + 1}
                </span>
                <span className="caps text-meta text-soft">{step.label}</span>
              </div>

              {step.type === 'dropdown' ? (
                <div className="relative">
                  <button
                    type="button"
                    disabled={!live}
                    aria-haspopup="listbox"
                    aria-expanded={isOpen}
                    onClick={() => setOpenStep(isOpen ? null : step.id)}
                    className={clsx(
                      'flex w-full items-center justify-between gap-3 border bg-white px-4 py-3.5 text-left text-[18px]',
                      isOpen && 'border-ink',
                      !isOpen && chosen && 'border-accent',
                      !isOpen && !chosen && 'border-line-strong',
                      chosen ? 'font-mono text-ink' : 'text-muted'
                    )}
                  >
                    <span>
                      {chosen
                        ? chosen.label
                        : live
                          ? 'Select an option'
                          : 'Awaiting previous step'}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="h-5 w-5 shrink-0 text-muted" strokeWidth={1.75} />
                    ) : (
                      <ChevronDown className="h-5 w-5 shrink-0 text-muted" strokeWidth={1.75} />
                    )}
                  </button>

                  {isOpen && (
                    <ul
                      role="listbox"
                      className="absolute inset-x-0 top-full z-20 m-0 list-none border border-t-0 border-ink bg-white p-0"
                    >
                      {step.options.map((o) => (
                        <li key={o.v}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={answer === o.v}
                            onClick={() => pick(o.v)}
                            className={clsx(
                              'w-full border-b border-line-inner px-4 py-3.5 text-left font-mono text-[17px] text-ink last:border-b-0 hover:bg-accent-wash',
                              answer === o.v && 'bg-accent-wash'
                            )}
                          >
                            {o.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                <div className="flex flex-wrap">
                  {step.options.map((o) => (
                    <button
                      key={o.v}
                      type="button"
                      disabled={!live}
                      aria-pressed={answer === o.v}
                      onClick={() => pick(o.v)}
                      className={clsx(
                        '-ml-px border px-4 py-3 text-[17px] first:ml-0',
                        answer === o.v
                          ? 'relative z-10 border-accent bg-accent font-semibold text-surface'
                          : 'border-line-strong bg-white text-ink hover:border-ink'
                      )}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Optional panel carried by the chosen option, between this step
                and the next. */}
            {chosen?.panel && (
              <div className="border-b border-line-inner bg-white px-5 py-5">
                <div className="caps mb-3 text-micro font-semibold text-accent">
                  {chosen.panelCaption ?? 'Input profile'}
                </div>
                <div className="h-[190px]">
                  <FigureFrame
                    src={chosen.panel}
                    alt={chosen.panelCaption ?? `${step.label}: ${chosen.label}`}
                    missingLabel="Profile not yet available"
                  />
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
