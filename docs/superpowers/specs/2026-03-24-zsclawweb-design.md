# Zs-龙虾应用案例网站 设计规格文档

**日期**：2026-03-24
**项目名**：zsclawweb
**英文名**：Zs-OpenClaw Use Cases
**数据来源**：https://github.com/hesamsheikh/awesome-openclaw-usecases

---

## 1. 项目概述

纯静态网站，苹果官网风格，汇总展示 OpenClaw 真实应用案例。支持中英双语切换，按 6 大分类组织内容，卡片支持展开预览与独立详情页。部署到 Vercel。

---

## 2. 技术栈

| 层 | 技术 |
|----|------|
| 前端 | 纯 HTML + CSS + 原生 JS（无框架） |
| Markdown 渲染 | `marked.js`（CDN 引入，用于详情页渲染 `detail_md`） |
| 数据 | 构建时生成 `data/cases.json` |
| 构建脚本 | Node.js（`node-fetch`、`@anthropic-ai/sdk`） |
| 翻译 | Claude API（`claude-sonnet-4-6`） |
| 路由 | Hash 路由（`#/case/slug`），在客户端处理，无需服务端重写 |
| 部署 | Vercel 静态托管（无需 vercel.json） |

---

## 3. 目录结构

```
zsclawweb/
├── index.html                    # 唯一 HTML 入口，SPA 壳
├── css/
│   └── style.css                 # 全局样式（苹果风 + 响应式）
├── js/
│   ├── app.js                    # 路由控制：列表页 ↔ 详情页
│   ├── render.js                 # 组件渲染：卡片、详情、分类 Tab
│   └── i18n.js                   # 中英文切换逻辑
├── data/
│   └── cases.json                # 构建时生成的案例数据（含中英双语，提交到 Git）
├── scripts/
│   └── fetch-and-translate.js    # Node.js 构建脚本
├── package.json
└── docs/
    └── superpowers/specs/
        └── 2026-03-24-zsclawweb-design.md
```

---

## 4. 数据结构（cases.json）

```json
{
  "meta": {
    "total": 42,
    "updated": "2026-03-24",
    "source": "https://github.com/hesamsheikh/awesome-openclaw-usecases"
  },
  "categories": [
    { "id": "social",       "zh": "社交媒体",          "en": "Social Media" },
    { "id": "creative",     "zh": "创意与构建",         "en": "Creative & Building" },
    { "id": "devops",       "zh": "基础设施与 DevOps",  "en": "Infrastructure & DevOps" },
    { "id": "productivity", "zh": "生产力工具",         "en": "Productivity" },
    { "id": "research",     "zh": "研究与学习",         "en": "Research & Learning" },
    { "id": "finance",      "zh": "金融与交易",         "en": "Finance & Trading" }
  ],
  "cases": [
    {
      "slug": "ai-tweet-generator",
      "category": "social",
      "name":      { "zh": "AI 推文生成器",       "en": "AI Tweet Generator" },
      "summary":   { "zh": "自动生成高互动推文",   "en": "Auto-generate high-engagement tweets" },
      "skills":    ["Python", "Twitter API"],
      "usage":     { "zh": "详细使用说明…",       "en": "How to use…" },
      "detail_md": { "zh": "完整 Markdown 中文",  "en": "Full markdown content" },
      "github_url": "https://github.com/hesamsheikh/awesome-openclaw-usecases/..."
    }
  ]
}
```

---

## 5. 视觉设计

### 主题
- **颜色模式**：浅色（白底）
- **主色**：`#0071e3`（苹果蓝）
- **文字**：`#1d1d1f`（主）/ `#6e6e73`（次）
- **背景**：`#fff`（卡片）/ `#fbfbfd`（Hero 区）/ `#f5f5f7`（展开内容）
- **字体**：`-apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif`
- **圆角**：卡片 `12px`，标签 `16px`，按钮 `20px`

### 响应式断点
| 屏幕 | 卡片列数 |
|------|---------|
| 桌面（≥1024px） | 4 列 |
| 平板（768px–1023px） | 2 列 |
| 手机（<768px） | 1 列 |

---

## 6. 页面结构

### 列表页（`#/`）

```
┌─────────────────────────────────────────────┐
│ 导航栏：Logo · GitHub链接 · 中/EN 切换按钮   │
├─────────────────────────────────────────────┤
│ Hero：小标签 + 大标题 + 副标题 + CTA 按钮    │
│       CTA 点击：平滑滚动到卡片网格区域        │
├─────────────────────────────────────────────┤
│ 分类 Tab：全部 | 社交媒体 | 创意构建 | …     │
├─────────────────────────────────────────────┤
│ 卡片网格（CSS Grid，响应式）                 │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌──────┐ │
│  │ 卡片   │ │ 展开态 │ │ 卡片   │ │ 卡片 │ │
│  │        │ │ 含摘要 │ │        │ │      │ │
│  └────────┘ └────────┘ └────────┘ └──────┘ │
└─────────────────────────────────────────────┘
```

**卡片状态：**
- **折叠态**：分类标签 + 标题 + 一行简介 + `▼ 快速预览` / `→ 详情` 按钮
- **展开态**：折叠态内容 + 展开区域（摘要/技能/使用方法）+ `▲ 收起` / `→ 查看详情`

### 详情页（`#/case/:slug`）

```
┌─────────────────────────────────────────────┐
│ 导航栏：‹ 返回列表 · 中/EN 切换按钮          │
├─────────────────────────────────────────────┤
│ 分类标签                                     │
│ 主标题（当前语言）+ 副标题（另一语言）        │
│ 技能标签组（始终英文）                        │
│ 完整 Markdown 内容（当前语言的 detail_md）   │
│ 「在 GitHub 查看原文 ↗」链接                 │
└─────────────────────────────────────────────┘
```

**详情页 i18n 行为**：语言切换作用于所有文字字段（name、usage、detail_md）。`skills` 标签固定显示英文原文，不受语言切换影响。

---

## 7. 中英文切换

- 导航栏右上角 `中 / EN` 胶囊按钮
- 点击切换全局语言状态（`window.lang = 'zh' | 'en'`）
- 状态持久化到 `localStorage('lang')`
- 页面初始化时读取 localStorage，默认中文
- `i18n.js` 提供 `t(field)` 工具函数，从当前 case 数据中取对应语言字段

---

## 8. 路由设计（app.js）

```
hash = '#/'           → 渲染列表页
hash = '#/case/slug'  → 渲染详情页（从 cases.json 查找 slug）
hash = 其他/空         → 重定向到 '#/'
```

监听 `window.addEventListener('hashchange', router)`，页面加载时立即调用一次 `router()`。

---

## 9. 构建脚本（scripts/fetch-and-translate.js）

```
输入：GitHub 仓库（hesamsheikh/awesome-openclaw-usecases）
输出：data/cases.json
依赖：node-fetch@3、@anthropic-ai/sdk
环境变量：ANTHROPIC_API_KEY（必填）、GITHUB_TOKEN（可选，提升 API 速率限制）
```

### 步骤

**步骤 1**：调用 GitHub API 获取仓库文件树（`/git/trees/HEAD?recursive=1`），打印所有 `.md` 文件路径供开发者核对。

**步骤 2**：筛选 `.md` 文件（排除 `README.md`），按文件路径推断所属分类。

#### 分类推断规则（路径 → category id）

仓库采用 awesome-* 惯例，以顶层文件夹名区分分类。**注：源仓库目录结构待首次运行时验证，如与下表不符需手动调整映射表。**

| 路径前缀（文件夹名，大小写不敏感） | category id  |
|----------------------------------|--------------|
| social / social-media            | social       |
| creative / building              | creative     |
| devops / infrastructure          | devops       |
| productivity                     | productivity |
| research / learning              | research     |
| finance / trading                | finance      |

若路径无法匹配任何分类，**默认归入 `"other"` 分类**（不跳过，避免丢失数据），并记录警告。`"other"` 分类不在 Tab 中显示，仅在"全部"视图下可见。

**步骤 3**：读取每个文件的 raw 内容（通过 GitHub raw URL）。

#### Markdown 解析规则

优先顺序如下，依次尝试，第一个匹配的规则生效：

a. **YAML Frontmatter**：若文件以 `---` 开头，解析 frontmatter，取 `name`/`summary`/`skills`/`usage` 字段
b. **Heading 规范**：若无 frontmatter，取 `# 一级标题` 作为 name，`## Summary` 或 `## Description` 后第一段作为 summary，`## Skills` 或 `## Requirements` 后列表作为 skills，`## Usage` 后内容作为 usage
c. **兜底**：若以上均无法解析，取文件名（去除 `.md` 后缀、连字符转空格）作为 name，整个文件内容作为 detail_md，其余字段留空字符串

`detail_md` 始终取整个文件的原始 Markdown 内容（供详情页渲染）。

**步骤 4**：翻译

- 翻译字段：`name`、`summary`、`usage`、`detail_md`（英→中），代码块和 URL 保持原文不翻译（在 prompt 中明确指示 Claude）
- **不翻译字段**：`skills`（技术术语，保留英文原文）
- 调用 Claude API（`claude-sonnet-4-6`），每个案例一次 API 调用，返回 JSON 结构
- **错误处理**：
  - Claude API 返回非法 JSON → 重试一次；二次失败则保留英文原文作为中文字段，记录警告
  - GitHub API 限速（429）→ 等待 60 秒后重试，最多 3 次；仍失败则中止脚本并输出已处理的案例数
  - 网络超时 → 同上重试策略

**步骤 5**：Slug 生成规则：取 `.md` 文件名（不含扩展名），转为全小写，空格和下划线替换为连字符，去除非字母数字和连字符的字符。
示例：`AI Tweet Generator.md` → `ai-tweet-generator`

**步骤 6**：数据体积：`detail_md` 存储完整 Markdown（预估每案例 1–5KB，42 个案例约 100–200KB），`cases.json` 全量打包，首屏一次性加载，规模可接受。

**步骤 7**：聚合写出 `data/cases.json`。

---

## 10. Vercel 部署

Hash 路由完全在浏览器端处理，**无需 `vercel.json`**，Vercel 直接将根目录作为静态网站托管。

> **注**：Hash 路由意味着放弃 SEO。这是有意识的权衡：本站面向开发者受众，主要通过 GitHub 链接传播，不依赖搜索引擎流量；纯静态方案优先级高于 SEO 收益。若未来需要 SEO，可迁移为 Path 路由 + Vercel rewrites。

### 构建与部署流程

```
1. 本地运行构建脚本（需要 ANTHROPIC_API_KEY）：
   npm run fetch

2. 将生成的 data/cases.json 提交到 Git 仓库

3. 推送到 GitHub，Vercel 自动检测并部署
   （Vercel Build Command 留空，Output Directory 设为 ./）
```

`data/cases.json` **需要提交到 Git**，避免在 Vercel 构建环境中管理 API 密钥。

### package.json

```json
{
  "scripts": {
    "fetch": "node scripts/fetch-and-translate.js"
  },
  "dependencies": {
    "node-fetch": "^3.0.0",
    "@anthropic-ai/sdk": "latest"
  }
}
```

---

## 11. 不在范围内

- 搜索功能
- 用户评论 / 收藏
- 服务端渲染（SSR）
- SEO / SSG（有意放弃，见第 10 节说明）
- 自动定期重新抓取数据（构建脚本手动运行）
