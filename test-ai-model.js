// 测试AI模型创建和测试功能
require('dotenv').config();
const BASE_URL = 'http://localhost:3000';

async function testAIModel() {
  console.log('开始测试AI模型功能...\n');

  try {
    // 1. 管理员登录
    console.log('1. 管理员登录...');
    const loginResponse = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId: 'admin-user'
      }),
    });

    const loginData = await loginResponse.json();
    if (!loginData.success) {
      throw new Error(`登录失败: ${loginData.error}`);
    }

    const authToken = loginResponse.headers.get('set-cookie')?.match(/auth-token=([^;]+)/)?.[1];
    if (!authToken) {
      throw new Error('未获取到认证令牌');
    }
    console.log('✅ 管理员登录成功');

    // 2. 创建AI模型
    console.log('\n2. 创建AI模型...');
    const createModelResponse = await fetch(`${BASE_URL}/api/ai-models`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `auth-token=${authToken}`
      },
      body: JSON.stringify({
        name: 'OpenAI GPT-4o Mini',
        description: '这是一个用于测试的OpenAI GPT-4o Mini模型',
        provider: 'openai',
        modelId: 'openai/gpt-4o-mini',
        apiEndpoint: 'https://openrouter.ai/api/v1/chat/completions',
        apiKey: process.env.OPENROUTER_API_KEY,
        configParams: {},
        isActive: true
      }),
    });

    const createModelData = await createModelResponse.json();
    if (!createModelData.success) {
      throw new Error(`创建模型失败: ${createModelData.error}`);
    }
    console.log('✅ AI模型创建成功:', createModelData.model.name);
    console.log('   模型ID:', createModelData.model.id);
    console.log('   描述:', createModelData.model.description);
    console.log('   模型名称:', createModelData.model.modelName);

    const modelId = createModelData.model.id;

    // 3. 测试AI模型
    console.log('\n3. 测试AI模型...');
    const testModelResponse = await fetch(`${BASE_URL}/api/ai-models/test`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `auth-token=${authToken}`
      },
      body: JSON.stringify({
        modelId: modelId,
        testMessage: '你好，这是一个测试消息。请简短回复确认你能正常工作。'
      }),
    });

    const testModelData = await testModelResponse.json();
    if (!testModelData.success) {
      console.log('❌ AI模型测试失败:', testModelData.error);
    } else {
      console.log('✅ AI模型测试成功!');
      console.log('   模型响应:', testModelData.response);
    }

    // 4. 获取模型列表验证
    console.log('\n4. 验证模型列表...');
    const getModelsResponse = await fetch(`${BASE_URL}/api/ai-models`, {
      headers: {
        'Cookie': `auth-token=${authToken}`
      }
    });

    const getModelsData = await getModelsResponse.json();
    if (!getModelsData.success) {
      throw new Error(`获取模型列表失败: ${getModelsData.error}`);
    }

    const models = getModelsData.data || getModelsData.models || [];
    const createdModel = models.find(model => model.id === modelId);
    if (createdModel) {
      console.log('✅ 模型在列表中找到:');
      console.log('   名称:', createdModel.name);
      console.log('   描述:', createdModel.description);
      console.log('   模型ID:', createdModel.modelName);
      console.log('   API端点:', createdModel.apiEndpoint);
      console.log('   状态:', createdModel.isActive ? '启用' : '禁用');
    } else {
      console.log('❌ 模型在列表中未找到');
    }

    // 5. 测试更新模型
    console.log('\n5. 测试更新模型...');
    const updateModelResponse = await fetch(`${BASE_URL}/api/ai-models/${modelId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `auth-token=${authToken}`
      },
      body: JSON.stringify({
        description: '这是一个更新后的描述 - 测试更新功能'
      }),
    });

    const updateModelData = await updateModelResponse.json();
    if (!updateModelData.success) {
      console.log('❌ 模型更新失败:', updateModelData.error);
    } else {
      console.log('✅ 模型更新成功');
      console.log('   更新后的描述:', updateModelData.data.description);
    }

    console.log('\n🎉 所有测试完成!');

  } catch (error) {
    console.error('❌ 测试过程中发生错误:', error.message);
  }
}

// 运行测试
testAIModel();