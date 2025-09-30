'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Plus,
  Copy,
  Trash2,
  Calendar,
  Mail,
  CheckCircle,
  XCircle,
  Settings,
  FileText,
  Brain,
  Users,
  LogOut,
  Loader2,
  Edit,
  Save,
  X,
  Cpu,
  Search,
  Filter,
  TestTube
} from 'lucide-react'
import { toast } from 'sonner'

interface Invitation {
  id: string
  code: string
  email: string
  note: string
  role: 'user' | 'admin'
  isUsed: boolean
  usedBy: string | null
  usedAt: string | null
  createdAt: string
  expiresAt: string
}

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

interface Account {
  id: string
  userId: string
  email: string
  displayName: string
  role: 'user' | 'admin'
  avatarUrl: string | null
  createdAt: string
  updatedAt: string
}

export default function AdminPage() {
  const router = useRouter()
  const { user, loading: authLoading, signOut } = useAuth()
  
  // 标签页状态
  const [activeTab, setActiveTab] = useState('invitations')
  
  // 邀请管理状态
  const [invitations, setInvitations] = useState<Invitation[]>([])
  const [invitationsLoading, setInvitationsLoading] = useState(true)
  const [showCreateInvitationDialog, setShowCreateInvitationDialog] = useState(false)
  const [showDeleteInvitationDialog, setShowDeleteInvitationDialog] = useState(false)
  const [deletingInvitation, setDeletingInvitation] = useState<Invitation | null>(null)
  const [newInvitation, setNewInvitation] = useState({
    email: '',
    note: '',
    role: 'user' as 'user' | 'admin'
  })
  
  // AI模型管理状态
  const [models, setModels] = useState<AIModel[]>([])
  const [modelsLoading, setModelsLoading] = useState(true)
  const [modelSearchQuery, setModelSearchQuery] = useState('')
  const [selectedProvider, setSelectedProvider] = useState<string>('all')
  const [showCreateModelDialog, setShowCreateModelDialog] = useState(false)
  const [showDeleteModelDialog, setShowDeleteModelDialog] = useState(false)
  const [deletingModel, setDeletingModel] = useState<AIModel | null>(null)
  const [editingModel, setEditingModel] = useState<AIModel | null>(null)
  const [testingModel, setTestingModel] = useState<string | null>(null)
  const [newModel, setNewModel] = useState({
    name: '',
    description: '',
    provider: 'openai',
    modelId: '',
    apiEndpoint: '',
    apiKey: '',
    isActive: true
  })
  
  // 提示词管理状态
  const [templates, setTemplates] = useState<PromptTemplate[]>([])
  const [templatesLoading, setTemplatesLoading] = useState(true)
  const [templateSearchQuery, setTemplateSearchQuery] = useState('')
  const [selectedStyle, setSelectedStyle] = useState<string>('all')
  const [selectedGranularity, setSelectedGranularity] = useState<string>('all')
  const [showCreateTemplateDialog, setShowCreateTemplateDialog] = useState(false)
  const [showDeleteTemplateDialog, setShowDeleteTemplateDialog] = useState(false)
  const [deletingTemplate, setDeletingTemplate] = useState<PromptTemplate | null>(null)
  const [editingTemplate, setEditingTemplate] = useState<PromptTemplate | null>(null)
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    content: '',
    style: 'structured',
    granularity: 'detailed',
    isActive: true
  })

  // 账号管理状态
  const [accounts, setAccounts] = useState<Account[]>([])
  const [accountsLoading, setAccountsLoading] = useState(true)
  const [accountSearchQuery, setAccountSearchQuery] = useState('')
  const [selectedRole, setSelectedRole] = useState<string>('all')
  const [showCreateAccountDialog, setShowCreateAccountDialog] = useState(false)
  const [showDeleteAccountDialog, setShowDeleteAccountDialog] = useState(false)
  const [showEditAccountDialog, setShowEditAccountDialog] = useState(false)
  const [deletingAccount, setDeletingAccount] = useState<Account | null>(null)
  const [editingAccount, setEditingAccount] = useState<Account | null>(null)
  const [newAccount, setNewAccount] = useState({
    email: '',
    displayName: '',
    role: 'user' as 'user' | 'admin',
    password: ''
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

  // 获取邀请列表
  const fetchInvitations = async () => {
    if (!user || user.role !== 'admin') return

    try {
      setInvitationsLoading(true)
      const response = await fetch('/api/admin/invitations')
      const data = await response.json()
      
      if (data.success) {
        setInvitations(data.invitations || [])
      } else {
        toast.error('获取邀请列表失败')
      }
    } catch (error) {
      console.error('获取邀请列表错误:', error)
      toast.error('获取邀请列表时发生错误')
    } finally {
      setInvitationsLoading(false)
    }
  }

  // 获取AI模型列表
  const fetchModels = async () => {
    if (!user || user.role !== 'admin') return

    try {
      setModelsLoading(true)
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
      setModelsLoading(false)
    }
  }

  // 获取提示词模板列表
  const fetchTemplates = async () => {
    if (!user || user.role !== 'admin') return

    try {
      setTemplatesLoading(true)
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
      setTemplatesLoading(false)
    }
  }

  // 获取账号列表
  const fetchAccounts = async () => {
    if (!user || user.role !== 'admin') return

    try {
      setAccountsLoading(true)
      const response = await fetch('/api/admin/accounts', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      const data = await response.json()
      
      if (data.success) {
        setAccounts(data.accounts || [])
      } else {
        toast.error('获取账号列表失败')
      }
    } catch (error) {
      console.error('获取账号列表错误:', error)
      toast.error('获取账号列表时发生错误')
    } finally {
      setAccountsLoading(false)
    }
  }

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchInvitations()
      fetchModels()
      fetchTemplates()
      fetchAccounts()
    }
  }, [user])

  // 邀请管理操作
  const handleCreateInvitation = async () => {
    if (!newInvitation.email.trim()) {
      toast.error('请输入邮箱地址')
      return
    }

    // 添加调试日志
    console.log('前端发送的邀请数据:', newInvitation)

    try {
      const response = await fetch('/api/admin/invitations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newInvitation),
      })

      const data = await response.json()

      if (data.success) {
        toast.success('邀请创建成功')
        setInvitations(prev => [data.invitation, ...prev])
        setNewInvitation({ email: '', note: '', role: 'user' as 'user' | 'admin' })
        setShowCreateInvitationDialog(false)
      } else {
        toast.error(data.error || '创建邀请失败')
      }
    } catch (error) {
      console.error('创建邀请错误:', error)
      toast.error('创建邀请时发生错误')
    }
  }

  // 显示删除确认对话框
  const handleDeleteInvitationClick = (invitation: Invitation) => {
    setDeletingInvitation(invitation)
    setShowDeleteInvitationDialog(true)
  }

  // 确认删除邀请
  const handleConfirmDeleteInvitation = async () => {
    if (!deletingInvitation) return

    try {
      const response = await fetch(`/api/admin/invitations/${deletingInvitation.id}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (data.success) {
        toast.success('邀请删除成功')
        setInvitations(prev => prev.filter(inv => inv.id !== deletingInvitation.id))
      } else {
        toast.error(data.error || '删除邀请失败')
      }
    } catch (error) {
      console.error('删除邀请错误:', error)
      toast.error('删除邀请时发生错误')
    } finally {
      setShowDeleteInvitationDialog(false)
      setDeletingInvitation(null)
    }
  }

  const handleCopyInvitationCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      toast.success('邀请码已复制到剪贴板')
    } catch (error) {
      console.error('复制失败:', error)
      toast.error('复制失败')
    }
  }

  // 账号管理操作
  const handleCreateAccount = async () => {
    if (!newAccount.email.trim() || !newAccount.displayName.trim() || !newAccount.password.trim()) {
      toast.error('请填写所有必填字段')
      return
    }

    try {
      const response = await fetch('/api/admin/accounts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(newAccount),
      })

      const data = await response.json()

      if (data.success) {
        toast.success('账号创建成功')
        setAccounts(prev => [data.account, ...prev])
        setNewAccount({ email: '', displayName: '', role: 'user', password: '' })
        setShowCreateAccountDialog(false)
      } else {
        toast.error(data.error || '创建账号失败')
      }
    } catch (error) {
      console.error('创建账号错误:', error)
      toast.error('创建账号时发生错误')
    }
  }

  const handleEditAccountClick = (account: Account) => {
    setEditingAccount({ ...account, password: '' } as any)
    setShowEditAccountDialog(true)
  }

  const handleUpdateAccount = async () => {
    if (!editingAccount) return

    if (!editingAccount.email.trim() || !editingAccount.displayName.trim()) {
      toast.error('请填写邮箱和显示名称')
      return
    }

    try {
      const response = await fetch(`/api/admin/accounts/${editingAccount.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          email: editingAccount.email,
          displayName: editingAccount.displayName,
          role: editingAccount.role,
          password: (editingAccount as any).password || undefined
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast.success('账号更新成功')
        setAccounts(prev => prev.map(acc => acc.id === editingAccount.id ? data.account : acc))
        setShowEditAccountDialog(false)
        setEditingAccount(null)
      } else {
        toast.error(data.error || '更新账号失败')
      }
    } catch (error) {
      console.error('更新账号错误:', error)
      toast.error('更新账号时发生错误')
    }
  }

  const handleDeleteAccountClick = (account: Account) => {
    setDeletingAccount(account)
    setShowDeleteAccountDialog(true)
  }

  const handleConfirmDeleteAccount = async () => {
    if (!deletingAccount) return

    try {
      const response = await fetch(`/api/admin/accounts/${deletingAccount.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })

      const data = await response.json()

      if (data.success) {
        toast.success('账号删除成功')
        setAccounts(prev => prev.filter(acc => acc.id !== deletingAccount.id))
      } else {
        toast.error(data.error || '删除账号失败')
      }
    } catch (error) {
      console.error('删除账号错误:', error)
      toast.error('删除账号时发生错误')
    } finally {
      setShowDeleteAccountDialog(false)
      setDeletingAccount(null)
    }
  }

  // AI模型管理操作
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
        setShowCreateModelDialog(false)
      } else {
        toast.error(data.error || '创建模型失败')
      }
    } catch (error) {
      console.error('创建模型错误:', error)
      toast.error('创建模型时发生错误')
    }
  }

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

  // 显示删除模型确认对话框
  const handleDeleteModelClick = (model: AIModel) => {
    setDeletingModel(model)
    setShowDeleteModelDialog(true)
  }

  // 确认删除模型
  const handleConfirmDeleteModel = async () => {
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
      setShowDeleteModelDialog(false)
      setDeletingModel(null)
    }
  }

  const handleTestModel = async (model: AIModel) => {
    setTestingModel(model.id)
    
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
        toast.success('模型测试成功')
      } else {
        toast.error('模型测试失败')
      }
    } catch (error) {
      console.error('测试模型错误:', error)
      toast.error('测试模型时发生错误')
    } finally {
      setTestingModel(null)
    }
  }

  // 提示词管理操作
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
          granularity: 'detailed',
          isActive: true
        })
        setShowCreateTemplateDialog(false)
      } else {
        toast.error(data.error || '创建模板失败')
      }
    } catch (error) {
      console.error('创建模板错误:', error)
      toast.error('创建模板时发生错误')
    }
  }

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

  // 显示删除模板确认对话框
  const handleDeleteTemplateClick = (template: PromptTemplate) => {
    setDeletingTemplate(template)
    setShowDeleteTemplateDialog(true)
  }

  // 确认删除模板
  const handleConfirmDeleteTemplate = async () => {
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
      setShowDeleteTemplateDialog(false)
      setDeletingTemplate(null)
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

  // 过滤数据
  const filteredModels = models.filter(model => {
    const matchesSearch = model.name.toLowerCase().includes(modelSearchQuery.toLowerCase()) ||
                         model.description.toLowerCase().includes(modelSearchQuery.toLowerCase()) ||
                         model.modelId.toLowerCase().includes(modelSearchQuery.toLowerCase())
    const matchesProvider = selectedProvider === 'all' || model.provider === selectedProvider
    return matchesSearch && matchesProvider
  })

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(templateSearchQuery.toLowerCase()) ||
                         template.content.toLowerCase().includes(templateSearchQuery.toLowerCase())
    const matchesStyle = selectedStyle === 'all' || template.style === selectedStyle
    const matchesGranularity = selectedGranularity === 'all' || template.granularity === selectedGranularity
    return matchesSearch && matchesStyle && matchesGranularity
  })

  const providers = Array.from(new Set(models.map(model => model.provider)))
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
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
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
              <h1 className="text-xl font-semibold text-gray-900">管理后台</h1>
              <Badge variant="secondary" className="bg-orange-100 text-orange-600">
                管理员
              </Badge>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                {user.displayName}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push('/workshop')}
                className="border-blue-200 text-blue-600 hover:bg-blue-50"
              >
                <Brain className="w-4 h-4 mr-2" />
                开始写作
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push('/dashboard')}
              >
                <FileText className="w-4 h-4 mr-2" />
                工作台
              </Button>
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
        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">邀请管理</CardTitle>
              <Mail className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{invitations.length}</div>
              <p className="text-xs text-muted-foreground">
                {invitations.filter(inv => inv.isUsed).length} 已使用
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">AI模型</CardTitle>
              <Cpu className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{models.length}</div>
              <p className="text-xs text-muted-foreground">
                {models.filter(model => model.isActive).length} 已启用
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">提示词模板</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{templates.length}</div>
              <p className="text-xs text-muted-foreground">
                {templates.filter(template => template.isActive).length} 已启用
              </p>
            </CardContent>
          </Card>
        </div>

        {/* 标签页 */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="invitations" className="flex items-center space-x-2">
              <Users className="w-4 h-4" />
              <span>邀请管理</span>
            </TabsTrigger>
            <TabsTrigger value="accounts" className="flex items-center space-x-2">
              <Settings className="w-4 h-4" />
              <span>账号管理</span>
            </TabsTrigger>
            <TabsTrigger value="models" className="flex items-center space-x-2">
              <Brain className="w-4 h-4" />
              <span>AI模型管理</span>
            </TabsTrigger>
            <TabsTrigger value="templates" className="flex items-center space-x-2">
              <FileText className="w-4 h-4" />
              <span>提示词管理</span>
            </TabsTrigger>
          </TabsList>

          {/* 账号管理标签页 */}
          <TabsContent value="accounts" className="mt-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>账号管理</CardTitle>
                  <Dialog open={showCreateAccountDialog} onOpenChange={setShowCreateAccountDialog}>
                    <DialogTrigger asChild>
                      <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        创建账号
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>创建新账号</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="email">邮箱</Label>
                          <Input
                            id="email"
                            type="email"
                            value={newAccount.email}
                            onChange={(e) => setNewAccount(prev => ({ ...prev, email: e.target.value }))}
                            placeholder="请输入邮箱地址"
                          />
                        </div>
                        <div>
                          <Label htmlFor="displayName">显示名称</Label>
                          <Input
                            id="displayName"
                            value={newAccount.displayName}
                            onChange={(e) => setNewAccount(prev => ({ ...prev, displayName: e.target.value }))}
                            placeholder="请输入显示名称"
                          />
                        </div>
                        <div>
                          <Label htmlFor="password">密码</Label>
                          <Input
                            id="password"
                            type="password"
                            value={newAccount.password}
                            onChange={(e) => setNewAccount(prev => ({ ...prev, password: e.target.value }))}
                            placeholder="请输入密码"
                          />
                        </div>
                        <div>
                          <Label htmlFor="role">角色</Label>
                          <Select value={newAccount.role} onValueChange={(value: 'user' | 'admin') => setNewAccount(prev => ({ ...prev, role: value }))}>
                            <SelectTrigger>
                              <SelectValue placeholder="选择角色" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="user">普通用户</SelectItem>
                              <SelectItem value="admin">管理员</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <Button onClick={handleCreateAccount} className="w-full">
                          创建账号
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {/* 搜索和筛选 */}
                <div className="flex gap-4 mb-4">
                  <div className="flex-1">
                    <Input
                      placeholder="搜索邮箱或显示名称..."
                      value={accountSearchQuery}
                      onChange={(e) => setAccountSearchQuery(e.target.value)}
                      className="w-full"
                    />
                  </div>
                  <Select value={selectedRole} onValueChange={setSelectedRole}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="角色" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">全部</SelectItem>
                      <SelectItem value="user">普通用户</SelectItem>
                      <SelectItem value="admin">管理员</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {accountsLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    {accounts
                      .filter(account => {
                        const matchesSearch = accountSearchQuery === '' || 
                          account.email.toLowerCase().includes(accountSearchQuery.toLowerCase()) ||
                          account.displayName.toLowerCase().includes(accountSearchQuery.toLowerCase())
                        const matchesRole = selectedRole === 'all' || account.role === selectedRole
                        return matchesSearch && matchesRole
                      })
                      .map((account) => (
                        <Card key={account.id} className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                                <Users className="w-5 h-5 text-gray-600" />
                              </div>
                              <div>
                                <div className="font-medium">{account.displayName}</div>
                                <div className="text-sm text-gray-500">{account.email}</div>
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge variant={account.role === 'admin' ? 'default' : 'secondary'}>
                                    {account.role === 'admin' ? '管理员' : '普通用户'}
                                  </Badge>
                                  <span className="text-xs text-gray-400">
                                    创建于 {new Date(account.createdAt).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditAccountClick(account)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDeleteAccountClick(account)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </Card>
                      ))}
                    {accounts.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        暂无账号数据
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* 邀请管理标签页 */}
          <TabsContent value="invitations" className="mt-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>邀请管理</CardTitle>
                  <Dialog open={showCreateInvitationDialog} onOpenChange={setShowCreateInvitationDialog}>
                    <DialogTrigger asChild>
                      <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        创建邀请
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>创建新邀请</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="email">邮箱地址</Label>
                          <Input
                            id="email"
                            type="email"
                            value={newInvitation.email}
                            onChange={(e) => setNewInvitation(prev => ({ ...prev, email: e.target.value }))}
                            placeholder="输入邀请用户的邮箱"
                          />
                        </div>
                        <div>
                          <Label htmlFor="role">用户角色</Label>
                          <Select
                            value={newInvitation.role}
                            onValueChange={(value: 'user' | 'admin') => 
                              setNewInvitation(prev => ({ ...prev, role: value }))
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="选择用户角色" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="user">普通用户</SelectItem>
                              <SelectItem value="admin">管理员</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="note">备注（可选）</Label>
                          <Textarea
                            id="note"
                            value={newInvitation.note}
                            onChange={(e) => setNewInvitation(prev => ({ ...prev, note: e.target.value }))}
                            placeholder="添加备注信息"
                            rows={3}
                          />
                        </div>
                        <div className="flex justify-end space-x-2">
                          <Button variant="outline" onClick={() => setShowCreateInvitationDialog(false)}>
                            取消
                          </Button>
                          <Button onClick={handleCreateInvitation}>
                            创建
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {invitationsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                ) : invitations.length === 0 ? (
                  <div className="text-center py-8">
                    <Mail className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">暂无邀请</h3>
                    <p className="text-gray-600 mb-4">创建第一个邀请开始管理用户</p>
                    <Button onClick={() => setShowCreateInvitationDialog(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      创建邀请
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {invitations.map((invitation) => (
                      <div
                        key={invitation.id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <div>
                              <div className="flex items-center space-x-2">
                                <p className="font-medium text-gray-900">{invitation.email}</p>
                                <Badge
                                  variant={invitation.role === 'admin' ? "destructive" : "secondary"}
                                  className={invitation.role === 'admin' ? "bg-red-100 text-red-800" : "bg-gray-100 text-gray-800"}
                                >
                                  {invitation.role === 'admin' ? '管理员' : '普通用户'}
                                </Badge>
                              </div>
                              <div className="flex items-center space-x-2 text-sm text-gray-500">
                                <Calendar className="w-4 h-4" />
                                <span>创建于 {new Date(invitation.createdAt).toLocaleDateString()}</span>
                                {invitation.isUsed && invitation.usedAt && (
                                  <>
                                    <span>•</span>
                                    <span>使用于 {new Date(invitation.usedAt).toLocaleDateString()}</span>
                                  </>
                                )}
                              </div>
                              {invitation.note && (
                                <p className="text-sm text-gray-600 mt-1">{invitation.note}</p>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className="text-right">
                            <div className="flex items-center space-x-2">
                              <code className="px-2 py-1 bg-gray-100 rounded text-sm font-mono">
                                {invitation.code}
                              </code>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleCopyInvitationCode(invitation.code)}
                              >
                                <Copy className="w-4 h-4" />
                              </Button>
                            </div>
                            <Badge
                              variant={invitation.isUsed ? "secondary" : "default"}
                              className={invitation.isUsed ? "bg-green-100 text-green-800" : "bg-blue-100 text-blue-800"}
                            >
                              {invitation.isUsed ? "已使用" : "待使用"}
                            </Badge>
                          </div>
                          {!invitation.isUsed && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteInvitationClick(invitation)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* 删除邀请确认对话框 */}
            <Dialog open={showDeleteInvitationDialog} onOpenChange={setShowDeleteInvitationDialog}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>确认删除邀请</DialogTitle>
                </DialogHeader>
                <div className="py-4">
                  <p className="text-sm text-gray-600">
                    确定要删除邀请 <span className="font-semibold">{deletingInvitation?.email}</span> 吗？
                  </p>
                  <p className="text-xs text-red-500 mt-2">
                    此操作不可撤销，删除后该邀请将无法恢复。
                  </p>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowDeleteInvitationDialog(false)}
                  >
                    取消
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={handleConfirmDeleteInvitation}
                  >
                    确认删除
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </TabsContent>

          {/* AI模型管理标签页 */}
          <TabsContent value="models" className="mt-6">
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <CardTitle>AI模型管理</CardTitle>
                  <div className="flex flex-col sm:flex-row gap-4 flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        placeholder="搜索模型..."
                        value={modelSearchQuery}
                        onChange={(e) => setModelSearchQuery(e.target.value)}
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
                    <Dialog open={showCreateModelDialog} onOpenChange={setShowCreateModelDialog}>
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
                            <Button variant="outline" onClick={() => setShowCreateModelDialog(false)}>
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
                </div>
              </CardHeader>
              <CardContent>
                {modelsLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin" />
                  </div>
                ) : filteredModels.length === 0 ? (
                  <div className="text-center py-12">
                    <Cpu className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      {modelSearchQuery || selectedProvider !== 'all' ? '未找到匹配的模型' : '暂无模型'}
                    </h3>
                    <p className="text-gray-600 mb-4">
                      {modelSearchQuery || selectedProvider !== 'all' ? '尝试调整搜索条件' : '添加第一个AI模型开始使用'}
                    </p>
                    <Button onClick={() => setShowCreateModelDialog(true)}>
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
                                    onClick={() => handleDeleteModelClick(model)}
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
                                  <Label className="text-xs text-gray-500">模型ID</Label>
                                  <Input
                                    value={editingModel.modelId}
                                    onChange={(e) => setEditingModel(prev => prev ? { ...prev, modelId: e.target.value } : null)}
                                  />
                                </div>
                              </>
                            ) : (
                              <>
                                <div>
                                  <Label className="text-xs text-gray-500">描述</Label>
                                  <p className="text-sm text-gray-700">{model.description || '暂无描述'}</p>
                                </div>
                                <div>
                                  <Label className="text-xs text-gray-500">模型ID</Label>
                                  <p className="text-sm font-mono text-gray-700">{model.modelId}</p>
                                </div>
                              </>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* AI模型删除确认对话框 */}
          <Dialog open={showDeleteModelDialog} onOpenChange={setShowDeleteModelDialog}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>确认删除AI模型</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <p>您确定要删除模型 <strong>{deletingModel?.name}</strong> 吗？</p>
                <p className="text-sm text-gray-500">此操作无法撤销。</p>
                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowDeleteModelDialog(false)}
                  >
                    取消
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={handleConfirmDeleteModel}
                  >
                    确认删除
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          {/* 提示词管理标签页 */}
          <TabsContent value="templates" className="mt-6">
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <CardTitle>提示词管理</CardTitle>
                  <div className="flex flex-col sm:flex-row gap-4 flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        placeholder="搜索模板..."
                        value={templateSearchQuery}
                        onChange={(e) => setTemplateSearchQuery(e.target.value)}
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
                    <Dialog open={showCreateTemplateDialog} onOpenChange={setShowCreateTemplateDialog}>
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
                            <Button variant="outline" onClick={() => setShowCreateTemplateDialog(false)}>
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
                </div>
              </CardHeader>
              <CardContent>
                {templatesLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin" />
                  </div>
                ) : filteredTemplates.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      {templateSearchQuery || selectedStyle !== 'all' || selectedGranularity !== 'all' ? '未找到匹配的模板' : '暂无模板'}
                    </h3>
                    <p className="text-gray-600 mb-4">
                      {templateSearchQuery || selectedStyle !== 'all' || selectedGranularity !== 'all' ? '尝试调整搜索条件' : '添加第一个提示词模板开始使用'}
                    </p>
                    <Button onClick={() => setShowCreateTemplateDialog(true)}>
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
                                  {template.style}
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  {template.granularity}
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
                                    onClick={() => handleDeleteTemplateClick(template)}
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
                              <div>
                                <Label className="text-xs text-gray-500">提示词内容</Label>
                                <Textarea
                                  value={editingTemplate.content}
                                  onChange={(e) => setEditingTemplate(prev => prev ? { ...prev, content: e.target.value } : null)}
                                  rows={6}
                                />
                              </div>
                            ) : (
                              <div>
                                <Label className="text-xs text-gray-500">提示词内容</Label>
                                <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded border max-h-32 overflow-y-auto">
                                  {template.content}
                                </p>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* 提示词模板删除确认对话框 */}
          <Dialog open={showDeleteTemplateDialog} onOpenChange={setShowDeleteTemplateDialog}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>确认删除提示词模板</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <p>您确定要删除模板 <strong>{deletingTemplate?.name}</strong> 吗？</p>
                <p className="text-sm text-gray-500">此操作无法撤销。</p>
                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowDeleteTemplateDialog(false)}
                  >
                    取消
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={handleConfirmDeleteTemplate}
                  >
                    确认删除
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          {/* 编辑账号对话框 */}
          <Dialog open={showEditAccountDialog} onOpenChange={setShowEditAccountDialog}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>编辑账号</DialogTitle>
              </DialogHeader>
              {editingAccount && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="edit-email">邮箱</Label>
                    <Input
                      id="edit-email"
                      type="email"
                      value={editingAccount.email}
                      onChange={(e) => setEditingAccount(prev => prev ? { ...prev, email: e.target.value } : null)}
                      placeholder="请输入邮箱地址"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-displayName">显示名称</Label>
                    <Input
                      id="edit-displayName"
                      value={editingAccount.displayName}
                      onChange={(e) => setEditingAccount(prev => prev ? { ...prev, displayName: e.target.value } : null)}
                      placeholder="请输入显示名称"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-password">新密码（留空则不修改）</Label>
                    <Input
                      id="edit-password"
                      type="password"
                      value={(editingAccount as any).password || ''}
                      onChange={(e) => setEditingAccount(prev => prev ? { ...prev, password: e.target.value } as any : null)}
                      placeholder="请输入新密码"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-role">角色</Label>
                    <Select 
                      value={editingAccount.role} 
                      onValueChange={(value: 'user' | 'admin') => setEditingAccount(prev => prev ? { ...prev, role: value } : null)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="选择角色" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="user">普通用户</SelectItem>
                        <SelectItem value="admin">管理员</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setShowEditAccountDialog(false)} className="flex-1">
                      取消
                    </Button>
                    <Button onClick={handleUpdateAccount} className="flex-1">
                      保存
                    </Button>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>

          {/* 删除账号确认对话框 */}
          <Dialog open={showDeleteAccountDialog} onOpenChange={setShowDeleteAccountDialog}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>确认删除账号</DialogTitle>
              </DialogHeader>
              {deletingAccount && (
                <div className="space-y-4">
                  <p>
                    确定要删除账号 <strong>{deletingAccount.displayName}</strong> ({deletingAccount.email}) 吗？
                  </p>
                  <p className="text-sm text-red-600">
                    此操作不可撤销，该账号的所有数据将被永久删除。
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setShowDeleteAccountDialog(false)}
                      className="flex-1"
                    >
                      取消
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={handleConfirmDeleteAccount}
                      className="flex-1"
                    >
                      确认删除
                    </Button>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </Tabs>
      </div>
    </div>
  )
}