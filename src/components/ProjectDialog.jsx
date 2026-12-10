import { useState } from 'react'
import Modal from './Modal'
import Icon from './Icons'
import { PROJECT_COLORS } from '../lib/data'
import { fromDateInput, toDateInput } from '../lib/format'

const defaultDeadline = () => {
  const d = new Date()
  d.setDate(d.getDate() + 14)
  return toDateInput(d.toISOString())
}

export default function ProjectDialog({ project, onClose, onSave }) {
  const editing = Boolean(project)
  const [form, setForm] = useState(() =>
    project
      ? {
          name: project.name,
          description: project.description || '',
          color: project.color,
          status: project.status,
          deadline: toDateInput(project.deadline),
        }
      : {
          name: '',
          description: '',
          color: PROJECT_COLORS[0].hex,
          status: 'active',
          deadline: defaultDeadline(),
        },
  )

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))
  const valid = form.name.trim().length > 0

  return (
    <Modal
      title={editing ? 'Edit project' : 'New project'}
      subtitle={editing ? 'Update the details and keep everyone aligned.' : 'Give the work a name, a color and a deadline.'}
      onClose={onClose}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!valid) return
          onSave({
            ...(project ? { id: project.id } : {}),
            name: form.name.trim(),
            description: form.description.trim(),
            color: form.color,
            status: form.status,
            deadline: fromDateInput(form.deadline),
          })
        }}
        className="space-y-4"
      >
        <div>
          <label className="label mb-1.5 block" htmlFor="project-name">
            Project name
          </label>
          <input
            id="project-name"
            autoFocus
            className="field"
            placeholder="e.g. Spring product launch"
            value={form.name}
            maxLength={80}
            onChange={(e) => set('name', e.target.value)}
          />
        </div>

        <div>
          <label className="label mb-1.5 block" htmlFor="project-description">
            Description
          </label>
          <textarea
            id="project-description"
            className="field min-h-[74px] resize-none"
            placeholder="What are you trying to ship?"
            maxLength={240}
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
          />
        </div>

        <div>
          <span className="label mb-1.5 block">Color</span>
          <div className="flex flex-wrap gap-2">
            {PROJECT_COLORS.map((c) => {
              const selected = form.color === c.hex
              return (
                <button
                  key={c.key}
                  type="button"
                  aria-label={c.name}
                  aria-pressed={selected}
                  onClick={() => set('color', c.hex)}
                  className="grid size-8 place-items-center rounded-lg border transition hover:scale-105"
                  style={{
                    background: `${c.hex}1f`,
                    borderColor: selected ? c.hex : 'transparent',
                    boxShadow: selected ? `0 0 0 3px ${c.hex}20` : 'none',
                  }}
                >
                  <span className="size-3.5 rounded-full" style={{ background: c.hex }} />
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label mb-1.5 block" htmlFor="project-status">
              Status
            </label>
            <select id="project-status" className="field" value={form.status} onChange={(e) => set('status', e.target.value)}>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="done">Done</option>
            </select>
          </div>
          <div>
            <label className="label mb-1.5 block" htmlFor="project-deadline">
              Deadline
            </label>
            <input
              id="project-deadline"
              type="date"
              className="field"
              value={form.deadline}
              onChange={(e) => set('deadline', e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-line-soft pt-4">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-accent" disabled={!valid}>
            <Icon name={editing ? 'check' : 'plus'} className="size-4" />
            {editing ? 'Save changes' : 'Create project'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
