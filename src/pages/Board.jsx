import { useState } from 'react'
import Icon from '../components/Icons'
import PageHeader from '../components/PageHeader'
import { dueLabel, isOverdue } from '../lib/format'
import { PRIORITY, TASK_COLUMNS, TASK_STATUS } from '../lib/theme'

export default function Board({ projects, tasks, onMoveTask, onEditTask, onNewTask }) {
  const [filter, setFilter] = useState('all')
  const [dragOver, setDragOver] = useState(null)
  const [dragging, setDragging] = useState(null)

  const visible = filter === 'all' ? tasks : tasks.filter((t) => t.projectId === filter)
  const doneCount = visible.filter((t) => t.status === 'done').length
  const projectOf = (task) => projects.find((p) => p.id === task.projectId)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Flow"
        title="Board"
        subtitle={`${doneCount}/${visible.length} tasks done · drag a card to move it between stages`}
      >
        <div className="relative">
          <select
            className="field w-40 py-1.5 text-xs sm:w-48"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            aria-label="Filter by project"
          >
            <option value="all">All projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <button
          className="btn btn-accent"
          onClick={() => onNewTask({ status: 'todo', projectId: filter !== 'all' ? filter : undefined })}
        >
          <Icon name="plus" className="size-4" />
          New task
        </button>
      </PageHeader>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {TASK_COLUMNS.map((col) => {
          const meta = TASK_STATUS[col.key]
          const list = visible
            .filter((t) => t.status === col.key)
            .sort((a, b) => new Date(a.due || 8.64e15) - new Date(b.due || 8.64e15))
          const isOver = dragOver === col.key

          return (
            <section
              key={col.key}
              onDragOver={(e) => {
                e.preventDefault()
                e.dataTransfer.dropEffect = 'move'
                if (dragOver !== col.key) setDragOver(col.key)
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setDragOver((v) => (v === col.key ? null : v))
              }}
              onDrop={(e) => {
                e.preventDefault()
                const id = e.dataTransfer.getData('text/plain') || dragging
                if (id) onMoveTask(id, col.key)
                setDragOver(null)
                setDragging(null)
              }}
              className={`flex min-h-[220px] flex-col rounded-2xl border bg-surface/50 transition ${
                isOver ? 'border-[var(--accent-line)] bg-[var(--accent-soft)]' : 'border-line'
              }`}
            >
              <div className="flex items-center gap-2 px-3 pb-2 pt-3">
                <span className="size-2 rounded-full" style={{ background: meta.color }} />
                <span className="text-[12.5px] font-semibold">{col.label}</span>
                <span className="rounded-md bg-white/[0.05] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-dim">
                  {list.length}
                </span>
                <button
                  className="icon-btn ml-auto size-7 border-transparent"
                  aria-label={`Add task to ${col.label}`}
                  onClick={() => onNewTask({ status: col.key, projectId: filter !== 'all' ? filter : undefined })}
                >
                  <Icon name="plus" className="size-3.5" />
                </button>
              </div>

              <div className="flex-1 space-y-2 px-2.5 pb-2.5">
                {list.map((t) => {
                  const project = projectOf(t)
                  const priority = PRIORITY[t.priority] || PRIORITY.medium
                  const done = t.status === 'done'
                  const late = isOverdue(t.due, done)
                  return (
                    <article
                      key={t.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', t.id)
                        e.dataTransfer.effectAllowed = 'move'
                        setDragging(t.id)
                      }}
                      onDragEnd={() => {
                        setDragging(null)
                        setDragOver(null)
                      }}
                      onClick={() => onEditTask(t)}
                      className={`group cursor-grab rounded-xl border border-line bg-raised/80 p-3 transition hover:border-white/20 hover:bg-raised active:cursor-grabbing ${
                        dragging === t.id ? 'opacity-50' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="chip"
                          style={{ background: `${priority.color}14`, color: priority.color }}
                        >
                          <span className="size-1.5 rounded-full" style={{ background: priority.color }} />
                          {priority.label}
                        </span>
                        <span className={`text-[10.5px] tabular-nums ${late ? 'font-medium text-danger' : 'text-dim'}`}>
                          {dueLabel(t.due)}
                        </span>
                      </div>
                      <p className={`mt-2 text-[12.5px] leading-snug ${done ? 'text-dim line-through decoration-white/20' : ''}`}>
                        {t.title}
                      </p>
                      <div className="mt-2.5 flex items-center gap-1.5 text-[10.5px] text-dim">
                        <span className="size-1.5 shrink-0 rounded-full" style={{ background: project?.color || '#8b93a1' }} />
                        <span className="truncate">{project?.name || 'Unassigned'}</span>
                      </div>
                    </article>
                  )
                })}

                {list.length === 0 && (
                  <div
                    className={`grid h-24 place-items-center rounded-xl border border-dashed text-[11px] transition ${
                      isOver ? 'border-[var(--accent-line)] accent-text' : 'border-line text-dim'
                    }`}
                  >
                    {isOver ? 'Drop it here' : 'Nothing here yet'}
                  </div>
                )}
              </div>
            </section>
          )
        })}
      </div>

      <p className="flex items-center gap-2 text-[11px] text-dim">
        <Icon name="sparkles" className="size-3.5" />
        Tip: open a card to change its status if you're on a touch screen.
      </p>
    </div>
  )
}
