'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Search, 
  Plus, 
  Edit3, 
  Trash2, 
  FileText, 
  Image, 
  Mic, 
  Link,
  Filter,
  Calendar,
  Tag,
  LogOut,
  Settings,
  Loader2
} from 'lucide-react'
import { toast } from 'sonner'

interface Fragment {
  id: string
  title: string
  content: string
  type: 'text' | 'image' | 'audio' | 'link'
  tags: string[]
  createdAt: string
  updatedAt: string
}

export default function DashboardPage() {
  const router = useRouter()
  const { user, loading: authLoading, signOut } = useAuth()
  const [fragments, setFragments] = useState<Fragment[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedType, setSelectedType] = useState<string>('all')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [editingFragment, setEditingFragment] = useState<Fragment | null>(null)
  const [deletingFragment, setDeletingFragment] = useState<Fragment | null>(null)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  
  const [newFragment, setNewFragment] = useState({
    title: '',
    content: '',
    type: 'text' as Fragment['type'],
    tags: [] as string[]
  })

  // 检查认证状态
  useEffect(() => {
    if (!authLoading && !user) {
      // 使用setTimeout避免在渲染过程中触发路由跳转
      setTimeout(() => {
        router.push('/login')
      }, 0)
    }
  }, [user, authLoading, router])

  // 获取fragments
  const fetchFragments = async () => {
    if (!user) return
    
    try {
      setLoading(true)
      const response = await fetch('/api/fragments')
      const data = await response.json()
      
      if (data.success) {
        setFragments(data.data?.fragments || [])
      } else {
        toast.error('获取笔记失败')
      }
    } catch (error) {
      console.error('获取fragments错误:', error)
      toast.error('获取笔记时发生错误')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user) {
      fetchFragments()
    }
  }, [user])

  // 创建新fragment
  const handleCreateFragment = async () => {
    if (!newFragment.title.trim() || !newFragment.content.trim()) {
      toast.error('请填写标题和内容')
      return
    }

    try {
      const response = await fetch('/api/fragments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newFragment),
      })

      const data = await response.json()

      if (data.success) {
        toast.success('笔记创建成功')
        setFragments(prev => [data.data, ...prev])
        setNewFragment({
          title: '',
          content: '',
          type: 'text',
          tags: []
        })
        setShowCreateDialog(false)
      } else {
        toast.error(data.error || '创建失败')
      }
    } catch (error) {
      console.error('创建fragment错误:', error)
      toast.error('创建笔记时发生错误')
    }
  }

  // 显示删除确认对话框
  const handleDeleteClick = (fragment: Fragment) => {
    setDeletingFragment(fragment)
    setShowDeleteDialog(true)
  }

  // 确认删除fragment
  const handleConfirmDelete = async () => {
    if (!deletingFragment) return

    try {
      const response = await fetch(`/api/fragments/${deletingFragment.id}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (data.success) {
        toast.success('笔记删除成功')
        setFragments(prev => prev.filter(f => f.id !== deletingFragment.id))
      } else {
        toast.error(data.error || '删除失败')
      }
    } catch (error) {
      console.error('删除fragment错误:', error)
      toast.error('删除笔记时发生错误')
    } finally {
      setShowDeleteDialog(false)
      setDeletingFragment(null)
    }
  }

  // 更新fragment
  const handleUpdateFragment = async () => {
    if (!editingFragment) return

    try {
      const response = await fetch(`/api/fragments/${editingFragment.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: editingFragment.title,
          content: editingFragment.content,
          type: editingFragment.type,
          tags: editingFragment.tags
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast.success('笔记更新成功')
        setFragments(prev => prev.map(f => 
          f.id === editingFragment.id ? data.data : f
        ))
        setEditingFragment(null)
      } else {
        toast.error(data.error || '更新失败')
      }
    } catch (error) {
      console.error('更新fragment错误:', error)
      toast.error('更新笔记时发生错误')
    }
  }

  // 处理登出
  const handleSignOut = async () => {
    try {
      await signOut()
      router.push('/login')
    } catch (error) {
      console.error('登出错误:', error)
      toast.error('登出失败')
    }
  }

  // 过滤fragments
  const filteredFragments = fragments.filter(fragment => {
    const matchesSearch = fragment.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         fragment.content.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = selectedType === 'all' || fragment.type === selectedType
    const matchesTags = selectedTags.length === 0 || 
                       selectedTags.some(tag => fragment.tags.includes(tag))
    
    return matchesSearch && matchesType && matchesTags
  })

  // 获取所有标签
  const allTags = Array.from(new Set(fragments.flatMap(f => f.tags)))

  const getTypeIcon = (type: Fragment['type']) => {
    switch (type) {
      case 'text': return <FileText className="w-4 h-4" />
      case 'image': return <Image className="w-4 h-4" />
      case 'audio': return <Mic className="w-4 h-4" />
      case 'link': return <Link className="w-4 h-4" />
      default: return <FileText className="w-4 h-4" />
    }
  }

  const getTypeBadgeColor = (type: Fragment['type']) => {
    switch (type) {
      case 'text': return 'bg-blue-100 text-blue-800'
      case 'image': return 'bg-green-100 text-green-800'
      case 'audio': return 'bg-purple-100 text-purple-800'
      case 'link': return 'bg-orange-100 text-orange-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">思维组件化工作台</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                欢迎，{user.displayName}
              </span>
              <Button
                onClick={() => router.push('/workshop')}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Edit3 className="w-4 h-4 mr-2" />
                开始写作
              </Button>
              {user.role === 'admin' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push('/admin')}
                >
                  <Settings className="w-4 h-4 mr-2" />
                  管理后台
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={handleSignOut}
              >
                <LogOut className="w-4 h-4 mr-2" />
                登出
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 搜索和过滤 */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="搜索笔记..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="选择类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">所有类型</SelectItem>
                <SelectItem value="text">文本</SelectItem>
                <SelectItem value="image">图片</SelectItem>
                <SelectItem value="audio">音频</SelectItem>
                <SelectItem value="link">链接</SelectItem>
              </SelectContent>
            </Select>
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  新建笔记
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>创建新笔记</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="title">标题</Label>
                    <Input
                      id="title"
                      value={newFragment.title}
                      onChange={(e) => setNewFragment(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="输入笔记标题"
                    />
                  </div>
                  <div>
                    <Label htmlFor="type">类型</Label>
                    <Select 
                      value={newFragment.type} 
                      onValueChange={(value: Fragment['type']) => 
                        setNewFragment(prev => ({ ...prev, type: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="text">文本</SelectItem>
                        <SelectItem value="image">图片</SelectItem>
                        <SelectItem value="audio">音频</SelectItem>
                        <SelectItem value="link">链接</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="content">内容</Label>
                    <Textarea
                      id="content"
                      value={newFragment.content}
                      onChange={(e) => setNewFragment(prev => ({ ...prev, content: e.target.value }))}
                      placeholder="输入笔记内容"
                      rows={6}
                    />
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                      取消
                    </Button>
                    <Button onClick={handleCreateFragment}>
                      创建
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* 笔记列表 */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFragments.map((fragment) => (
              <Card key={fragment.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2">
                      {getTypeIcon(fragment.type)}
                      <CardTitle className="text-lg truncate">{fragment.title}</CardTitle>
                    </div>
                    <div className="flex space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingFragment(fragment)}
                      >
                        <Edit3 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteClick(fragment)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 text-sm mb-3 line-clamp-3">
                    {fragment.content}
                  </p>
                  <div className="flex items-center justify-between">
                    <Badge className={getTypeBadgeColor(fragment.type)}>
                      {fragment.type}
                    </Badge>
                    <span className="text-xs text-gray-400">
                      {new Date(fragment.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  {fragment.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {fragment.tags.map((tag, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {filteredFragments.length === 0 && !loading && (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">暂无笔记</h3>
            <p className="text-gray-600 mb-4">开始创建你的第一个思维组件吧</p>
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              新建笔记
            </Button>
          </div>
        )}
      </div>

      {/* 编辑对话框 */}
      {editingFragment && (
        <Dialog open={!!editingFragment} onOpenChange={() => setEditingFragment(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>编辑笔记</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-title">标题</Label>
                <Input
                  id="edit-title"
                  value={editingFragment.title}
                  onChange={(e) => setEditingFragment(prev => 
                    prev ? { ...prev, title: e.target.value } : null
                  )}
                />
              </div>
              <div>
                <Label htmlFor="edit-type">类型</Label>
                <Select 
                  value={editingFragment.type} 
                  onValueChange={(value: Fragment['type']) => 
                    setEditingFragment(prev => 
                      prev ? { ...prev, type: value } : null
                    )
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">文本</SelectItem>
                    <SelectItem value="image">图片</SelectItem>
                    <SelectItem value="audio">音频</SelectItem>
                    <SelectItem value="link">链接</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-content">内容</Label>
                <Textarea
                  id="edit-content"
                  value={editingFragment.content}
                  onChange={(e) => setEditingFragment(prev => 
                    prev ? { ...prev, content: e.target.value } : null
                  )}
                  rows={6}
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setEditingFragment(null)}>
                  取消
                </Button>
                <Button onClick={handleUpdateFragment}>
                  保存
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* 删除确认对话框 */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认删除笔记</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-gray-600">
              确定要删除笔记 <span className="font-semibold">{deletingFragment?.title}</span> 吗？
            </p>
            <p className="text-xs text-red-500 mt-2">
              此操作不可撤销，删除后该笔记将无法恢复。
            </p>
          </div>
          <div className="flex justify-end space-x-2">
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
            >
              取消
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
            >
              确认删除
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}