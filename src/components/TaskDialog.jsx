import { useState } from 'react'
import Modal from './Modal'
import Icon from './Icons'
import { fromDateInput, toDateInput } from '../lib/format'
import { PRIORITY, TASK_COLUMNS } from '../lib/theme'

const defaultDeadline = () => {
  const d = new Date()
  d.setDate(d.getDate() + 7)
  return toDateInput(d.toISOString())
}

export default function TaskDialog({ task, defaults = {}, projects, githubConnected, onClose, onSave, onDelete }) {
  const editing = Boolean(task)
  const fallbackProject = defaults.projectId || projects[0]?.id || ''
  const fallbackLinked = Boolean(projects.find((p) => p.id === fallbackProject)?.repo)
  const [form, setForm] = useState(() =>
    task
      ? {
          title: task.title,
          projectId: task.projectId,
          status: task.status,
          priority: task.priority || 'medium',
          due: toDateInput(task.due),
        }
      : {
          title: '',
          projectId: fallbackProject,
          status: defaults.status || 'todo',
          priority: 'medium',
          due: defaultDeadline(),
          pushToGitHub: githubConnected && fallbackLinked,
        },
  )
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [saving, setSaving] = useState(false)
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))
  const valid = form.title.trim().length > 0 && Boolean(form.projectId)
  const selectedProject = projects.find((p) => p.id === form.projectId)
  const canPushIssue = !editing && githubConnected && Boolean(selectedProject?.repo)

  const submit = async (e) => {
    e.preventDefault()
    if (!valid || saving) return
    setSaving(true)
    try {
      const payload = {
        ...(task ? { id: task.id } : {}),
        title: form.title.trim(),
        projectId: form.projectId,
        status: form.status,
        priority: form.priority,
        due: fromDateInput(form.due),
      }
      if (canPushIssue) payload.pushToGitHub = Boolean(form.pushToGitHub)
      await onSave(payload)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      title={editing ? 'Edit task' : 'New task'}
      subtitle={editing ? 'Refine the scope or move it along.' : 'Small, specific, shippable.'}
      onClose={onClose}
    >
      <form
        onSubmit={submit}
        className="space-y-4"
      >
        <div>
          <label className="label mb-1.5 block" htmlFor="task-title">
            Task
          </label>
          <input
            id="task-title"
            autoFocus
            className="field"
            placeholder="e.g. Review the checkout copy"
            maxLength={120}
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <label className="label mb-1.5 block" htmlFor="task-project">
              Project
            </label>
            <select
              id="task-project"
              className="field"
              value={form.projectId}
              onChange={(e) => set('projectId', e.target.value)}
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label mb-1.5 block" htmlFor="task-status">
              Status
            </label>
            <select id="task-status" className="field" value={form.status} onChange={(e) => set('status', e.target.value)}>
              {TASK_COLUMNS.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label mb-1.5 block" htmlFor="task-priority">
              Priority
            </label>
            <select
              id="task-priority"
              className="field"
              value={form.priority}
              onChange={(e) => set('priority', e.target.value)}
            >
              {Object.entries(PRIORITY).map(([key, meta]) => (
                <option key={key} value={key}>
                  {meta.label}
                </option>
              ))}
            </select>
          </div>
          <div className="col-span-2">
            <label className="label mb-1.5 block" htmlFor="task-due">
              Due date
            </label>
            <input id="task-due" type="date" className="field" value={form.due} onChange={(e) => set('due', e.target.value)} />
          </div>
        </div>

        {canPushIssue && (
          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-line-soft bg-canvas/40 p-3">
            <input
              type="checkbox"
              className="mt-0.5 size-3.5 shrink-0"
              style={{ accentColor: 'var(--accent)' }}
              checked={Boolean(form.pushToGitHub)}
              onChange={(e) => set('pushToGitHub', e.target.checked)}
            />
            <span className="min-w-0">
              <span className="block text-[12px] font-medium">Create this task as a GitHub issue</span>
              <span className="mt-0.5 block truncate text-[10.5px] text-dim">
                It will appear in {selectedProject.repo.fullName}.
              </span>
            </span>
          </label>
        )}

        {editing && task?.github && (
          <a
            href={task.github.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-xl border border-line-soft bg-canvas/40 px-3 py-2.5 text-[11px] text-muted transition hover:text-ink"
          >
            <Icon name="github" className="size-3.5 shrink-0" />
            <span className="min-w-0 flex-1 truncate">
              Linked to issue #{task.github.number} — status and title sync automatically
            </span>
            <Icon name="arrowUpRight" className="size-3 shrink-0" />
          </a>
        )}

        <div className="flex items-center justify-between gap-2 border-t border-line-soft pt-4">
          <div>
            {editing && onDelete && (
              <button
                type="button"
                onClick={() => (confirmDelete ? onDelete(task.id) : setConfirmDelete(true))}
                className={`btn ${confirmDelete ? 'bg-danger/15 text-danger' : 'text-dim hover:text-danger'}`}
              >
                <Icon name="trash" className="size-4" />
                {confirmDelete ? 'Confirm delete' : 'Delete'}
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-accent" disabled={!valid || saving}>
              <Icon name={saving ? 'reset' : editing ? 'check' : 'plus'} className={`size-4 ${saving ? 'animate-spin' : ''}`} />
              {saving ? 'Saving…' : editing ? 'Save task' : 'Add task'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  )
}
