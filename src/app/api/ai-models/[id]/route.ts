import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

// 获取单个AI模型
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

    const model = await prisma.aiModel.findUnique({
      where: { id: params.id }
    })

    if (!model) {
      return NextResponse.json(
        { success: false, error: '模型不存在' },
        { status: 404 }
      )
    }

    // 映射数据库字段到前端期望的字段
    const mappedModel = {
      ...model,
      modelId: model.modelName
    }

    return NextResponse.json({
      success: true,
      data: mappedModel
    })
  } catch (error) {
    console.error('获取AI模型失败:', error)
    return NextResponse.json(
      { success: false, error: '服务器内部错误' },
      { status: 500 }
    )
  }
}

// 更新AI模型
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

    const { name, description, provider, modelId, apiEndpoint, apiKey, configParams, isActive } = await request.json()

    // 检查模型是否存在
    const existingModel = await prisma.aiModel.findUnique({
      where: { id: params.id }
    })

    if (!existingModel) {
      return NextResponse.json(
        { success: false, error: '模型不存在' },
        { status: 404 }
      )
    }

    // 准备更新数据
    const updateData: any = {}
    if (name !== undefined) updateData.name = name
    if (description !== undefined) updateData.description = description
    if (provider !== undefined) updateData.provider = provider
    if (modelId !== undefined) updateData.modelName = modelId
    if (apiEndpoint !== undefined) updateData.apiEndpoint = apiEndpoint
    if (apiKey !== undefined) updateData.apiKey = apiKey
    if (configParams !== undefined) updateData.configParams = configParams
    if (isActive !== undefined) updateData.isActive = isActive

    // 更新模型
    const updatedModel = await prisma.aiModel.update({
      where: { id: params.id },
      data: updateData
    })

    // 映射数据库字段到前端期望的字段
    const mappedUpdatedModel = {
      ...updatedModel,
      modelId: updatedModel.modelName
    }

    return NextResponse.json({
      success: true,
      data: mappedUpdatedModel,
      message: '模型更新成功'
    })
  } catch (error) {
    console.error('更新AI模型失败:', error)
    return NextResponse.json(
      { success: false, error: '服务器内部错误' },
      { status: 500 }
    )
  }
}

// 删除AI模型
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

    // 检查模型是否存在
    const existingModel = await prisma.aiModel.findUnique({
      where: { id: params.id }
    })

    if (!existingModel) {
      return NextResponse.json(
        { success: false, error: '模型不存在' },
        { status: 404 }
      )
    }

    // 检查是否有相关的大纲生成记录
    const relatedGenerations = await prisma.outlineGeneration.findFirst({
      where: { aiModelId: params.id }
    })

    if (relatedGenerations) {
      return NextResponse.json(
        { success: false, error: '无法删除：该模型已被使用过，请先禁用该模型' },
        { status: 400 }
      )
    }

    // 删除模型
    await prisma.aiModel.delete({
      where: { id: params.id }
    })

    return NextResponse.json({
      success: true,
      message: '模型删除成功'
    })
  } catch (error) {
    console.error('删除AI模型失败:', error)
    return NextResponse.json(
      { success: false, error: '服务器内部错误' },
      { status: 500 }
    )
  }
}