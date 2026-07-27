# DESIGN.md

## Design Tokens

### 色彩
- 主色：Indigo (#6366f1) — 用于主要按钮、导航高亮、进度条
- 成功色：Emerald (#10b981) — 正确反馈、完成状态
- 警告色：Amber (#f59e0b) — 连击提示、注意状态
- 危险色：Red (#ef4444) — 错误反馈
- 强调色：Violet (#8b5cf6) — 辅助高亮
- 深色模式背景：Slate-900 (#0f172a)
- 亮色模式背景：纯白 (#ffffff)

### 字体
- 英文字体：Inter (Google Fonts)
- 中文字体：Noto Sans SC (Google Fonts)
- 回退字体：system-ui, sans-serif

### 圆角
- 小组件（标签、按钮）：rounded-xl (12px)
- 卡片容器：rounded-2xl (16px)
- 圆形按钮：rounded-full

### 动效
- 页面进入：fadeIn (0.3s ease-out)
- 元素出现：slideUp / scaleIn
- 正确反馈：bounceIn
- 错误反馈：shake (0.5s)
- 连击特效：bounceIn + 颜色渐变
- 悬停缩放：hover:scale-[1.02~1.05]

## 布局与响应式
- 最大内容宽度：max-w-6xl (1152px)
- 移动端优先，sm: 640px / lg: 1024px 断点
- 导航栏：sticky top-0 + backdrop-blur
- 课程网格：1列(mobile) → 2列(tablet) → 3列(desktop)

## 交互与状态
- 主题切换：亮色/暗色通过 CSS 变量 + `.dark` class
- 进度条：带过渡动画的圆角条
- 热力图：7x13 网格，颜色深浅表示学习强度
- 连击提示：3连击起触发文字特效（NICE → PERFECT → GREAT → AMAZING → UNSTOPPABLE → LEGENDARY）
