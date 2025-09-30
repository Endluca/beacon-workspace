import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('开始种子数据插入...')

  // 创建默认的AI模型
  const aiModels = [
    {
      id: 'gpt-4o',
      name: 'GPT-4o',
      provider: 'openai',
      modelName: 'openai/gpt-4o',
      apiEndpoint: 'https://openrouter.ai/api/v1/chat/completions',
      configParams: {
        max_tokens: 4096,
        temperature: 0.7
      },
      isActive: true
    },
    {
      id: 'claude-3-5-sonnet',
      name: 'Claude 3.5 Sonnet',
      provider: 'anthropic',
      modelName: 'anthropic/claude-3.5-sonnet',
      apiEndpoint: 'https://openrouter.ai/api/v1/chat/completions',
      configParams: {
        max_tokens: 4096,
        temperature: 0.7
      },
      isActive: true
    },
    {
      id: 'gemini-pro',
      name: 'Gemini Pro',
      provider: 'google',
      modelName: 'google/gemini-pro',
      apiEndpoint: 'https://openrouter.ai/api/v1/chat/completions',
      configParams: {
        max_tokens: 4096,
        temperature: 0.7
      },
      isActive: true
    }
  ]

  for (const model of aiModels) {
    await prisma.aiModel.upsert({
      where: { id: model.id },
      update: {},
      create: model
    })
  }

  // 创建默认的提示词模板
  const promptTemplates = [
    {
      id: 'outline-generation',
      name: '大纲生成',
      category: 'outline',
      promptContent: '请根据以下内容生成一个详细的大纲：\n\n{content}\n\n要求：\n1. 结构清晰，层次分明\n2. 包含主要观点和支撑细节\n3. 使用markdown格式\n4. 适合进一步扩展',
      style: 'structured',
      granularity: 'detailed'
    },
    {
      id: 'content-summary',
      name: '内容总结',
      category: 'summary',
      promptContent: '请对以下内容进行总结：\n\n{content}\n\n要求：\n1. 提取核心观点\n2. 保持原意不变\n3. 语言简洁明了\n4. 突出重点信息',
      style: 'concise',
      granularity: 'overview'
    },
    {
      id: 'content-expansion',
      name: '内容扩展',
      category: 'expansion',
      promptContent: '请对以下内容进行详细扩展：\n\n{content}\n\n要求：\n1. 保持原有逻辑结构\n2. 增加具体例子和细节\n3. 丰富表达方式\n4. 确保内容连贯性',
      style: 'detailed',
      granularity: 'comprehensive'
    }
  ]

  for (const template of promptTemplates) {
    await prisma.promptTemplate.upsert({
      where: { id: template.id },
      update: {},
      create: template
    })
  }

  // 生成默认密码哈希
  const defaultPassword = await bcrypt.hash('123456', 10)

  // 创建管理员用户
  await prisma.profile.upsert({
    where: { userId: 'admin-user' },
    update: {},
    create: {
      id: 'admin-user',
      userId: 'admin-user',
      displayName: '系统管理员',
      role: 'admin',
      password: defaultPassword
    }
  })

  // 创建普通用户
  const regularUsers = [
    {
      id: 'alaricid',
      userId: 'alaricid',
      displayName: 'Alaric',
      role: 'user',
      password: defaultPassword
    },
    {
      id: 'test-user',
      userId: 'test-user',
      displayName: '测试用户',
      role: 'user',
      password: defaultPassword
    }
  ]

  for (const user of regularUsers) {
    await prisma.profile.upsert({
      where: { userId: user.userId },
      update: {},
      create: user
    })
  }

  console.log('种子数据插入完成！')
  console.log('- 已创建 3 个AI模型')
  console.log('- 已创建 3 个提示词模板')
  console.log('- 已创建管理员用户')
  console.log('- 已创建 2 个普通用户')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })