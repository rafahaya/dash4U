import Icon from './Icons'

export default function TaskCheck({ done, onClick, size = 18, label }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      aria-label={label || (done ? 'Mark as not done' : 'Mark as done')}
      aria-pressed={done}
      className={`grid shrink-0 place-items-center rounded-full border transition ${
        done ? 'border-transparent' : 'border-white/20 hover:border-[var(--accent-line)]'
      }`}
      style={{
        width: size,
        height: size,
        background: done ? 'var(--accent)' : 'transparent',
        color: 'var(--accent-ink)',
      }}
    >
      {done && <Icon name="check" className="size-3" strokeWidth={3.4} />}
    </button>
  )
}
