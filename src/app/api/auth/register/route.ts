import { NextRequest, NextResponse } from 'next/server'
import { registerWithInvitation } from '@/lib/auth'
import { getVerificationCode } from '@/lib/verification-cache'

export async function POST(request: NextRequest) {
  try {
    const { displayName, invitationCode, email, password } = await request.json()

    if (!displayName || !invitationCode || !email || !password) {
      return NextResponse.json(
        { success: false, error: '显示名称、邀请码、邮箱和密码都是必填的' },
        { status: 400 }
      )
    }

    // 验证邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: '请输入有效的邮箱地址' },
        { status: 400 }
      )
    }

    // 验证密码长度
    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: '密码至少需要6个字符' },
        { status: 400 }
      )
    }

    // 检查邮箱是否已验证（通过检查验证码缓存中是否还有该邮箱的记录）
    // 如果邮箱已验证，验证码应该已被删除
    const hasUnverifiedCode = getVerificationCode(email) !== null
    if (hasUnverifiedCode) {
      return NextResponse.json(
        { success: false, error: '请先完成邮箱验证' },
        { status: 400 }
      )
    }

    // 使用邮箱作为userId进行注册
    const result = await registerWithInvitation(invitationCode, {
      displayName,
      userId: email, // 使用邮箱作为用户ID
      password
    })

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      )
    }

    // 设置认证cookie
    const response = NextResponse.json({
      success: true,
      user: result.user
    })

    response.cookies.set('auth-token', result.token!, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 // 7天
    })

    return response
  } catch (error) {
    console.error('注册API错误:', error)
    return NextResponse.json(
      { success: false, error: '服务器内部错误' },
      { status: 500 }
    )
  }
}