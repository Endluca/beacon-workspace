import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

// 删除邀请
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 获取认证令牌
    const token = request.cookies.get('auth-token')?.value || 
                  request.headers.get('authorization')?.replace('Bearer ', '')
    
    if (!token) {
      return NextResponse.json(
        { success: false, error: '未授权访问' },
        { status: 401 }
      )
    }
    
    // 验证令牌
    const payload = verifyToken(token)
    if (!payload || payload.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: '需要管理员权限' },
        { status: 403 }
      )
    }

    // 检查邀请是否存在
    const existingInvitation = await prisma.invitation.findUnique({
      where: { id: params.id }
    })

    if (!existingInvitation) {
      return NextResponse.json(
        { success: false, error: '邀请不存在' },
        { status: 404 }
      )
    }

    // 检查邀请是否已被使用
    if (existingInvitation.used) {
      return NextResponse.json(
        { success: false, error: '无法删除已使用的邀请' },
        { status: 400 }
      )
    }

    // 删除邀请
    await prisma.invitation.delete({
      where: { id: params.id }
    })

    return NextResponse.json({
      success: true,
      message: '邀请删除成功'
    })
  } catch (error) {
    console.error('删除邀请失败:', error)
    return NextResponse.json(
      { success: false, error: '服务器内部错误' },
      { status: 500 }
    )
  }
}