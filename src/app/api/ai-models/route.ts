import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

// 获取AI模型列表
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

    // 获取AI模型列表
    const models = await prisma.aiModel.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    })

    // 映射数据库字段到前端期望的字段
    const mappedModels = models.map(model => ({
      ...model,
      modelId: model.modelName // 将modelName映射为modelId
    }))

    return NextResponse.json({
      success: true,
      data: mappedModels
    })
  } catch (error) {
    console.error('获取AI模型列表失败:', error)
    return NextResponse.json(
      { success: false, error: '服务器内部错误' },
      { status: 500 }
    )
  }
}

// 创建新AI模型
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

    const { name, description, provider, modelId, apiEndpoint, apiKey, configParams, isActive } = await request.json()

    if (!name || !provider || !modelId || !apiEndpoint) {
      return NextResponse.json(
        { success: false, error: '名称、提供商、模型ID和API端点不能为空' },
        { status: 400 }
      )
    }

    // 创建AI模型
    const model = await prisma.aiModel.create({
      data: {
        name,
        description: description || '',
        provider,
        modelName: modelId,
        apiEndpoint,
        apiKey: apiKey || '',
        configParams: configParams || {},
        isActive: isActive !== undefined ? isActive : true
      } as any
    })

    // 映射数据库字段到前端期望的字段
    const mappedModel = {
      ...model,
      modelId: model.modelName
    }

    return NextResponse.json({
      success: true,
      model: mappedModel
    })
  } catch (error) {
    console.error('创建AI模型失败:', error)
    return NextResponse.json(
      { success: false, error: '服务器内部错误' },
      { status: 500 }
    )
  }
}