import { useEffect } from 'react'
import Icon from './Icons'

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(onClose, 4500)
    return () => clearTimeout(timer)
  }, [toast, onClose])

  if (!toast) return null
  const error = toast.tone === 'error'

  return (
    <div className="animate-rise fixed bottom-5 right-5 z-[70] w-[min(380px,calc(100vw-2.5rem))]">
      <div
        role="status"
        className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs shadow-[0_24px_60px_-24px_rgba(0,0,0,0.95)] backdrop-blur-xl ${
          error ? 'border-danger/30 bg-[#1b1114]/95 text-danger' : 'border-line bg-panel/95 text-ink'
        }`}
      >
        <span
          className="mt-px grid size-4 shrink-0 place-items-center rounded-full"
          style={
            error
              ? { background: 'rgba(251,113,133,0.15)', color: '#fb7185' }
              : { background: 'var(--accent-soft)', color: 'var(--accent)' }
          }
        >
          <Icon name={error ? 'alert' : 'check'} className="size-2.5" strokeWidth={3} />
        </span>
        <span className="flex-1 leading-relaxed">{toast.text}</span>
        <button className="-mr-1 shrink-0 text-dim transition hover:text-ink" onClick={onClose} aria-label="Dismiss notification">
          <Icon name="x" className="size-3.5" />
        </button>
      </div>
    </div>
  )
}
