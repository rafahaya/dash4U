import { useEffect, useMemo, useState } from 'react'
import Modal from './Modal'
import Icon from './Icons'
import { listRepos } from '../lib/github'
import { relative } from '../lib/format'

export default function GitHubDialog({
  github,
  projects,
  onClose,
  onConnect,
  onDisconnect,
  onImportRepos,
  onSyncAll,
}) {
  const [token, setToken] = useState('')
  const [connecting, setConnecting] = useState(false)
  const [connectError, setConnectError] = useState('')

  const [repos, setRepos] = useState([])
  const [loadingRepos, setLoadingRepos] = useState(false)
  const [repoError, setRepoError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(() => new Set())
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(null)
  const [confirmDisconnect, setConfirmDisconnect] = useState(false)

  const linkedNames = useMemo(
    () => new Set(projects.filter((p) => p.repo?.fullName).map((p) => p.repo.fullName.toLowerCase())),
    [projects],
  )
  const linkedCount = linkedNames.size

  useEffect(() => {
    if (!github?.token) {
      setRepos([])
      return
    }
    let cancelled = false
    setLoadingRepos(true)
    setRepoError('')
    listRepos(github.token)
      .then((list) => {
        if (!cancelled) setRepos(Array.isArray(list) ? list : [])
      })
      .catch((e) => {
        if (!cancelled) {
          setRepoError(e.message)
          setRepos([])
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingRepos(false)
      })
    return () => {
      cancelled = true
    }
  }, [github?.token, refreshKey])

  const filtered = repos.filter((r) => {
    const q = query.trim().toLowerCase()
    return !q || r.full_name.toLowerCase().includes(q) || (r.description || '').toLowerCase().includes(q)
  })

  const toggleRepo = (id) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const selectAllVisible = () => {
    const selectable = filtered.filter((r) => !linkedNames.has(r.full_name.toLowerCase()))
    const allSelected = selectable.length > 0 && selectable.every((r) => selected.has(r.id))
    setSelected((prev) => {
      const next = new Set(prev)
      for (const repo of selectable) {
        if (allSelected) next.delete(repo.id)
        else next.add(repo.id)
      }
      return next
    })
  }

  const connect = async (e) => {
    e.preventDefault()
    if (!token.trim() || connecting) return
    setConnecting(true)
    setConnectError('')
    try {
      await onConnect(token.trim())
      setToken('')
    } catch (err) {
      setConnectError(err.message || 'Could not connect to GitHub.')
    } finally {
      setConnecting(false)
    }
  }

  const importRepos = async () => {
    const chosen = repos.filter((r) => selected.has(r.id))
    if (!chosen.length || busy) return
    setBusy(true)
    setNotice(null)
    try {
      const result = await onImportRepos(chosen)
      const parts = [`Imported ${result.created} repositor${result.created === 1 ? 'y' : 'ies'}`, `${result.tasks} issue${result.tasks === 1 ? '' : 's'}`]
      setNotice({
        text: `${parts.join(' · ')}${result.failed ? ` · ${result.failed} could not sync` : ''}.`,
        tone: result.failed ? 'error' : 'ok',
      })
      setSelected(new Set())
      setQuery('')
    } catch (err) {
      setNotice({ text: err.message || 'Import failed.', tone: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const syncAll = async () => {
    if (busy) return
    setBusy(true)
    setNotice(null)
    try {
      const result = await onSyncAll()
      const failed = result.failed.length
      setNotice({
        text: `Synced ${result.synced} project${result.synced === 1 ? '' : 's'}${failed ? ` · ${failed} failed` : ''}.${failed ? ` ${result.failed[0]}` : ''}`,
        tone: failed ? 'error' : 'ok',
      })
    } catch (err) {
      setNotice({ text: err.message || 'Sync failed.', tone: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const disconnect = () => {
    onDisconnect()
    setRepos([])
    setSelected(new Set())
    setNotice(null)
    setConfirmDisconnect(false)
  }

  const selectedCount = selected.size
  const allVisibleSelected =
    filtered.filter((r) => !linkedNames.has(r.full_name.toLowerCase())).length > 0 &&
    filtered
      .filter((r) => !linkedNames.has(r.full_name.toLowerCase()))
      .every((r) => selected.has(r.id))

  return (
    <Modal
      title="GitHub sync"
      subtitle={
        github
          ? 'Import repositories as projects and keep issues in step with your board.'
          : 'Connect a personal access token to pull issues from your repositories.'
      }
      onClose={onClose}
      width="max-w-2xl"
    >
      {!github ? (
        <form onSubmit={connect} className="space-y-4">
          <div className="rounded-xl border border-line-soft bg-canvas/40 p-3.5">
            <div className="flex items-center gap-2 text-[12px] font-medium">
              <Icon name="github" className="size-4" />
              Personal access token
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-muted">
              Create a token with <span className="text-ink">Issues: read &amp; write</span> (fine-grained) or the{' '}
              <span className="text-ink">repo</span> scope (classic). The token is stored only in this browser and sent
              directly to api.github.com.
            </p>
            <a
              href="https://github.com/settings/tokens"
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium accent-text hover:opacity-80"
            >
              Open GitHub token settings <Icon name="arrowUpRight" className="size-3" />
            </a>
          </div>

          <div>
            <label className="label mb-1.5 block" htmlFor="github-token">
              Token
            </label>
            <input
              id="github-token"
              type="password"
              autoFocus
              autoComplete="off"
              spellCheck={false}
              className="field font-mono text-xs"
              placeholder="github_pat_… or ghp_…"
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
          </div>

          {connectError && (
            <p className="flex items-start gap-2 rounded-xl border border-danger/25 bg-danger/[0.08] px-3 py-2 text-[11px] text-danger">
              <Icon name="alert" className="mt-0.5 size-3.5 shrink-0" />
              {connectError}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-line-soft pt-4">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-accent" disabled={!token.trim() || connecting}>
              <Icon name={connecting ? 'reset' : 'github'} className={`size-4 ${connecting ? 'animate-spin' : ''}`} />
              {connecting ? 'Connecting…' : 'Connect GitHub'}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line-soft bg-canvas/40 px-3.5 py-3">
            <span className="grid size-9 place-items-center overflow-hidden rounded-full border border-line bg-raised">
              {github.avatarUrl ? (
                <img src={github.avatarUrl} alt="" className="size-full object-cover" />
              ) : (
                <Icon name="github" className="size-4" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] font-medium">@{github.login}</div>
              <div className="text-[10.5px] text-dim">
                {linkedCount} linked project{linkedCount === 1 ? '' : 's'}
              </div>
            </div>
            {confirmDisconnect ? (
              <div className="flex items-center gap-1.5">
                <button className="btn px-2 py-1 text-[10.5px] text-muted hover:bg-white/5" onClick={() => setConfirmDisconnect(false)}>
                  Cancel
                </button>
                <button className="btn px-2 py-1 text-[10.5px] text-danger hover:bg-danger/10" onClick={disconnect}>
                  Disconnect
                </button>
              </div>
            ) : (
              <button className="btn border border-line px-2.5 py-1 text-[10.5px] text-muted hover:text-ink" onClick={() => setConfirmDisconnect(true)}>
                Disconnect
              </button>
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-[13px] font-semibold">Your repositories</h3>
                <p className="text-[10.5px] text-dim">Showing the 100 most recently pushed. Issues sync including closed ones.</p>
              </div>
              <div className="relative w-44">
                <Icon name="search" className="pointer-events-none absolute left-2.5 top-1/2 size-3 -translate-y-1/2 text-dim" />
                <input
                  className="field py-1 pl-7 text-[11px]"
                  placeholder="Filter repos…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Filter repositories"
                />
              </div>
            </div>

            <div className="mt-2.5 max-h-[280px] space-y-1 overflow-y-auto rounded-xl border border-line-soft bg-canvas/30 p-1.5">
              {loadingRepos && (
                <div className="flex items-center justify-center gap-2 py-10 text-[11px] text-muted">
                  <Icon name="reset" className="size-4 animate-spin" />
                  Loading repositories…
                </div>
              )}

              {!loadingRepos && repoError && (
                <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
                  <Icon name="alert" className="size-5 text-danger" />
                  <p className="text-[11px] text-danger">{repoError}</p>
                  <button
                    className="btn btn-outline px-2.5 py-1 text-[10.5px]"
                    onClick={() => setRefreshKey((key) => key + 1)}
                  >
                    Retry
                  </button>
                </div>
              )}

              {!loadingRepos && !repoError && filtered.length === 0 && (
                <p className="py-10 text-center text-[11px] text-dim">
                  {repos.length ? 'No repositories match that filter.' : 'No repositories found for this token.'}
                </p>
              )}

              {!loadingRepos &&
                !repoError &&
                filtered.map((repo) => {
                  const linked = linkedNames.has(repo.full_name.toLowerCase())
                  const isSelected = selected.has(repo.id)
                  return (
                    <label
                      key={repo.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border px-2.5 py-2 transition ${
                        linked
                          ? 'cursor-default border-transparent opacity-60'
                          : isSelected
                            ? 'border-[var(--accent-line)] bg-[var(--accent-soft)]'
                            : 'border-transparent hover:bg-white/[0.04]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        className="size-3.5 shrink-0"
                        style={{ accentColor: 'var(--accent)' }}
                        checked={isSelected}
                        disabled={linked}
                        onChange={() => toggleRepo(repo.id)}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <Icon name="github" className="size-3 shrink-0 text-dim" />
                          <span className="truncate text-[12px] font-medium">{repo.name}</span>
                          {repo.private && (
                            <span className="rounded border border-line px-1 py-px text-[9px] uppercase tracking-wide text-dim">private</span>
                          )}
                          {repo.archived && (
                            <span className="rounded border border-line px-1 py-px text-[9px] uppercase tracking-wide text-dim">archived</span>
                          )}
                        </div>
                        <div className="truncate text-[10px] text-dim">
                          {repo.full_name} · updated {relative(repo.updated_at)}
                        </div>
                      </div>
                      {linked ? (
                        <span className="chip border border-[var(--accent-line)] bg-[var(--accent-soft)] accent-text">Added</span>
                      ) : (
                        <a
                          href={repo.html_url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-[10px] text-dim hover:text-ink"
                        >
                          open
                        </a>
                      )}
                    </label>
                  )
                })}
            </div>

            {!loadingRepos && !repoError && filtered.length > 0 && (
              <div className="mt-2 flex items-center justify-between">
                <button className="text-[10.5px] font-medium text-muted hover:text-ink" onClick={selectAllVisible}>
                  {allVisibleSelected ? 'Clear selection' : 'Select all shown'}
                </button>
                <span className="text-[10.5px] text-dim">{selectedCount} selected</span>
              </div>
            )}
          </div>

          {notice && (
            <p
              className={`rounded-xl border px-3 py-2 text-[11px] ${
                notice.tone === 'error' ? 'border-danger/25 bg-danger/[0.08] text-danger' : 'border-[var(--accent-line)] bg-[var(--accent-soft)] accent-text'
              }`}
            >
              {notice.text}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-soft pt-4">
            <button
              className="btn btn-outline px-3 py-1.5 text-xs"
              onClick={syncAll}
              disabled={busy || !linkedCount}
              title={linkedCount ? 'Refresh every linked project from GitHub' : 'Import a repository first'}
            >
              <Icon name="reset" className={`size-3.5 ${busy ? 'animate-spin' : ''}`} />
              Sync all projects
            </button>
            <div className="flex items-center gap-2">
              <button className="btn btn-ghost" onClick={onClose}>
                Close
              </button>
              <button className="btn btn-accent" onClick={importRepos} disabled={!selectedCount || busy || loadingRepos}>
                <Icon name="download" className="size-4" />
                {busy ? 'Working…' : `Import ${selectedCount || ''}`.trim()}
              </button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  )
}
