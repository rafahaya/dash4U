import { uid } from './data'
import { listIssues } from './github'

const labelNames = (issue) =>
  (issue.labels || [])
    .map((label) => (typeof label === 'string' ? label : label?.name || ''))
    .map((name) => name.toLowerCase().trim())
    .filter(Boolean)

function priorityFromLabels(names) {
  const matches = (candidates) =>
    names.some((name) => candidates.some((c) => name === c || name.startsWith(`${c}:`) || name.endsWith(`: ${c}`)))

  if (matches(['high', 'p1', 'urgent', 'critical'])) return 'high'
  if (matches(['low', 'p3', 'nice to have'])) return 'low'
  return 'medium'
}

function statusFromIssue(issue, names) {
  if (issue.state === 'closed') return 'done'
  if (names.some((name) => name.includes('review'))) return 'review'
  if (names.some((name) => name.includes('progress') || name.includes('doing'))) return 'progress'
  return 'todo'
}

export function issueToTask(issue, project) {
  const names = labelNames(issue)
  return {
    id: uid(),
    projectId: project.id,
    title: issue.title,
    status: statusFromIssue(issue, names),
    priority: priorityFromLabels(names),
    due: null,
    createdAt: issue.created_at || new Date().toISOString(),
    github: {
      repo: project.repo.fullName,
      number: issue.number,
      url: issue.html_url,
      state: issue.state,
    },
  }
}

/**
 * Merge GitHub issues into the local task list for one project.
 * - New issues become tasks (closed -> done, review/in-progress labels map to stages).
 * - Existing linked tasks track the remote title and open/closed state.
 * - Pull requests are ignored. Local-only tasks are untouched.
 */
export function mergeIssues(tasks, project, issues) {
  const issueList = (issues || []).filter((issue) => !issue.pull_request)
  const next = [...tasks]

  const linkedByNumber = new Map()
  for (const task of next) {
    if (task.projectId === project.id && task.github?.number) {
      linkedByNumber.set(task.github.number, task)
    }
  }

  let created = 0
  let updated = 0

  for (const issue of issueList) {
    const existing = linkedByNumber.get(issue.number)
    const names = labelNames(issue)

    if (existing) {
      const index = next.findIndex((task) => task.id === existing.id)
      if (index === -1) continue

      let status = existing.status
      if (issue.state === 'closed') status = 'done'
      else if (existing.status === 'done') status = statusFromIssue(issue, names)

      const remoteState = issue.state
      const changed =
        existing.title !== issue.title ||
        existing.status !== status ||
        existing.github?.state !== remoteState ||
        existing.github?.url !== issue.html_url

      if (changed) {
        next[index] = {
          ...existing,
          title: issue.title,
          status,
          github: {
            ...existing.github,
            repo: project.repo.fullName,
            url: issue.html_url,
            state: remoteState,
          },
        }
        updated += 1
      }
    } else {
      next.push(issueToTask(issue, project))
      created += 1
    }
  }

  return { tasks: next, created, updated, fetched: issueList.length }
}

export async function fetchProjectIssues(token, project) {
  if (!project.repo?.fullName) throw new Error('This project is not linked to a GitHub repository.')
  return listIssues(token, project.repo.fullName)
}
