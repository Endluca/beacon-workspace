import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

// 获取单个提示词模板
export async function GET(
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
    if (!payload) {
      return NextResponse.json(
        { success: false, error: '无效的认证令牌' },
        { status: 401 }
      )
    }

    const template = await prisma.promptTemplate.findUnique({
      where: { id: params.id }
    })

    if (!template) {
      return NextResponse.json(
        { success: false, error: '模板不存在' },
        { status: 404 }
      )
    }

    // 映射数据库字段到前端期望的字段
    const mappedTemplate = {
      ...template,
      content: template.promptContent
    }

    return NextResponse.json({
      success: true,
      data: mappedTemplate
    })
  } catch (error) {
    console.error('获取提示词模板失败:', error)
    return NextResponse.json(
      { success: false, error: '服务器内部错误' },
      { status: 500 }
    )
  }
}

// 更新提示词模板
export async function PUT(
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

    const { name, content, promptContent, category, style, granularity, isActive } = await request.json()

    // 检查模板是否存在
    const existingTemplate = await prisma.promptTemplate.findUnique({
      where: { id: params.id }
    })

    if (!existingTemplate) {
      return NextResponse.json(
        { success: false, error: '模板不存在' },
        { status: 404 }
      )
    }

    // 准备更新数据，优先使用promptContent，如果没有则使用content
    const updateData: any = {}
    if (name !== undefined) updateData.name = name
    if (promptContent !== undefined) updateData.promptContent = promptContent
    else if (content !== undefined) updateData.promptContent = content
    if (category !== undefined) updateData.category = category
    if (style !== undefined) updateData.style = style
    if (granularity !== undefined) updateData.granularity = granularity
    if (isActive !== undefined) updateData.isActive = isActive

    // 更新模板
    const updatedTemplate = await prisma.promptTemplate.update({
      where: { id: params.id },
      data: updateData
    })

    // 映射数据库字段到前端期望的字段
    const mappedUpdatedTemplate = {
      ...updatedTemplate,
      content: updatedTemplate.promptContent
    }

    return NextResponse.json({
      success: true,
      data: mappedUpdatedTemplate,
      message: '模板更新成功'
    })
  } catch (error) {
    console.error('更新提示词模板失败:', error)
    return NextResponse.json(
      { success: false, error: '服务器内部错误' },
      { status: 500 }
    )
  }
}

// 删除提示词模板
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

    // 检查模板是否存在
    const existingTemplate = await prisma.promptTemplate.findUnique({
      where: { id: params.id }
    })

    if (!existingTemplate) {
      return NextResponse.json(
        { success: false, error: '模板不存在' },
        { status: 404 }
      )
    }

    // 检查是否有相关的大纲生成记录
    const relatedGenerations = await prisma.outlineGeneration.findFirst({
      where: { promptTemplateId: params.id }
    })

    if (relatedGenerations) {
      return NextResponse.json(
        { success: false, error: '无法删除：该模板已被使用过，请先禁用该模板' },
        { status: 400 }
      )
    }

    // 删除模板
    await prisma.promptTemplate.delete({
      where: { id: params.id }
    })

    return NextResponse.json({
      success: true,
      message: '模板删除成功'
    })
  } catch (error) {
    console.error('删除提示词模板失败:', error)
    return NextResponse.json(
      { success: false, error: '服务器内部错误' },
      { status: 500 }
    )
  }
}