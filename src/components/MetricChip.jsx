import clsx from 'clsx'

const isTbd = (s) => typeof s === 'string' && s.trim().toUpperCase() === 'TBD'

// Trailing unit token, if the value ends in one: '49.31 Hz' -> 'Hz'.
const unitOf = (s) =>
  typeof s === 'string' ? (s.match(/\s+([A-Za-z%][A-Za-z%/]*)$/)?.[1] ?? null) : null

// A pair sharing a unit prints it once: '49.31 -> 49.58 Hz'. Keeping both
// units makes the line wrap, which breaks the fixed height of the chip row.
function condense(without, withBess) {
  const u = unitOf(without)
  if (!u || u !== unitOf(withBess)) return without
  const trimmed = without.slice(0, without.length - u.length).trimEnd()
  return trimmed || without
}

/**
 * Two metric shapes are supported, both coming straight from scenarios.js:
 *   { k, v }                        a single value
 *   { k, without, withBess, delta } a before/after pair, shown with both
 *                                   values and the improvement
 */
export default function MetricChip({ metric }) {
  const pair = metric.withBess !== undefined
  const tbd = isTbd(metric.v)
  // Most values are short numerals; a few are short phrases that need to drop
  // a size to stay on two lines inside the chip.
  const wordy = !pair && typeof metric.v === 'string' && metric.v.length > 16

  return (
    <div
      data-testid="metric-chip"
      className={clsx(
        'flex flex-col justify-center border bg-white px-3.5 py-2.5',
        tbd && 'border-dashed border-line-strong',
        !tbd && pair && 'border-accent',
        !tbd && !pair && 'border-line'
      )}
    >
      <div className="caps mb-1 text-micro leading-tight text-muted">{metric.k}</div>

      {pair ? (
        <>
          <div className="flex items-baseline gap-1.5 whitespace-nowrap font-mono leading-none">
            <span className="text-[15px] text-muted line-through decoration-line-strong decoration-1">
              {condense(metric.without, metric.withBess)}
            </span>
            <span className="text-[13px] text-muted">&rarr;</span>
            <span className="text-[19px] font-medium text-ink">
              {metric.withBess}
            </span>
          </div>
          {metric.delta && (
            <div className="mt-1 font-mono text-[15px] font-medium leading-none text-accent">
              {metric.delta}
            </div>
          )}
        </>
      ) : (
        <div
          className={clsx(
            'font-mono font-medium leading-tight',
            wordy ? 'text-[15px]' : 'text-[21px]',
            tbd ? 'text-line-strong' : 'text-ink'
          )}
        >
          {metric.v}
        </div>
      )}
    </div>
  )
}
