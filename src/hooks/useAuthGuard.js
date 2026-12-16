'use client'

import { menuItems } from '@/constants/menuList'
import { SIGN_IN } from '@/config/route.config'
import {
  DASHBOARD_ROUTE,
  isDashboardRouteAllowed,
  normalizeRoles
} from '@/config/dashboardAccess'
import { decodeJwt } from 'jose'
import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'

// First menu link the user is allowed to see (used only for friendly redirects).
const getFirstAllowedRoute = (roles) => {
  for (const section of menuItems) {
    for (const item of section.items) {
      if (item.visible?.some((role) => roles.includes(role))) {
        if (item.href) return item.href
        for (const sub of item.submenus || []) {
          if (sub.visible?.some((role) => roles.includes(role)) && sub.href) {
            return sub.href
          }
        }
      }
    }
  }
  return DASHBOARD_ROUTE
}

export default function useAuthGuard() {
  const router = useRouter()
  const pathname = usePathname()

  const [isBooted, setIsBooted] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  const init = useCallback(async () => {
    const isDashboardRoute = pathname.startsWith(DASHBOARD_ROUTE)

    const token = localStorage.getItem('access_token')
    const refreshToken = localStorage.getItem('refreshToken')

    if (isDashboardRoute) {
      if (!token || !refreshToken) {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refreshToken')
        router.replace(SIGN_IN)
        setIsBooted(true)
        return
      }

      try {
        const user = decodeJwt(token)
        // Normalize once and share the exact same rule set as the server
        // middleware. The old menu-based check treated the '/dashboard' Home
        // item as a prefix and let every role into every admin route.
        const roles = normalizeRoles(user?.data?.role)
        if (roles.length === 0) roles.push('student')

        if (!isDashboardRouteAllowed(pathname, roles)) {
          router.replace(getFirstAllowedRoute(roles))
          setIsBooted(true)
          return
        }

        setIsAuthenticated(true)
        setIsBooted(true)
      } catch (err) {
        console.error('Token validation error:', err)
        localStorage.removeItem('access_token')
        localStorage.removeItem('refreshToken')
        router.replace(SIGN_IN)
        setIsBooted(true)
      }
      return
    }

    // Non-dashboard pages: send already-signed-in users from /sign-in onward.
    if (pathname === SIGN_IN && token && refreshToken) {
      try {
        const user = decodeJwt(token)
        const roles = normalizeRoles(user?.data?.role)
        if (roles.length === 0) roles.push('student')
        router.replace(getFirstAllowedRoute(roles))
      } catch {
        // Invalid token — leave the user on the sign-in page.
      }
    }
    setIsBooted(true)
  }, [pathname, router])

  useEffect(() => {
    init()
  }, [init])

  return { isBooted, isAuthenticated }
}
