import { useEffect } from 'react'
import { X } from 'lucide-react'
import FigureFrame from './FigureFrame.jsx'

/** Plain modal. Escape and backdrop click close it. No library. */
export default function FigureLightbox({ open, src, caption, onClose }) {
  useEffect(() => {
    if (!open) return

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    document.addEventListener('keydown', onKey)

    // Stop the page behind the overlay from scrolling with it.
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={caption}
      onClick={onClose}
      className="fixed inset-0 z-[90] flex cursor-zoom-out flex-col items-center justify-center gap-5 bg-[rgba(23,25,27,0.92)] p-12"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close figure"
        className="absolute right-8 top-8 flex items-center gap-2 border border-white/40 px-4 py-2 font-mono text-label text-white hover:border-white"
      >
        <X className="h-4 w-4" strokeWidth={2} /> Esc
      </button>

      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[1240px] cursor-default border border-white bg-white"
      >
        <div className="h-[64vh] min-h-[420px]">
          <FigureFrame src={src} alt={caption} className="border-0" />
        </div>
        <div className="border-t border-line-plot px-5 py-4 font-mono text-[16px] text-body">
          {caption}
        </div>
      </div>

      <div className="font-mono text-label text-line">
        Click anywhere or press Esc to close
      </div>
    </div>
  )
}
