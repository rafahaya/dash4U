import { useCallback, useEffect, useState } from 'react'
import Sidebar from './components/Sidebar'
import Overview from './pages/Overview'
import Projects from './pages/Projects'
import Board from './pages/Board'
import Settings from './pages/Settings'
import ProjectDialog from './components/ProjectDialog'
import TaskDialog from './components/TaskDialog'
import ProjectDrawer from './components/ProjectDrawer'
import GitHubDialog from './components/GitHubDialog'
import Toast from './components/Toast'
import Icon from './components/Icons'
import { loadState, saveState, seedState, uid, PROJECT_COLORS } from './lib/data'
import { getViewer, createIssue, updateIssue } from './lib/github'
import { fetchProjectIssues, mergeIssues } from './lib/sync'
import { daysUntil } from './lib/format'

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

export default function App() {
  const [state, setState] = useState(loadState)
  const [view, setView] = useState('overview')
  const [menuOpen, setMenuOpen] = useState(false)
  const [projectDialog, setProjectDialog] = useState(null)
  const [taskDialog, setTaskDialog] = useState(null)
  const [openProjectId, setOpenProjectId] = useState(null)
  const [githubOpen, setGithubOpen] = useState(false)
  const [syncingProjectId, setSyncingProjectId] = useState(null)
  const [toast, setToast] = useState(null)

  const { projects, tasks, profile } = state
  const github = profile.github || null

  useEffect(() => {
    saveState(state)
  }, [state])

  useEffect(() => {
    document.documentElement.dataset.accent = profile.accent || 'lime'
  }, [profile.accent])

  const closeToast = useCallback(() => setToast(null), [])

  const showToast = useCallback((text, tone = 'ok') => {
    setToast({ id: Date.now(), text, tone })
  }, [])

  const navigate = (next) => {
    setView(next)
    setMenuOpen(false)
  }

  const openProject = projects.find((p) => p.id === openProjectId) || null

  const updateProfile = (patch) => setState((s) => ({ ...s, profile: { ...s.profile, ...patch } }))

  const saveProject = (payload) => {
    setState((s) => {
      if (payload.id && s.projects.some((p) => p.id === payload.id)) {
        return {
          ...s,
          projects: s.projects.map((p) => (p.id === payload.id ? { ...p, ...payload } : p)),
        }
      }
      const project = {
        id: uid(),
        members: [initialsOf(s.profile.name)],
        createdAt: new Date().toISOString(),
        status: 'active',
        ...payload,
      }
      return { ...s, projects: [project, ...s.projects] }
    })
    setProjectDialog(null)
  }

  const deleteProject = (id) => {
    setState((s) => ({
      ...s,
      projects: s.projects.filter((p) => p.id !== id),
      tasks: s.tasks.filter((t) => t.projectId !== id),
    }))
    setOpenProjectId(null)
    setProjectDialog(null)
  }

  const pushTaskPatch = async (task, patch) => {
    const token = profile.github?.token
    if (!token || !task?.github?.repo || !task.github.number) return

    const body = {}
    if (patch.status && patch.status !== task.status) {
      body.state = patch.status === 'done' ? 'closed' : 'open'
    }
    if (patch.title && patch.title !== task.title) body.title = patch.title
    if (!Object.keys(body).length) return

    try {
      await updateIssue(token, task.github.repo, task.github.number, body)
    } catch (e) {
      showToast(`Saved locally — GitHub sync failed: ${e.message}`, 'error')
    }
  }

  const saveTask = async (payload) => {
    const { pushToGitHub, ...data } = payload
    const existing = data.id ? tasks.find((t) => t.id === data.id) : null

    if (existing) {
      setState((s) => ({
        ...s,
        tasks: s.tasks.map((t) => (t.id === existing.id ? { ...t, ...data } : t)),
      }))
      setTaskDialog(null)
      pushTaskPatch(existing, data)
      return
    }

    let githubLink = null
    const project = projects.find((p) => p.id === data.projectId)
    const token = profile.github?.token

    if (pushToGitHub && project?.repo && token) {
      try {
        const issue = await createIssue(token, project.repo.fullName, { title: data.title })
        githubLink = {
          repo: project.repo.fullName,
          number: issue.number,
          url: issue.html_url,
          state: issue.state,
        }
        showToast(`Issue #${issue.number} created in ${project.repo.fullName}`)
      } catch (e) {
        showToast(`Task saved locally — GitHub issue failed: ${e.message}`, 'error')
      }
    }

    const task = {
      id: uid(),
      createdAt: new Date().toISOString(),
      ...data,
      ...(githubLink ? { github: githubLink } : {}),
    }
    setState((s) => ({ ...s, tasks: [task, ...s.tasks] }))
    setTaskDialog(null)
  }

  const toggleTask = (id) => {
    const task = tasks.find((t) => t.id === id)
    if (!task) return
    const status = task.status === 'done' ? 'todo' : 'done'
    setState((s) => ({
      ...s,
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
    }))
    pushTaskPatch(task, { status })
  }

  const moveTask = (id, status) => {
    const task = tasks.find((t) => t.id === id)
    setState((s) => ({
      ...s,
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
    }))
    if (task && task.status !== status) pushTaskPatch(task, { status })
  }

  const deleteTask = (id) => {
    setState((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) }))
    setTaskDialog(null)
  }

  const newTask = (defaults = {}) => {
    if (!projects.length) {
      setProjectDialog({ project: null })
      return
    }
    setTaskDialog({ task: null, defaults })
  }

  const editTask = (task) => setTaskDialog({ task, defaults: { projectId: task.projectId } })

  const importWorkspace = (parsed) => {
    setState({
      profile: { name: 'Rafael', accent: 'lime', ...(parsed.profile || {}) },
      projects: parsed.projects,
      tasks: parsed.tasks,
    })
    setOpenProjectId(null)
  }

  const resetWorkspace = () => {
    setState(seedState())
    setOpenProjectId(null)
  }

  const clearWorkspace = () => {
    setState((s) => ({ ...s, projects: [], tasks: [] }))
    setOpenProjectId(null)
  }

  // ---------- GitHub ----------

  const connectGitHub = async (token) => {
    const viewer = await getViewer(token)
    updateProfile({
      github: {
        token,
        login: viewer.login,
        name: viewer.name || viewer.login,
        avatarUrl: viewer.avatar_url || '',
      },
    })
    return viewer
  }

  const disconnectGitHub = () => {
    updateProfile({ github: null })
    showToast('GitHub disconnected. Linked projects stay, but sync is paused.')
  }

  const importRepos = async (repos) => {
    const token = profile.github?.token
    if (!token) throw new Error('Connect GitHub first.')

    const linked = new Set(projects.filter((p) => p.repo?.fullName).map((p) => p.repo.fullName.toLowerCase()))
    const fresh = repos.filter((repo) => !linked.has(repo.full_name.toLowerCase()))
    const created = fresh.map((repo, index) => ({
      id: uid(),
      name: repo.name,
      description: repo.description || `Synced from ${repo.full_name}.`,
      color: PROJECT_COLORS[(projects.length + index) % PROJECT_COLORS.length].hex,
      status: 'active',
      deadline: null,
      members: [initialsOf(profile.name)],
      createdAt: new Date().toISOString(),
      repo: {
        owner: repo.owner?.login || repo.full_name.split('/')[0],
        name: repo.name,
        fullName: repo.full_name,
        url: repo.html_url,
      },
      syncedAt: null,
    }))

    const pulls = await Promise.all(
      created.map(async (project) => {
        try {
          return { project, issues: await fetchProjectIssues(token, project) }
        } catch (error) {
          return { project, error }
        }
      }),
    )

    let nextTasks = tasks
    let taskCount = 0
    let failed = 0
    const ready = []

    for (const pull of pulls) {
      if (pull.issues) {
        const merged = mergeIssues(nextTasks, pull.project, pull.issues)
        nextTasks = merged.tasks
        taskCount += merged.created
        ready.push({ ...pull.project, syncedAt: new Date().toISOString() })
      } else {
        failed += 1
        ready.push(pull.project)
      }
    }

    setState((s) => ({ ...s, projects: [...ready, ...s.projects], tasks: nextTasks }))
    return { created: ready.length, tasks: taskCount, failed }
  }

  const syncProject = async (id) => {
    const project = projects.find((p) => p.id === id)
    const token = profile.github?.token
    if (!project?.repo) {
      showToast('This project is not linked to GitHub.', 'error')
      return
    }
    if (!token) {
      showToast('Connect GitHub to sync this project.', 'error')
      return
    }

    setSyncingProjectId(id)
    try {
      const issues = await fetchProjectIssues(token, project)
      setState((s) => ({
        ...s,
        tasks: mergeIssues(s.tasks, project, issues).tasks,
        projects: s.projects.map((p) => (p.id === id ? { ...p, syncedAt: new Date().toISOString() } : p)),
      }))
      showToast(`Synced ${project.repo.fullName}`)
    } catch (e) {
      showToast(e.message || 'GitHub sync failed.', 'error')
    } finally {
      setSyncingProjectId(null)
    }
  }

  const syncAllProjects = async () => {
    const token = profile.github?.token
    if (!token) throw new Error('Connect GitHub first.')

    const linked = projects.filter((p) => p.repo)
    let synced = 0
    const failed = []

    for (const project of linked) {
      try {
        const issues = await fetchProjectIssues(token, project)
        setState((s) => ({
          ...s,
          tasks: mergeIssues(s.tasks, project, issues).tasks,
          projects: s.projects.map((p) => (p.id === project.id ? { ...p, syncedAt: new Date().toISOString() } : p)),
        }))
        synced += 1
      } catch (e) {
        failed.push(`${project.name}: ${e.message}`)
      }
    }

    return { synced, failed }
  }

  const doneTasks = tasks.filter((t) => t.status === 'done').length
  const dueThisWeek = tasks.filter((t) => {
    if (t.status === 'done') return false
    const d = daysUntil(t.due)
    return d !== null && d >= 0 && d <= 7
  }).length

  const counts = {
    projects: projects.length,
    openTasks: tasks.length - doneTasks,
    doneTasks,
    dueThisWeek,
  }

  return (
    <div className="min-h-screen lg:pl-[252px]">
      <Sidebar
        view={view}
        onNavigate={navigate}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        profile={profile}
        counts={counts}
      />

      <div className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-canvas/85 px-4 py-2.5 backdrop-blur-xl lg:hidden">
        <button className="icon-btn -ml-1" onClick={() => setMenuOpen(true)} aria-label="Open menu">
          <Icon name="menu" />
        </button>
        <div className="font-display text-[15px] font-bold tracking-tight">
          dash<span className="accent-text">4U</span>
        </div>
        <button className="icon-btn -mr-1" onClick={() => newTask({})} aria-label="New task">
          <Icon name="plus" />
        </button>
      </div>

      <main className="mx-auto max-w-[1280px] px-4 pb-20 pt-6 sm:px-6 lg:px-8 lg:pt-9">
        <div key={view} className="animate-fade">
          {view === 'overview' && (
            <Overview
              projects={projects}
              tasks={tasks}
              profile={profile}
              onNewProject={() => setProjectDialog({ project: null })}
              onOpenProject={setOpenProjectId}
              onToggleTask={toggleTask}
              onNavigate={navigate}
            />
          )}
          {view === 'projects' && (
            <Projects
              projects={projects}
              tasks={tasks}
              onNewProject={() => setProjectDialog({ project: null })}
              onOpenProject={setOpenProjectId}
              onOpenGitHub={() => setGithubOpen(true)}
            />
          )}
          {view === 'board' && (
            <Board
              projects={projects}
              tasks={tasks}
              onMoveTask={moveTask}
              onEditTask={editTask}
              onNewTask={newTask}
            />
          )}
          {view === 'settings' && (
            <Settings
              profile={profile}
              projects={projects}
              tasks={tasks}
              github={github}
              onProfileChange={updateProfile}
              onAccent={(accent) => updateProfile({ accent })}
              onOpenGitHub={() => setGithubOpen(true)}
              onImport={importWorkspace}
              onReset={resetWorkspace}
              onClear={clearWorkspace}
            />
          )}
        </div>
      </main>

      {openProject && (
        <ProjectDrawer
          project={openProject}
          tasks={tasks}
          syncing={syncingProjectId === openProject.id}
          onClose={() => setOpenProjectId(null)}
          onEditProject={() => setProjectDialog({ project: openProject })}
          onDeleteProject={deleteProject}
          onToggleTask={toggleTask}
          onNewTask={() => newTask({ projectId: openProject.id })}
          onEditTask={editTask}
          onSyncProject={() => syncProject(openProject.id)}
        />
      )}

      {projectDialog && (
        <ProjectDialog
          project={projectDialog.project}
          onClose={() => setProjectDialog(null)}
          onSave={saveProject}
        />
      )}

      {taskDialog && (
        <TaskDialog
          task={taskDialog.task}
          defaults={taskDialog.defaults}
          projects={projects}
          githubConnected={Boolean(github?.token)}
          onClose={() => setTaskDialog(null)}
          onSave={saveTask}
          onDelete={deleteTask}
        />
      )}

      {githubOpen && (
        <GitHubDialog
          github={github}
          projects={projects}
          onClose={() => setGithubOpen(false)}
          onConnect={connectGitHub}
          onDisconnect={disconnectGitHub}
          onImportRepos={importRepos}
          onSyncAll={syncAllProjects}
        />
      )}

      <Toast toast={toast} onClose={closeToast} />
    </div>
  )
}
