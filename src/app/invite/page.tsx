'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, UserPlus, Mail, Lock, User } from 'lucide-react'
import { toast } from 'sonner'

function InvitePageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [invitationValid, setInvitationValid] = useState(false)
  const [invitationData, setInvitationData] = useState<any>(null)
  const [sendingCode, setSendingCode] = useState(false)
  const [emailVerified, setEmailVerified] = useState(false)
  const [verificationCode, setVerificationCode] = useState('')
  const [countdown, setCountdown] = useState(0)
  const [formData, setFormData] = useState({
    invitationCode: searchParams.get('code') || '',
    email: '',
    password: '',
    confirmPassword: '',
    displayName: ''
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  // 验证邀请码
  const verifyInvitation = async (code: string) => {
    if (!code) return
    
    setVerifying(true)
    try {
      const response = await fetch('/api/auth/verify-invitation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code })
      })

      const result = await response.json()
      if (result.success) {
        setInvitationValid(true)
        setInvitationData(result.data)
        if (result.data.email) {
          setFormData(prev => ({ ...prev, email: result.data.email }))
        }
      } else {
        setErrors({ invitationCode: result.error })
      }
    } catch (error) {
      setErrors({ invitationCode: '验证邀请码时发生错误' })
    } finally {
      setVerifying(false)
    }
  }

  useEffect(() => {
    if (formData.invitationCode) {
      verifyInvitation(formData.invitationCode)
    }
  }, [])

  // 倒计时效果
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [countdown])

  // 发送邮箱验证码
  const sendVerificationCode = async () => {
    if (!formData.email) {
      toast.error('请先输入邮箱地址')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      toast.error('请输入有效的邮箱地址')
      return
    }

    setSendingCode(true)
    try {
      const response = await fetch('/api/auth/send-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email })
      })

      const result = await response.json()
      if (result.success) {
        toast.success(result.message)
        setCountdown(60) // 60秒倒计时
      } else {
        toast.error(result.error)
      }
    } catch (error) {
      toast.error('发送验证码失败，请稍后重试')
    } finally {
      setSendingCode(false)
    }
  }

  // 验证邮箱验证码
  const verifyEmailCode = async () => {
    if (!verificationCode) {
      toast.error('请输入验证码')
      return
    }

    try {
      const response = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: formData.email, 
          code: verificationCode 
        })
      })

      const result = await response.json()
      if (result.success) {
        setEmailVerified(true)
        toast.success('邮箱验证成功！')
      } else {
        toast.error(result.error)
      }
    } catch (error) {
      toast.error('验证失败，请稍后重试')
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.invitationCode) {
      newErrors.invitationCode = '请输入邀请码'
    }

    if (!formData.email) {
      newErrors.email = '请输入邮箱'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = '请输入有效的邮箱地址'
    }

    if (!emailVerified) {
      newErrors.verificationCode = '请先验证邮箱'
    }

    if (!formData.password) {
      newErrors.password = '请输入密码'
    } else if (formData.password.length < 6) {
      newErrors.password = '密码至少需要6个字符'
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = '两次输入的密码不一致'
    }

    if (!formData.displayName) {
      newErrors.displayName = '请输入显示名称'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return
    if (!invitationValid) {
      toast.error('请先验证邀请码')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          displayName: formData.displayName,
          invitationCode: formData.invitationCode
        })
      })

      const result = await response.json()
      if (result.success) {
        toast.success('注册成功！请登录')
        router.push('/login')
      } else {
        toast.error(result.error || '注册失败')
      }
    } catch (error) {
      toast.error('注册时发生错误')
    } finally {
      setLoading(false)
    }
  }

  const handleInvitationCodeChange = (value: string) => {
    setFormData(prev => ({ ...prev, invitationCode: value }))
    setInvitationValid(false)
    setInvitationData(null)
    setEmailVerified(false)
    setVerificationCode('')
    setErrors(prev => ({ ...prev, invitationCode: '' }))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <UserPlus className="w-6 h-6 text-blue-600" />
          </div>
          <CardTitle className="text-2xl font-bold">加入思维工作台</CardTitle>
          <CardDescription>
            使用邀请码创建您的账户
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 邀请码输入 */}
            <div className="space-y-2">
              <Label htmlFor="invitationCode">邀请码</Label>
              <div className="flex gap-2">
                <Input
                  id="invitationCode"
                  type="text"
                  placeholder="请输入邀请码"
                  value={formData.invitationCode}
                  onChange={(e) => handleInvitationCodeChange(e.target.value)}
                  className={errors.invitationCode ? 'border-red-500' : ''}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => verifyInvitation(formData.invitationCode)}
                  disabled={!formData.invitationCode || verifying}
                >
                  {verifying ? <Loader2 className="w-4 h-4 animate-spin" /> : '验证'}
                </Button>
              </div>
              {errors.invitationCode && (
                <p className="text-sm text-red-500">{errors.invitationCode}</p>
              )}
            </div>

            {/* 邀请码验证成功提示 */}
            {invitationValid && invitationData && (
              <Alert className="border-green-200 bg-green-50">
                <AlertDescription className="text-green-700">
                  邀请码验证成功！角色：{invitationData.role === 'admin' ? '管理员' : '用户'}
                  {invitationData.email && ` | 指定邮箱：${invitationData.email}`}
                </AlertDescription>
              </Alert>
            )}

            {/* 只有邀请码验证成功后才显示注册表单 */}
            {invitationValid && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="email">邮箱</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="请输入邮箱"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      className={`pl-10 ${errors.email ? 'border-red-500' : ''}`}
                      disabled={!!invitationData?.email}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-sm text-red-500">{errors.email}</p>
                  )}
                </div>

                {/* 邮箱验证码 */}
                <div className="space-y-2">
                  <Label htmlFor="verificationCode">邮箱验证码</Label>
                  <div className="flex gap-2">
                    <Input
                      id="verificationCode"
                      type="text"
                      placeholder="请输入6位验证码"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      className={`${errors.verificationCode ? 'border-red-500' : ''} ${emailVerified ? 'border-green-500' : ''}`}
                      maxLength={6}
                      disabled={emailVerified}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={sendVerificationCode}
                      disabled={!formData.email || sendingCode || countdown > 0 || emailVerified}
                      className="whitespace-nowrap"
                    >
                      {sendingCode ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : countdown > 0 ? (
                        `${countdown}s`
                      ) : emailVerified ? (
                        '已验证'
                      ) : (
                        '发送验证码'
                      )}
                    </Button>
                    {!emailVerified && verificationCode.length === 6 && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={verifyEmailCode}
                        className="whitespace-nowrap"
                      >
                        验证
                      </Button>
                    )}
                  </div>
                  {errors.verificationCode && (
                    <p className="text-sm text-red-500">{errors.verificationCode}</p>
                  )}
                  {emailVerified && (
                    <p className="text-sm text-green-600">✓ 邮箱验证成功</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="displayName">显示名称</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <Input
                      id="displayName"
                      type="text"
                      placeholder="请输入显示名称"
                      value={formData.displayName}
                      onChange={(e) => setFormData(prev => ({ ...prev, displayName: e.target.value }))}
                      className={`pl-10 ${errors.displayName ? 'border-red-500' : ''}`}
                    />
                  </div>
                  {errors.displayName && (
                    <p className="text-sm text-red-500">{errors.displayName}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">密码</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="请输入密码（至少6个字符）"
                      value={formData.password}
                      onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                      className={`pl-10 ${errors.password ? 'border-red-500' : ''}`}
                    />
                  </div>
                  {errors.password && (
                    <p className="text-sm text-red-500">{errors.password}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">确认密码</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="请再次输入密码"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                      className={`pl-10 ${errors.confirmPassword ? 'border-red-500' : ''}`}
                    />
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-sm text-red-500">{errors.confirmPassword}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      注册中...
                    </>
                  ) : (
                    '创建账户'
                  )}
                </Button>
              </>
            )}
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              已有账户？{' '}
              <button
                onClick={() => router.push('/login')}
                className="text-blue-600 hover:underline"
              >
                立即登录
              </button>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function InvitePage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>}>
      <InvitePageContent />
    </Suspense>
  )
}