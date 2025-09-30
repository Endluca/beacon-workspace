import { NextRequest, NextResponse } from 'next/server'
import { sendVerificationEmail, generateVerificationCode } from '@/lib/email'
import { setVerificationCode, isRateLimited } from '@/lib/verification-cache'

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    // 验证邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!email || !emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: '请输入有效的邮箱地址' },
        { status: 400 }
      )
    }

    // 检查是否频繁发送（1分钟内只能发送一次）
    if (isRateLimited(email)) {
      return NextResponse.json(
        { success: false, error: '请等待1分钟后再次发送验证码' },
        { status: 429 }
      )
    }

    // 生成验证码
    const code = generateVerificationCode()

    // 发送邮件
    const result = await sendVerificationEmail(email, code)
    
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: '验证码发送失败，请稍后重试' },
        { status: 500 }
      )
    }

    // 存储验证码（5分钟过期）
    setVerificationCode(email, code)

    return NextResponse.json({
      success: true,
      message: '验证码已发送到您的邮箱，请查收'
    })

  } catch (error) {
    console.error('发送验证码错误:', error)
    return NextResponse.json(
      { success: false, error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}