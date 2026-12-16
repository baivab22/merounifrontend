/**
 * Single source of truth for dashboard route access.
 *
 * Both the client-side guard (useAuthGuard) and the Next.js server middleware
 * import this file, so the two layers can never disagree about who may open a
 * route. Keep the prefixes in sync with the `visible` arrays in
 * `src/constants/menuList.jsx`.
 *
 * This is a UX/defense-in-depth gate only. The backend (`authenticateUser` +
 * `authorizeRole`) remains the real security boundary for data and actions.
 */

export const DASHBOARD_ROUTE = '/dashboard'

export const ALL_DASHBOARD_ROLES = [
  'admin',
  'editor',
  'agent',
  'institution',
  'consultancy',
  'student'
]

// `exact: true` is important for the Home item: without it, '/dashboard'
// would act as a wildcard and allow every role into every dashboard route.
export const DASHBOARD_ROLE_RULES = [
  { prefix: '/dashboard', roles: ALL_DASHBOARD_ROLES, exact: true },

  // Admin only
  { prefix: '/dashboard/users', roles: ['admin'] },
  { prefix: '/dashboard/activities', roles: ['admin'] },
  { prefix: '/dashboard/admin', roles: ['admin'] },
  { prefix: '/dashboard/approve-agents', roles: ['admin'] },
  { prefix: '/dashboard/database-export', roles: ['admin'] },
  { prefix: '/dashboard/set-referral-point', roles: ['admin'] },
  { prefix: '/dashboard/site-control', roles: ['admin'] },
  { prefix: '/dashboard/search-terms', roles: ['admin'] },
  { prefix: '/dashboard/contactus', roles: ['admin'] },
  { prefix: '/dashboard/expert-sessions', roles: ['admin'] },
  { prefix: '/dashboard/memberships', roles: ['admin'] },
  { prefix: '/dashboard/referrals', roles: ['admin'] },

  // Admin + editor
  { prefix: '/dashboard/admission', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/banner', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/blogs', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/board', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/career', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/category', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/colleges', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/college-rankings', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/college-orderings', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/consultancy', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/courses', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/degree-orderings', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/degrees', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/discipline', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/events', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/exams', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/faculty', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/insights', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/level', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/material', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/news', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/program', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/scholarship', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/schools', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/school-orderings', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/short-term-courses', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/stream', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/tag', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/university', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/university-orderings', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/vacancy', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/videos', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/consultancy-applications', roles: ['admin', 'editor'] },
  { prefix: '/dashboard/academia', roles: ['admin', 'editor'] },

  // Agents / institutions / consultancies
  { prefix: '/dashboard/agent', roles: ['agent'] },
  { prefix: '/dashboard/referStudent', roles: ['agent', 'consultancy'] },
  { prefix: '/dashboard/referConsultancy', roles: ['agent'] },
  { prefix: '/dashboard/referedStudent', roles: ['agent', 'consultancy'] },
  { prefix: '/dashboard/college-referrals', roles: ['agent', 'consultancy'] },
  { prefix: '/dashboard/consultancy-referrals', roles: ['admin', 'agent'] },
  { prefix: '/dashboard/applications', roles: ['institution', 'consultancy'] },
  { prefix: '/dashboard/edit-college', roles: ['institution'] },
  { prefix: '/dashboard/edit-consultancy', roles: ['consultancy'] },

  // Students
  { prefix: '/dashboard/wishlist', roles: ['student'] },
  { prefix: '/dashboard/applied-colleges', roles: ['student'] },
  { prefix: '/dashboard/applied-scholarships', roles: ['student'] },
  { prefix: '/dashboard/applied-consultancies', roles: ['student'] },
  { prefix: '/dashboard/ApplyAgent', roles: ['student'] },

  // Any authenticated user
  { prefix: '/dashboard/profile', roles: ALL_DASHBOARD_ROLES }
]

const SORTED_RULES = [...DASHBOARD_ROLE_RULES].sort(
  (a, b) => b.prefix.length - a.prefix.length
)

/**
 * Accepts the `role` claim from the JWT: an object like { admin: true }, a
 * JSON string of that object, or a plain string like "admin".
 * Returns the enabled role names in a stable priority order.
 */
export function normalizeRoles(value) {
  let raw = value
  if (typeof raw === 'string') {
    try {
      raw = JSON.parse(raw)
    } catch {
      raw = { [raw]: true }
    }
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return []

  return ALL_DASHBOARD_ROLES.filter(
    (role) => raw[role] === true || raw[role] === 'true' || raw[role] === 1 || raw[role] === '1'
  )
}

export function getPrimaryRole(roles) {
  return roles[0] || null
}

/**
 * Deny-by-default route check shared by the client guard and the middleware.
 */
export function isDashboardRouteAllowed(pathname, roles) {
  const path = String(pathname || '').replace(/\/+$/, '') || DASHBOARD_ROUTE
  const rule = SORTED_RULES.find((r) =>
    r.exact
      ? path === r.prefix
      : path === r.prefix || path.startsWith(`${r.prefix}/`)
  )

  if (!rule) return false
  return rule.roles.some((role) => roles.includes(role))
}
