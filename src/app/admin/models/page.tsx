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
  Cpu, 
  Search,
  Filter,
  LogOut,
  Zap,
  DollarSign,
  FileText,
  ArrowLeft,
  Loader2,
  TestTube
} from 'lucide-react'
import { toast } from 'sonner'

interface AIModel {
  id: string
  name: string
  description: string
  provider: string
  modelId: string
  apiEndpoint: string
  apiKey: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export default function ModelsManagePage() {
  const router = useRouter()
  const { user, loading: authLoading, signOut } = useAuth()
  const [models, setModels] = useState<AIModel[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedProvider, setSelectedProvider] = useState<string>('all')
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [editingModel, setEditingModel] = useState<AIModel | null>(null)
  const [testingModel, setTestingModel] = useState<string | null>(null)
  const [testResult, setTestResult] = useState<string>('')
  const [deletingModel, setDeletingModel] = useState<AIModel | null>(null)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  
  const [newModel, setNewModel] = useState({
    name: '',
    description: '',
    provider: 'openai',
    modelId: '',
    apiEndpoint: '',
    apiKey: '',
    isActive: true
  })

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

  // 获取模型列表
  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchModels()
    }
  }, [user])

  const fetchModels = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/ai-models')
      const data = await response.json()
      
      if (data.success) {
        setModels(data.data || [])
      } else {
        toast.error('获取模型列表失败')
      }
    } catch (error) {
      console.error('获取模型列表错误:', error)
      toast.error('获取模型列表时发生错误')
    } finally {
      setLoading(false)
    }
  }

  // 创建模型
  const handleCreateModel = async () => {
    if (!newModel.name.trim() || !newModel.modelId.trim()) {
      toast.error('请填写模型名称和模型ID')
      return
    }

    try {
      const response = await fetch('/api/ai-models', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newModel),
      })

      const data = await response.json()

      if (data.success) {
        toast.success('模型创建成功')
        setModels(prev => [data.model, ...prev])
        setNewModel({
          name: '',
          description: '',
          provider: 'openai',
          modelId: '',
          apiEndpoint: '',
          apiKey: '',
          isActive: true
        })
        setShowCreateDialog(false)
      } else {
        toast.error(data.error || '创建模型失败')
      }
    } catch (error) {
      console.error('创建模型错误:', error)
      toast.error('创建模型时发生错误')
    }
  }

  // 更新模型
  const handleUpdateModel = async (model: AIModel) => {
    try {
      const response = await fetch(`/api/ai-models/${model.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(model),
      })

      const data = await response.json()

      if (data.success) {
        toast.success('模型更新成功')
        setModels(prev => prev.map(m => m.id === model.id ? data.data : m))
        setEditingModel(null)
      } else {
        toast.error(data.error || '更新模型失败')
      }
    } catch (error) {
      console.error('更新模型错误:', error)
      toast.error('更新模型时发生错误')
    }
  }

  // 显示删除确认对话框
  const handleDeleteClick = (model: AIModel) => {
    setDeletingModel(model)
    setShowDeleteDialog(true)
  }

  // 确认删除模型
  const handleConfirmDelete = async () => {
    if (!deletingModel) return

    try {
      const response = await fetch(`/api/ai-models/${deletingModel.id}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (data.success) {
        toast.success('模型删除成功')
        setModels(prev => prev.filter(m => m.id !== deletingModel.id))
      } else {
        toast.error(data.error || '删除模型失败')
      }
    } catch (error) {
      console.error('删除模型错误:', error)
      toast.error('删除模型时发生错误')
    } finally {
      setShowDeleteDialog(false)
      setDeletingModel(null)
    }
  }

  // 切换模型状态
  const handleToggleModelStatus = async (model: AIModel) => {
    const updatedModel = { ...model, isActive: !model.isActive }
    await handleUpdateModel(updatedModel)
  }

  // 测试模型
  const handleTestModel = async (model: AIModel) => {
    setTestingModel(model.id)
    setTestResult('')
    
    try {
      const response = await fetch('/api/ai-models/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          modelId: model.id,
          testMessage: '你好，这是一个测试消息。请简短回复确认你能正常工作。'
        }),
      })

      const data = await response.json()

      if (data.success) {
        setTestResult(data.response)
        toast.success('模型测试成功')
      } else {
        setTestResult(`测试失败: ${data.error}`)
        toast.error('模型测试失败')
      }
    } catch (error) {
      console.error('测试模型错误:', error)
      setTestResult('测试失败: 网络错误')
      toast.error('测试模型时发生错误')
    } finally {
      setTestingModel(null)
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

  // 过滤模型
  const filteredModels = models.filter(model => {
    const matchesSearch = model.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         model.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         model.modelId.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesProvider = selectedProvider === 'all' || model.provider === selectedProvider
    return matchesSearch && matchesProvider
  })

  // 获取提供商列表
  const providers = Array.from(new Set(models.map(model => model.provider)))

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
              <h1 className="text-xl font-semibold text-gray-900">AI模型管理</h1>
              <Badge variant="secondary" className="bg-blue-100 text-blue-600">
                <Cpu className="w-3 h-3 mr-1" />
                {models.length} 个模型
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
                placeholder="搜索模型..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 w-full sm:w-64"
              />
            </div>
            <Select value={selectedProvider} onValueChange={setSelectedProvider}>
              <SelectTrigger className="w-full sm:w-48">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="筛选提供商" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">所有提供商</SelectItem>
                {providers.map((provider) => (
                  <SelectItem key={provider} value={provider}>
                    {provider}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                添加模型
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>添加新模型</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">模型名称</Label>
                  <Input
                    id="name"
                    value={newModel.name}
                    onChange={(e) => setNewModel(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="输入模型名称"
                  />
                </div>
                <div>
                  <Label htmlFor="description">描述</Label>
                  <Textarea
                    id="description"
                    value={newModel.description}
                    onChange={(e) => setNewModel(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="输入模型描述"
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="provider">提供商</Label>
                  <Select
                    value={newModel.provider}
                    onValueChange={(value) => setNewModel(prev => ({ ...prev, provider: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="openai">OpenAI</SelectItem>
                      <SelectItem value="anthropic">Anthropic</SelectItem>
                      <SelectItem value="google">Google</SelectItem>
                      <SelectItem value="cohere">Cohere</SelectItem>
                      <SelectItem value="other">其他</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="modelId">模型ID</Label>
                  <Input
                    id="modelId"
                    value={newModel.modelId}
                    onChange={(e) => setNewModel(prev => ({ ...prev, modelId: e.target.value }))}
                    placeholder="例如: gpt-4, claude-3-opus"
                  />
                </div>
                <div>
                  <Label htmlFor="apiEndpoint">API端点</Label>
                  <Input
                    id="apiEndpoint"
                    value={newModel.apiEndpoint}
                    onChange={(e) => setNewModel(prev => ({ ...prev, apiEndpoint: e.target.value }))}
                    placeholder="例如: https://api.openai.com/v1/chat/completions"
                  />
                </div>
                <div>
                  <Label htmlFor="apiKey">API密钥</Label>
                  <Input
                    id="apiKey"
                    type="password"
                    value={newModel.apiKey}
                    onChange={(e) => setNewModel(prev => ({ ...prev, apiKey: e.target.value }))}
                    placeholder="输入API密钥"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={newModel.isActive}
                    onCheckedChange={(checked) => setNewModel(prev => ({ ...prev, isActive: checked }))}
                  />
                  <Label>启用模型</Label>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                    取消
                  </Button>
                  <Button onClick={handleCreateModel}>
                    创建
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* 模型列表 */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        ) : filteredModels.length === 0 ? (
          <div className="text-center py-12">
            <Cpu className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchQuery || selectedProvider !== 'all' ? '未找到匹配的模型' : '暂无模型'}
            </h3>
            <p className="text-gray-600 mb-4">
              {searchQuery || selectedProvider !== 'all' ? '尝试调整搜索条件' : '添加第一个AI模型开始使用'}
            </p>
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              添加模型
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredModels.map((model) => (
              <Card key={model.id} className="relative">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      {editingModel?.id === model.id ? (
                        <Input
                          value={editingModel.name}
                          onChange={(e) => setEditingModel(prev => prev ? { ...prev, name: e.target.value } : null)}
                          className="font-semibold"
                        />
                      ) : (
                        <CardTitle className="text-lg">{model.name}</CardTitle>
                      )}
                      <div className="flex items-center space-x-2 mt-2">
                        <Badge variant="outline" className="text-xs">
                          {model.provider}
                        </Badge>
                        <Badge
                          variant={model.isActive ? "default" : "secondary"}
                          className={model.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}
                        >
                          {model.isActive ? "启用" : "禁用"}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex space-x-1">
                      {editingModel?.id === model.id ? (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleUpdateModel(editingModel)}
                          >
                            <Save className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingModel(null)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleTestModel(model)}
                            disabled={testingModel === model.id}
                            title="测试模型"
                          >
                            {testingModel === model.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <TestTube className="w-4 h-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingModel(model)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteClick(model)}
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
                    {editingModel?.id === model.id ? (
                      <>
                        <div>
                          <Label className="text-xs text-gray-500">描述</Label>
                          <Textarea
                            value={editingModel.description}
                            onChange={(e) => setEditingModel(prev => prev ? { ...prev, description: e.target.value } : null)}
                            rows={2}
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">提供商</Label>
                          <Select
                            value={editingModel.provider}
                            onValueChange={(value) => setEditingModel(prev => prev ? { ...prev, provider: value } : null)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="openai">OpenAI</SelectItem>
                              <SelectItem value="anthropic">Anthropic</SelectItem>
                              <SelectItem value="google">Google</SelectItem>
                              <SelectItem value="cohere">Cohere</SelectItem>
                              <SelectItem value="other">其他</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">模型ID</Label>
                          <Input
                            value={editingModel.modelId}
                            onChange={(e) => setEditingModel(prev => prev ? { ...prev, modelId: e.target.value } : null)}
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">API端点</Label>
                          <Input
                            value={editingModel.apiEndpoint}
                            onChange={(e) => setEditingModel(prev => prev ? { ...prev, apiEndpoint: e.target.value } : null)}
                            placeholder="例如: https://api.openai.com/v1/chat/completions"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">API密钥</Label>
                          <Input
                            type="password"
                            value={editingModel.apiKey}
                            onChange={(e) => setEditingModel(prev => prev ? { ...prev, apiKey: e.target.value } : null)}
                            placeholder="输入API密钥"
                          />
                        </div>
                        <div className="flex items-center space-x-2">
                          <Switch
                            checked={editingModel.isActive}
                            onCheckedChange={(checked) => setEditingModel(prev => prev ? { ...prev, isActive: checked } : null)}
                          />
                          <Label className="text-sm">启用模型</Label>
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <p className="text-sm text-gray-600">{model.description}</p>
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">模型ID</Label>
                          <p className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                            {model.modelId}
                          </p>
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">API端点</Label>
                          <p className="text-sm font-mono bg-gray-100 px-2 py-1 rounded break-all">
                            {model.apiEndpoint}
                          </p>
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">API密钥</Label>
                          <p className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                            {model.apiKey ? '••••••••••••••••' : '未设置'}
                          </p>
                        </div>
                        <div className="flex items-center justify-between">
                          <Label className="text-sm">状态</Label>
                          <Switch
                            checked={model.isActive}
                            onCheckedChange={() => handleToggleModelStatus(model)}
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
            <DialogTitle>确认删除模型</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-gray-600">
              确定要删除模型 <span className="font-semibold">{deletingModel?.name}</span> 吗？
            </p>
            <p className="text-xs text-red-500 mt-2">
              此操作不可撤销，删除后该模型将无法恢复。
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