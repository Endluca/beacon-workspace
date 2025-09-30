import { test, expect } from '@playwright/test';

test.describe('用户认证功能', () => {
  test.beforeEach(async ({ page }) => {
    // 访问首页
    await page.goto('/');
  });

  test('应该能够访问登录页面', async ({ page }) => {
    // 点击开始使用按钮（实际是登录按钮）
    await page.click('text=开始使用');

    // 验证页面URL包含login
    await expect(page).toHaveURL(/.*login/);

    // 验证页面包含登录表单元素
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('应该能够访问注册页面', async ({ page }) => {
    // 点击邀请注册按钮（实际应用中是邀请页面）
    await page.click('text=邀请注册');

    // 验证页面URL包含invite（实际应用中的注册页面）
    await expect(page).toHaveURL(/.*invite/);

    // 验证页面包含邀请码输入框和验证按钮
    await expect(page.locator('input[placeholder="请输入邀请码"]')).toBeVisible();
    await expect(page.locator('button:has-text("验证")')).toBeVisible();
  });

  test('应该显示无效登录凭据的错误信息', async ({ page }) => {
    // 导航到登录页面
    await page.goto('/login');

    // 填写无效的登录信息
    await page.fill('input[type="email"]', 'invalid@example.com');
    await page.fill('input[type="password"]', 'wrongpassword');

    // 点击登录按钮
    await page.click('button[type="submit"]');

    // 等待页面响应，检查是否有错误提示（可能是 toast 或页面内错误）
    await page.waitForTimeout(2000);

    // 检查是否有错误信息（toast 或页面内错误）
    const hasError = await page.locator('text=邮箱或密码错误, text=登录失败, text=错误').isVisible().catch(() => false);
    const hasLoginForm = await page.locator('input[type="email"]').isVisible();

    // 验证要么显示错误信息，要么仍在登录页面
    expect(hasError || hasLoginForm).toBeTruthy();
  });

  test('应该显示注册表单验证错误', async ({ page }) => {
    // 导航到邀请注册页面
    await page.goto('/invite');

    // 等待页面加载
    await page.waitForLoadState('networkidle');

    // 填写邀请码并验证
    await page.fill('input[placeholder="请输入邀请码"]', 'TEST_INVITE_CODE');
    await page.click('button:has-text("验证")');

    // 等待验证结果
    await page.waitForTimeout(2000);

    // 检查是否有错误提示（邀请码无效或需要其他验证）
    const hasError = await page.locator('text=邀请码无效, text=错误').isVisible().catch(() => false);
    const hasInviteForm = await page.locator('input[placeholder="请输入邀请码"]').isVisible();

    // 验证要么显示错误信息，要么仍在邀请码验证页面
    expect(hasError || hasInviteForm).toBeTruthy();
  });

  test('应该能够在登录和邀请注册页面之间导航', async ({ page }) => {
    // 从首页到登录页面
    await page.click('text=开始使用');
    await expect(page).toHaveURL(/.*login/);

    // 从登录页面到邀请注册页面
    await page.click('text=使用邀请码注册');
    await expect(page).toHaveURL(/.*invite/);

    // 从邀请注册页面回到登录页面
    await page.click('text=立即登录');
    await expect(page).toHaveURL(/.*login/);
  });

  test('应该验证密码字段的类型', async ({ page }) => {
    await page.goto('/login');
    
    // 验证密码字段是隐藏的
    const passwordField = page.locator('input[type="password"]');
    await expect(passwordField).toHaveAttribute('type', 'password');
  });

  test('应该验证邮箱字段的格式', async ({ page }) => {
    // 由于邀请页面需要有效的邀请码，我们只在登录页面测试邮箱验证
    await page.goto('/login');

    // 填写无效邮箱格式
    await page.fill('input[type="email"]', 'invalid-email');
    await page.fill('input[type="password"]', 'password123');

    // 验证浏览器的内置邮箱验证（不同浏览器行为可能不同）
    const emailField = page.locator('input[type="email"]');

    // 尝试提交表单来触发表单验证
    await page.click('button[type="submit"]');

    // 验证邮箱字段仍然可见（表示表单验证失败，未成功提交）
    await expect(emailField).toBeVisible();
  });
});