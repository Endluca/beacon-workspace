import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

// 获取笔记列表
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
    if (!payload) {
      return NextResponse.json(
        { success: false, error: '无效的认证令牌' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const query = searchParams.get('query')
    const type = searchParams.get('type')
    const tags = searchParams.get('tags')?.split(',')
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    // 构建查询条件
    const where: any = {
      userId: payload.userId
    }

    if (type) {
      where.type = type
    }

    if (query) {
      where.OR = [
        { title: { contains: query, mode: 'insensitive' } },
        { content: { contains: query, mode: 'insensitive' } }
      ]
    }

    if (tags && tags.length > 0) {
      where.tags = {
        hasSome: tags
      }
    }

    // 获取笔记列表
    const [fragments, total] = await Promise.all([
      prisma.fragment.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit
      }),
      prisma.fragment.count({ where })
    ])

    return NextResponse.json({
      success: true,
      data: {
        fragments,
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + limit < total
        }
      }
    })
  } catch (error) {
    console.error('获取笔记失败:', error)
    return NextResponse.json(
      { success: false, error: '服务器内部错误' },
      { status: 500 }
    )
  }
}

// 创建新笔记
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
    if (!payload) {
      return NextResponse.json(
        { success: false, error: '无效的认证令牌' },
        { status: 401 }
      )
    }

    const { title, content, type, audioUrl, tags } = await request.json()

    if (!title || !content || !type) {
      return NextResponse.json(
        { success: false, error: '标题、内容和类型不能为空' },
        { status: 400 }
      )
    }

    const fragment = await prisma.fragment.create({
      data: {
        userId: payload.userId,
        title,
        content,
        type,
        audioUrl,
        tags: tags || []
      }
    })

    return NextResponse.json({
      success: true,
      data: fragment,
      message: '笔记创建成功'
    })
  } catch (error) {
    console.error('创建笔记失败:', error)
    return NextResponse.json(
      { success: false, error: '服务器内部错误' },
      { status: 500 }
    )
  }
}