import { NextResponse } from 'next/server'

import {
  DASHBOARD_ROUTE,
  isDashboardRouteAllowed,
  normalizeRoles
} from './config/dashboardAccess'

function decodeJwtPayload(token) {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
    const bytes = Uint8Array.from(atob(padded), (c) => c.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    return null
  }
}

export function middleware(request) {
  const { pathname } = request.nextUrl
  if (!pathname.startsWith(DASHBOARD_ROUTE)) return NextResponse.next()

  // The backend issues this cookie on login/refresh (client also writes a
  // host-only copy). No cookie => no server-side dashboard access.
  const token = request.cookies.get('token')?.value
  if (!token) {
    const url = request.nextUrl.clone()
    url.pathname = '/sign-in'
    url.searchParams.set('next', pathname)
    return NextResponse.redirect(url)
  }

  // Decoding is only used to decide which UX page to show. Signature and live
  // role checks are enforced by the backend on every API request.
  const payload = decodeJwtPayload(token)
  if (!payload) {
    const url = request.nextUrl.clone()
    url.pathname = '/sign-in'
    return NextResponse.redirect(url)
  }

  const roles = normalizeRoles(payload?.data?.role)
  if (roles.length === 0) roles.push('student')

  if (!isDashboardRouteAllowed(pathname, roles)) {
    const url = request.nextUrl.clone()
    url.pathname = DASHBOARD_ROUTE
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*']
}
