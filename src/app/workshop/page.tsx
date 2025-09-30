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
import { Checkbox } from '@/components/ui/checkbox'
import { 
  Wand2, 
  FileText, 
  Search, 
  Plus, 
  Copy, 
  Download,
  ArrowLeft,
  Lightbulb,
  Settings,
  Loader2,
  CheckCircle,
  LogOut
} from 'lucide-react'
import { toast } from 'sonner'

interface Fragment {
  id: string
  title: string
  content: string
  tags: string[]
  createdAt: string
  updatedAt: string
}

interface PromptTemplate {
  id: string
  name: string
  category: string
  promptContent: string
  style: string
  granularity: string
  isActive: boolean
}

interface AIModel {
  id: string
  name: string
  provider: string
  modelName: string
  apiEndpoint: string
  apiKey: string
  isActive: boolean
}

export default function WorkshopPage() {
  const router = useRouter()
  const { user, loading: authLoading, signOut } = useAuth()
  const [fragments, setFragments] = useState<Fragment[]>([])
  const [promptTemplates, setPromptTemplates] = useState<PromptTemplate[]>([])
  const [aiModels, setAIModels] = useState<AIModel[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedFragments, setSelectedFragments] = useState<string[]>([])
  const [selectedTemplate, setSelectedTemplate] = useState<string>('')
  const [selectedModel, setSelectedModel] = useState<string>('')
  const [customPrompt, setCustomPrompt] = useState('')
  const [generatedOutline, setGeneratedOutline] = useState('')
  const [generating, setGenerating] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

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

  // 检查用户认证
  useEffect(() => {
    if (!authLoading && !user) {
      // 使用setTimeout避免在渲染过程中触发路由跳转
      setTimeout(() => {
        router.push('/login')
      }, 0)
    }
  }, [user, authLoading, router])

  // 获取数据
  useEffect(() => {
    if (user) {
      fetchData()
    }
  }, [user])

  const fetchData = async () => {
    try {
      setLoading(true)
      
      // 获取笔记
      const fragmentsResponse = await fetch('/api/fragments')
      const fragmentsData = await fragmentsResponse.json()
      
      // 获取提示词模板
      const templatesResponse = await fetch('/api/prompt-templates')
      const templatesData = await templatesResponse.json()
      
      // 获取AI模型
      const modelsResponse = await fetch('/api/ai-models')
      const modelsData = await modelsResponse.json()

      if (fragmentsData.success) {
        setFragments(fragmentsData.data?.fragments || [])
      }
      
      if (templatesData.success) {
        setPromptTemplates(templatesData.templates || [])
        // 设置默认模板
        if (templatesData.templates && templatesData.templates.length > 0) {
          setSelectedTemplate(templatesData.templates[0].id)
        }
      }
      
      if (modelsData.success) {
        setAIModels(modelsData.data || [])
        // 设置默认模型
        if (modelsData.data && modelsData.data.length > 0) {
          setSelectedModel(modelsData.data[0].id)
        }
      }
    } catch (error) {
      console.error('获取数据失败:', error)
      toast.error('获取数据失败')
    } finally {
      setLoading(false)
    }
  }

  // 生成大纲
  const handleGenerateOutline = async () => {
    if (selectedFragments.length === 0) {
      toast.error('请至少选择一条笔记')
      return
    }

    if (!selectedTemplate && !customPrompt.trim()) {
      toast.error('请选择提示词模板或输入自定义提示词')
      return
    }

    if (!selectedModel) {
      toast.error('请选择AI模型')
      return
    }

    setGenerating(true)
    try {
      const response = await fetch('/api/generate-outline', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          fragment_ids: selectedFragments,
          prompt_template_id: selectedTemplate || null,
          custom_prompt: customPrompt || null,
          ai_model_id: selectedModel
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '生成大纲失败')
      }

      setGeneratedOutline(data.outline)
      toast.success('大纲生成成功！')
    } catch (error) {
      console.error('生成大纲失败:', error)
      toast.error(error instanceof Error ? error.message : '生成大纲失败')
    } finally {
      setGenerating(false)
    }
  }

  // 复制大纲
  const handleCopyOutline = async () => {
    if (!generatedOutline) return
    
    try {
      await navigator.clipboard.writeText(generatedOutline)
      toast.success('大纲已复制到剪贴板')
    } catch (error) {
      console.error('复制失败:', error)
      toast.error('复制失败')
    }
  }

  // 下载大纲
  const handleDownloadOutline = () => {
    if (!generatedOutline) return
    
    const blob = new Blob([generatedOutline], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `outline-${new Date().toISOString().split('T')[0]}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success('大纲已下载')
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

  // 过滤笔记
  const filteredFragments = fragments.filter(fragment =>
    fragment.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    fragment.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    fragment.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  )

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
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push('/dashboard')}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                返回工作台
              </Button>
              <div className="h-6 w-px bg-gray-300" />
              <h1 className="text-xl font-semibold text-gray-900">AI工作坊</h1>
              <Badge variant="secondary" className="bg-purple-100 text-purple-600">
                <Wand2 className="w-3 h-3 mr-1" />
                大纲生成
              </Badge>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                {user.displayName}
              </span>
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 左侧：笔记选择和配置 */}
          <div className="space-y-6">
            {/* 笔记选择 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="w-5 h-5 mr-2" />
                  选择笔记
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="搜索笔记..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  
                  {loading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin" />
                    </div>
                  ) : filteredFragments.length === 0 ? (
                    <div className="text-center py-8">
                      <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        {searchQuery ? '未找到匹配的笔记' : '暂无笔记'}
                      </h3>
                      <p className="text-gray-600 mb-4">
                        {searchQuery ? '尝试使用其他关键词搜索' : '先去工作台创建一些笔记吧'}
                      </p>
                      <Button onClick={() => router.push('/dashboard')}>
                        <Plus className="w-4 h-4 mr-2" />
                        创建笔记
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {filteredFragments.map((fragment) => (
                        <div
                          key={fragment.id}
                          className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-gray-50"
                        >
                          <Checkbox
                            checked={selectedFragments.includes(fragment.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedFragments(prev => [...prev, fragment.id])
                              } else {
                                setSelectedFragments(prev => prev.filter(id => id !== fragment.id))
                              }
                            }}
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-gray-900 truncate">
                              {fragment.title}
                            </h4>
                            <p className="text-sm text-gray-600 line-clamp-2">
                              {fragment.content}
                            </p>
                            {fragment.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {fragment.tags.map((tag, index) => (
                                  <Badge key={index} variant="outline" className="text-xs">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {selectedFragments.length > 0 && (
                    <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-800">
                        已选择 {selectedFragments.length} 条笔记
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* 生成配置 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Settings className="w-5 h-5 mr-2" />
                  生成配置
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="template" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="template">使用模板</TabsTrigger>
                    <TabsTrigger value="custom">自定义</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="template" className="space-y-4">
                    <div>
                      <Label htmlFor="template">提示词模板</Label>
                      <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                        <SelectTrigger>
                          <SelectValue placeholder="选择提示词模板" />
                        </SelectTrigger>
                        <SelectContent>
                          {promptTemplates.map((template) => (
                            <SelectItem key={template.id} value={template.id}>
                              <div className="flex items-center justify-between w-full">
                                <span>{template.name}</span>
                                <div className="flex items-center space-x-1 ml-2">
                                  <Badge variant="outline" className="text-xs">
                                    {styleLabels[template.style] || template.style}
                                  </Badge>
                                  <Badge variant="outline" className="text-xs">
                                    {granularityLabels[template.granularity] || template.granularity}
                                  </Badge>
                                </div>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {selectedTemplate && (
                        <p className="text-sm text-gray-600 mt-2">
                          {promptTemplates.find(t => t.id === selectedTemplate)?.promptContent.substring(0, 50)}...
                        </p>
                      )}
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="custom" className="space-y-4">
                    <div>
                      <Label htmlFor="custom-prompt">自定义提示词</Label>
                      <Textarea
                        id="custom-prompt"
                        placeholder="输入您的自定义提示词..."
                        value={customPrompt}
                        onChange={(e) => setCustomPrompt(e.target.value)}
                        rows={4}
                      />
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="mt-4">
                  <Label htmlFor="model">AI模型</Label>
                  <Select value={selectedModel} onValueChange={setSelectedModel}>
                    <SelectTrigger>
                      <SelectValue placeholder="选择AI模型" />
                    </SelectTrigger>
                    <SelectContent>
                      {aiModels.map((model) => (
                        <SelectItem key={model.id} value={model.id}>
                          <div className="flex items-center space-x-2">
                            <span>{model.name}</span>
                            <Badge variant="outline" className="text-xs">
                              {model.provider}
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {selectedModel && (
                        <p className="text-sm text-gray-600 mt-2">
                          提供商: {aiModels.find(m => m.id === selectedModel)?.provider}
                        </p>
                      )}
                </div>

                <Button
                  onClick={handleGenerateOutline}
                  disabled={generating || selectedFragments.length === 0}
                  className="w-full mt-6"
                >
                  {generating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      生成中...
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4 mr-2" />
                      生成大纲
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* 右侧：生成结果 */}
          <div>
            <Card className="h-full">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center">
                    <Lightbulb className="w-5 h-5 mr-2" />
                    生成的大纲
                  </CardTitle>
                  {generatedOutline && (
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCopyOutline}
                      >
                        <Copy className="w-4 h-4 mr-2" />
                        复制
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleDownloadOutline}
                      >
                        <Download className="w-4 h-4 mr-2" />
                        下载
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {generating ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-4" />
                    <p className="text-gray-600">AI正在为您生成大纲...</p>
                  </div>
                ) : generatedOutline ? (
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 text-green-600">
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-sm font-medium">生成完成</span>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <pre className="whitespace-pre-wrap text-sm text-gray-900 font-mono">
                        {generatedOutline}
                      </pre>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Wand2 className="w-12 h-12 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      准备生成大纲
                    </h3>
                    <p className="text-gray-600 mb-4">
                      选择笔记和配置，然后点击"生成大纲"开始
                    </p>
                    <div className="text-sm text-gray-500 space-y-1">
                      <p>✓ 选择要整理的笔记</p>
                      <p>✓ 选择提示词模板或输入自定义提示词</p>
                      <p>✓ 选择AI模型</p>
                      <p>✓ 点击生成按钮</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}