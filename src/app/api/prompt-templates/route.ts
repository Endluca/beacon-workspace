import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

// 获取提示词模板列表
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

    // 获取提示词模板列表
    const templates = await prisma.promptTemplate.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    })

    // 映射数据库字段到前端期望的字段
    const mappedTemplates = templates.map(template => ({
      ...template,
      content: template.promptContent
    }))

    return NextResponse.json({
      success: true,
      templates: mappedTemplates
    })
  } catch (error) {
    console.error('获取提示词模板列表失败:', error)
    return NextResponse.json(
      { success: false, error: '服务器内部错误' },
      { status: 500 }
    )
  }
}

// 创建新提示词模板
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

    const { name, content, promptContent, category, style, granularity } = await request.json()

    // 优先使用promptContent，如果没有则使用content
    const templateContent = promptContent || content

    if (!name || !templateContent) {
      return NextResponse.json(
        { success: false, error: '名称和提示词内容不能为空' },
        { status: 400 }
      )
    }

    // 创建提示词模板
    const template = await prisma.promptTemplate.create({
      data: {
        name,
        promptContent: templateContent,
        category: category || 'general',
        style: style || null,
        granularity: granularity || null,
        isActive: true
      }
    })

    // 映射数据库字段到前端期望的字段
    const mappedTemplate = {
      ...template,
      content: template.promptContent
    }

    return NextResponse.json({
      success: true,
      template: mappedTemplate
    })
  } catch (error) {
    console.error('创建提示词模板失败:', error)
    return NextResponse.json(
      { success: false, error: '服务器内部错误' },
      { status: 500 }
    )
  }
}