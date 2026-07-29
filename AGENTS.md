# 项目上下文

## 技术栈

- **核心**: Vite 8, TypeScript, Express, React 19
- **路由**: React Router DOM
- **UI**: Tailwind CSS
- **发音**: Web Speech API (浏览器原生) + coze-coding-dev-sdk TTS/ASR
- **存储**: localStorage + Supabase (账号系统)

## 目录结构

```
├── scripts/            # 构建与启动脚本
│   ├── build.sh        # 构建脚本
│   ├── dev.sh          # 开发环境启动脚本
│   ├── prepare.sh      # 预处理脚本
│   └── start.sh        # 生产环境启动脚本
├── server/             # 服务端逻辑（Express，提供SPA静态文件服务）
│   ├── routes/         # API 路由（含 /api/tts, /api/asr 语音接口，/api/supabase-config 认证配置）
│   ├── server.ts       # Express 服务入口
│   └── vite.ts         # Vite 中间件集成
├── src/                # 前端源码
│   ├── main.tsx        # React 入口
│   ├── App.tsx         # 路由配置
│   ├── index.css       # 全局样式（含主题变量、动画）
│   ├── types/          # TypeScript 类型定义
│   │   └── index.ts
│   ├── data/           # 课程数据
│   │   ├── courses.ts
│   │   └── achievements.ts  # 成就定义与检查逻辑
│   ├── hooks/          # 自定义 Hooks
│   │   └── useLocalStorage.ts
│   ├── utils/          # 工具函数
│   │   ├── speech.ts   # Web Speech API 封装 + 音效 + 语音识别
│   │   ├── scoring.ts  # 评分/评级/连击计算
│   │   ├── levels.ts   # 等级/经验值系统
│   │   └── challenges.ts # 每日挑战生成与进度更新
│   ├── components/     # 通用组件
│   │   └── Layout.tsx  # 布局 + 导航
│   └── pages/          # 页面组件
│       ├── HomePage.tsx        # 首页（含等级卡片、每日挑战入口）
│       ├── CourseListPage.tsx  # 课程列表
│       ├── CourseDetailPage.tsx # 课程详情
│       ├── PracticePage.tsx    # 练习页（含三种模式 + 错题复习）
│       ├── StatsPage.tsx       # 学习数据统计
│       ├── AchievementsPage.tsx # 学习中心（成就/等级/错题本/每日挑战）
│       ├── LoginPage.tsx       # 登录注册页（邮箱/手机号）
│       └── ProfilePage.tsx     # 个人资料页（用户信息/学习数据）
│   ├── storage/        # 存储层
│   │   └── database/   # 数据库客户端
│   │       └── supabase-client.ts  # Supabase 客户端初始化
│   └── lib/            # 库文件
│       ├── supabase-config-inject.tsx  # Supabase 配置注入
│       └── supabase-browser.ts         # 浏览器端 Supabase 客户端
── index.html          # 入口 HTML
├── package.json        # 项目依赖管理
├── tsconfig.json       # TypeScript 配置
└── vite.config.ts      # Vite 配置（含 React 插件）
```

## 功能模块

- **连词成句 (build)**: 逐词输入英文，系统逐步拼接反馈
- **中译英 (translate)**: 看中文打英文完整句子
- **听写模式 (dictation)**: 听发音写句子（Web Speech API）
- **语音服务**: 后端 TTS（coze-coding-dev-sdk）+ 前端 ASR（MediaRecorder + 后端识别）
- **游戏化**: 连击系统、SSS评级、积分统计
- **成就系统**: 20+ 成就徽章（成长/连击/坚持/精通/特别），解锁动画+奖励积分
- **等级系统**: 11级成长路线（英语萌新→英语之神），经验值可视化
- **每日挑战**: 基于日期种子生成，支持积分/连击/句数/模式四种类型
- **错题本**: 自动收集错题，掌握度追踪（连续答对3次标记为已掌握），支持错题复习模式
- **课程管理**: 预置5套课程，进度localStorage持久化
- **学习数据**: 热力图、学习时长、连击记录
- **账号系统**: Supabase Auth 认证（邮箱/手机号登录注册），个人资料页，学习数据云端同步

## 包管理规范

**仅允许使用 pnpm** 作为包管理器，**严禁使用 npm 或 yarn**。
**常用命令**：
- 安装依赖：`pnpm add <package>`
- 安装开发依赖：`pnpm add -D <package>`
- 安装所有依赖：`pnpm install`
- 移除依赖：`pnpm remove <package>`

## 开发规范

- 使用 Tailwind CSS 进行样式开发
- 主题切换通过 CSS 变量 + `.dark` class 实现
- 所有数据持久化通过 `useLocalStorage` hook

### 编码规范

- 默认按 TypeScript `strict` 心智写代码；优先复用当前作用域已声明的变量、函数、类型和导入，禁止引用未声明标识符或拼错变量名。
- 禁止隐式 `any` 和 `as any`；函数参数、返回值、解构项、事件对象、Express `req`/`res`、`catch` 错误在使用前应有明确类型或先完成类型收窄，并清理未使用的变量和导入。
