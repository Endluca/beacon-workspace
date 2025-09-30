// 客户端认证工具函数
'use client'

import { useState, useEffect } from 'react'

export interface User {
  id: string
  displayName: string
  role: string
}

export interface AuthResponse {
  success: boolean
  user?: User
  token?: string
  error?: string
}

export class AuthClient {
  private static instance: AuthClient
  private currentUser: User | null = null
  private token: string | null = null

  private constructor() {}

  static getInstance(): AuthClient {
    if (!AuthClient.instance) {
      AuthClient.instance = new AuthClient()
    }
    return AuthClient.instance
  }

  // 登录
  async signIn(userId: string, password: string): Promise<AuthResponse> {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // 确保包含cookie
        body: JSON.stringify({ userId, password }),
      })

      const data = await response.json()

      if (data.success) {
        this.currentUser = data.user
        this.token = data.token
        
        // 将用户信息存储到localStorage
        if (typeof window !== 'undefined') {
          localStorage.setItem('user', JSON.stringify(data.user))
          localStorage.setItem('token', data.token)
        }
        
        return { success: true, user: data.user, token: data.token }
      } else {
        return { success: false, error: data.error }
      }
    } catch (error) {
      return { success: false, error: '登录失败' }
    }
  }

  // 注册
  async signUp(displayName: string, invitationCode: string, userId: string): Promise<AuthResponse> {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // 确保包含cookie
        body: JSON.stringify({ displayName, invitationCode, userId }),
      })

      const data = await response.json()

      if (data.success) {
        this.currentUser = data.user
        this.token = data.token
        return { success: true, user: data.user, token: data.token }
      } else {
        return { success: false, error: data.error }
      }
    } catch (error) {
      return { success: false, error: '注册失败' }
    }
  }

  // 登出
  async signOut(): Promise<void> {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include', // 确保包含cookie
      })
    } catch (error) {
      console.error('登出失败:', error)
    } finally {
      this.currentUser = null
      this.token = null
      
      // 清除localStorage中的用户信息
      if (typeof window !== 'undefined') {
        localStorage.removeItem('user')
        localStorage.removeItem('token')
      }
    }
  }

  // 获取当前用户
  async getUser(): Promise<{ user: User | null }> {
    try {
      // 优先从服务端验证用户状态（通过cookie）
      const response = await fetch('/api/auth/me', {
        credentials: 'include' // 确保包含cookie
      })
      const data = await response.json()

      if (data.success) {
        this.currentUser = data.user
        // 同步更新localStorage
        if (typeof window !== 'undefined') {
          localStorage.setItem('user', JSON.stringify(data.user))
        }
        return { user: data.user }
      } else {
        // 服务端验证失败，清除本地状态
        this.currentUser = null
        if (typeof window !== 'undefined') {
          localStorage.removeItem('user')
          localStorage.removeItem('token')
        }
        return { user: null }
      }
    } catch (error) {
      // 网络错误时，尝试从localStorage读取（降级处理）
      if (typeof window !== 'undefined') {
        const storedUser = localStorage.getItem('user')
        if (storedUser) {
          try {
            this.currentUser = JSON.parse(storedUser)
            return { user: this.currentUser }
          } catch (parseError) {
            // 清除无效的存储数据
            localStorage.removeItem('user')
            localStorage.removeItem('token')
          }
        }
      }
      
      this.currentUser = null
      return { user: null }
    }
  }

  // 获取当前用户（同步）
  getCurrentUser(): User | null {
    return this.currentUser
  }

  // 获取token
  getToken(): string | null {
    return this.token
  }

  // 检查是否已登录
  isAuthenticated(): boolean {
    return this.currentUser !== null
  }

  // 检查是否是管理员
  isAdmin(): boolean {
    return this.currentUser?.role === 'admin'
  }
}

// 导出单例实例
export const authClient = AuthClient.getInstance()

// React Hook for authentication
export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      const { user } = await authClient.getUser()
      setUser(user)
      setLoading(false)
    }

    checkAuth()
  }, [])

  const signIn = async (userId: string, password: string) => {
    const result = await authClient.signIn(userId, password)
    if (result.success && result.user) {
      setUser(result.user)
    }
    return result
  }

  const signUp = async (displayName: string, invitationCode: string, userId: string) => {
    const result = await authClient.signUp(displayName, invitationCode, userId)
    if (result.success && result.user) {
      setUser(result.user)
    }
    return result
  }

  const signOut = async () => {
    await authClient.signOut()
    setUser(null)
  }

  return {
    user,
    loading,
    signIn,
    signUp,
    signOut,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin'
  }
}