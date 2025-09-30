'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Activity, 
  Clock, 
  Database, 
  Wifi, 
  AlertCircle,
  CheckCircle 
} from 'lucide-react'

interface PerformanceMonitorProps {
  loading: boolean
  totalCount: number
  error?: string | null
  className?: string
}

export function PerformanceMonitor({ 
  loading, 
  totalCount, 
  error, 
  className = '' 
}: PerformanceMonitorProps) {
  const [loadTime, setLoadTime] = useState<number>(0)
  const [startTime, setStartTime] = useState<number>(0)

  useEffect(() => {
    if (loading && startTime === 0) {
      setStartTime(Date.now())
    } else if (!loading && startTime > 0) {
      setLoadTime(Date.now() - startTime)
      setStartTime(0)
    }
  }, [loading, startTime])

  const getStatusColor = () => {
    if (error) return 'destructive'
    if (loading) return 'secondary'
    return 'default'
  }

  const getStatusIcon = () => {
    if (error) return <AlertCircle className="h-4 w-4" />
    if (loading) return <Activity className="h-4 w-4 animate-pulse" />
    return <CheckCircle className="h-4 w-4" />
  }

  const getStatusText = () => {
    if (error) return '加载失败'
    if (loading) return '加载中...'
    return '加载完成'
  }

  return (
    <Card className={`w-full ${className}`}>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Database className="h-4 w-4" />
          数据库性能监控
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* 状态指示器 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <span className="text-sm">{getStatusText()}</span>
          </div>
          <Badge variant={getStatusColor()}>
            {loading ? '连接中' : error ? '错误' : '正常'}
          </Badge>
        </div>

        {/* 加载进度 */}
        {loading && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>加载进度</span>
              <span>{Math.floor((Date.now() - startTime) / 100)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${Math.min((Date.now() - startTime) / 20, 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* 统计信息 */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Clock className="h-3 w-3 text-muted-foreground" />
            <span className="text-muted-foreground">加载时间:</span>
            <span className="font-medium">
              {loadTime > 0 ? `${loadTime}ms` : '-'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Database className="h-3 w-3 text-muted-foreground" />
            <span className="text-muted-foreground">记录数:</span>
            <span className="font-medium">{totalCount}</span>
          </div>
        </div>

        {/* 网络状态 */}
        <div className="flex items-center gap-2 text-sm">
          <Wifi className="h-3 w-3 text-muted-foreground" />
          <span className="text-muted-foreground">网络状态:</span>
          <Badge variant="outline" className="text-xs">
            {navigator.onLine ? '在线' : '离线'}
          </Badge>
        </div>

        {/* 错误信息 */}
        {error && (
          <div className="p-2 bg-destructive/10 border border-destructive/20 rounded text-sm text-destructive">
            {error}
          </div>
        )}

        {/* 性能提示 */}
        {!loading && !error && loadTime > 2000 && (
          <div className="p-2 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800">
            加载时间较长，建议检查网络连接或数据库性能
          </div>
        )}
      </CardContent>
    </Card>
  )
}