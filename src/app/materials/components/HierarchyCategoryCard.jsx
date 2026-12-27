'use client'
import React from 'react'
import Link from 'next/link'
import { ChevronRight, Folder, Layers } from 'lucide-react'
import { categoryHref, countResources } from '../utils/categoryTree'

const HierarchyCategoryCard = ({ category, tab = 'free' }) => {
  const subcategories = category.subcategories || []
  const resources = countResources(category)

  return (
    <Link
      href={categoryHref(category.id, tab)}
      className='group relative bg-white border border-gray-100 shadow-sm hover:shadow-xl hover:border-[#0A70A7]/30 rounded-2xl p-6 flex items-center gap-4 transition-all duration-300'
    >
      <div className='w-14 h-14 shrink-0 rounded-2xl bg-[#0A70A7]/5 flex items-center justify-center text-[#0A70A7] group-hover:bg-[#0A70A7] group-hover:text-white transition-all duration-300'>
        <Folder size={22} />
      </div>

      <div className='min-w-0 flex-1'>
        <h3 className='text-base font-bold text-gray-800 tracking-tight group-hover:text-[#0A70A7] transition-colors truncate'>
          {category.title || category.name}
        </h3>
        <div className='flex items-center gap-3 mt-1.5 text-[11px] font-semibold text-gray-400'>
          {subcategories.length > 0 && (
            <span className='inline-flex items-center gap-1'>
              <Layers size={12} />
              {subcategories.length} {subcategories.length === 1 ? 'subcategory' : 'subcategories'}
            </span>
          )}
          <span>
            {resources} {resources === 1 ? 'resource' : 'resources'}
          </span>
        </div>
      </div>

      <ChevronRight
        size={18}
        className='shrink-0 text-gray-300 group-hover:text-[#0A70A7] group-hover:translate-x-1 transition-all'
      />
    </Link>
  )
}

export default HierarchyCategoryCard
