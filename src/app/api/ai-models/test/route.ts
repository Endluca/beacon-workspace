import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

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

    const { modelId, testMessage } = await request.json()

    console.log('测试请求数据:', { modelId, testMessage })

    if (!modelId || !testMessage) {
      console.log('验证失败: 缺少必要参数')
      return NextResponse.json(
        { success: false, error: '模型ID和测试消息不能为空' },
        { status: 400 }
      )
    }

    // 获取模型信息
    const model = await prisma.aiModel.findUnique({
      where: { id: modelId }
    }) as any

    console.log('找到的模型:', model ? { id: model.id, name: model.name, isActive: model.isActive, hasApiKey: !!model.apiKey } : null)

    if (!model) {
      console.log('模型不存在:', modelId)
      return NextResponse.json(
        { success: false, error: '模型不存在' },
        { status: 404 }
      )
    }

    if (!model.isActive) {
      console.log('模型未启用:', modelId)
      return NextResponse.json(
        { success: false, error: '模型未启用' },
        { status: 400 }
      )
    }

    if (!model.apiKey) {
      console.log('模型未配置API密钥:', modelId)
      return NextResponse.json(
        { success: false, error: '模型未配置API密钥' },
        { status: 400 }
      )
    }

    // 解析模型配置参数
    let configParams = typeof model.configParams === 'string' 
      ? JSON.parse(model.configParams) 
      : model.configParams

    // 为测试设置合适的配置
    const testConfigParams = {
      temperature: 0.7,
      ...configParams,
      max_tokens: Math.min(configParams?.max_tokens || 200, 200) // 测试时限制最大tokens
    }

    // 调用AI模型API进行测试
    const requestBody = {
      model: model.modelName,
      messages: [
        {
          role: 'user',
          content: testMessage
        }
      ],
      ...testConfigParams
    }

    console.log('API调用信息:', {
      endpoint: model.apiEndpoint,
      modelName: model.modelName,
      hasApiKey: !!model.apiKey,
      requestBody
    })

    const response = await fetch(model.apiEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${model.apiKey}`,
        'HTTP-Referer': process.env.NEXTAUTH_URL || 'http://localhost:3000'
      },
      body: JSON.stringify(requestBody)
    })

    console.log('API响应状态:', response.status, response.statusText)

    let data
    if (!response.ok) {
      const errorText = await response.text()
      console.log('API错误响应:', errorText)
      return NextResponse.json(
        { success: false, error: `API调用失败: ${response.status} ${errorText}` },
        { status: 400 }
      )
    }

    try {
      data = await response.json()
    } catch (parseError) {
      return NextResponse.json(
        { success: false, error: `API响应格式错误，无法解析JSON响应` },
        { status: 400 }
      )
    }
    
    // 提取响应内容
    let responseContent = ''
    if (data.choices && data.choices[0] && data.choices[0].message) {
      responseContent = data.choices[0].message.content
    } else if (data.content && data.content[0] && data.content[0].text) {
      // Anthropic格式
      responseContent = data.content[0].text
    } else {
      responseContent = JSON.stringify(data)
    }

    return NextResponse.json({
      success: true,
      response: responseContent,
      model: model.name
    })
  } catch (error) {
    console.error('测试AI模型失败:', error)
    return NextResponse.json(
      { success: false, error: '服务器内部错误' },
      { status: 500 }
    )
  }
}