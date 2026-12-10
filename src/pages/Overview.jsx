import Icon from '../components/Icons'
import PageHeader from '../components/PageHeader'
import ProjectCard from '../components/ProjectCard'
import TaskCheck from '../components/TaskCheck'
import { EmptyState, ProgressBar } from '../components/Bits'
import { daysUntil, dueLabel, greeting, isOverdue, relative } from '../lib/format'

function Stat({ label, value, hint, icon, color, tint, children }) {
  return (
    <div className="card relative overflow-hidden p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="label pt-0.5">{label}</div>
        <div className="grid size-8 place-items-center rounded-lg" style={{ background: tint, color }}>
          <Icon name={icon} className="size-4" />
        </div>
      </div>
      <div className="mt-2 font-display text-[30px] font-semibold leading-none tracking-tight tabular-nums">{value}</div>
      <div className="mt-1.5 text-[11.5px] text-muted">{hint}</div>
      {children}
    </div>
  )
}

export default function Overview({
  projects,
  tasks,
  profile,
  onNewProject,
  onOpenProject,
  onToggleTask,
  onNavigate,
}) {
  const active = projects.filter((p) => p.status === 'active')
  const paused = projects.filter((p) => p.status === 'paused')
  const shipped = projects.filter((p) => p.status === 'done')
  const open = tasks.filter((t) => t.status !== 'done')
  const doneTasks = tasks.filter((t) => t.status === 'done')
  const review = tasks.filter((t) => t.status === 'review')
  const overdue = open.filter((t) => isOverdue(t.due, false))
  const dueWeek = open.filter((t) => {
    const d = daysUntil(t.due)
    return d !== null && d >= 0 && d <= 7
  })
  const pct = tasks.length ? Math.round((doneTasks.length / tasks.length) * 100) : 0

  const featured = [...projects]
    .filter((p) => p.status !== 'done')
    .sort((a, b) => new Date(a.deadline || 8.64e15) - new Date(b.deadline || 8.64e15))
    .slice(0, 4)

  const upNext = [...open]
    .sort((a, b) => new Date(a.due || 8.64e15) - new Date(b.due || 8.64e15))
    .slice(0, 5)

  const recentlyDone = [...doneTasks]
    .sort((a, b) => new Date(b.due || 0) - new Date(a.due || 0))
    .slice(0, 3)

  const projectOf = (task) => projects.find((p) => p.id === task.projectId)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Command center"
        title={greeting(profile.name)}
        subtitle={`${active.length} active project${active.length === 1 ? '' : 's'} · ${dueWeek.length} due this week · ${overdue.length} overdue`}
      >
        <button className="btn btn-accent" onClick={onNewProject}>
          <Icon name="plus" className="size-4" />
          New project
        </button>
      </PageHeader>

      <div className="stagger grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat
          label="Active projects"
          value={active.length}
          hint={`${paused.length} paused · ${shipped.length} shipped`}
          icon="folder"
          color="var(--accent)"
          tint="var(--accent-soft)"
        />
        <Stat
          label="Open tasks"
          value={open.length}
          hint={review.length ? `${review.length} waiting in review` : 'Nothing in review'}
          icon="board"
          color="#7dd3fc"
          tint="rgba(125,211,252,0.12)"
        />
        <Stat
          label="Due this week"
          value={dueWeek.length}
          hint={overdue.length ? `${overdue.length} overdue — triage now` : 'No overdue work, nice'}
          icon="calendar"
          color={overdue.length ? '#fb7185' : '#fbbf24'}
          tint={overdue.length ? 'rgba(251,113,133,0.12)' : 'rgba(251,191,36,0.12)'}
        />
        <Stat
          label="Momentum"
          value={`${pct}%`}
          hint={`${doneTasks.length} of ${tasks.length} tasks done`}
          icon="target"
          color="var(--accent)"
          tint="var(--accent-soft)"
        >
          <div className="mt-2.5">
            <ProgressBar value={pct} height={4} />
          </div>
        </Stat>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <section className="xl:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="font-display text-[15px] font-semibold tracking-tight">On the radar</h2>
              <p className="text-[11.5px] text-dim">Closest deadlines first</p>
            </div>
            <button className="inline-flex items-center gap-1 text-[12px] font-medium text-muted transition hover:text-ink" onClick={() => onNavigate('projects')}>
              View all <Icon name="arrowRight" className="size-3.5" />
            </button>
          </div>

          {featured.length > 0 ? (
            <div className="stagger grid gap-3 sm:grid-cols-2">
              {featured.map((p) => (
                <ProjectCard key={p.id} project={p} tasks={tasks} onOpen={onOpenProject} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No projects on the radar"
              hint="Create a project and dash4U will start tracking its momentum."
              action={
                <button className="btn btn-accent px-3 py-1.5 text-xs" onClick={onNewProject}>
                  <Icon name="plus" className="size-3.5" />
                  New project
                </button>
              }
            />
          )}
        </section>

        <aside className="space-y-4">
          <section className="card p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[15px] font-semibold tracking-tight">Up next</h2>
              <button className="text-[11px] font-medium text-dim transition hover:text-ink" onClick={() => onNavigate('board')}>
                Board →
              </button>
            </div>
            <div className="mt-2 divide-y divide-line-soft/60">
              {upNext.map((t) => {
                const project = projectOf(t)
                const late = isOverdue(t.due, false)
                return (
                  <div key={t.id} className="flex items-start gap-2.5 py-2.5">
                    <div className="pt-0.5">
                      <TaskCheck done={false} onClick={() => onToggleTask(t.id)} size={17} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12.5px] leading-snug">{t.title}</div>
                      <div className="mt-1 flex items-center gap-1.5 text-[10.5px] text-dim">
                        <span className="size-1.5 shrink-0 rounded-full" style={{ background: project?.color || '#8b93a1' }} />
                        <span className="truncate">{project?.name || 'Unassigned'}</span>
                        <span className="text-line">·</span>
                        <span className={late ? 'font-medium text-danger' : ''}>{dueLabel(t.due)}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
              {upNext.length === 0 && <p className="py-6 text-center text-xs text-dim">Inbox zero. Enjoy it.</p>}
            </div>
          </section>

          <section className="card p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[15px] font-semibold tracking-tight">Recently shipped</h2>
              <Icon name="sparkles" className="size-3.5 accent-text" />
            </div>
            <div className="mt-2 space-y-2.5">
              {recentlyDone.map((t) => {
                const project = projectOf(t)
                return (
                  <div key={t.id} className="flex items-center gap-2.5">
                    <span className="grid size-4 shrink-0 place-items-center rounded-full" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                      <Icon name="check" className="size-2.5" strokeWidth={3} />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[12px] text-muted">{t.title}</span>
                    <span className="shrink-0 text-[10px] text-dim">{project ? relative(t.due) : ''}</span>
                  </div>
                )
              })}
              {recentlyDone.length === 0 && <p className="py-4 text-center text-xs text-dim">Nothing shipped yet — soon.</p>}
            </div>
          </section>

          <section className="relative overflow-hidden rounded-2xl border border-line bg-panel p-4">
            <div className="pointer-events-none absolute -right-8 -top-8 size-24 rounded-full opacity-10 blur-2xl" style={{ background: 'var(--accent)' }} />
            <div className="flex items-center gap-2 text-[11px] font-medium text-muted">
              <Icon name="flame" className="size-3.5 accent-text" />
              Momentum tip
            </div>
            <p className="mt-1.5 text-[12px] leading-relaxed text-dim">
              {overdue.length
                ? `Clear the ${overdue.length} overdue task${overdue.length === 1 ? '' : 's'} first — small wins compound.`
                : 'Ship one small task today, then update the board so tomorrow starts clean.'}
            </p>
          </section>
        </aside>
      </div>
    </div>
  )
}
