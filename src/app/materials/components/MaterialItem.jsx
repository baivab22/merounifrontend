'use client'
import React, { useState, useMemo } from 'react'
import { useSelector } from 'react-redux'
import { FaDownload, FaFileAlt } from 'react-icons/fa'
import { Loader2, Lock, Crown, Heart } from 'lucide-react'
import { getMaterialFileUrl, getMaterialOpenUrl, isMaterialLocked } from '../materialAccess'
import { toggleMaterialHeart } from '../action'
import { useToast } from '@/hooks/use-toast'

const RESOURCE_LABELS = {
  SYLLABUS: 'Syllabus',
  NOTES: 'Chapter Notes',
  MODEL_QUESTION: 'Model Question',
  PAST_PAPER: 'Past Paper',
  OTHER: 'Other'
}

const RESOURCE_STYLES = {
  SYLLABUS: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  NOTES: 'bg-sky-50 text-sky-700 border-sky-200',
  MODEL_QUESTION: 'bg-amber-50 text-amber-700 border-amber-200',
  PAST_PAPER: 'bg-rose-50 text-rose-700 border-rose-200',
  OTHER: 'bg-gray-50 text-gray-600 border-gray-200'
}

const MaterialItem = ({ material }) => {
  const { toast } = useToast()
  const [downloading, setDownloading] = useState(false)
  const [isHearted, setIsHearted] = useState(material.is_hearted)
  const [heartsCount, setHeartsCount] = useState(material.hearts_count || 0)
  const [isToggling, setIsToggling] = useState(false)
  const user = useSelector((state) => state.user?.data)

  const role = useMemo(() => {
    const r = user?.role || user?.roles
    if (!r) return {}
    if (typeof r === 'object') return r
    try {
      return JSON.parse(r)
    } catch {
      return {}
    }
  }, [user])

  const isStudent = role?.student === true
  const fileUrl = getMaterialFileUrl(material)
  const isLocked = isMaterialLocked(material, { isLoggedIn: Boolean(user) })

  const resourceType = material?.resource_type || 'OTHER'

  const handleDownload = async (e) => {
    e.preventDefault()
    if (isLocked || !fileUrl) return
    const openUrl = getMaterialOpenUrl(material)
    if (!openUrl) return
    setDownloading(true)
    try {
      window.open(openUrl, '_blank', 'noopener,noreferrer')
    } finally {
      setTimeout(() => setDownloading(false), 2000)
    }
  }

  const handleToggleHeart = async (e) => {
    e.preventDefault()
    e.stopPropagation()

    if (!user) {
      toast({
        title: 'Login Required',
        description: 'Please login to heart materials.'
      })
      return
    }

    if (!isStudent) {
      toast({
        title: 'Permission Denied',
        description: 'Only students can heart materials.'
      })
      return
    }

    const prevIsHearted = isHearted
    const prevCount = heartsCount
    setIsToggling(true)
    setIsHearted(!prevIsHearted)
    setHeartsCount(prevIsHearted ? prevCount - 1 : prevCount + 1)

    try {
      const result = await toggleMaterialHeart(material.id)
      if (result && result.success === false) {
        throw new Error(result.message)
      }
      if (result && result.data) {
        setIsHearted(result.data.is_hearted)
        setHeartsCount(result.data.hearts_count)
      }
    } catch (error) {
      setIsHearted(prevIsHearted)
      setHeartsCount(prevCount)
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to toggle heart'
      })
    } finally {
      setIsToggling(false)
    }
  }

  return (
    <div className='group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden h-full'>
      {/* Image / Preview */}
      <div className='relative h-48 bg-gray-50 overflow-hidden'>
        {material?.image ? (
          <img
            src={material.image}
            alt={material.title}
            className='w-full h-full object-cover transition-transform duration-500 group-hover:scale-105'
            onError={(e) => {
              e.target.style.display = 'none'
            }}
          />
        ) : (
          <div className='w-full h-full flex items-center justify-center text-gray-200'>
            <FaFileAlt size={48} />
          </div>
        )}

        {material?.is_premium && (
          <span
            className={`absolute top-3 left-3 inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wide shadow-sm ${
              isLocked ? 'bg-amber-500 text-white' : 'bg-violet-600 text-white'
            }`}
          >
            <Crown size={11} />
            Premium
          </span>
        )}

        <div className='absolute top-3 right-3 z-10 flex flex-col items-center gap-0.5'>
          <button
            type='button'
            aria-label='Heart material'
            onClick={handleToggleHeart}
            className={`p-2 rounded-full shadow-sm transition-all duration-300 ${
              isHearted
                ? 'bg-rose-50 text-rose-500 scale-110'
                : 'bg-white/90 text-gray-400 hover:text-rose-400'
            } ${isToggling ? 'opacity-50 animate-pulse' : ''} ${!isStudent ? 'cursor-default' : 'cursor-pointer'}`}
          >
            <Heart size={16} fill={isHearted ? 'currentColor' : 'none'} />
          </button>
          <span className={`text-[10px] font-bold px-1 rounded ${isHearted ? 'text-rose-500' : 'text-gray-500 bg-white/80'}`}>
            {heartsCount}
          </span>
        </div>

        <div className='absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors' />
      </div>

      <div className='p-5 flex flex-col flex-1'>
        <div className='mb-2'>
          <span className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wide border ${RESOURCE_STYLES[resourceType] || RESOURCE_STYLES.OTHER}`}>
            {RESOURCE_LABELS[resourceType] || 'Other'}
          </span>
        </div>

        <h3 className='text-base font-bold text-gray-900 line-clamp-2 mb-4 flex-1' title={material.title}>
          {material.title}
        </h3>

        <div className='flex items-center gap-3 pt-4 border-t border-gray-50'>
          {isLocked ? (
            <a
              href='/membership'
              title='Become a member to unlock this material'
              className='flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-amber-500 text-white font-semibold text-sm hover:bg-amber-600 active:scale-95 transition-all'
            >
              <Lock size={14} />
              <span>Members only</span>
            </a>
          ) : (
            <button
              onClick={handleDownload}
              disabled={downloading}
              className='flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#0A70A7] text-white font-semibold text-sm hover:bg-[#085a85] active:scale-95 transition-all disabled:opacity-70 disabled:cursor-not-allowed'
            >
              {downloading ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <FaDownload size={14} />
              )}
              <span>{downloading ? 'Opening...' : 'Download'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default MaterialItem
