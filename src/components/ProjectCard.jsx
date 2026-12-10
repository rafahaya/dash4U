import Icon from './Icons'
import { StatusPill, ProgressBar, AvatarStack } from './Bits'
import { progressOf, dueLabel, daysUntil } from '../lib/format'

export default function ProjectCard({ project, tasks, onOpen }) {
  const p = progressOf(project.id, tasks)
  const d = daysUntil(project.deadline)
  const overdue = project.status !== 'done' && d !== null && d < 0

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onOpen(project.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpen(project.id)
        }
      }}
      className="card group relative cursor-pointer overflow-hidden p-4 transition duration-200 hover:-translate-y-0.5 hover:border-white/20 hover:shadow-[0_18px_40px_-24px_rgba(0,0,0,0.9)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-line)]"
    >
      <div
        className="pointer-events-none absolute -right-10 -top-10 size-28 rounded-full opacity-[0.07] blur-2xl transition duration-300 group-hover:opacity-[0.18]"
        style={{ background: project.color }}
      />
      <div className="flex items-start justify-between gap-3">
        <div
          className="grid size-9 place-items-center rounded-xl border"
          style={{ background: `${project.color}14`, borderColor: `${project.color}2e`, color: project.color }}
        >
          <Icon name="folder" className="size-[17px]" />
        </div>
        <StatusPill status={project.status} />
      </div>

      <h3 className="mt-3 font-display text-[15px] font-semibold leading-snug tracking-tight">{project.name}</h3>
      <p className="mt-1 line-clamp-2 min-h-[32px] text-xs leading-relaxed text-muted">{project.description}</p>

      {project.repo && (
        <div className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-md bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-dim">
          <Icon name="github" className="size-3 shrink-0" />
          <span className="truncate">{project.repo.fullName}</span>
          {project.syncedAt && <span className="size-1 shrink-0 rounded-full bg-emerald-400/80" title="Synced with GitHub" />}
        </div>
      )}

      <div className="mt-4 flex items-center justify-between text-[11px] text-muted">
        <span>
          {p.done}/{p.total} tasks
        </span>
        <span className="font-semibold tabular-nums" style={{ color: project.color }}>
          {p.pct}%
        </span>
      </div>
      <div className="mt-1.5">
        <ProgressBar value={p.pct} color={project.color} />
      </div>

      <div className="mt-4 flex items-center justify-between">
        <AvatarStack members={project.members} />
        <span className={`inline-flex items-center gap-1.5 text-[11px] ${overdue ? 'text-danger' : 'text-muted'}`}>
          <Icon name="calendar" className="size-3.5" />
          {dueLabel(project.deadline)}
        </span>
      </div>
    </article>
  )
}
