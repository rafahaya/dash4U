export const PROJECT_STATUS = {
  active: { label: 'Active', color: 'var(--accent)' },
  paused: { label: 'Paused', color: '#fbbf24' },
  done: { label: 'Done', color: '#5b6472' },
}

export const TASK_COLUMNS = [
  { key: 'todo', label: 'To do' },
  { key: 'progress', label: 'In progress' },
  { key: 'review', label: 'Review' },
  { key: 'done', label: 'Done' },
]

export const TASK_STATUS = {
  todo: { label: 'To do', color: '#8b93a1' },
  progress: { label: 'In progress', color: 'var(--accent)' },
  review: { label: 'Review', color: '#7dd3fc' },
  done: { label: 'Done', color: '#5b6472' },
}

export const PRIORITY = {
  high: { label: 'High', color: '#fb7185' },
  medium: { label: 'Medium', color: '#fbbf24' },
  low: { label: 'Low', color: '#7dd3fc' },
}
