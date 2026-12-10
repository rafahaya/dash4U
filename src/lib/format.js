export const DAY = 86_400_000

export function daysUntil(dateStr) {
  if (!dateStr) return null
  const end = new Date(dateStr)
  end.setHours(23, 59, 59, 999)
  return Math.ceil((end.getTime() - Date.now()) / DAY)
}

export function fmtDate(dateStr) {
  if (!dateStr) return 'No date'
  return new Date(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function dueLabel(dateStr) {
  const d = daysUntil(dateStr)
  if (d === null) return 'No date'
  if (d < -1) return `${Math.abs(d)}d overdue`
  if (d === -1) return '1d overdue'
  if (d === 0) return 'Today'
  if (d === 1) return 'Tomorrow'
  if (d < 7) return `In ${d}d`
  return fmtDate(dateStr)
}

export function isOverdue(dateStr, done) {
  if (done || !dateStr) return false
  return daysUntil(dateStr) < 0
}

export function relative(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.round(diff / 60000)
  if (mins < 60) return `${Math.max(mins, 1)}m ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days === 1) return 'Yesterday'
  if (days < 30) return `${days}d ago`
  const months = Math.round(days / 30)
  return `${months}mo ago`
}

export function greeting(name) {
  const h = new Date().getHours()
  const part = h < 5 ? 'Working late' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
  return `${part}, ${name}`
}

export function toDateInput(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const off = d.getTimezoneOffset()
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10)
}

export function fromDateInput(value) {
  if (!value) return null
  const d = new Date(`${value}T12:00:00`)
  return d.toISOString()
}

export function progressOf(projectId, tasks) {
  const list = tasks.filter((t) => t.projectId === projectId)
  if (!list.length) return { done: 0, total: 0, pct: 0 }
  const done = list.filter((t) => t.status === 'done').length
  return { done, total: list.length, pct: Math.round((done / list.length) * 100) }
}

export function initialsList(members = []) {
  return members.slice(0, 3)
}

export const AVATAR_TINTS = [
  'linear-gradient(135deg,#f5d0fe,#a78bfa)',
  'linear-gradient(135deg,#bae6fd,#38bdf8)',
  'linear-gradient(135deg,#fde68a,#fb923c)',
  'linear-gradient(135deg,#bbf7d0,#34d399)',
  'linear-gradient(135deg,#fecdd3,#fb7185)',
]

export function tintFor(initials = '') {
  const code = initials.charCodeAt(0) + (initials.charCodeAt(1) || 0)
  return AVATAR_TINTS[code % AVATAR_TINTS.length]
}
