import { useEffect, useState } from 'react'
import Icon from './Icons'
import { StatusPill, ProgressBar, AvatarStack, Ring } from './Bits'
import TaskCheck from './TaskCheck'
import { dueLabel, fmtDate, isOverdue, progressOf, relative, daysUntil } from '../lib/format'
import { TASK_STATUS, TASK_COLUMNS } from '../lib/theme'

const columnIndex = (status) => Math.max(0, TASK_COLUMNS.findIndex((c) => c.key === status))

export default function ProjectDrawer({
  project,
  tasks,
  syncing,
  onClose,
  onEditProject,
  onDeleteProject,
  onToggleTask,
  onNewTask,
  onEditTask,
  onSyncProject,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const mine = tasks.filter((t) => t.projectId === project.id)
  const progress = progressOf(project.id, tasks)
  const sorted = [...mine].sort(
    (a, b) => columnIndex(a.status) - columnIndex(b.status) || new Date(a.due || 0) - new Date(b.due || 0),
  )
  const dueThisWeek = mine.filter((t) => t.status !== 'done' && daysUntil(t.due) !== null && daysUntil(t.due) <= 7).length

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="animate-fade absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`${project.name} details`}
        className="animate-drawer relative flex h-full w-full max-w-[480px] flex-col border-l border-line bg-panel shadow-[-30px_0_80px_-30px_rgba(0,0,0,0.9)]"
      >
        <div className="border-b border-line-soft p-5">
          <div className="flex items-start gap-3">
            <div
              className="grid size-11 shrink-0 place-items-center rounded-xl border"
              style={{ background: `${project.color}16`, borderColor: `${project.color}33`, color: project.color }}
            >
              <Icon name="folder" className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg font-semibold leading-tight tracking-tight">{project.name}</h2>
                <StatusPill status={project.status} />
              </div>
              <p className="mt-1 text-[11px] text-dim">
                Created {relative(project.createdAt)} · {mine.length} tasks
              </p>
            </div>
            <button className="icon-btn -mr-1.5 -mt-1" onClick={onClose} aria-label="Close project">
              <Icon name="x" />
            </button>
          </div>

          {project.description && <p className="mt-3 text-[12.5px] leading-relaxed text-muted">{project.description}</p>}

          {project.repo && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-line-soft bg-canvas/40 px-3 py-2">
              <a
                href={project.repo.url}
                target="_blank"
                rel="noreferrer"
                className="flex min-w-0 flex-1 items-center gap-2 text-[11.5px] text-muted transition hover:text-ink"
              >
                <Icon name="github" className="size-3.5 shrink-0" />
                <span className="truncate">{project.repo.fullName}</span>
                <Icon name="arrowUpRight" className="size-3 shrink-0 opacity-60" />
              </a>
              <span className="hidden text-[10px] text-dim sm:block">
                {project.syncedAt ? `Synced ${relative(project.syncedAt)}` : 'Not synced yet'}
              </span>
              <button
                className="btn border border-line px-2 py-1 text-[10.5px] text-muted hover:text-ink"
                onClick={onSyncProject}
                disabled={syncing}
              >
                <Icon name="reset" className={`size-3 ${syncing ? 'animate-spin' : ''}`} />
                {syncing ? 'Syncing' : 'Sync'}
              </button>
            </div>
          )}

          <div className="mt-4 flex items-center gap-2">
            <button className="btn btn-outline px-3 py-1.5 text-xs" onClick={onEditProject}>
              <Icon name="pencil" className="size-3.5" />
              Edit
            </button>
            <button
              className={`btn px-3 py-1.5 text-xs ${confirmDelete ? 'bg-danger/15 text-danger' : 'text-dim hover:text-danger'}`}
              onClick={() => (confirmDelete ? onDeleteProject(project.id) : setConfirmDelete(true))}
            >
              <Icon name="trash" className="size-3.5" />
              {confirmDelete ? 'Confirm delete' : 'Delete'}
            </button>
            {confirmDelete && (
              <button className="btn px-2 py-1.5 text-xs text-muted hover:text-ink" onClick={() => setConfirmDelete(false)}>
                Cancel
              </button>
            )}
          </div>
          {confirmDelete && (
            <p className="mt-2 rounded-lg border border-danger/25 bg-danger/10 px-2.5 py-1.5 text-[11px] text-danger/90">
              This removes the project and its {mine.length} task{mine.length === 1 ? '' : 's'} for good.
            </p>
          )}
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          <section className="rounded-2xl border border-line-soft bg-canvas/40 p-4">
            <div className="flex items-center gap-4">
              <Ring value={progress.pct} color={project.color} label="done" />
              <div className="min-w-0 flex-1 space-y-2.5 text-[12px]">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-muted">Tasks complete</span>
                  <span className="font-semibold tabular-nums">
                    {progress.done}/{progress.total}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-muted">Due this week</span>
                  <span className={`font-semibold tabular-nums ${dueThisWeek ? 'text-warn' : ''}`}>{dueThisWeek}</span>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-muted">Deadline</span>
                  <span className={`font-semibold ${daysUntil(project.deadline) < 0 && project.status !== 'done' ? 'text-danger' : ''}`}>
                    {fmtDate(project.deadline)}
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-4">
              <ProgressBar value={progress.pct} color={project.color} height={5} />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[11px] text-dim">
                <span>Team</span>
                <AvatarStack members={project.members} size={22} />
              </div>
              <span className={`inline-flex items-center gap-1.5 text-[11px] ${project.status !== 'done' && daysUntil(project.deadline) < 0 ? 'text-danger' : 'text-muted'}`}>
                <Icon name="clock" className="size-3.5" />
                {dueLabel(project.deadline)}
              </span>
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between">
              <h3 className="text-[13px] font-semibold">
                Tasks <span className="ml-1 text-dim">{mine.length}</span>
              </h3>
              <button className="btn btn-ghost px-2.5 py-1.5 text-xs" onClick={onNewTask}>
                <Icon name="plus" className="size-3.5" />
                Add task
              </button>
            </div>

            <div className="mt-2 space-y-0.5">
              {sorted.map((t) => {
                const meta = TASK_STATUS[t.status]
                const done = t.status === 'done'
                const overdue = isOverdue(t.due, done)
                return (
                  <div
                    key={t.id}
                    className="group -mx-2 flex items-start gap-3 rounded-xl px-2 py-2 transition hover:bg-white/[0.03]"
                  >
                    <div className="pt-0.5">
                      <TaskCheck done={done} onClick={() => onToggleTask(t.id)} size={17} />
                    </div>
                    <button className="min-w-0 flex-1 text-left" onClick={() => onEditTask(t)}>
                      <div className={`text-[13px] leading-snug ${done ? 'text-dim line-through decoration-white/20' : ''}`}>
                        {t.title}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] text-dim">
                        <span className="inline-flex items-center gap-1">
                          <span className="size-1.5 rounded-full" style={{ background: meta.color }} />
                          {meta.label}
                        </span>
                        <span>·</span>
                        <span className={overdue ? 'text-danger' : ''}>{dueLabel(t.due)}</span>
                      </div>
                    </button>
                    <Icon
                      name="pencil"
                      className="mt-1 size-3.5 shrink-0 text-transparent transition group-hover:text-dim"
                    />
                  </div>
                )
              })}

              {sorted.length === 0 && (
                <div className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-xs text-dim">
                  No tasks yet — add the first one.
                </div>
              )}
            </div>
          </section>
        </div>
      </aside>
    </div>
  )
}
