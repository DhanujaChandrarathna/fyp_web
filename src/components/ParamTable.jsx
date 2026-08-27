/** Event parameters, rendered from scenario.eventParams. */
export default function ParamTable({ params }) {
  if (!params?.length) return null

  return (
    <div className="panel">
      <div className="panel-head">
        <span className="panel-title">Event parameters</span>
        <span className="font-mono text-meta text-muted">
          {params.length}
        </span>
      </div>
      <dl className="m-0">
        {params.map((row) => (
          <div
            key={row.label}
            className="grid gap-1 border-b border-line-inner px-5 py-3 last:border-b-0"
          >
            <dt className="caps text-micro text-muted">{row.label}</dt>
            <dd className="m-0 font-mono text-[17px] text-ink">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
