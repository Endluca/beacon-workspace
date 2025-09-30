import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

// 验证JWT token并获取用户信息
function getUserFromRequest(request: NextRequest) {
  // 获取认证令牌 - 支持从cookie和header中读取
  const token = request.cookies.get('auth-token')?.value || 
                request.headers.get('authorization')?.replace('Bearer ', '')
  
  if (!token) {
    return null
  }
  
  // 验证令牌
  const payload = verifyToken(token)
  if (!payload) {
    return null
  }
  
  return payload
}

// 获取单个笔记
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json(
        { success: false, error: '未授权访问' },
        { status: 401 }
      )
    }

    const fragment = await prisma.fragment.findFirst({
      where: {
        id: params.id,
        userId: user.userId
      }
    })

    if (!fragment) {
      return NextResponse.json(
        { success: false, error: '笔记不存在' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: fragment
    })
  } catch (error) {
    console.error('获取笔记失败:', error)
    return NextResponse.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    )
  }
}

// 更新笔记
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json(
        { success: false, error: '未授权访问' },
        { status: 401 }
      )
    }

    const { title, content, tags, metadata } = await request.json()

    const updateData: any = {}
    if (title !== undefined) updateData.title = title
    if (content !== undefined) updateData.content = content
    if (tags !== undefined) updateData.tags = tags
    if (metadata !== undefined) updateData.metadata = metadata

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, error: '没有提供更新数据' },
        { status: 400 }
      )
    }

    // 检查笔记是否存在且属于当前用户
    const existingFragment = await prisma.fragment.findFirst({
      where: {
        id: params.id,
        userId: user.userId
      }
    })

    if (!existingFragment) {
      return NextResponse.json(
        { success: false, error: '笔记不存在' },
        { status: 404 }
      )
    }

    const fragment = await prisma.fragment.update({
      where: {
        id: params.id
      },
      data: updateData
    })

    return NextResponse.json({
      success: true,
      data: fragment,
      message: '笔记更新成功'
    })
  } catch (error) {
    console.error('更新笔记失败:', error)
    return NextResponse.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    )
  }
}

// 删除笔记
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json(
        { success: false, error: '未授权访问' },
        { status: 401 }
      )
    }

    // 检查笔记是否存在且属于当前用户
    const existingFragment = await prisma.fragment.findFirst({
      where: {
        id: params.id,
        userId: user.userId
      }
    })

    if (!existingFragment) {
      return NextResponse.json(
        { success: false, error: '笔记不存在' },
        { status: 404 }
      )
    }

    await prisma.fragment.delete({
      where: {
        id: params.id
      }
    })

    return NextResponse.json({
      success: true,
      message: '笔记删除成功'
    })
  } catch (error) {
    console.error('删除笔记失败:', error)
    return NextResponse.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    )
  }
}