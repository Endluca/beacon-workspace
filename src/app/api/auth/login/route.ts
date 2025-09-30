import { NextRequest, NextResponse } from 'next/server'
import { userLogin } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const { userId, password } = await request.json()
    
    if (!userId) {
      return NextResponse.json(
        { error: '用户标识不能为空' },
        { status: 400 }
      )
    }
    
    if (!password) {
      return NextResponse.json(
        { error: '密码不能为空' },
        { status: 400 }
      )
    }
    
    const result = await userLogin(userId, password)
    
    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 401 }
      )
    }
    
    // 设置认证cookie
    const response = NextResponse.json({
      success: true,
      user: result.user,
      token: result.token
    })
    
    response.cookies.set('auth-token', result.token!, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 // 7天
    })
    
    return response
  } catch (error) {
    console.error('登录API错误:', error)
    return NextResponse.json(
      { error: '服务器内部错误' },
      { status: 500 }
    )
  }
}