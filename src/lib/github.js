const API = 'https://api.github.com'
const TIMEOUT_MS = 20_000

export class GitHubError extends Error {
  constructor(message, status = 0) {
    super(message)
    this.name = 'GitHubError'
    this.status = status
  }
}

async function request(path, token, options = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)

  let res
  try {
    res = await fetch(`${API}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(options.body ? { 'Content-Type': 'application/json' } : null),
        ...(options.headers || {}),
      },
    })
  } catch {
    throw new GitHubError('Could not reach GitHub. Check your connection and try again.')
  } finally {
    clearTimeout(timer)
  }

  if (!res.ok) {
    let detail = ''
    try {
      const data = await res.json()
      detail = data?.message || ''
    } catch {
      /* ignore non-JSON error bodies */
    }

    if (res.status === 401) {
      throw new GitHubError('GitHub rejected that token. Check it is valid and not expired.', 401)
    }
    if (res.status === 403) {
      const remaining = res.headers.get('x-ratelimit-remaining')
      throw new GitHubError(
        remaining === '0'
          ? 'GitHub rate limit reached. Try again in a few minutes.'
          : `GitHub refused the request${detail ? `: ${detail}` : '.'}`,
        403,
      )
    }
    if (res.status === 404) {
      throw new GitHubError('Not found — the repository may be private or your token lacks access.', 404)
    }
    if (res.status === 422) {
      throw new GitHubError(detail || 'GitHub could not validate that change.', 422)
    }
    throw new GitHubError(`GitHub API error ${res.status}${detail ? `: ${detail}` : ''}`, res.status)
  }

  if (res.status === 204) return null
  return res.json()
}

export const getViewer = (token) => request('/user', token)

export const listRepos = (token) =>
  request('/user/repos?per_page=100&sort=pushed&affiliation=owner,collaborator,organization_member', token)

export const listIssues = (token, fullName) =>
  request(`/repos/${fullName}/issues?state=all&per_page=100&sort=updated&direction=desc`, token)

export const createIssue = (token, fullName, { title }) =>
  request(`/repos/${fullName}/issues`, token, {
    method: 'POST',
    body: JSON.stringify({ title }),
  })

export const updateIssue = (token, fullName, number, patch) =>
  request(`/repos/${fullName}/issues/${number}`, token, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  })
