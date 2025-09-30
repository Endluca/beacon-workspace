import { NextRequest, NextResponse } from 'next/server'
import { getVerificationCode, deleteVerificationCode } from '@/lib/verification-cache'

export async function POST(request: NextRequest) {
  try {
    const { email, code } = await request.json()

    // 验证输入
    if (!email || !code) {
      return NextResponse.json(
        { success: false, error: '邮箱和验证码不能为空' },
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

    // 验证验证码格式（6位数字）
    if (!/^\d{6}$/.test(code)) {
      return NextResponse.json(
        { success: false, error: '验证码格式错误' },
        { status: 400 }
      )
    }

    // 获取存储的验证码
    const storedData = getVerificationCode(email)
    
    if (!storedData) {
      return NextResponse.json(
        { success: false, error: '验证码不存在或已过期，请重新发送' },
        { status: 400 }
      )
    }

    // 验证验证码
    if (storedData.code !== code) {
      return NextResponse.json(
        { success: false, error: '验证码错误' },
        { status: 400 }
      )
    }

    // 验证成功，删除验证码
    deleteVerificationCode(email)

    return NextResponse.json({
      success: true,
      message: '邮箱验证成功'
    })

  } catch (error) {
    console.error('验证邮箱验证码错误:', error)
    return NextResponse.json(
      { success: false, error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}