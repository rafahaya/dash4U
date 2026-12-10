const STORAGE_KEY = 'dash4u:workspace:v1'

export const uid = () => Math.random().toString(36).slice(2, 10)

const day = (offset, hour = 12) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  d.setHours(hour, 0, 0, 0)
  return d.toISOString()
}

export const PROJECT_COLORS = [
  { key: 'lime', hex: '#c9f45b', name: 'Lime' },
  { key: 'violet', hex: '#a78bfa', name: 'Violet' },
  { key: 'sky', hex: '#7dd3fc', name: 'Sky' },
  { key: 'peach', hex: '#fdba74', name: 'Peach' },
  { key: 'rose', hex: '#fda4af', name: 'Rose' },
  { key: 'mint', hex: '#5eead4', name: 'Mint' },
]

export const ACCENTS = [
  { key: 'lime', hex: '#c9f45b', name: 'Lime' },
  { key: 'violet', hex: '#a78bfa', name: 'Violet' },
  { key: 'sky', hex: '#7dd3fc', name: 'Sky' },
  { key: 'peach', hex: '#fdba74', name: 'Peach' },
  { key: 'rose', hex: '#fda4af', name: 'Rose' },
]

export function seedState() {
  const projects = [
    {
      id: 'p-aurora',
      name: 'Aurora Website Relaunch',
      description: 'Marketing site rebuild with the new brand system, CMS migration and a faster image pipeline.',
      color: '#c9f45b',
      status: 'active',
      deadline: day(18),
      members: ['RH', 'MK', 'AS'],
      createdAt: day(-64),
    },
    {
      id: 'p-mobile',
      name: 'Mobile App v2',
      description: 'Onboarding redesign, offline mode and push notification digests for the companion app.',
      color: '#a78bfa',
      status: 'active',
      deadline: day(32),
      members: ['RH', 'JL', 'MK'],
      createdAt: day(-41),
    },
    {
      id: 'p-growth',
      name: 'Q1 Growth Experiments',
      description: 'Landing page tests, lifecycle email rewrites and a referral loop worth shipping.',
      color: '#7dd3fc',
      status: 'active',
      deadline: day(9),
      members: ['AS', 'JL'],
      createdAt: day(-28),
    },
    {
      id: 'p-design',
      name: 'Design System 2.0',
      description: 'Token audit, component documentation and a spacing scale the whole product can share.',
      color: '#fdba74',
      status: 'paused',
      deadline: day(45),
      members: ['MK', 'RH'],
      createdAt: day(-90),
    },
    {
      id: 'p-portal',
      name: 'Customer Portal',
      description: 'Self-serve billing, invoice history and usage insights for every workspace.',
      color: '#fda4af',
      status: 'done',
      deadline: day(-6),
      members: ['RH', 'AS'],
      createdAt: day(-120),
    },
  ]

  const tasks = [
    // Aurora
    { id: 't-a1', projectId: 'p-aurora', title: 'Finalize homepage hero copy', status: 'progress', priority: 'high', due: day(2), createdAt: day(-12) },
    { id: 't-a2', projectId: 'p-aurora', title: 'Migrate case studies into the CMS', status: 'todo', priority: 'medium', due: day(6), createdAt: day(-9) },
    { id: 't-a3', projectId: 'p-aurora', title: 'QA responsive breakpoints', status: 'review', priority: 'medium', due: day(1), createdAt: day(-7) },
    { id: 't-a4', projectId: 'p-aurora', title: 'Ship the cookie banner update', status: 'done', priority: 'low', due: day(-2), createdAt: day(-20) },
    { id: 't-a5', projectId: 'p-aurora', title: 'Compress the image pipeline', status: 'done', priority: 'low', due: day(-5), createdAt: day(-18) },
    // Mobile
    { id: 't-m1', projectId: 'p-mobile', title: 'Animate the onboarding carousel', status: 'progress', priority: 'high', due: day(4), createdAt: day(-11) },
    { id: 't-m2', projectId: 'p-mobile', title: 'Write the offline cache strategy RFC', status: 'review', priority: 'high', due: day(3), createdAt: day(-10) },
    { id: 't-m3', projectId: 'p-mobile', title: 'Ship notification consent flow', status: 'todo', priority: 'medium', due: day(8), createdAt: day(-6) },
    { id: 't-m4', projectId: 'p-mobile', title: 'Fix Android deep links', status: 'done', priority: 'medium', due: day(-1), createdAt: day(-14) },
    // Growth
    { id: 't-g1', projectId: 'p-growth', title: 'A/B test the new pricing page', status: 'progress', priority: 'high', due: day(1), createdAt: day(-8) },
    { id: 't-g2', projectId: 'p-growth', title: 'Rewrite welcome email #1', status: 'todo', priority: 'medium', due: day(5), createdAt: day(-6) },
    { id: 't-g3', projectId: 'p-growth', title: 'Instrument the signup funnel', status: 'done', priority: 'high', due: day(-3), createdAt: day(-15) },
    { id: 't-g4', projectId: 'p-growth', title: 'Draft the referral loop spec', status: 'todo', priority: 'low', due: day(12), createdAt: day(-4) },
    // Design system
    { id: 't-d1', projectId: 'p-design', title: 'Audit the color tokens', status: 'todo', priority: 'medium', due: day(10), createdAt: day(-22) },
    { id: 't-d2', projectId: 'p-design', title: 'Document the spacing scale', status: 'progress', priority: 'low', due: day(14), createdAt: day(-19) },
    // Portal
    { id: 't-c1', projectId: 'p-portal', title: 'Build the billing history table', status: 'done', priority: 'high', due: day(-8), createdAt: day(-30) },
    { id: 't-c2', projectId: 'p-portal', title: 'Design usage chart empty states', status: 'done', priority: 'low', due: day(-4), createdAt: day(-26) },
  ]

  return {
    profile: { name: 'Rafael', accent: 'lime' },
    projects,
    tasks,
  }
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return seedState()
    const parsed = JSON.parse(raw)
    if (!parsed || !Array.isArray(parsed.projects) || !Array.isArray(parsed.tasks)) {
      return seedState()
    }
    return {
      profile: { name: 'Rafael', accent: 'lime', ...(parsed.profile || {}) },
      projects: parsed.projects,
      tasks: parsed.tasks,
    }
  } catch {
    return seedState()
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* storage unavailable — keep working in memory */
  }
}

export function clearSaved() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* noop */
  }
}
