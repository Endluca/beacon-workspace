import { useState, useEffect, useCallback, useMemo } from 'react'
import { toast } from 'sonner'
import type { Fragment, User } from '@/types'

interface UseOptimizedFragmentsProps {
  user: User | null
  searchQuery: string
  selectedType: string
  selectedTags: string[]
}

interface UseOptimizedFragmentsReturn {
  fragments: Fragment[]
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
  totalCount: number
}

// 缓存配置
const CACHE_DURATION = 5 * 60 * 1000 // 5分钟
const cache = new Map<string, { data: Fragment[], timestamp: number, totalCount: number }>()

export function useOptimizedFragments({
  user,
  searchQuery,
  selectedType,
  selectedTags
}: UseOptimizedFragmentsProps): UseOptimizedFragmentsReturn {
  const [fragments, setFragments] = useState<Fragment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [totalCount, setTotalCount] = useState(0)

  // 生成缓存键
  const cacheKey = useMemo(() => {
    if (!user) return ''
    return `fragments_${user.id}_${searchQuery}_${selectedType}_${selectedTags.join(',')}`
  }, [user, searchQuery, selectedType, selectedTags])

  // 检查缓存
  const getCachedData = useCallback((key: string) => {
    const cached = cache.get(key)
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached
    }
    return null
  }, [])

  // 设置缓存
  const setCachedData = useCallback((key: string, data: Fragment[], totalCount: number) => {
    cache.set(key, {
      data,
      timestamp: Date.now(),
      totalCount
    })
  }, [])

  // 优化的查询函数
  const fetchFragments = useCallback(async () => {
    if (!user || !cacheKey) {
      setFragments([])
      setLoading(false)
      return
    }

    // 检查缓存
    const cachedData = getCachedData(cacheKey)
    if (cachedData) {
      setFragments(cachedData.data)
      setTotalCount(cachedData.totalCount)
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    try {
      // 构建查询参数
      const params = new URLSearchParams({
        limit: '50'
      })

      // 搜索查询
      if (searchQuery.trim()) {
        params.append('query', searchQuery.trim())
      }

      // 类型筛选
      if (selectedType !== 'all') {
        params.append('type', selectedType)
      }

      // 标签筛选
      if (selectedTags.length > 0) {
        params.append('tags', selectedTags.join(','))
      }

      const response = await fetch(`/api/fragments?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        }
      })

      if (!response.ok) {
        throw new Error('获取笔记失败')
      }

      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error || '获取笔记失败')
      }

      const fragmentsData = result.data?.fragments || []
      const totalCountData = result.data?.pagination?.total || 0

      // 设置缓存
      setCachedData(cacheKey, fragmentsData, totalCountData)
      
      setFragments(fragmentsData)
      setTotalCount(totalCountData)
      setError(null)

    } catch (error) {
      console.error('获取笔记错误:', error)
      const errorMessage = error instanceof Error ? error.message : '获取笔记时发生错误'
      setError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }, [user, cacheKey, searchQuery, selectedType, selectedTags, getCachedData, setCachedData])

  // 防抖处理
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchFragments()
    }, 300) // 300ms 防抖

    return () => clearTimeout(timeoutId)
  }, [fetchFragments])

  // 清理缓存函数
  const clearCache = useCallback(() => {
    cache.clear()
  }, [])

  return {
    fragments,
    loading,
    error,
    refetch: fetchFragments,
    totalCount
  }
}