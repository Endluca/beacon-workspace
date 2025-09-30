import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken, createUser } from '@/lib/auth'

export async function GET(request: NextRequest) {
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

    // 获取查询参数
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || ''
    const role = searchParams.get('role') || 'all'

    // 构建查询条件
    const where: any = {}
    
    if (search) {
      where.OR = [
        { displayName: { contains: search, mode: 'insensitive' } },
        { userId: { contains: search, mode: 'insensitive' } }
      ]
    }

    if (role !== 'all') {
      where.role = role
    }

    // 获取总数
    const total = await prisma.profile.count({ where })

    // 获取账号列表
    const profiles = await prisma.profile.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    })

    // 格式化返回数据
    const accounts = profiles.map(profile => ({
      id: profile.id,
      userId: profile.userId,
      email: profile.userId, // userId就是邮箱
      displayName: profile.displayName,
      role: profile.role,
      avatarUrl: profile.avatarUrl,
      createdAt: profile.createdAt,
      updatedAt: profile.updatedAt
    }))

    return NextResponse.json({
      success: true,
      accounts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })

  } catch (error) {
    console.error('获取账号列表错误:', error)
    return NextResponse.json({ error: '获取账号列表失败' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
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
    const { email, displayName, role = 'user', password } = body

    // 验证必填字段
    if (!email || !displayName || !password) {
      return NextResponse.json({ error: '邮箱、显示名称和密码为必填项' }, { status: 400 })
    }

    // 验证邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: '邮箱格式不正确' }, { status: 400 })
    }

    // 验证角色
    if (!['user', 'admin'].includes(role)) {
      return NextResponse.json({ error: '角色必须是 user 或 admin' }, { status: 400 })
    }

    // 检查邮箱是否已存在
    const existingProfile = await prisma.profile.findUnique({
      where: { userId: email }
    })

    if (existingProfile) {
      return NextResponse.json({ error: '该邮箱已被注册' }, { status: 400 })
    }

    // 创建用户
    const user = await createUser({
      userId: email, // 使用邮箱作为userId
      displayName,
      password,
      role
    })

    if (!user) {
      return NextResponse.json({ error: '创建账号失败' }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      account: {
        id: user.id,
        userId: user.userId,
        email: user.userId,
        displayName: user.displayName,
        role: user.role,
        avatarUrl: user.avatarUrl
      }
    })

  } catch (error) {
    console.error('创建账号错误:', error)
    return NextResponse.json({ error: '创建账号失败' }, { status: 500 })
  }
}