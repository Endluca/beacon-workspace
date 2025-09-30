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
    if (!payload) {
      return NextResponse.json(
        { success: false, error: '无效的认证令牌' },
        { status: 401 }
      )
    }

    const { fragment_ids, prompt_template_id, custom_prompt, ai_model_id } = await request.json()

    if (!ai_model_id) {
      return NextResponse.json(
        { success: false, error: 'AI模型不能为空' },
        { status: 400 }
      )
    }

    if (!prompt_template_id && !custom_prompt) {
      return NextResponse.json(
        { success: false, error: '请选择提示词模板或输入自定义提示词' },
        { status: 400 }
      )
    }

    if (!fragment_ids || fragment_ids.length === 0) {
      return NextResponse.json(
        { success: false, error: '请至少选择一条笔记' },
        { status: 400 }
      )
    }

    // 获取提示词模板（如果使用模板）
    let template = null
    let systemPrompt = ''
    
    if (prompt_template_id) {
      template = await prisma.promptTemplate.findFirst({
        where: {
          id: prompt_template_id,
          isActive: true
        }
      })

      if (!template) {
        return NextResponse.json(
          { success: false, error: '提示词模板不存在或已禁用' },
          { status: 404 }
        )
      }
      
      systemPrompt = template.promptContent
    } else {
      systemPrompt = custom_prompt
    }

    // 获取AI模型配置
    const model = await prisma.aiModel.findFirst({
      where: {
        id: ai_model_id,
        isActive: true
      }
    }) as any

    if (!model) {
      return NextResponse.json(
        { success: false, error: 'AI模型不存在或已禁用' },
        { status: 404 }
      )
    }

    // 获取相关笔记内容
    const fragments = await prisma.fragment.findMany({
      where: {
        id: { in: fragment_ids },
        userId: payload.userId
      },
      select: {
        title: true,
        content: true
      }
    })

    if (!fragments || fragments.length === 0) {
      return NextResponse.json(
        { success: false, error: '未找到选中的笔记' },
        { status: 404 }
      )
    }

    // 构建用户内容，将不同笔记分开标记
    const userContent = fragments
      .map((fragment, index) => {
        return `【笔记 ${index + 1}】
标题：${fragment.title || '无标题'}
内容：${fragment.content}
`
      })
      .join('\n---\n\n')

    // 检查模型API密钥
    if (!model.apiKey) {
      return NextResponse.json(
        { success: false, error: '模型API密钥未配置' },
        { status: 500 }
      )
    }

    // 解析模型配置参数，并设置默认值
    let configParams = typeof model.configParams === 'string' 
      ? JSON.parse(model.configParams) 
      : model.configParams

    // 确保有合适的默认配置
    configParams = {
      max_tokens: 2048,
      temperature: 0.7,
      ...configParams
    }

    const response = await fetch(model.apiEndpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${model.apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.NEXTAUTH_URL || 'http://localhost:3000'
      },
      body: JSON.stringify({
        model: model.modelName,
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: `请根据以下笔记内容生成大纲：

${userContent}

请分析这些笔记的内容，提取核心观点，并生成一个结构化的大纲。`
          }
        ],
        ...configParams
      })
    })

    if (!response.ok) {
      const errorData = await response.text()
      console.error('AI API错误:', errorData)
      return NextResponse.json(
        { success: false, error: 'AI服务调用失败' },
        { status: 500 }
      )
    }

    const aiResponse = await response.json()
    const generatedOutline = aiResponse.choices?.[0]?.message?.content

    if (!generatedOutline) {
      return NextResponse.json(
        { success: false, error: 'AI生成大纲失败' },
        { status: 500 }
      )
    }

    // 保存生成记录
    let outlineRecord = null
    try {
      outlineRecord = await prisma.outlineGeneration.create({
        data: {
          userId: payload.userId,
          promptTemplateId: prompt_template_id || null,
          aiModelId: ai_model_id,
          inputFragments: fragment_ids,
          generatedOutline,
          style: template?.style || 'custom',
          granularity: template?.granularity || 'detailed'
        }
      })
    } catch (saveError) {
      console.error('保存大纲记录失败:', saveError)
    }

    return NextResponse.json({
      success: true,
      outline: generatedOutline,
      data: {
        record_id: outlineRecord?.id,
        template: template ? {
          name: template.name,
          style: template.style,
          granularity: template.granularity
        } : null,
        model: {
          name: model.name,
          provider: model.provider
        }
      },
      message: '大纲生成成功'
    })
  } catch (error) {
    console.error('生成大纲失败:', error)
    return NextResponse.json(
      { success: false, error: '服务器内部错误' },
      { status: 500 }
    )
  }
}