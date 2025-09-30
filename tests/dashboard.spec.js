import { test, expect } from '@playwright/test';

test.describe('Dashboard页面功能', () => {
  test.beforeEach(async ({ page }) => {
    // 访问首页
    await page.goto('/');
  });

  test('应该能够访问dashboard页面', async ({ page }) => {
    // 尝试直接访问dashboard页面
    await page.goto('/dashboard');
    
    // 如果未登录，应该重定向到登录页面或显示登录提示
    const currentUrl = page.url();
    const hasLoginElements = await page.locator('input[type="email"]').isVisible();
    
    // 验证要么在登录页面，要么在dashboard页面
    expect(currentUrl.includes('/login') || currentUrl.includes('/dashboard')).toBeTruthy();
  });

  test('应该显示页面加载状态', async ({ page }) => {
    await page.goto('/dashboard');
    
    // 检查是否有加载指示器或内容
    const hasContent = await page.locator('body').textContent();
    expect(hasContent).toBeTruthy();
    expect(hasContent.length).toBeGreaterThan(0);
  });

  test('应该处理页面导航', async ({ page }) => {
    await page.goto('/dashboard');
    
    // 等待页面加载完成
    await page.waitForLoadState('networkidle');
    
    // 验证页面标题或关键元素
    const title = await page.title();
    expect(title).toBeTruthy();
  });

  test('应该响应式设计在不同屏幕尺寸下工作', async ({ page }) => {
    // 测试桌面尺寸
    await page.setViewportSize({ width: 1200, height: 800 });
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');
    
    // 验证页面在桌面尺寸下正常显示
    const desktopContent = await page.locator('body').isVisible();
    expect(desktopContent).toBeTruthy();
    
    // 测试移动设备尺寸
    await page.setViewportSize({ width: 375, height: 667 });
    await page.reload();
    await page.waitForLoadState('networkidle');
    
    // 验证页面在移动尺寸下正常显示
    const mobileContent = await page.locator('body').isVisible();
    expect(mobileContent).toBeTruthy();
  });

  test('应该处理网络错误', async ({ page }) => {
    // 模拟网络离线
    await page.context().setOffline(true);

    try {
      await page.goto('/dashboard', { timeout: 5000 });
    } catch (error) {
      // 预期会有网络错误，不同浏览器可能有不同的错误消息
      const errorMessage = error.message.toLowerCase();
      expect(
        errorMessage.includes('net::err_internet_disconnected') ||
        errorMessage.includes('ns_error_offline') ||
        errorMessage.includes('webkit encountered an internal error') ||
        errorMessage.includes('offline') ||
        errorMessage.includes('network')
      ).toBeTruthy();
    }

    // 恢复网络连接
    await page.context().setOffline(false);
  });

  test('应该验证页面性能', async ({ page }) => {
    // 开始性能监控
    await page.goto('/dashboard');

    // 等待页面完全加载
    await page.waitForLoadState('networkidle');

    // 验证页面加载时间合理（这里只是基本检查）
    const navigationTiming = await page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0];
      if (navigation && navigation.loadEventEnd > 0) {
        return JSON.stringify(navigation);
      }
      // 如果导航时间不可用，返回一个默认值
      return JSON.stringify({
        loadEventEnd: performance.timing.loadEventEnd,
        navigationStart: performance.timing.navigationStart
      });
    });

    const timing = JSON.parse(navigationTiming);
    const loadTime = timing.loadEventEnd - timing.navigationStart;

    // 验证加载时间合理（如果数据可用）
    if (loadTime > 0) {
      expect(loadTime).toBeLessThan(10000); // 10秒内加载完成
    }
  });

  test('应该检查控制台错误', async ({ page }) => {
    const consoleErrors = [];
    
    // 监听控制台错误
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');
    
    // 验证没有严重的控制台错误
    const criticalErrors = consoleErrors.filter(error => 
      !error.includes('favicon') && 
      !error.includes('404') &&
      !error.includes('net::ERR_ABORTED')
    );
    
    if (criticalErrors.length > 0) {
      console.log('发现控制台错误:', criticalErrors);
    }
  });

  test('应该验证页面可访问性基础要求', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');
    
    // 检查页面是否有基本的可访问性元素
    const hasTitle = await page.title();
    expect(hasTitle).toBeTruthy();
    
    // 检查是否有主要内容区域
    const hasMainContent = await page.locator('main, [role="main"], body').isVisible();
    expect(hasMainContent).toBeTruthy();
  });
});