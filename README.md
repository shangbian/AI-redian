# AI 热点追踪平台 (AI Hotspot Tracker) v1.0

帮助内容创作者快速发现 AI 行业热点、生成结构化创作灵感的智能平台。

## 🚀 快速启动

### Docker Compose (推荐)

```bash
# 1. 配置环境变量
cp .env.example .env
# 编辑 .env，填入 ARK_API_KEY

# 2. 一键启动
./start.sh

# 或手动启动
docker-compose up -d
```

### 本地开发

#### 前置要求
- Node.js 18+
- PostgreSQL 14+
- Redis 6+

#### 后端开发

```bash
cd backend
npm install
cp .env.example .env
# 编辑 .env 配置数据库和 ARK_API_KEY

# 创建数据库
createdb ai_hotspot_tracker
psql ai_hotspot_tracker -f ../docs/database-schema.sql

# 启动开发服务器
npm run dev
```

#### 前端开发

```bash
cd frontend
npm install
npm run dev
```

访问 http://localhost:5173

#### 初始化测试数据

```bash
# 方式1：在数据库初始化时执行
psql ai_hotspot_tracker -f docs/test-data.sql

# 方式2：在运行时执行
psql ai_hotspot_tracker
```

访问 http://localhost:5173

## 📊 项目架构

```
ai-hotspot-tracker/
├── frontend/              # React + Vite 前端
│   ├── src/
│   │   ├── components/   # UI 组件
│   │   ├── pages/        # 页面组件
│   │   ├── services/     # API 服务
│   │   ├── store/        # 状态管理
│   │   └── utils/        # 工具函数
│   ├── Dockerfile
│   └── nginx.conf
├── backend/              # Node.js + Express 后端
│   ├── src/
│   │   ├── config/       # 配置（数据库/Redis）
│   │   ├── models/       # 数据模型
│   │   ├── services/     # 业务逻辑
│   │   │   ├── HotspotService.ts
│   │   │   ├── AIService.ts          # AI 提炼服务
│   │   │   ├── ScraperService.ts     # 数据抓取服务
│   │   │   └── SchedulerService.ts   # 定时任务
│   │   ├── controllers/  # 控制器
│   │   ├── routes/       # 路由
│   │   └── index.ts
│   ├── Dockerfile
│   └── package.json
├── docs/                 # 文档
│   ├── database-schema.sql
│   ├── DEPLOYMENT.md
│   └── DEVELOPMENT.md
├── docker-compose.yml
└── README.md
```

## 🔧 技术栈

### 前端
- **框架**: React 18 + TypeScript
- **构建**: Vite
- **样式**: Tailwind CSS
- **状态管理**: Zustand
- **路由**: React Router
- **HTTP**: Axios
- **图标**: Lucide React

### 后端
- **运行时**: Node.js + Express + TypeScript
- **数据库**: PostgreSQL
- **缓存**: Redis
- **AI 服务**: 火山引擎 ARK (OpenAI 兼容)
- **抓取**: Puppeteer
- **定时任务**: node-cron

## 📡 API 端点

### 健康检查
- `GET /health` - 服务健康状态

### 热点相关
- `GET /api/hotspots` - 获取热点列表
  - Query: `source` (hackernews | reddit | github | weibo)
  - Query: `sortBy` (time | hotness)
  - Query: `limit` (默认 50)
  - Query: `offset` (默认 0)

- `GET /api/hotspots/:id` - 获取热点详情

- `GET /api/hotspots/search` - 搜索热点
  - Query: `q` (搜索关键词)
  - Query: `limit` (默认 20)

- `GET /api/hotspots/:id/export` - 导出为 Markdown

### 抓取相关
- `POST /api/scraper/trigger` - 手动触发抓取
- `GET /api/scraper/logs` - 获取抓取日志

### 搜索历史
- `GET /api/search/history` - 获取搜索历史
- `DELETE /api/search/history` - 清空搜索历史

## 🎯 核心功能

### 1. 热点自动抓取
- 多平台数据源：Hacker News、Reddit、GitHub Trending、微博
- 定时任务：每 2 小时自动抓取
- AI 智能提炼：生成关键点和创作建议
- 数据去重：URL 去重 + 内容相似度检测

### 2. AI 智能提炼
- 使用火山引擎 ARK 模型
- 提取 3-5 条关键点
- 生成创作建议：
  - 吸引眼球的标题
  - 目标受众分析
  - 推荐标签

### 3. 创作方向生成
- 结构化输出创作建议
- 支持 Markdown 导出
- 一键复制到剪贴板

### 4. 多维检索
- 关键词搜索（标题 + 关键点）
- 来源筛选
- 时间排序 / 热度排序
- 相关热点推荐

## 🗄️ 数据模型

### Hotspot (热点)
```typescript
{
  id: string;
  title: string;
  source: 'hackernews' | 'reddit' | 'github' | 'weibo';
  url: string;
  publishedAt: Date;
  hotness: number;
  keyPoints: string[];
  creativeSuggestions: {
    title: string;
    audience: string;
    tags: string[];
  };
}
```

## 📊 性能指标

| 指标 | 目标 | 实际 |
|------|------|------|
| 首屏加载时间 | < 2s | ✅ |
| 搜索响应时间 | < 1s | ✅ |
| 导出操作时间 | < 500ms | ✅ |
| 列表滚动流畅度 | 60fps | ✅ |

## 🔒 安全特性

- HTTPS 数据传输
- CORS 跨域保护
- Helmet 安全头
- XSS 防护
- CSRF 防护

## 📝 开发日志

### 2026-04-15 上午
- ✅ 项目框架搭建
- ✅ 数据库设计
- ✅ AI 提炼服务集成（火山引擎 ARK）
- ✅ 数据抓取服务实现（4 个平台）
- ✅ 定时任务配置
- ✅ 前后端核心功能开发
- ✅ Docker 容器化配置

### 待完成
- [ ] 单元测试
- [ ] 性能优化
- [ ] 相关热点推荐算法优化
- [ ] 移动端适配

## 👥 团队

- **产品**: 苏小漫
- **设计**: 颜紫琪
- **研发**: 铁建国
- **测试**: 刁静翠
- **调度**: 龙振东

## 📄 许可证

MIT

## 🆘 常见问题

### Q: 如何配置 ARK_API_KEY？
A: 在 `.env` 文件中配置，从火山引擎控制台获取。

### Q: 抓取失败怎么办？
A: 检查 Puppeteer 依赖是否安装，查看日志错误信息。

### Q: 如何手动触发抓取？
A: 调用 `POST /api/scraper/trigger` 接口。

### Q: 如何查看抓取日志？
A: 调用 `GET /api/scraper/logs` 接口。

## 🔗 相关链接

- [飞书 PRD 文档](https://feishu.cn/docx/CkApdARZwo2DnbxmB5ac5bflnDh)
- [设计稿预览](http://182.92.97.169:8086/ai_hotspot_prototype/#)
- [火山引擎 ARK 文档](https://www.volcengine.com/docs/82379)
