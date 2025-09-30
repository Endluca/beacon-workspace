export * from './database'

// 用户相关类型
export interface User {
  id: string
  email: string
  role: 'admin' | 'user'
  created_at: string
  updated_at: string
}

export interface UserProfile {
  id: string
  email: string
  role: 'admin' | 'user'
  created_at: string
  updated_at: string
}

// 笔记片段类型
export interface Fragment {
  id: string
  user_id: string
  title: string
  content: string
  type: 'text' | 'voice' | 'image' | 'file'
  tags?: string[]
  metadata?: Record<string, any>
  created_at: string
  updated_at: string
}

// 邀请码类型
export interface Invitation {
  id: string
  code: string
  email?: string
  role: 'user' | 'admin'
  used: boolean
  used_by?: string
  used_at?: string
  expires_at: string
  created_by: string
  created_at: string
}

// 提示词模板类型
export interface PromptTemplate {
  id: string
  name: string
  content: string
  style: string
  granularity: string
  is_active: boolean
  created_at: string
  updated_at: string
}

// AI模型配置类型
export interface AIModel {
  id: string
  name: string
  provider: string
  model_id: string
  api_endpoint: string
  default_params: Record<string, any>
  is_active: boolean
  created_at: string
  updated_at: string
}

// 大纲生成记录类型
export interface OutlineGeneration {
  id: string
  user_id: string
  topic: string
  template_id: string
  model_id: string
  generated_outline: string
  fragment_ids?: string[]
  created_at: string
}

// API响应类型
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// 大纲生成请求类型
export interface GenerateOutlineRequest {
  topic: string
  template_id: string
  model_id: string
  fragment_ids?: string[]
}

// 搜索参数类型
export interface SearchParams {
  query?: string
  type?: Fragment['type']
  tags?: string[]
  limit?: number
  offset?: number
}

// 分页结果类型
export interface PaginatedResult<T> {
  data: T[]
  total: number
  page: number
  limit: number
  hasMore: boolean
}