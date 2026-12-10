import { useState } from 'react'
import Icon from '../components/Icons'
import PageHeader from '../components/PageHeader'
import ProjectCard from '../components/ProjectCard'
import { EmptyState } from '../components/Bits'

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'paused', label: 'Paused' },
  { key: 'done', label: 'Done' },
]

const order = { active: 0, paused: 1, done: 2 }

export default function Projects({ projects, tasks, onNewProject, onOpenProject, onOpenGitHub }) {
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')

  const q = query.trim().toLowerCase()
  const filtered = [...projects]
    .sort((a, b) => (order[a.status] ?? 3) - (order[b.status] ?? 3) || new Date(a.deadline || 0) - new Date(b.deadline || 0))
    .filter((p) => filter === 'all' || p.status === filter)
    .filter((p) => !q || p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q))

  const countFor = (key) => (key === 'all' ? projects.length : projects.filter((p) => p.status === key).length)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workspace"
        title="Projects"
        subtitle={`${projects.length} project${projects.length === 1 ? '' : 's'} in your workspace`}
      >
        <button className="btn btn-outline" onClick={onOpenGitHub}>
          <Icon name="github" className="size-4" />
          <span className="hidden sm:inline">GitHub sync</span>
          <span className="sm:hidden">GitHub</span>
        </button>
        <button className="btn btn-accent" onClick={onNewProject}>
          <Icon name="plus" className="size-4" />
          New project
        </button>
      </PageHeader>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTERS.map((f) => {
            const active = filter === f.key
            return (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'border-white/15 bg-white/[0.07] text-ink'
                    : 'border-line bg-transparent text-muted hover:border-white/15 hover:text-ink'
                }`}
              >
                {f.label}
                <span className={`tabular-nums ${active ? 'text-dim' : 'text-dim/80'}`}>{countFor(f.key)}</span>
              </button>
            )
          })}
        </div>

        <div className="relative sm:w-60">
          <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-dim" />
          <input
            className="field py-1.5 pl-9 text-xs"
            placeholder="Search projects…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search projects"
          />
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => (
            <ProjectCard key={p.id} project={p} tasks={tasks} onOpen={onOpenProject} />
          ))}
        </div>
      ) : (
        <EmptyState
          title={query ? 'No projects match that search' : 'Nothing here yet'}
          hint={query ? 'Try a different name or clear the search.' : 'Start a project and give your work a home.'}
          action={
            !query && (
              <button className="btn btn-accent px-3 py-1.5 text-xs" onClick={onNewProject}>
                <Icon name="plus" className="size-3.5" />
                New project
              </button>
            )
          }
        />
      )}

      <button
        onClick={onNewProject}
        className="ghost-card group flex w-full items-center justify-center gap-2.5 px-4 py-5 text-dim transition hover:border-[var(--accent-line)] hover:text-ink"
      >
        <span className="grid size-8 place-items-center rounded-xl border border-line bg-white/[0.03] transition group-hover:border-[var(--accent-line)] group-hover:accent-text">
          <Icon name="plus" className="size-4" />
        </span>
        <span className="text-[13px] font-medium">Start a new project</span>
        <span className="hidden text-[11px] text-dim sm:inline">— give the next idea a deadline</span>
      </button>
    </div>
  )
}
