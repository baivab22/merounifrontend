'use client'
import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { Search, ChevronRight, Folder } from 'lucide-react'
import { getMaterialsByCategory, getMaterialHierarchy } from '../../action'
import { categoryHref, countResources, findCategoryNode, tabQuery } from '../../utils/categoryTree'
import HierarchyCategoryCard from '../../components/HierarchyCategoryCard'
import MaterialsGrid from '../../components/MaterialsGrid'
import Pagination from '../../../blogs/components/Pagination'

const TABS = [
  { id: 'free', label: 'Free' },
  { id: 'premium', label: 'Premium' }
]

const MaterialsCategoryContent = ({
  categoryIdFromUrl,
  initialCategoryName,
  breadcrumbs = [],
  initialSubcategories = [],
  initialTab = 'free'
}) => {
  const [activeTab, setActiveTab] = useState(initialTab)
  const [subcategories, setSubcategories] = useState(initialSubcategories)
  const [materials, setMaterials] = useState([])
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  // Keep the selected tab in the URL so navigation back and refresh preserve it.
  useEffect(() => {
    window.history.replaceState(null, '', `${window.location.pathname}${tabQuery(activeTab)}`)
  }, [activeTab])

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm)
    }, 500)
    return () => clearTimeout(handler)
  }, [searchTerm])

  // Child categories reflect the Free/Premium tab with up-to-date counts.
  useEffect(() => {
    if (categoryIdFromUrl === 'unlisted') {
      setSubcategories([])
      return
    }
    let cancelled = false
    const load = async () => {
      const hierarchy = await getMaterialHierarchy(activeTab === 'premium')
      const node = findCategoryNode(hierarchy, categoryIdFromUrl)
      if (!cancelled) {
        setSubcategories(
          (node?.subcategories || []).filter((child) => countResources(child) > 0)
        )
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [activeTab, categoryIdFromUrl])

  const filterKey = `${categoryIdFromUrl}|${debouncedSearch}|${activeTab}`
  const lastFilterKeyRef = useRef(filterKey)

  useEffect(() => {
    const requestPage = lastFilterKeyRef.current !== filterKey ? 1 : currentPage
    if (lastFilterKeyRef.current !== filterKey) {
      lastFilterKeyRef.current = filterKey
      if (currentPage !== 1) {
        setCurrentPage(1)
        return
      }
    }

    let cancelled = false
    setLoading(true)
    setError(null)
    getMaterialsByCategory(
      requestPage,
      debouncedSearch,
      categoryIdFromUrl,
      activeTab === 'premium'
    )
      .then((response) => {
        if (!cancelled && response?.pagination) {
          setMaterials(response.materials || [])
          setPagination(response.pagination)
        }
      })
      .catch(() => {
        if (!cancelled) setError('Failed to load materials')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [filterKey, currentPage, categoryIdFromUrl, debouncedSearch, activeTab])

  const handlePageChange = (page) => {
    if (page > 0 && page <= pagination.totalPages) {
      setCurrentPage(page)
      setPagination((prev) => ({ ...prev, currentPage: page }))
    }
  }

  return (
    <div className='flex flex-col max-w-[1200px] mx-auto px-6 md:px-8 pt-10 pb-24 w-full'>
      {/* Breadcrumb trail — each ancestor opens its own page */}
      <nav aria-label='Breadcrumb' className='flex items-center flex-wrap gap-1.5 text-xs font-semibold text-gray-400 mb-5'>
        <Link href={`/materials${tabQuery(activeTab)}`} className='hover:text-[#0A70A7] transition-colors'>
          Materials
        </Link>
        {breadcrumbs.slice(0, -1).map((crumb) => (
          <React.Fragment key={crumb.id}>
            <ChevronRight size={13} />
            <Link href={categoryHref(crumb.id, activeTab)} className='hover:text-[#0A70A7] transition-colors'>
              {crumb.title}
            </Link>
          </React.Fragment>
        ))}
        {breadcrumbs.length > 0 && (
          <>
            <ChevronRight size={13} />
            <span className='text-[#0A70A7]'>{initialCategoryName}</span>
          </>
        )}
      </nav>

      <div className='flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8'>
        <h1 className='text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight'>
          {initialCategoryName}
        </h1>
        <Link
          href={`/materials${tabQuery(activeTab)}`}
          className='inline-flex items-center gap-2 text-[#0A70A7] hover:text-[#085a85] font-medium'
        >
          <svg className='w-5 h-5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
            <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M15 19l-7-7 7-7' />
          </svg>
          Back to Categories
        </Link>
      </div>

      {/* Nested categories open on their own dedicated page */}
      {subcategories.length > 0 && (
        <section className='mb-10'>
          <h2 className='text-xs font-bold uppercase tracking-wider text-gray-400 mb-4'>
            Browse Subcategories
          </h2>
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-5'>
            {subcategories.map((subcategory) => (
              <HierarchyCategoryCard
                key={subcategory.id}
                category={subcategory}
                tab={activeTab}
              />
            ))}
          </div>
        </section>
      )}

      <section className='border-t border-gray-100 pt-8'>
        <div className='flex flex-col items-center mb-8 w-full gap-4'>
          <div className='relative w-full max-w-md'>
            <input
              type='text'
              placeholder='Search material...'
              className='w-full p-2 pl-10 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
              onChange={(e) => setSearchTerm(e.target.value)}
              value={searchTerm}
            />
            <Search className='absolute left-3 top-2.5 h-5 w-5 text-gray-400' />
          </div>

          <div className='inline-flex rounded-xl border border-gray-200 bg-gray-50 p-1'>
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-2 text-sm font-semibold rounded-lg transition-all ${
                  activeTab === tab.id
                    ? 'bg-white text-[#0A70A7] shadow-sm border border-gray-200'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <MaterialsGrid materials={[]} loading />
        ) : materials.length > 0 ? (
          <MaterialsGrid materials={materials} loading={false} />
        ) : subcategories.length > 0 && !debouncedSearch ? (
          <div className='text-center py-12 bg-white rounded-2xl border border-gray-100'>
            <Folder size={28} className='mx-auto mb-3 text-gray-300' />
            <p className='text-gray-500 text-sm font-medium'>
              Select a subcategory above to browse its materials.
            </p>
          </div>
        ) : (
          <MaterialsGrid materials={[]} loading={false} />
        )}

        {error && (
          <div className='text-center py-12'>
            <p className='text-red-500 text-lg'>{error}</p>
          </div>
        )}

        {!loading && pagination.totalPages > 1 && (
          <div className='flex justify-center mt-8'>
            <Pagination pagination={pagination} onPageChange={handlePageChange} />
          </div>
        )}
      </section>
    </div>
  )
}

export default MaterialsCategoryContent
