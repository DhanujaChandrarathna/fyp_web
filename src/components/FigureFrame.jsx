import { useEffect, useState } from 'react'
import clsx from 'clsx'
import { ImageOff } from 'lucide-react'

/**
 * An image on a hatched plate that never changes size, whatever the image
 * does. Missing files degrade to a labelled placeholder rather than a broken
 * image icon — a figure path can legitimately point at a plot that has not
 * been exported yet.
 */
export default function FigureFrame({
  src,
  alt,
  missingLabel = 'Figure not yet available',
  onClick,
  className,
}) {
  const [failed, setFailed] = useState(false)

  // A new src is innocent until proven missing.
  useEffect(() => {
    setFailed(false)
  }, [src])

  const missing = !src || failed
  const interactive = !!onClick && !missing

  return (
    <div
      className={clsx(
        'relative flex h-full w-full items-center justify-center overflow-hidden border border-line-plot',
        // hatch reads as "nothing here yet"; a loaded figure gets a clean plate
        missing ? 'plot-hatch' : 'bg-white',
        interactive && 'cursor-zoom-in',
        className
      )}
      onClick={interactive ? onClick : undefined}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onClick()
              }
            }
          : undefined
      }
    >
      {missing ? (
        <div className="flex flex-col items-center gap-3 px-10 text-center">
          <ImageOff className="h-8 w-8 text-line-strong" strokeWidth={1.5} />
          <div className="caps text-label text-soft">{missingLabel}</div>
          {src && (
            <div className="max-w-[46ch] break-all font-mono text-micro text-muted">
              {src}
            </div>
          )}
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          className="max-h-full max-w-full object-contain"
        />
      )}
    </div>
  )
}
