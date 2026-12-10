import { useRef, useState } from 'react'
import Icon from '../components/Icons'
import PageHeader from '../components/PageHeader'
import { Avatar } from '../components/Bits'
import { ACCENTS } from '../lib/data'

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

function Section({ title, description, children }) {
  return (
    <section className="card p-5">
      <h2 className="font-display text-[15px] font-semibold tracking-tight">{title}</h2>
      {description && <p className="mt-1 max-w-xl text-[12px] leading-relaxed text-muted">{description}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

export default function Settings({
  profile,
  projects,
  tasks,
  github,
  onProfileChange,
  onAccent,
  onOpenGitHub,
  onImport,
  onReset,
  onClear,
}) {
  const fileRef = useRef(null)
  const [note, setNote] = useState(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)

  const exportJson = () => {
    const payload = {
      app: 'dash4U',
      version: 1,
      exportedAt: new Date().toISOString(),
      profile,
      projects,
      tasks,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'dash4u-workspace.json'
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    setNote({ text: 'Workspace exported.', tone: 'ok' })
  }

  const importFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text())
      if (!Array.isArray(parsed.projects) || !Array.isArray(parsed.tasks)) throw new Error('invalid')
      onImport(parsed)
      setNote({ text: `Imported ${parsed.projects.length} projects and ${parsed.tasks.length} tasks.`, tone: 'ok' })
    } catch {
      setNote({ text: "That file doesn't look like a dash4U export.", tone: 'error' })
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Preferences" title="Settings" subtitle="Everything stays local — no account, no cloud, no noise." />

      <div className="grid gap-5 xl:grid-cols-2">
        <Section title="Profile" description="Used for the greeting and your avatar around the workspace.">
          <label className="label mb-1.5 block" htmlFor="display-name">
            Display name
          </label>
          <div className="flex items-center gap-3">
            <input
              id="display-name"
              className="field max-w-xs"
              value={profile.name}
              maxLength={40}
              onChange={(e) => onProfileChange({ name: e.target.value })}
              placeholder="Your name"
            />
            <div className="flex items-center gap-2 rounded-xl border border-line bg-canvas/40 px-2.5 py-1.5">
              <Avatar initials={initialsOf(profile.name)} size={26} />
              <span className="text-xs text-muted">{profile.name.trim() || 'You'}</span>
            </div>
          </div>
        </Section>

        <Section title="Accent" description="One color drives buttons, highlights and focus states across dash4U.">
          <div className="flex flex-wrap gap-2.5">
            {ACCENTS.map((a) => {
              const selected = profile.accent === a.key
              return (
                <button
                  key={a.key}
                  onClick={() => onAccent(a.key)}
                  aria-pressed={selected}
                  className="flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition hover:bg-white/[0.03]"
                  style={{
                    borderColor: selected ? a.hex : 'var(--color-line)',
                    background: selected ? `${a.hex}12` : 'transparent',
                  }}
                >
                  <span
                    className="grid size-5 place-items-center rounded-full text-[#0a0b0d]"
                    style={{ background: a.hex }}
                  >
                    {selected && <Icon name="check" className="size-3" strokeWidth={3} />}
                  </span>
                  {a.name}
                </button>
              )
            })}
          </div>
        </Section>

        <Section
          title="GitHub"
          description="Import repositories as projects, pull issues onto the board, and push status changes back to GitHub."
        >
          {github ? (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line-soft bg-canvas/40 p-3">
              <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-raised">
                {github.avatarUrl ? (
                  <img src={github.avatarUrl} alt="" className="size-full object-cover" />
                ) : (
                  <Icon name="github" className="size-4" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-medium">@{github.login}</div>
                <div className="text-[10.5px] text-dim">
                  {projects.filter((p) => p.repo).length} linked project
                  {projects.filter((p) => p.repo).length === 1 ? '' : 's'} · token stored in this browser
                </div>
              </div>
              <button className="btn btn-outline px-3 py-1.5 text-xs" onClick={onOpenGitHub}>
                <Icon name="github" className="size-3.5" />
                Manage sync
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line-soft bg-canvas/40 p-3">
              <div className="flex min-w-0 items-start gap-2.5">
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-white/[0.05] text-muted">
                  <Icon name="github" className="size-4" />
                </span>
                <div>
                  <div className="text-[12.5px] font-medium">Not connected</div>
                  <p className="text-[10.5px] leading-relaxed text-dim">
                    Use a personal access token with issue access. Requests go directly from this browser to GitHub.
                  </p>
                </div>
              </div>
              <button className="btn btn-accent px-3 py-1.5 text-xs" onClick={onOpenGitHub}>
                <Icon name="github" className="size-3.5" />
                Connect GitHub
              </button>
            </div>
          )}
        </Section>

        <Section
          title="Your data"
          description="dash4U keeps everything in this browser's localStorage. Export a JSON backup before switching devices or clearing site data."
        >
          <div className="mb-4 grid grid-cols-3 gap-2">
            {[
              ['Projects', projects.length],
              ['Tasks', tasks.length],
              ['Done', tasks.filter((t) => t.status === 'done').length],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-line-soft bg-canvas/40 px-3 py-2">
                <div className="font-display text-lg font-semibold leading-none tabular-nums">{value}</div>
                <div className="mt-1 text-[10px] uppercase tracking-wider text-dim">{label}</div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button className="btn btn-outline" onClick={exportJson}>
              <Icon name="download" className="size-4" />
              Export backup
            </button>
            <button className="btn btn-outline" onClick={() => fileRef.current?.click()}>
              <Icon name="upload" className="size-4" />
              Import backup
            </button>
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={importFile} />
          </div>
          {note && (
            <p className={`mt-2 text-[11px] ${note.tone === 'error' ? 'text-danger' : 'accent-text'}`}>{note.text}</p>
          )}
        </Section>

        <Section title="Danger zone" description="These actions rewrite the workspace. Export a backup first if you're unsure.">
          <div className="space-y-2.5">
            <div className="flex flex-col gap-2 rounded-xl border border-line-soft p-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-[13px] font-medium">Reset demo data</div>
                <div className="text-[11px] text-dim">Bring back the sample projects and tasks.</div>
              </div>
              <div className="flex shrink-0 gap-2">
                {confirmReset ? (
                  <>
                    <button
                      className="btn px-3 py-1.5 text-xs text-muted hover:bg-white/5"
                      onClick={() => setConfirmReset(false)}
                    >
                      Cancel
                    </button>
                    <button
                      className="btn px-3 py-1.5 text-xs accent-text"
                      style={{ background: 'var(--accent-soft)' }}
                      onClick={() => {
                        onReset()
                        setConfirmReset(false)
                        setNote({ text: 'Demo workspace restored.', tone: 'ok' })
                      }}
                    >
                      Reset it
                    </button>
                  </>
                ) : (
                  <button className="btn btn-outline px-3 py-1.5 text-xs" onClick={() => setConfirmReset(true)}>
                    <Icon name="reset" className="size-3.5" />
                    Reset
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2 rounded-xl border border-danger/25 bg-danger/[0.06] p-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-[13px] font-medium text-danger/90">Clear everything</div>
                <div className="text-[11px] text-dim">Delete all projects and tasks from this browser.</div>
              </div>
              <div className="flex shrink-0 gap-2">
                {confirmClear ? (
                  <>
                    <button
                      className="btn px-3 py-1.5 text-xs text-muted hover:bg-white/5"
                      onClick={() => setConfirmClear(false)}
                    >
                      Cancel
                    </button>
                    <button
                      className="btn bg-danger px-3 py-1.5 text-xs text-[#1a080b]"
                      onClick={() => {
                        onClear()
                        setConfirmClear(false)
                        setNote({ text: 'Workspace cleared.', tone: 'ok' })
                      }}
                    >
                      Delete all
                    </button>
                  </>
                ) : (
                  <button className="btn px-3 py-1.5 text-xs text-danger hover:bg-danger/10" onClick={() => setConfirmClear(true)}>
                    <Icon name="trash" className="size-3.5" />
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>
        </Section>
      </div>

      <section className="card flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center">
        <div
          className="grid size-11 shrink-0 place-items-center rounded-xl"
          style={{ background: 'var(--accent)' }}
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="var(--accent-ink)" aria-hidden="true">
            <rect x="4" y="4" width="6.6" height="6.6" rx="1.6" />
            <rect x="13.4" y="4" width="6.6" height="6.6" rx="1.6" opacity="0.55" />
            <rect x="4" y="13.4" width="6.6" height="6.6" rx="1.6" opacity="0.55" />
            <rect x="13.4" y="13.4" width="6.6" height="6.6" rx="1.6" />
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-display text-sm font-semibold tracking-tight">
              dash<span className="accent-text">4U</span>
            </span>
            <span className="rounded-md bg-white/[0.05] px-1.5 py-0.5 text-[10px] font-medium text-dim">v1.0</span>
          </div>
          <p className="mt-0.5 text-[11.5px] text-muted">
            Built for one person who wants to see everything at once. Runs entirely in your browser.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[10.5px] text-dim">
          <span className="size-1.5 rounded-full bg-emerald-400" />
          Local only
        </span>
      </section>
    </div>
  )
}
