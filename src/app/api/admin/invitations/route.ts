import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'
import { v4 as uuidv4 } from 'uuid'

// 获取邀请列表
export async function GET(request: NextRequest) {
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

    // 获取邀请列表
    const invitations = await prisma.invitation.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    })

    // 转换数据格式
    const formattedInvitations = invitations.map((invitation: any) => ({
      id: invitation.id,
      code: invitation.code,
      email: invitation.email || '',
      role: invitation.role || 'user',
      note: '', // schema中没有note字段，暂时返回空字符串
      isUsed: invitation.used,
      usedBy: invitation.usedBy,
      usedAt: invitation.usedAt?.toISOString() || null,
      createdAt: invitation.createdAt.toISOString(),
      expiresAt: invitation.expiresAt.toISOString()
    }))

    return NextResponse.json({
      success: true,
      invitations: formattedInvitations
    })
  } catch (error) {
    console.error('获取邀请列表失败:', error)
    return NextResponse.json(
      { success: false, error: '服务器内部错误' },
      { status: 500 }
    )
  }
}

// 创建新邀请
export async function POST(request: NextRequest) {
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

    const { email, note, role } = await request.json()

    // 添加调试日志
    console.log('创建邀请 - 接收到的数据:', { email, note, role })

    if (!email) {
      return NextResponse.json(
        { success: false, error: '邮箱地址不能为空' },
        { status: 400 }
      )
    }

    // 验证role参数
    const validRoles = ['user', 'admin']
    const invitationRole = role && validRoles.includes(role) ? role : 'user'
    
    console.log('创建邀请 - 处理后的role:', invitationRole)

    // 生成邀请码
    const invitationCode = uuidv4().replace(/-/g, '').substring(0, 16).toUpperCase()
    
    // 设置过期时间（7天后）
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 7)

    // 创建邀请
    const invitation = await prisma.invitation.create({
      data: {
        code: invitationCode,
        email: email,
        role: invitationRole,
        createdBy: payload.userId, // 添加创建者ID
        used: false,
        expiresAt: expiresAt
      }
    })

    console.log('创建邀请 - 数据库中保存的数据:', invitation)

    return NextResponse.json({
      success: true,
      invitation: {
        id: invitation.id,
        code: invitation.code,
        email: invitation.email || '',
        role: invitation.role,
        note: '', // schema中没有note字段
        isUsed: invitation.used,
        usedBy: invitation.usedBy,
        usedAt: invitation.usedAt?.toISOString() || null,
        createdAt: invitation.createdAt.toISOString(),
        expiresAt: invitation.expiresAt.toISOString()
      }
    })
  } catch (error) {
    console.error('创建邀请失败:', error)
    return NextResponse.json(
      { success: false, error: '服务器内部错误' },
      { status: 500 }
    )
  }
}