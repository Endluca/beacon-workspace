'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import {
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  FileText, 
  Search,
  Filter,
  LogOut,
  ArrowLeft,
  Loader2
} from 'lucide-react'
import { toast } from 'sonner'

interface PromptTemplate {
  id: string
  name: string
  content: string
  style: string
  granularity: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export default function PromptsManagePage() {
  const router = useRouter()
  const { user, loading: authLoading, signOut } = useAuth()
  const [templates, setTemplates] = useState<PromptTemplate[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStyle, setSelectedStyle] = useState<string>('all')
  const [selectedGranularity, setSelectedGranularity] = useState<string>('all')
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<PromptTemplate | null>(null)
  const [deletingTemplate, setDeletingTemplate] = useState<PromptTemplate | null>(null)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    content: '',
    style: 'structured',
    granularity: 'detailed',
    isActive: true
  })

  // 标签中文映射
  const styleLabels: { [key: string]: string } = {
    'structured': '结构化',
    'conversational': '对话式',
    'creative': '创意式',
    'analytical': '分析式',
    'concise': '简洁式',
    'detailed': '详细式'
  }

  const granularityLabels: { [key: string]: string } = {
    'overview': '概览',
    'detailed': '详细',
    'comprehensive': '全面'
  }

  // 检查管理员权限
  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        setTimeout(() => {
          router.push('/login')
        }, 0)
        return
      }
      
      if (user.role !== 'admin') {
        toast.error('您没有管理员权限')
        setTimeout(() => {
          router.push('/dashboard')
        }, 0)
        return
      }
    }
  }, [user, authLoading, router])

  // 获取模板列表
  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchTemplates()
    }
  }, [user])

  const fetchTemplates = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/prompt-templates')
      const data = await response.json()
      
      if (data.success) {
        setTemplates(data.templates || [])
      } else {
        toast.error('获取模板列表失败')
      }
    } catch (error) {
      console.error('获取模板列表错误:', error)
      toast.error('获取模板列表时发生错误')
    } finally {
      setLoading(false)
    }
  }

  // 创建模板
  const handleCreateTemplate = async () => {
    if (!newTemplate.name.trim() || !newTemplate.content.trim()) {
      toast.error('请填写模板名称和提示词内容')
      return
    }

    try {
      const response = await fetch('/api/prompt-templates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...newTemplate,
          promptContent: newTemplate.content
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast.success('模板创建成功')
        setTemplates(prev => [data.template, ...prev])
        setNewTemplate({
          name: '',
          content: '',
          style: 'structured',
          granularity: 'overview',
          isActive: true
        })
        setShowCreateDialog(false)
      } else {
        toast.error(data.error || '创建模板失败')
      }
    } catch (error) {
      console.error('创建模板错误:', error)
      toast.error('创建模板时发生错误')
    }
  }

  // 更新模板
  const handleUpdateTemplate = async (template: PromptTemplate) => {
    try {
      const response = await fetch(`/api/prompt-templates/${template.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(template),
      })

      const data = await response.json()

      if (data.success) {
        toast.success('模板更新成功')
        setTemplates(prev => prev.map(t => t.id === template.id ? data.data : t))
        setEditingTemplate(null)
      } else {
        toast.error(data.error || '更新模板失败')
      }
    } catch (error) {
      console.error('更新模板错误:', error)
      toast.error('更新模板时发生错误')
    }
  }

  // 显示删除确认对话框
  const handleDeleteClick = (template: PromptTemplate) => {
    setDeletingTemplate(template)
    setShowDeleteDialog(true)
  }

  // 确认删除模板
  const handleConfirmDelete = async () => {
    if (!deletingTemplate) return

    try {
      const response = await fetch(`/api/prompt-templates/${deletingTemplate.id}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (data.success) {
        toast.success('模板删除成功')
        setTemplates(prev => prev.filter(t => t.id !== deletingTemplate.id))
      } else {
        toast.error(data.error || '删除模板失败')
      }
    } catch (error) {
      console.error('删除模板错误:', error)
      toast.error('删除模板时发生错误')
    } finally {
      setShowDeleteDialog(false)
      setDeletingTemplate(null)
    }
  }

  // 切换模板状态
  const handleToggleTemplateStatus = async (template: PromptTemplate) => {
    const updatedTemplate = { ...template, isActive: !template.isActive }
    await handleUpdateTemplate(updatedTemplate)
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

  // 过滤模板
  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.content.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStyle = selectedStyle === 'all' || template.style === selectedStyle
    const matchesGranularity = selectedGranularity === 'all' || template.granularity === selectedGranularity
    return matchesSearch && matchesStyle && matchesGranularity
  })

  // 获取样式列表
  const styles = Array.from(new Set(templates.map(template => template.style)))
  const granularities = Array.from(new Set(templates.map(template => template.granularity)))

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    )
  }

  if (user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">访问被拒绝</h2>
          <p className="text-gray-600 mb-4">您没有管理员权限</p>
          <Button onClick={() => router.push('/dashboard')}>
            返回工作台
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push('/admin')}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                返回管理后台
              </Button>
              <div className="h-6 w-px bg-gray-300" />
              <h1 className="text-xl font-semibold text-gray-900">提示词模板管理</h1>
              <Badge variant="secondary" className="bg-blue-100 text-blue-600">
                <FileText className="w-3 h-3 mr-1" />
                {templates.length} 个模板
              </Badge>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                {user.displayName}
              </span>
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
        {/* 操作栏 */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4 flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="搜索模板..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 w-full sm:w-64"
              />
            </div>
            <Select value={selectedStyle} onValueChange={setSelectedStyle}>
              <SelectTrigger className="w-full sm:w-48">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="筛选样式" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">所有样式</SelectItem>
                {styles.map((style) => (
                  <SelectItem key={style} value={style}>
                    {style}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedGranularity} onValueChange={setSelectedGranularity}>
              <SelectTrigger className="w-full sm:w-48">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="筛选粒度" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">所有粒度</SelectItem>
                {granularities.map((granularity) => (
                  <SelectItem key={granularity} value={granularity}>
                    {granularity}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                添加模板
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>添加新模板</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">模板名称</Label>
                  <Input
                    id="name"
                    value={newTemplate.name}
                    onChange={(e) => setNewTemplate(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="输入模板名称"
                  />
                </div>
                <div>
                  <Label htmlFor="content">提示词内容</Label>
                  <Textarea
                    id="content"
                    value={newTemplate.content}
                    onChange={(e) => setNewTemplate(prev => ({ ...prev, content: e.target.value }))}
                    placeholder="输入提示词内容"
                    rows={8}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="style">样式</Label>
                    <Select
                      value={newTemplate.style}
                      onValueChange={(value) => setNewTemplate(prev => ({ ...prev, style: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="structured">结构化</SelectItem>
                        <SelectItem value="conversational">对话式</SelectItem>
                        <SelectItem value="creative">创意式</SelectItem>
                        <SelectItem value="analytical">分析式</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="granularity">粒度</Label>
                    <Select
                      value={newTemplate.granularity}
                      onValueChange={(value) => setNewTemplate(prev => ({ ...prev, granularity: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="overview">概览</SelectItem>
                        <SelectItem value="detailed">详细</SelectItem>
                        <SelectItem value="comprehensive">全面</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={newTemplate.isActive}
                    onCheckedChange={(checked) => setNewTemplate(prev => ({ ...prev, isActive: checked }))}
                  />
                  <Label>启用模板</Label>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                    取消
                  </Button>
                  <Button onClick={handleCreateTemplate}>
                    创建
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* 模板列表 */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        ) : filteredTemplates.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchQuery || selectedStyle !== 'all' || selectedGranularity !== 'all' ? '未找到匹配的模板' : '暂无模板'}
            </h3>
            <p className="text-gray-600 mb-4">
              {searchQuery || selectedStyle !== 'all' || selectedGranularity !== 'all' ? '尝试调整搜索条件' : '添加第一个提示词模板开始使用'}
            </p>
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              添加模板
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredTemplates.map((template) => (
              <Card key={template.id} className="relative">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      {editingTemplate?.id === template.id ? (
                        <Input
                          value={editingTemplate.name}
                          onChange={(e) => setEditingTemplate(prev => prev ? { ...prev, name: e.target.value } : null)}
                          className="font-semibold"
                        />
                      ) : (
                        <CardTitle className="text-lg">{template.name}</CardTitle>
                      )}
                      <div className="flex items-center space-x-2 mt-2">
                        <Badge variant="outline" className="text-xs">
                          {styleLabels[template.style] || template.style}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {granularityLabels[template.granularity] || template.granularity}
                        </Badge>
                        <Badge
                          variant={template.isActive ? "default" : "secondary"}
                          className={template.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}
                        >
                          {template.isActive ? "启用" : "禁用"}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex space-x-1">
                      {editingTemplate?.id === template.id ? (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleUpdateTemplate(editingTemplate)}
                          >
                            <Save className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingTemplate(null)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingTemplate(template)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteClick(template)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {editingTemplate?.id === template.id ? (
                      <>
                        <div>
                          <Label className="text-xs text-gray-500">提示词内容</Label>
                          <Textarea
                            value={editingTemplate.content}
                            onChange={(e) => setEditingTemplate(prev => prev ? { ...prev, content: e.target.value } : null)}
                            rows={6}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-xs text-gray-500">样式</Label>
                            <Select
                              value={editingTemplate.style}
                              onValueChange={(value) => setEditingTemplate(prev => prev ? { ...prev, style: value } : null)}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="structured">结构化</SelectItem>
                                <SelectItem value="conversational">对话式</SelectItem>
                                <SelectItem value="creative">创意式</SelectItem>
                                <SelectItem value="analytical">分析式</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label className="text-xs text-gray-500">粒度</Label>
                            <Select
                              value={editingTemplate.granularity}
                              onValueChange={(value) => setEditingTemplate(prev => prev ? { ...prev, granularity: value } : null)}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="overview">概览</SelectItem>
                                <SelectItem value="detailed">详细</SelectItem>
                                <SelectItem value="comprehensive">全面</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Switch
                            checked={editingTemplate.isActive}
                            onCheckedChange={(checked) => setEditingTemplate(prev => prev ? { ...prev, isActive: checked } : null)}
                          />
                          <Label className="text-sm">启用模板</Label>
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <Label className="text-xs text-gray-500">提示词内容</Label>
                          <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md max-h-32 overflow-y-auto">
                            {template.content}
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <Label className="text-sm">状态</Label>
                          <Switch
                            checked={template.isActive}
                            onCheckedChange={() => handleToggleTemplateStatus(template)}
                          />
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* 删除确认对话框 */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认删除模板</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-gray-600">
              确定要删除模板 <span className="font-semibold">{deletingTemplate?.name}</span> 吗？
            </p>
            <p className="text-xs text-red-500 mt-2">
              此操作不可撤销，删除后该模板将无法恢复。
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