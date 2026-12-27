'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { File, Plus } from 'lucide-react'
import { motion } from 'framer-motion'
import { getMaterialHierarchy } from './action'
import HierarchyCategoryCard from './components/HierarchyCategoryCard'
import { categoryHref, countResources } from './utils/categoryTree'

const TABS = [
  { id: 'free', label: 'Free' },
  { id: 'premium', label: 'Premium' }
]

const Materials = () => {
  const [hierarchy, setHierarchy] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('free')

  // Restore the tab when coming back from a category page.
  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get('tab')
    if (tab === 'premium' || tab === 'free') setActiveTab(tab)
  }, [])

  useEffect(() => {
    const url = activeTab === 'premium' ? '?tab=premium' : window.location.pathname
    window.history.replaceState(null, '', url)
  }, [activeTab])

  useEffect(() => {
    let cancelled = false
    const fetchData = async () => {
      setLoading(true)
      const data = await getMaterialHierarchy(activeTab === 'premium')
      if (!cancelled) {
        setHierarchy(data)
        setLoading(false)
      }
    }
    fetchData()
    return () => {
      cancelled = true
    }
  }, [activeTab])

  // The backend already filters every material by the selected tab.
  // Hide categories that ended up with no materials for that tab.
  const visibleCategories = useMemo(
    () => hierarchy.filter((node) => countResources(node) > 0),
    [hierarchy]
  )

  return (
    <div className='min-h-screen bg-[#f8fafc]'>
      <main className='max-w-4xl mx-auto px-6 pt-12 pb-24'>
        {/* Page Header */}
        <div className='flex flex-col md:flex-row md:items-end justify-between gap-8 mb-10'>
          <div>
            <div className='relative inline-block mb-3'>
              <h1 className='text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight'>
                Study <span className='text-[#0A6FA7]'>Materials</span>
              </h1>
              <div className='absolute -bottom-2 left-0 w-16 h-1 bg-[#0A6FA7] rounded-full'></div>
            </div>
            <p className='text-sm text-gray-500 mt-4 max-w-2xl'>
              Browse by level (SLC, +2, Bachelor, Master), then course and semester/year to find subject-wise syllabus, chapter notes, and model questions.
            </p>
          </div>
        </div>

        <div className='flex justify-center mb-8'>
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
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-5'>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className='h-28 bg-white rounded-2xl border border-gray-100 animate-pulse' />
            ))}
          </div>
        ) : visibleCategories.length > 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className='grid grid-cols-1 sm:grid-cols-2 gap-5'
          >
            {visibleCategories.map((category) => (
              <HierarchyCategoryCard
                key={category.id}
                category={category}
                tab={activeTab}
              />
            ))}

            <Link
              href={categoryHref('unlisted', activeTab)}
              className='group relative bg-white border-2 border-dashed border-gray-200 hover:border-[#0A70A7] hover:bg-blue-50/30 rounded-2xl p-6 flex items-center gap-4 transition-all'
            >
              <div className='w-14 h-14 shrink-0 rounded-2xl bg-gray-100 group-hover:bg-[#0A70A7] flex items-center justify-center text-gray-400 group-hover:text-white transition-all'>
                <Plus size={22} />
              </div>
              <div className='min-w-0 flex-1'>
                <h3 className='text-base font-bold text-gray-800 group-hover:text-[#0A70A7] transition-colors'>
                  Other Materials
                </h3>
                <p className='text-[11px] font-semibold text-gray-400 mt-1.5'>
                  Materials that aren&apos;t categorized yet
                </p>
              </div>
            </Link>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className='text-center py-16 bg-white rounded-3xl border border-gray-200 shadow-sm'
          >
            <div className='w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-5 text-gray-300'>
              <File size={28} />
            </div>
            <h3 className='text-lg font-bold text-gray-900 mb-1'>No materials found</h3>
            <p className='text-gray-400 text-xs font-medium'>
              There are no {activeTab} materials available yet.
            </p>
          </motion.div>
        )}
      </main>
    </div>
  )
}

export default Materials
