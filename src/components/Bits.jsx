export function Avatar({ initials, size = 24, index = 0 }) {
  const tints = [
    'linear-gradient(135deg,#f5d0fe,#a78bfa)',
    'linear-gradient(135deg,#bae6fd,#38bdf8)',
    'linear-gradient(135deg,#fde68a,#fb923c)',
    'linear-gradient(135deg,#bbf7d0,#34d399)',
    'linear-gradient(135deg,#fecdd3,#fb7185)',
  ]
  return (
    <span
      title={initials}
      className="grid shrink-0 place-items-center rounded-full font-semibold text-[#101115] ring-2 ring-surface"
      style={{
        width: size,
        height: size,
        fontSize: Math.max(9, size * 0.36),
        background: tints[index % tints.length],
      }}
    >
      {initials}
    </span>
  )
}

export function AvatarStack({ members = [], size = 24 }) {
  return (
    <div className="flex items-center">
      {members.map((m, i) => (
        <span key={`${m}-${i}`} className={i ? '-ml-1.5' : ''}>
          <Avatar initials={m} size={size} index={i} />
        </span>
      ))}
      {members.length === 0 && (
        <span className="grid size-6 place-items-center rounded-full border border-dashed border-line text-[10px] text-dim">
          +
        </span>
      )}
    </div>
  )
}

export function ProgressBar({ value, color = 'var(--accent)', height = 6 }) {
  return (
    <div className="w-full overflow-hidden rounded-full bg-white/[0.07]" style={{ height }}>
      <div
        className="h-full rounded-full transition-[width] duration-500"
        style={{ width: `${Math.max(value, value > 0 ? 4 : 0)}%`, background: color }}
      />
    </div>
  )
}

export function Ring({ value, size = 74, stroke = 7, color = 'var(--accent)', label }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const offset = c - (Math.min(value, 100) / 100) * c
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(.2,.7,.2,1)' }}
        />
      </svg>
      <div className="absolute text-center">
        <div className="font-display text-base font-semibold leading-none">{value}%</div>
        {label && <div className="mt-0.5 text-[9px] uppercase tracking-wider text-dim">{label}</div>}
      </div>
    </div>
  )
}

export function StatusPill({ status }) {
  const meta = { active: ['#c9f45b', 'Active'], paused: ['#fbbf24', 'Paused'], done: ['#64748b', 'Done'] }[status] || [
    '#8b93a1',
    status,
  ]
  const isAccent = status === 'active'
  return (
    <span
      className="chip border"
      style={{
        borderColor: isAccent ? 'var(--accent-line)' : 'rgba(255,255,255,0.08)',
        background: isAccent ? 'var(--accent-soft)' : 'rgba(255,255,255,0.03)',
        color: isAccent ? 'var(--accent)' : 'var(--color-muted)',
      }}
    >
      <span className="size-1.5 rounded-full" style={{ background: isAccent ? 'var(--accent)' : meta[0] }} />
      {meta[1]}
    </span>
  )
}

export function EmptyState({ title, hint, action }) {
  return (
    <div className="ghost-card flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
      <div className="grid size-10 place-items-center rounded-xl bg-white/[0.04] text-dim">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-5">
          <path d="M3 13.5h4.5l1.5 2.5h6l1.5-2.5H21" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5.5 4.5h13l2.5 9v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <p className="text-sm font-medium text-ink">{title}</p>
      {hint && <p className="max-w-xs text-xs text-muted">{hint}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
