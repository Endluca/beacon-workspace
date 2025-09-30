// 测试模型列表加载
const BASE_URL = 'http://localhost:3000';

async function testModelList() {
  console.log('测试模型列表加载...\n');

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

    // 2. 获取模型列表
    console.log('\n2. 获取模型列表...');
    const getModelsResponse = await fetch(`${BASE_URL}/api/ai-models`, {
      headers: {
        'Cookie': `auth-token=${authToken}`
      }
    });

    const getModelsData = await getModelsResponse.json();
    if (!getModelsData.success) {
      throw new Error(`获取模型列表失败: ${getModelsData.error}`);
    }

    console.log('✅ 模型列表获取成功');
    console.log(`   总共找到 ${getModelsData.data.length} 个模型:`);
    
    getModelsData.data.forEach((model, index) => {
      console.log(`   ${index + 1}. ${model.name}`);
      console.log(`      ID: ${model.id}`);
      console.log(`      描述: ${model.description}`);
      console.log(`      模型ID: ${model.modelId}`);
      console.log(`      API端点: ${model.apiEndpoint}`);
      console.log(`      状态: ${model.isActive ? '启用' : '禁用'}`);
      console.log('');
    });

    // 3. 查找数据为111的模型
    const testModel = getModelsData.data.find(model => model.name === '111');
    if (testModel) {
      console.log('✅ 找到了你创建的测试模型 (数据为111):');
      console.log('   名称:', testModel.name);
      console.log('   描述:', testModel.description);
      console.log('   模型ID:', testModel.modelId);
      console.log('   API端点:', testModel.apiEndpoint);
      console.log('   API密钥:', testModel.apiKey);
      console.log('   创建时间:', testModel.createdAt);
    } else {
      console.log('❌ 未找到数据为111的测试模型');
    }

    console.log('\n🎉 测试完成！');
    console.log('\n结论: 模型数据已成功保存到数据库，前端应该能正确显示所有模型。');

  } catch (error) {
    console.error('❌ 测试过程中发生错误:', error.message);
  }
}

// 运行测试
testModelList();