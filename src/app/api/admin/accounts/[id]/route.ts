import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'
import bcrypt from 'bcryptjs'

// 获取单个账号详情
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 验证管理员权限
    const token = request.headers.get('authorization')?.replace('Bearer ', '')
    if (!token) {
      return NextResponse.json({ error: '未提供认证令牌' }, { status: 401 })
    }

    const payload = await verifyToken(token)
    if (!payload || payload.role !== 'admin') {
      return NextResponse.json({ error: '权限不足' }, { status: 403 })
    }

    const profile = await prisma.profile.findUnique({
      where: { id: params.id }
    })

    if (!profile) {
      return NextResponse.json({ error: '账号不存在' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      account: {
        id: profile.id,
        userId: profile.userId,
        email: profile.userId,
        displayName: profile.displayName,
        role: profile.role,
        avatarUrl: profile.avatarUrl,
        createdAt: profile.createdAt,
        updatedAt: profile.updatedAt
      }
    })

  } catch (error) {
    console.error('获取账号详情错误:', error)
    return NextResponse.json({ error: '获取账号详情失败' }, { status: 500 })
  }
}

// 更新账号信息
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 验证管理员权限
    const token = request.headers.get('authorization')?.replace('Bearer ', '')
    if (!token) {
      return NextResponse.json({ error: '未提供认证令牌' }, { status: 401 })
    }

    const payload = await verifyToken(token)
    if (!payload || payload.role !== 'admin') {
      return NextResponse.json({ error: '权限不足' }, { status: 403 })
    }

    const body = await request.json()
    const { email, displayName, role, password } = body

    // 验证必填字段
    if (!email || !displayName) {
      return NextResponse.json({ error: '邮箱和显示名称为必填项' }, { status: 400 })
    }

    // 验证邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: '邮箱格式不正确' }, { status: 400 })
    }

    // 验证角色
    if (role && !['user', 'admin'].includes(role)) {
      return NextResponse.json({ error: '角色必须是 user 或 admin' }, { status: 400 })
    }

    // 检查账号是否存在
    const existingProfile = await prisma.profile.findUnique({
      where: { id: params.id }
    })

    if (!existingProfile) {
      return NextResponse.json({ error: '账号不存在' }, { status: 404 })
    }

    // 如果邮箱发生变化，检查新邮箱是否已被使用
    if (email !== existingProfile.userId) {
      const emailExists = await prisma.profile.findUnique({
        where: { userId: email }
      })

      if (emailExists) {
        return NextResponse.json({ error: '该邮箱已被使用' }, { status: 400 })
      }
    }

    // 准备更新数据
    const updateData: any = {
      userId: email,
      displayName,
      role: role || existingProfile.role
    }

    // 如果提供了新密码，则加密并更新
    if (password) {
      if (password.length < 6) {
        return NextResponse.json({ error: '密码长度至少为6个字符' }, { status: 400 })
      }
      updateData.password = await bcrypt.hash(password, 12)
    }

    const updatedProfile = await prisma.profile.update({
      where: { id: params.id },
      data: updateData
    })

    return NextResponse.json({
      success: true,
      account: {
        id: updatedProfile.id,
        userId: updatedProfile.userId,
        email: updatedProfile.userId,
        displayName: updatedProfile.displayName,
        role: updatedProfile.role,
        avatarUrl: updatedProfile.avatarUrl,
        createdAt: updatedProfile.createdAt,
        updatedAt: updatedProfile.updatedAt
      }
    })

  } catch (error) {
    console.error('更新账号错误:', error)
    return NextResponse.json({ error: '更新账号失败' }, { status: 500 })
  }
}

// 删除账号
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 验证管理员权限
    const token = request.headers.get('authorization')?.replace('Bearer ', '')
    if (!token) {
      return NextResponse.json({ error: '未提供认证令牌' }, { status: 401 })
    }

    const payload = await verifyToken(token)
    if (!payload || payload.role !== 'admin') {
      return NextResponse.json({ error: '权限不足' }, { status: 403 })
    }

    // 检查账号是否存在
    const existingProfile = await prisma.profile.findUnique({
      where: { id: params.id }
    })

    if (!existingProfile) {
      return NextResponse.json({ error: '账号不存在' }, { status: 404 })
    }

    // 防止删除自己的账号
    if (existingProfile.userId === payload.userId) {
      return NextResponse.json({ error: '不能删除自己的账号' }, { status: 400 })
    }

    await prisma.profile.delete({
      where: { id: params.id }
    })

    return NextResponse.json({
      success: true,
      message: '账号删除成功'
    })

  } catch (error) {
    console.error('删除账号错误:', error)
    return NextResponse.json({ error: '删除账号失败' }, { status: 500 })
  }
}