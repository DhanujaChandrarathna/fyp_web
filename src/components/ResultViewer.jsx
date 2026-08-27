import clsx from 'clsx'
import { Maximize2 } from 'lucide-react'
import FigureFrame from './FigureFrame.jsx'
import MetricChip from './MetricChip.jsx'

/**
 * Fixed-height result panel.
 *
 * Every band below has an explicit height, and the total never changes:
 * switching between frequency and power sharing, or between a loaded figure
 * and the empty state, must not reflow the page. This matters because the
 * panel is read off a projector.
 */
const HEAD = 56
const FIGURE = 480
const CAPTION = 100
// tall enough for two full rows of four chips, which is the worst case in the
// data (secondary regulation, frequency: eight metrics)
const METRICS = 248
const TOTAL = HEAD + FIGURE + CAPTION + METRICS

export default function ResultViewer({ complete, result, onEnlarge }) {
  const ready = complete && !!result
  const missing = complete && !result

  return (
    <div
      data-testid="result-panel"
      className="panel flex flex-col"
      style={{ height: TOTAL }}
    >
      <div
        className="flex flex-none items-center justify-between border-b border-line px-5"
        style={{ height: HEAD }}
      >
        <span className="panel-title">Result</span>
        <button
          type="button"
          disabled={!ready}
          onClick={onEnlarge}
          className={clsx(
            'flex items-center gap-2 border px-3.5 py-1.5 font-mono text-meta tracking-[0.06em]',
            ready
              ? 'border-accent text-accent hover:bg-accent hover:text-surface'
              : 'cursor-not-allowed border-line text-line-strong'
          )}
        >
          <Maximize2 className="h-3.5 w-3.5" strokeWidth={2} /> Enlarge
        </button>
      </div>

      <div className="flex flex-none p-5" style={{ height: FIGURE }}>
        {ready ? (
          <FigureFrame
            src={result.img}
            alt={result.caption}
            onClick={onEnlarge}
          />
        ) : (
          <div className="plot-hatch flex h-full w-full flex-col items-center justify-center gap-3 border border-line-plot px-10 text-center">
            <div className="h-14 w-14 border border-dashed border-line-strong" />
            <div className="caps text-[16px] text-soft">
              {missing ? 'Figure not yet available' : 'No figure loaded'}
            </div>
            <div className="max-w-[44ch] text-[17px] text-muted">
              {missing
                ? 'This combination has no entry in the scenario data. Add it to results in scenarios.js once the plot is exported.'
                : 'Complete the selections above.'}
            </div>
          </div>
        )}
      </div>

      <div
        className="flex-none overflow-y-auto border-t border-line-inner px-5 py-4"
        style={{ height: CAPTION }}
      >
        {ready ? (
          <>
            <div className="font-mono text-[15px] leading-snug text-soft">
              {result.caption}
            </div>
            {result.note && (
              <p className="mt-2 text-[16px] leading-snug text-muted">
                {result.note}
              </p>
            )}
          </>
        ) : (
          <div className="font-mono text-[15px] text-line-strong">
            Figure caption appears once the selections are complete.
          </div>
        )}
      </div>

      <div
        className="flex-none overflow-y-auto border-t border-line-inner p-4"
        style={{ height: METRICS }}
      >
        {ready && result.metrics?.length ? (
          <div className="grid grid-cols-4 gap-3">
            {result.metrics.map((m) => (
              <MetricChip key={m.k} metric={m} />
            ))}
          </div>
        ) : (
          <div className="flex h-full items-center justify-center font-mono text-meta text-line-strong">
            Key metrics appear here
          </div>
        )}
      </div>
    </div>
  )
}
