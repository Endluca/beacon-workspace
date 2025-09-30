# 思维组件化工作台

一个基于AI的智能写作助手平台，帮助用户将零散的思维片段组织成结构化的文章大纲。

## 项目简介

思维组件化工作台是一个创新的写作辅助工具，它允许用户：

- 📝 **灵感收集**：快速记录和管理思维片段
- 🤖 **AI大纲生成**：基于收集的片段智能生成文章大纲
- 🎯 **多样化输出**：支持文章、演讲稿、报告等多种写作样式
- 👥 **邀请制注册**：通过邀请码控制用户访问
- 🛠️ **管理后台**：完整的用户、模板和AI模型管理功能

## 技术栈

- **前端框架**：Next.js 14 (App Router)
- **UI组件库**：shadcn/ui + Tailwind CSS
- **数据库**：PostgreSQL + Prisma ORM
- **认证系统**：JWT + 本地认证
- **AI集成**：OpenRouter API
- **开发语言**：TypeScript
- **状态管理**：React Hooks
- **图标库**：Lucide React

## 功能特性

### 用户功能
- ✅ 邀请码注册和登录
- ✅ 思维片段的创建、编辑、删除
- ✅ 多维度搜索和筛选（关键词、类型、标签）
- ✅ AI驱动的大纲生成
- ✅ 多种写作样式支持（文章、演讲稿、报告、创意写作、自由发散）
- ✅ 大纲粒度控制（概览、详细）

### 管理员功能
- ✅ 邀请码生成和管理
- ✅ 提示词模板配置
- ✅ AI模型参数设置
- ✅ 用户权限管理

## 项目结构

```
信标mvp/
├── src/
│   ├── app/                    # Next.js App Router页面
│   │   ├── admin/              # 管理员后台
│   │   │   ├── models/         # AI模型配置
│   │   │   ├── prompts/        # 提示词模板管理
│   │   │   └── page.tsx        # 管理员主页
│   │   ├── api/                # API路由
│   │   │   ├── auth/           # 认证相关API
│   │   │   ├── fragments/      # 笔记管理API
│   │   │   └── generate-outline/ # AI大纲生成API
│   │   ├── dashboard/          # 灵感中心
│   │   ├── invite/             # 邀请注册页面
│   │   ├── login/              # 登录页面
│   │   ├── workshop/           # 写作工作台
│   │   ├── globals.css         # 全局样式
│   │   ├── layout.tsx          # 根布局
│   │   └── page.tsx            # 首页
│   ├── components/             # 可复用组件
│   │   └── ui/                 # shadcn/ui组件
│   ├── lib/                    # 工具库
│   │   ├── auth-client.ts      # 认证客户端
│   │   ├── auth.ts             # 认证工具函数
│   │   └── prisma.ts           # Prisma客户端配置
│   └── types/                  # TypeScript类型定义
│       ├── database.ts         # 数据库类型
│       └── index.ts            # 通用类型
├── prisma/
│   ├── migrations/             # 数据库迁移文件
│   └── schema.prisma           # 数据库模式定义
├── .env.local                  # 环境变量配置
├── package.json                # 项目依赖
├── tailwind.config.js          # Tailwind配置
├── tsconfig.json               # TypeScript配置
└── README.md                   # 项目说明
```

## 安装和运行

### 前置要求

- Node.js 18+ 
- npm 或 pnpm
- PostgreSQL 数据库
- OpenRouter API密钥

### 1. 克隆项目

```bash
git clone <repository-url>
cd 信标mvp
```

### 2. 安装依赖

```bash
npm install
# 或
pnpm install
```

### 3. 环境变量配置

创建 `.env.local` 文件并配置以下环境变量：

```env
# 数据库配置
DATABASE_URL="postgresql://username:password@localhost:5432/database_name"

# JWT 配置
JWT_SECRET=your_jwt_secret_key

# OpenRouter API配置
OPENROUTER_API_KEY=your_openrouter_api_key

# NextAuth配置
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000
```

### 4. 数据库设置

1. 确保PostgreSQL数据库运行
2. 运行Prisma迁移：
```bash
npx prisma migrate dev
```
3. 生成Prisma客户端：
```bash
npx prisma generate
```
3. 确保RLS（行级安全）策略已正确配置

### 5. 启动开发服务器

```bash
npm run dev
# 或
pnpm dev
```

访问 [http://localhost:3000](http://localhost:3000) 查看应用。

## 数据库架构

### 主要数据表

- **profiles** - 用户资料表
- **invitation_codes** - 邀请码管理
- **note_fragments** - 思维片段存储
- **prompt_templates** - 提示词模板
- **ai_models** - AI模型配置
- **outline_generations** - 大纲生成记录

### 权限控制

- 使用JWT Token实现用户认证
- 支持普通用户和管理员角色
- API接口包含完整的权限验证
- 基于Prisma的数据访问控制

## API接口

### 认证相关
- `POST /api/auth/verify-invitation` - 验证邀请码
- `POST /api/auth/register` - 用户注册

### 笔记管理
- `GET /api/fragments` - 获取笔记列表
- `POST /api/fragments` - 创建新笔记
- `GET /api/fragments/[id]` - 获取单个笔记
- `PUT /api/fragments/[id]` - 更新笔记
- `DELETE /api/fragments/[id]` - 删除笔记

### AI功能
- `POST /api/generate-outline` - 生成AI大纲

## 部署

### Vercel部署（推荐）

1. 将代码推送到GitHub
2. 在Vercel中导入项目
3. 配置环境变量
4. 部署完成

### 其他平台

项目支持任何支持Next.js的托管平台，如：
- Netlify
- Railway
- DigitalOcean App Platform

## 开发指南

### 代码规范

- 使用TypeScript进行类型安全开发
- 遵循ESLint和Prettier配置
- 组件文件使用PascalCase命名
- 工具函数使用camelCase命名

### 添加新功能

1. 在 `src/types/` 中定义相关类型
2. 创建数据库迁移文件（如需要）
3. 实现API接口（在 `src/app/api/` 中）
4. 创建前端页面和组件
5. 添加相应的测试

### 调试技巧

- 使用浏览器开发者工具查看网络请求
- 检查数据库连接和查询日志
- 使用Prisma Studio查看数据库内容：`npx prisma studio`
- 使用 `console.log` 进行调试（记得在生产环境中移除）

## 常见问题

### Q: 如何重置数据库？
A: 运行 `npx prisma migrate reset` 重置数据库并重新应用所有迁移。

### Q: AI生成失败怎么办？
A: 检查OpenRouter API密钥是否正确配置，以及网络连接是否正常。

### Q: 如何添加新的AI模型？
A: 在管理员后台的AI模型配置页面中添加新模型。

### Q: 邀请码在哪里生成？
A: 管理员可以在管理后台的主页面生成和管理邀请码。

## 贡献指南

1. Fork项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建Pull Request

## 许可证

本项目采用MIT许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 联系方式

如有问题或建议，请通过以下方式联系：

- 项目Issues: [GitHub Issues](https://github.com/your-repo/issues)
- 邮箱: your-email@example.com

---

**注意**: 这是一个MVP版本，部分功能可能还在持续优化中。欢迎提供反馈和建议！