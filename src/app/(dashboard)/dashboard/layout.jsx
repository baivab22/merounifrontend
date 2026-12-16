'use client'
import { PageHeadingProvider } from '@/contexts/PageHeadingContext'
import useAuthGuard from '@/hooks/useAuthGuard'
import { destr } from 'destr'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa'
import { useSelector } from 'react-redux'
import AdminNavbar from '../../../ui/molecules/AdminNavbar'
import Menu from '../../../ui/molecules/Menu'
import Loading from '../../../ui/molecules/Loading'
import { DASHBOARD_ROUTE, isDashboardRouteAllowed, normalizeRoles } from '@/config/dashboardAccess'
import { decodeJwt } from 'jose'

function getRolesFromToken() {
  try {
    const token = localStorage.getItem('access_token')
    if (!token) return []
    const decoded = decodeJwt(token)
    return normalizeRoles(decoded?.data?.role)
  } catch {
    return []
  }
}

export default function DashboardLayout({ children }) {
  const { isBooted, isAuthenticated } = useAuthGuard()
  const router = useRouter()
  const pathname = usePathname()
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  // Get user role from Redux
  const rawRole = useSelector((state) => state.user?.data?.role)
  const role = useMemo(() => {
    const parsed = typeof rawRole === 'string' ? destr(rawRole) : rawRole || {}
    return parsed
  }, [rawRole])

  // Prefer Redux role; fall back to the JWT so a rehydration hiccup doesn't block legit users.
  const roles = useMemo(() => {
    const fromStore = normalizeRoles(role)
    if (fromStore.length > 0) return fromStore
    return getRolesFromToken()
  }, [role])

  const isRouteAllowed = useMemo(() => {
    if (roles.length === 0) return false
    return isDashboardRouteAllowed(pathname, roles)
  }, [pathname, roles])

  // Defense-in-depth: never render a dashboard page the current role cannot access.
  useEffect(() => {
    if (!isBooted || !isAuthenticated) return
    if (!isRouteAllowed) {
      router.replace(DASHBOARD_ROUTE)
    }
  }, [isBooted, isAuthenticated, isRouteAllowed, router])

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed)
  }

  // Show loading state while checking authentication
  if (!isBooted) {
    return <Loading />
  }

  // Only show dashboard content if authenticated
  if (!isAuthenticated) {
    return null // Will redirect via useAuthGuard
  }

  // Block rendering while redirecting an unauthorized role (e.g. student -> /dashboard/users).
  if (!isRouteAllowed) {
    return <Loading />
  }

  return (
    <PageHeadingProvider>
      <div className='min-h-screen bg-[#F7F8FA] flex text-black font-sans'>
        {/* BACKDROP for Mobile */}
        <div
          className={`fixed inset-0 bg-black/50 z-40 transition-opacity md:hidden ${
            !isCollapsed
              ? 'opacity-100 pointer-events-auto'
              : 'opacity-0 pointer-events-none'
          }`}
          onClick={() => setIsCollapsed(true)} // Close on click
        />

        {/* SIDEBAR */}
        <div
          className={`
            fixed md:sticky top-0 h-screen bg-white z-50 border-r border-gray-200 flex flex-col transition-all duration-300 ease-in-out
            ${
              isCollapsed
                ? '-translate-x-full md:translate-x-0 md:w-20'
                : 'translate-x-0 md:w-64'
            }
          `}
        >
          {/* Sticky Header - Logo and Search Bar */}
          <div className='flex-shrink-0 bg-white z-10 border-b border-gray-100'>
            <div className='p-4 flex items-center justify-between h-[70px]'>
              <Link
                href='/'
                className={`flex items-center gap-2 overflow-hidden transition-all duration-300 ${
                  isCollapsed ? 'md:justify-center w-full' : 'justify-start'
                }`}
              >
                <Image
                  src='/images/logo.png'
                  alt='logo'
                  width={isCollapsed ? 50 : 200}
                  height={isCollapsed ? 50 : 80}
                  className='object-contain transition-all duration-300 scale-110'
                  priority
                />
              </Link>

              {/* Toggle Button (Desktop & Mobile Close) */}
              <button
                onClick={toggleSidebar}
                className={`
                    absolute -right-3 top-6 
                    hidden md:flex 
                    bg-white border border-gray-200 text-gray-500 hover:text-[#0A6FA7] hover:border-[#0A6FA7]
                    rounded-full p-1.5 shadow-sm z-[100] transition-all duration-200
                  `}
                aria-label='Toggle sidebar'
              >
                {isCollapsed ? (
                  <FaChevronRight className='w-3 h-3' />
                ) : (
                  <FaChevronLeft className='w-3 h-3' />
                )}
              </button>
            </div>
          </div>

          {/* Scrollable Menu */}
          <div className='flex-1 overflow-y-auto sidebar-scrollbar custom-scrollbar'>
            <Menu isCollapsed={isCollapsed} />
          </div>
        </div>

        {/* RIGHT CONTENT */}
        <div className='flex-1 flex flex-col min-w-0 transition-all duration-300'>
          <AdminNavbar
            onMenuClick={() => setIsCollapsed(false)}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
          />

          {/* Main Content Area */}
          <main className='flex-1 p-4 md:p-6 overflow-y-auto overflow-x-hidden'>
            {children}
          </main>
        </div>
      </div>
    </PageHeadingProvider>
  )
}
