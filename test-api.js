// 使用内置的fetch API (Node.js 18+)

const BASE_URL = 'http://localhost:3000';

async function testAPI() {
  console.log('开始测试API...\n');

  try {
    // 1. 测试管理员登录
    console.log('1. 测试管理员登录...');
    const loginResponse = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId: 'admin-user'
      })
    });

    if (loginResponse.ok) {
      const loginData = await loginResponse.json();
      console.log('✅ 登录成功:', loginData.message);
      
      // 获取cookie
      const cookies = loginResponse.headers.get('set-cookie');
      const authToken = cookies?.match(/auth-token=([^;]+)/)?.[1];
      
      if (authToken) {
        console.log('✅ 获取到认证令牌');
        
        // 2. 测试获取用户信息
        console.log('\n2. 测试获取用户信息...');
        const meResponse = await fetch(`${BASE_URL}/api/auth/me`, {
          headers: {
            'Cookie': `auth-token=${authToken}`
          }
        });
        
        if (meResponse.ok) {
          const userData = await meResponse.json();
          console.log('✅ 获取用户信息成功:', userData.data);
        } else {
          console.log('❌ 获取用户信息失败:', await meResponse.text());
        }
        
        // 3. 测试获取fragments
        console.log('\n3. 测试获取fragments...');
        const fragmentsResponse = await fetch(`${BASE_URL}/api/fragments`, {
          headers: {
            'Cookie': `auth-token=${authToken}`
          }
        });
        
        if (fragmentsResponse.ok) {
          const fragmentsData = await fragmentsResponse.json();
          console.log('✅ 获取fragments成功:', fragmentsData.data);
        } else {
          console.log('❌ 获取fragments失败:', await fragmentsResponse.text());
        }
        
      } else {
        console.log('❌ 未能获取认证令牌');
      }
    } else {
      console.log('❌ 登录失败:', await loginResponse.text());
    }

  } catch (error) {
    console.error('❌ 测试过程中出现错误:', error.message);
  }
}

testAPI();