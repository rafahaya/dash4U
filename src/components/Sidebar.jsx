import Icon from './Icons'
import { Avatar } from './Bits'

const NAV = [
  { key: 'overview', label: 'Overview', icon: 'overview' },
  { key: 'projects', label: 'Projects', icon: 'folder' },
  { key: 'board', label: 'Board', icon: 'board' },
]

function initialsOf(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'ME'
  )
}

export default function Sidebar({ view, onNavigate, open, onClose, profile, counts }) {
  const badgeFor = (key) => {
    if (key === 'projects') return counts.projects
    if (key === 'board') return counts.openTasks
    return null
  }

  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-black/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[252px] flex-col border-r border-line bg-surface/85 backdrop-blur-xl transition-transform duration-300 ease-out lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-3 px-5 pb-7 pt-5">
          <div
            className="grid size-9 shrink-0 place-items-center rounded-[11px]"
            style={{ background: 'var(--accent)', boxShadow: '0 10px 30px -12px var(--accent-line)' }}
          >
            <svg viewBox="0 0 24 24" className="size-[18px]" fill="var(--accent-ink)" aria-hidden="true">
              <rect x="4" y="4" width="6.6" height="6.6" rx="1.6" />
              <rect x="13.4" y="4" width="6.6" height="6.6" rx="1.6" opacity="0.55" />
              <rect x="4" y="13.4" width="6.6" height="6.6" rx="1.6" opacity="0.55" />
              <rect x="13.4" y="13.4" width="6.6" height="6.6" rx="1.6" />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="font-display text-[18px] font-bold leading-none tracking-tight">
              dash<span className="accent-text">4U</span>
            </div>
            <div className="mt-1 text-[9.5px] font-medium uppercase tracking-[0.18em] text-dim">project command</div>
          </div>
          <button className="icon-btn ml-auto lg:hidden" onClick={onClose} aria-label="Close menu">
            <Icon name="x" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3">
          <div className="pb-1">
            <div className="label px-3 pb-2">Workspace</div>
            <div className="space-y-0.5">
              {NAV.map((item) => {
                const active = view === item.key
                const badge = badgeFor(item.key)
                return (
                  <button
                    key={item.key}
                    onClick={() => onNavigate(item.key)}
                    className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition ${
                      active
                        ? 'bg-white/[0.06] text-ink'
                        : 'text-muted hover:bg-white/[0.04] hover:text-ink'
                    }`}
                  >
                    {active && (
                      <span
                        className="absolute left-0 top-1/2 h-5 w-[2.5px] -translate-y-1/2 rounded-full"
                        style={{ background: 'var(--accent)' }}
                      />
                    )}
                    <Icon name={item.icon} className={`size-[18px] ${active ? 'accent-text' : ''}`} />
                    <span className="flex-1 text-left">{item.label}</span>
                    {badge != null && (
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                          active ? 'accent-text' : 'bg-white/[0.05] text-dim'
                        }`}
                        style={active ? { background: 'var(--accent-soft)' } : undefined}
                      >
                        {badge}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-7">
            <div className="label px-3 pb-2">Manage</div>
            <button
              onClick={() => onNavigate('settings')}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition ${
                view === 'settings'
                  ? 'bg-white/[0.06] text-ink'
                  : 'text-muted hover:bg-white/[0.04] hover:text-ink'
              }`}
            >
              <Icon name="settings" className={`size-[18px] ${view === 'settings' ? 'accent-text' : ''}`} />
              <span className="flex-1 text-left">Settings</span>
            </button>
          </div>

          <div className="mt-7 rounded-2xl border border-line-soft bg-canvas/40 p-3">
            <div className="flex items-center gap-2 text-[11px] font-medium text-muted">
              <Icon name="sparkles" className="size-3.5 accent-text" />
              This week
            </div>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-dim">
              {counts.dueThisWeek} tasks due, {counts.doneTasks} shipped. Keep the streak alive.
            </p>
            <button
              onClick={() => onNavigate('board')}
              className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold accent-text hover:opacity-80"
            >
              Open board <Icon name="arrowRight" className="size-3" />
            </button>
          </div>
        </nav>

        <div className="border-t border-line-soft p-3">
          <button
            onClick={() => onNavigate('settings')}
            className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-white/[0.04]"
          >
            <Avatar initials={initialsOf(profile.name)} size={32} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] font-medium">{profile.name}</div>
              <div className="text-[10.5px] text-dim">Personal workspace</div>
            </div>
            <Icon name="chevronRight" className="size-4 text-dim" />
          </button>
          <div className="mt-1 flex items-center gap-1.5 px-2 text-[10px] text-dim">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            Saved in this browser
          </div>
        </div>
      </aside>
    </>
  )
}
