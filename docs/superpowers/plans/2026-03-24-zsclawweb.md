# Zs-龙虾应用案例网站 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a bilingual (Chinese/English) Apple-style static website that showcases OpenClaw use cases in 6 categories, with card expand/collapse and detail pages, deployed to Vercel.

**Architecture:** Single-page app using hash routing (`#/` list, `#/case/slug` detail). All case data pre-baked into `data/cases.json` by a Node.js build script that fetches GitHub markdown and translates via Claude API. No build toolchain for the frontend — pure HTML/CSS/JS loaded directly in browser.

**Tech Stack:** HTML5, CSS3 (CSS Grid), Vanilla JS ES6 modules, marked.js (CDN), Node.js + node-fetch + @anthropic-ai/sdk (build script), Vercel static hosting.

**Spec:** `docs/superpowers/specs/2026-03-24-zsclawweb-design.md`

---

## File Map

| File | Responsibility |
|------|---------------|
| `index.html` | SPA shell — loads CSS, JS modules, has `<div id="app">` |
| `css/style.css` | All styles: nav, hero, tabs, cards, detail page, responsive grid |
| `js/i18n.js` | `t(field, caseObj)` helper; language state in `localStorage` |
| `js/render.js` | Pure render functions: `renderList()`, `renderDetail()`, `renderNav()` |
| `js/app.js` | Entry point: loads `cases.json`, calls router on hashchange |
| `data/cases.json` | Pre-baked case data (committed to git) |
| `data/cases.sample.json` | 3-case mock data for development (committed) |
| `scripts/fetch-and-translate.js` | Build script: GitHub fetch → parse → translate → write cases.json |
| `package.json` | `npm run fetch` script + dependencies |

---

## Task 1: Project Scaffold

**Files:**
- Create: `index.html`
- Create: `package.json`
- Create: `css/style.css` (empty)
- Create: `js/i18n.js` (empty)
- Create: `js/render.js` (empty)
- Create: `js/app.js` (empty)
- Create: `data/cases.sample.json`
- Create: `data/cases.json` (symlinked to sample during dev, replaced by build script)

- [ ] **Step 1: Create directory structure**

```bash
cd /d/zscode/zsclawweb
mkdir -p css js data scripts
```

- [ ] **Step 2: Create package.json**

```json
{
  "name": "zsclawweb",
  "type": "module",
  "scripts": {
    "fetch": "node scripts/fetch-and-translate.js"
  },
  "dependencies": {
    "node-fetch": "^3.3.2",
    "@anthropic-ai/sdk": "^0.39.0"
  }
}
```

- [ ] **Step 3: Create data/cases.sample.json** (3 mock cases for dev)

```json
{
  "meta": { "total": 3, "updated": "2026-03-24", "source": "https://github.com/hesamsheikh/awesome-openclaw-usecases" },
  "categories": [
    { "id": "social",      "zh": "社交媒体",         "en": "Social Media" },
    { "id": "creative",    "zh": "创意与构建",        "en": "Creative & Building" },
    { "id": "devops",      "zh": "基础设施与 DevOps", "en": "Infrastructure & DevOps" },
    { "id": "productivity","zh": "生产力工具",        "en": "Productivity" },
    { "id": "research",    "zh": "研究与学习",        "en": "Research & Learning" },
    { "id": "finance",     "zh": "金融与交易",        "en": "Finance & Trading" }
  ],
  "cases": [
    {
      "slug": "ai-tweet-generator",
      "category": "social",
      "name":      { "zh": "AI 推文生成器", "en": "AI Tweet Generator" },
      "summary":   { "zh": "根据话题自动生成高互动推文，支持批量发布。", "en": "Auto-generate high-engagement tweets by topic with batch publishing." },
      "skills":    ["Python", "Twitter API v2"],
      "usage":     { "zh": "配置 Twitter API 密钥后，运行脚本并输入话题，即可生成推文草稿。", "en": "Configure Twitter API keys, run the script, input a topic to generate tweet drafts." },
      "detail_md": { "zh": "## AI 推文生成器\n\n根据给定话题和语气风格，自动批量生成高互动推文内容。\n\n### 所需技能\n- Python 基础\n- Twitter API v2 访问权限\n\n### 使用方法\n1. 配置 API 密钥\n2. 运行主脚本并输入话题\n3. 选择生成数量", "en": "## AI Tweet Generator\n\nAuto-generate high-engagement tweets by topic and tone.\n\n### Skills Required\n- Python basics\n- Twitter API v2 access\n\n### Usage\n1. Configure API keys\n2. Run script with topic\n3. Select count" },
      "github_url": "https://github.com/hesamsheikh/awesome-openclaw-usecases"
    },
    {
      "slug": "code-visualizer",
      "category": "creative",
      "name":      { "zh": "代码可视化工具", "en": "Code Visualizer" },
      "summary":   { "zh": "将代码结构自动生成交互式 Mermaid 图表。", "en": "Auto-generate interactive Mermaid diagrams from code structure." },
      "skills":    ["Python", "Mermaid.js"],
      "usage":     { "zh": "指向代码仓库目录，运行后在浏览器中查看生成的架构图。", "en": "Point to repo directory, run script, view generated architecture diagram in browser." },
      "detail_md": { "zh": "## 代码可视化工具\n\n将代码结构生成交互式图表。\n\n### 所需技能\n- Python\n- Mermaid.js 基础", "en": "## Code Visualizer\n\nGenerate interactive diagrams from code.\n\n### Skills\n- Python\n- Mermaid.js basics" },
      "github_url": "https://github.com/hesamsheikh/awesome-openclaw-usecases"
    },
    {
      "slug": "k8s-health-monitor",
      "category": "devops",
      "name":      { "zh": "K8s 健康监控助手", "en": "K8s Health Monitor" },
      "summary":   { "zh": "自动扫描 Kubernetes 集群异常并生成修复建议报告。", "en": "Auto-scan Kubernetes cluster anomalies and generate fix recommendations." },
      "skills":    ["kubectl", "Python", "Kubernetes"],
      "usage":     { "zh": "配置 kubeconfig 后运行，生成 HTML 格式的健康报告。", "en": "Configure kubeconfig, run script, get HTML health report." },
      "detail_md": { "zh": "## K8s 健康监控助手\n\n扫描集群并生成报告。\n\n### 所需技能\n- kubectl\n- Python\n- Kubernetes 基础", "en": "## K8s Health Monitor\n\nScan cluster and generate reports.\n\n### Skills\n- kubectl\n- Python\n- Kubernetes basics" },
      "github_url": "https://github.com/hesamsheikh/awesome-openclaw-usecases"
    }
  ]
}
```

- [ ] **Step 4: Create index.html**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Zs · 龙虾应用案例</title>
  <link rel="stylesheet" href="css/style.css">
  <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
</head>
<body>
  <div id="app">Loading...</div>
  <script type="module" src="js/app.js"></script>
</body>
</html>
```

- [ ] **Step 5: Verify scaffold opens in browser**

Open `index.html` in browser (via file:// or local server). Should show "Loading..." text without console errors.

- [ ] **Step 6: Commit**

```bash
git init
git add index.html package.json css/style.css js/i18n.js js/render.js js/app.js data/cases.sample.json
git commit -m "chore: project scaffold"
```

---

## Task 2: CSS — Base Styles & Layout

**Files:**
- Modify: `css/style.css`

- [ ] **Step 1: Write CSS reset, variables, and base typography**

```css
/* css/style.css */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --blue:    #0071e3;
  --text:    #1d1d1f;
  --muted:   #6e6e73;
  --bg:      #fff;
  --bg-hero: #fbfbfd;
  --bg-fill: #f5f5f7;
  --border:  #e8e8e8;
  --radius-card: 12px;
  --radius-tag:  16px;
  --radius-btn:  20px;
  --font: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", sans-serif;
}

body { font-family: var(--font); color: var(--text); background: var(--bg); }
a { color: var(--blue); text-decoration: none; }
a:hover { text-decoration: underline; }
```

- [ ] **Step 2: Write nav styles**

```css
/* NAV */
.nav {
  position: sticky; top: 0; z-index: 100;
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 24px; height: 44px;
  background: rgba(255,255,255,0.85);
  backdrop-filter: saturate(180%) blur(20px);
  border-bottom: 1px solid var(--border);
}
.nav-logo { font-size: 15px; font-weight: 700; color: var(--text); }
.nav-right { display: flex; align-items: center; gap: 20px; }
.nav-github { font-size: 13px; color: var(--muted); }
.lang-btn {
  background: var(--bg-fill); border: none; cursor: pointer;
  border-radius: var(--radius-tag); padding: 4px 12px;
  font-size: 13px; font-family: var(--font); color: var(--text);
}
.lang-btn:hover { background: #e8e8e8; }
```

- [ ] **Step 3: Write Hero styles**

```css
/* HERO */
.hero {
  text-align: center; padding: 56px 24px 40px;
  background: var(--bg-hero);
}
.hero-eyebrow {
  font-size: 11px; font-weight: 600; letter-spacing: 0.08em;
  color: var(--muted); text-transform: uppercase; margin-bottom: 12px;
}
.hero-title { font-size: 48px; font-weight: 700; letter-spacing: -0.02em; margin-bottom: 8px; }
.hero-sub   { font-size: 17px; color: var(--muted); margin-bottom: 24px; }
.hero-cta {
  display: inline-block; background: var(--blue); color: #fff;
  padding: 10px 24px; border-radius: var(--radius-btn);
  font-size: 15px; font-weight: 500;
}
.hero-cta:hover { background: #0077ed; text-decoration: none; }
```

- [ ] **Step 4: Write Tab bar styles**

```css
/* TABS */
.tabs {
  display: flex; gap: 8px; padding: 16px 24px;
  overflow-x: auto; border-bottom: 1px solid var(--border);
  scrollbar-width: none;
}
.tabs::-webkit-scrollbar { display: none; }
.tab {
  flex-shrink: 0; padding: 6px 16px;
  border-radius: var(--radius-tag); border: none; cursor: pointer;
  font-size: 13px; font-family: var(--font); background: var(--bg-fill); color: var(--text);
}
.tab.active { background: var(--blue); color: #fff; }
.tab:hover:not(.active) { background: #e8e8e8; }
```

- [ ] **Step 5: Write Card grid + card styles**

```css
/* CARD GRID */
.cards-section { padding: 24px; }
.cards-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
@media (max-width: 1023px) { .cards-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 767px)  { .cards-grid { grid-template-columns: 1fr; } }

/* CARD */
.card {
  background: var(--bg); border: 1px solid var(--border);
  border-radius: var(--radius-card); padding: 18px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06);
  transition: box-shadow 0.2s;
}
.card.expanded { border-color: var(--blue); box-shadow: 0 4px 16px rgba(0,113,227,0.12); }
.card-category { font-size: 11px; font-weight: 600; color: var(--blue); letter-spacing: 0.05em; text-transform: uppercase; margin-bottom: 6px; }
.card-title    { font-size: 15px; font-weight: 600; margin-bottom: 4px; }
.card-summary  { font-size: 13px; color: var(--muted); line-height: 1.45; margin-bottom: 12px; }

/* Card expand area */
.card-expand { display: none; }
.card.expanded .card-expand {
  display: block; margin: 12px 0;
  background: var(--bg-fill); border-radius: 8px; padding: 12px;
  font-size: 13px; line-height: 1.6;
}
.card-expand-usage { margin-top: 8px; color: var(--text); }
.card-skills { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }
.skill-tag {
  background: #e8f0fe; color: var(--blue);
  font-size: 11px; padding: 3px 10px; border-radius: 6px;
}

/* Card action buttons */
.card-actions { display: flex; justify-content: space-between; align-items: center; margin-top: 10px; }
.card-btn { background: none; border: none; cursor: pointer; font-size: 13px; color: var(--blue); font-family: var(--font); padding: 0; }
.card-btn:hover { text-decoration: underline; }
```

- [ ] **Step 6: Write Detail page styles**

```css
/* DETAIL PAGE */
.detail { max-width: 720px; margin: 0 auto; padding: 32px 24px 64px; }
.detail-back { font-size: 14px; color: var(--blue); margin-bottom: 24px; display: inline-block; cursor: pointer; }
.detail-category { font-size: 11px; font-weight: 600; color: var(--blue); letter-spacing: 0.05em; text-transform: uppercase; margin-bottom: 8px; }
.detail-title    { font-size: 32px; font-weight: 700; letter-spacing: -0.01em; margin-bottom: 4px; }
.detail-title-en { font-size: 16px; color: var(--muted); margin-bottom: 16px; }
.detail-skills   { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 24px; }
.detail-content  { font-size: 15px; line-height: 1.7; color: var(--text); }
.detail-content h1, .detail-content h2, .detail-content h3 { margin: 24px 0 8px; font-weight: 600; }
.detail-content p  { margin-bottom: 12px; }
.detail-content ul, .detail-content ol { padding-left: 20px; margin-bottom: 12px; }
.detail-content li { margin-bottom: 4px; }
.detail-content code { background: var(--bg-fill); padding: 2px 6px; border-radius: 4px; font-size: 13px; }
.detail-content pre { background: var(--bg-fill); padding: 16px; border-radius: 8px; overflow-x: auto; margin-bottom: 12px; }
.detail-content pre code { background: none; padding: 0; }
.detail-github { margin-top: 32px; font-size: 14px; }

/* EMPTY STATE */
.empty-state { text-align: center; padding: 64px 24px; color: var(--muted); font-size: 15px; }
```

- [ ] **Step 7: Verify styles load**

Open `index.html` in browser. No CSS errors in console.

- [ ] **Step 8: Commit**

```bash
git add css/style.css
git commit -m "feat: base CSS styles and responsive grid"
```

---

## Task 3: i18n Module

**Files:**
- Modify: `js/i18n.js`

- [ ] **Step 1: Write i18n.js**

```js
// js/i18n.js
const STORAGE_KEY = 'zsclawweb_lang';

export let lang = localStorage.getItem(STORAGE_KEY) || 'zh';

export function setLang(newLang) {
  lang = newLang;
  localStorage.setItem(STORAGE_KEY, lang);
}

// Get the correct language value from a bilingual field object
// e.g. t({ zh: '推文生成器', en: 'Tweet Generator' }) → '推文生成器' (when lang='zh')
export function t(field) {
  if (typeof field === 'string') return field;
  return field?.[lang] ?? field?.en ?? '';
}

export function toggleLang() {
  setLang(lang === 'zh' ? 'en' : 'zh');
}

export function getLangLabel() {
  return lang === 'zh' ? 'EN' : '中';  // shows what you'll switch TO
}
```

- [ ] **Step 2: Test i18n logic in Node**

Create a temp test file `scripts/test-i18n.mjs`:

```js
// scripts/test-i18n.mjs  (delete after testing)
import assert from 'node:assert/strict';

// Simulate t() logic inline (no localStorage in Node)
function t(field, lang) {
  if (typeof field === 'string') return field;
  return field?.[lang] ?? field?.en ?? '';
}

assert.equal(t({ zh: '推文', en: 'Tweet' }, 'zh'), '推文');
assert.equal(t({ zh: '推文', en: 'Tweet' }, 'en'), 'Tweet');
assert.equal(t('Python', 'zh'), 'Python');
assert.equal(t(null, 'zh'), '');
console.log('i18n tests passed');
```

- [ ] **Step 3: Run test**

```bash
node scripts/test-i18n.mjs
```

Expected output: `i18n tests passed`

- [ ] **Step 4: Delete temp test file**

```bash
rm scripts/test-i18n.mjs
```

- [ ] **Step 5: Commit**

```bash
git add js/i18n.js
git commit -m "feat: i18n module with localStorage persistence"
```

---

## Task 4: render.js — Nav & List Page

**Files:**
- Modify: `js/render.js`

- [ ] **Step 1: Write renderNav()**

```js
// js/render.js
import { t, lang, getLangLabel } from './i18n.js';

export function renderNav(onLangToggle) {
  return `
    <nav class="nav">
      <span class="nav-logo">Zs · ${lang === 'zh' ? '龙虾应用案例' : 'OpenClaw Use Cases'}</span>
      <div class="nav-right">
        <a class="nav-github" href="https://github.com/hesamsheikh/awesome-openclaw-usecases" target="_blank">GitHub</a>
        <button class="lang-btn" id="lang-btn">${getLangLabel()}</button>
      </div>
    </nav>`;
}

export function renderHero() {
  return `
    <section class="hero">
      <div class="hero-eyebrow">ZS · OPENCLAW USE CASES</div>
      <h1 class="hero-title">${lang === 'zh' ? '龙虾应用案例' : 'OpenClaw Use Cases'}</h1>
      <p class="hero-sub">${lang === 'zh' ? '真实场景 · 6 大分类 · 持续更新' : 'Real scenarios · 6 categories · Continuously updated'}</p>
      <a class="hero-cta" href="#cases">${lang === 'zh' ? '浏览全部案例' : 'Browse All Cases'}</a>
    </section>`;
}
```

- [ ] **Step 2: Write renderTabs()**

```js
export function renderTabs(categories, activeCategory, onSelect) {
  const allLabel = lang === 'zh' ? '全部' : 'All';
  const tabs = [{ id: 'all', zh: '全部', en: 'All' }, ...categories]
    .map(cat => {
      const id = cat.id ?? 'all';
      const label = t(cat);
      const active = (activeCategory === id) ? 'active' : '';
      return `<button class="tab ${active}" data-cat="${id}">${label}</button>`;
    }).join('');
  return `<div class="tabs" id="tabs">${tabs}</div>`;
}
```

- [ ] **Step 3: Write renderCards()**

```js
export function renderCards(cases, activeCategory) {
  const filtered = activeCategory === 'all'
    ? cases
    : cases.filter(c => c.category === activeCategory);

  if (!filtered.length) {
    return `<div class="empty-state">${lang === 'zh' ? '暂无案例' : 'No cases found'}</div>`;
  }

  const cards = filtered.map(c => `
    <div class="card" id="card-${c.slug}" data-slug="${c.slug}">
      <div class="card-category">${c.category}</div>
      <div class="card-title">${t(c.name)}</div>
      <div class="card-summary">${t(c.summary)}</div>
      <div class="card-expand">
        <div class="card-expand-usage">${t(c.usage)}</div>
        <div class="card-skills">
          ${(c.skills || []).map(s => `<span class="skill-tag">${s}</span>`).join('')}
        </div>
      </div>
      <div class="card-actions">
        <button class="card-btn" data-action="toggle" data-slug="${c.slug}">
          ▼ ${lang === 'zh' ? '快速预览' : 'Quick Preview'}
        </button>
        <a class="card-btn" href="#/case/${c.slug}">
          → ${lang === 'zh' ? '详情' : 'Detail'}
        </a>
      </div>
    </div>`).join('');

  return `<section class="cards-section" id="cases"><div class="cards-grid">${cards}</div></section>`;
}
```

- [ ] **Step 4: Write renderList()**

```js
export function renderList(data, activeCategory) {
  return renderHero() + renderTabs(data.categories, activeCategory) + renderCards(data.cases, activeCategory);
}
```

- [ ] **Step 5: Commit**

```bash
git add js/render.js
git commit -m "feat: render nav, hero, tabs, and card grid"
```

---

## Task 5: app.js — Router & Interactivity

**Files:**
- Modify: `js/app.js`

- [ ] **Step 1: Write data loader and router**

```js
// js/app.js
import { renderNav, renderList } from './render.js';
import { lang, toggleLang } from './i18n.js';

let data = null;
let activeCategory = 'all';

async function loadData() {
  const res = await fetch('data/cases.json');  // always cases.json; sample data copied here in Task 1
  data = await res.json();
}

function getApp() { return document.getElementById('app'); }

function router() {
  if (!data) return;
  const hash = window.location.hash || '#/';
  const app = getApp();

  if (hash.startsWith('#/case/')) {
    const slug = hash.slice(7);
    renderDetailPage(slug);
  } else {
    renderListPage();
  }
}

function renderListPage() {
  const app = getApp();
  app.innerHTML = renderNav() + renderList(data, activeCategory);
  bindListEvents();
}

function bindListEvents() {
  // Language toggle
  document.getElementById('lang-btn')?.addEventListener('click', () => {
    toggleLang();
    router();
  });

  // Tab clicks
  document.getElementById('tabs')?.addEventListener('click', e => {
    const btn = e.target.closest('.tab');
    if (!btn) return;
    activeCategory = btn.dataset.cat;
    router();
  });

  // Card toggle + detail navigation
  document.getElementById('cases')?.addEventListener('click', e => {
    const btn = e.target.closest('[data-action="toggle"]');
    if (!btn) return;
    const slug = btn.dataset.slug;
    const card = document.getElementById(`card-${slug}`);
    const isExpanded = card.classList.toggle('expanded');
    btn.textContent = isExpanded
      ? `▲ ${lang === 'zh' ? '收起' : 'Collapse'}`
      : `▼ ${lang === 'zh' ? '快速预览' : 'Quick Preview'}`;
  });

  // CTA smooth scroll
  document.querySelector('.hero-cta')?.addEventListener('click', e => {
    const target = document.getElementById('cases');
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
  });
}

async function init() {
  await loadData();
  router();
  window.addEventListener('hashchange', router);
}

init();
```

- [ ] **Step 3: Copy sample data as cases.json (used during all development)**

```bash
cp data/cases.sample.json data/cases.json
```

`cases.json` is what the app always loads. During development it contains mock data; after running `npm run fetch` (Task 7) it contains real data. The app code never changes.

- [ ] **Step 4: Serve and verify list page**

Start a local server (e.g. `npx serve .` or VS Code Live Server). Open `http://localhost:3000`.

Verify:
- Nav shows "Zs · 龙虾应用案例" and "EN" button
- Hero with title and CTA
- 6 category tabs visible
- 3 mock cards render
- CTA button smoothly scrolls to cards
- Tab "全部" shows all 3 cards; "社交媒体" shows only tweet generator card
- Card "▼ 快速预览" expands and shows usage + skill tags
- "→ 详情" navigates to `#/case/ai-tweet-generator`

- [ ] **Step 4: Commit**

```bash
git add js/app.js data/cases.json
git commit -m "feat: router, list page interactivity, card expand/collapse"
```

---

## Task 6: render.js — Detail Page

**Files:**
- Modify: `js/render.js`
- Modify: `js/app.js`

- [ ] **Step 1: Add renderDetail() to render.js**

```js
// Add to js/render.js
export function renderDetail(caseObj) {
  if (!caseObj) {
    return `<div class="detail"><p class="empty-state">${lang === 'zh' ? '案例不存在' : 'Case not found'}</p></div>`;
  }
  const otherLang = lang === 'zh' ? 'en' : 'zh';
  const mdContent = t(caseObj.detail_md);
  const htmlContent = window.marked ? marked.parse(mdContent) : `<pre>${mdContent}</pre>`;
  const skills = (caseObj.skills || []).map(s => `<span class="skill-tag">${s}</span>`).join('');

  return `
    <div class="detail">
      <span class="detail-back" id="back-btn">‹ ${lang === 'zh' ? '返回列表' : 'Back'}</span>
      <div class="detail-category">${caseObj.category}</div>
      <h1 class="detail-title">${t(caseObj.name)}</h1>
      <p class="detail-title-en">${caseObj.name?.[otherLang] ?? ''}</p>
      <div class="detail-skills">${skills}</div>
      <div class="detail-content">${htmlContent}</div>
      <p class="detail-github">
        <a href="${caseObj.github_url}" target="_blank">
          ${lang === 'zh' ? '在 GitHub 查看原文 ↗' : 'View on GitHub ↗'}
        </a>
      </p>
    </div>`;
}
```

- [ ] **Step 2: Add renderDetailPage() to app.js**

```js
// Add to js/app.js (inside the module, before init())
function renderDetailPage(slug) {
  const caseObj = data.cases.find(c => c.slug === slug);
  const app = getApp();
  app.innerHTML = renderNav() + renderDetail(caseObj);

  document.getElementById('lang-btn')?.addEventListener('click', () => {
    toggleLang();
    router();
  });
  document.getElementById('back-btn')?.addEventListener('click', () => {
    window.location.hash = '#/';
  });
}
```

Also add import at top of app.js:
```js
import { renderNav, renderList, renderDetail } from './render.js';
```

- [ ] **Step 3: Verify detail page**

Click "→ 详情" on any card. Verify:
- Back button returns to list
- Title shows Chinese (or English if toggled)
- Skills show in English regardless of language
- Markdown content renders (headings, lists)
- "在 GitHub 查看原文 ↗" link present
- Language toggle switches all text fields

- [ ] **Step 4: Commit**

```bash
git add js/render.js js/app.js
git commit -m "feat: detail page with marked.js markdown rendering"
```

---

## Task 7: Build Script — fetch-and-translate.js

**Files:**
- Create: `scripts/fetch-and-translate.js`

- [ ] **Step 1: Write the build script skeleton with GitHub fetch**

```js
// scripts/fetch-and-translate.js
import fetch from 'node-fetch';
import Anthropic from '@anthropic-ai/sdk';
import { writeFileSync } from 'node:fs';

const REPO = 'hesamsheikh/awesome-openclaw-usecases';
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || '';
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

if (!ANTHROPIC_API_KEY) {
  console.error('ERROR: ANTHROPIC_API_KEY environment variable is required.');
  process.exit(1);
}

const anthropic = new Anthropic({ apiKey: ANTHROPIC_API_KEY });

const CATEGORY_MAP = {
  social: ['social', 'social-media'],
  creative: ['creative', 'building'],
  devops: ['devops', 'infrastructure'],
  productivity: ['productivity'],
  research: ['research', 'learning'],
  finance: ['finance', 'trading'],
};

function inferCategory(filePath) {
  const folder = filePath.split('/')[0].toLowerCase();
  for (const [id, aliases] of Object.entries(CATEGORY_MAP)) {
    if (aliases.includes(folder)) return id;
  }
  console.warn(`  ⚠ Cannot infer category for: ${filePath} → defaulting to 'other'`);
  return 'other';
}

function toSlug(filename) {
  return filename.replace(/\.md$/i, '').toLowerCase()
    .replace(/[\s_]+/g, '-').replace(/[^a-z0-9-]/g, '');
}

async function githubFetch(path) {
  const headers = { 'Accept': 'application/vnd.github+json', 'User-Agent': 'zsclawweb-builder' };
  if (GITHUB_TOKEN) headers['Authorization'] = `Bearer ${GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com/${path}`, { headers });
  if (res.status === 429) throw new Error('RATE_LIMIT');
  if (!res.ok) throw new Error(`GitHub API error ${res.status}: ${path}`);
  return res.json();
}

async function withRetry(fn, retries = 3, delayMs = 60000) {
  for (let i = 0; i < retries; i++) {
    try { return await fn(); }
    catch (e) {
      if (e.message === 'RATE_LIMIT' && i < retries - 1) {
        console.log(`  Rate limited. Waiting ${delayMs/1000}s...`);
        await new Promise(r => setTimeout(r, delayMs));
      } else throw e;
    }
  }
}

function parseMarkdown(content, filename) {
  const lines = content.split('\n');
  let name = filename.replace(/\.md$/i, '').replace(/-/g, ' ');
  let summary = '';
  let skills = [];
  let usage = '';

  // Try heading-based parsing
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!name && line.startsWith('# ')) name = line.slice(2);
    if (!summary && /^## (summary|description)/i.test(line)) {
      summary = lines[i+1]?.trim() || '';
    }
    if (!skills.length && /^## (skills|requirements)/i.test(line)) {
      let j = i + 1;
      while (j < lines.length && !lines[j].startsWith('## ')) {
        const m = lines[j].match(/^[-*]\s+(.+)/);
        if (m) skills.push(m[1].trim());
        j++;
      }
    }
    if (!usage && /^## usage/i.test(line)) {
      const parts = [];
      let j = i + 1;
      while (j < lines.length && !lines[j].startsWith('## ')) {
        parts.push(lines[j]);
        j++;
      }
      usage = parts.join('\n').trim();
    }
  }
  return { name, summary, skills, usage };
}

async function translate(fields) {
  const prompt = `Translate the following JSON fields from English to Chinese.
Rules:
- Translate only the text values for: name, summary, usage, detail_md
- In detail_md: preserve code blocks, URLs, and markdown syntax exactly as-is; only translate prose
- Return ONLY valid JSON with the same structure, no extra text

${JSON.stringify(fields, null, 2)}`;

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const msg = await anthropic.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 4096,
        messages: [{ role: 'user', content: prompt }],
      });
      const raw = msg.content[0].text.trim().replace(/^```json\n?/, '').replace(/\n?```$/, '');
      return JSON.parse(raw);
    } catch (e) {
      if (attempt === 2) {
        console.warn(`  ⚠ Translation failed after 2 attempts. Using English as fallback.`);
        return { name: fields.name, summary: fields.summary, usage: fields.usage, detail_md: fields.detail_md };
      }
      console.warn(`  Translation attempt ${attempt} failed: ${e.message}. Retrying...`);
    }
  }
}

async function main() {
  console.log('Fetching repository file tree...');
  const tree = await withRetry(() => githubFetch(`repos/${REPO}/git/trees/HEAD?recursive=1`));
  const mdFiles = tree.tree.filter(f => f.type === 'blob' && f.path.endsWith('.md') && !f.path.toLowerCase().includes('readme'));

  console.log(`Found ${mdFiles.length} markdown files:`);
  mdFiles.forEach(f => console.log(`  ${f.path}`));

  const CATEGORIES = [
    { id: 'social',       zh: '社交媒体',         en: 'Social Media' },
    { id: 'creative',     zh: '创意与构建',        en: 'Creative & Building' },
    { id: 'devops',       zh: '基础设施与 DevOps', en: 'Infrastructure & DevOps' },
    { id: 'productivity', zh: '生产力工具',        en: 'Productivity' },
    { id: 'research',     zh: '研究与学习',        en: 'Research & Learning' },
    { id: 'finance',      zh: '金融与交易',        en: 'Finance & Trading' },
  ];

  const cases = [];
  for (const file of mdFiles) {
    console.log(`\nProcessing: ${file.path}`);
    const rawContent = await withRetry(async () => {
      const res = await fetch(`https://raw.githubusercontent.com/${REPO}/HEAD/${file.path}`);
      if (!res.ok) throw new Error(`Raw fetch failed: ${res.status}`);
      return res.text();
    });

    const filename = file.path.split('/').pop();
    const { name, summary, skills, usage } = parseMarkdown(rawContent, filename);
    const category = inferCategory(file.path);
    const slug = toSlug(filename);

    const enFields = { name, summary, usage, detail_md: rawContent };
    const zhFields = await translate(enFields);

    cases.push({
      slug,
      category,
      name:      { zh: zhFields.name,      en: name },
      summary:   { zh: zhFields.summary,   en: summary },
      skills,
      usage:     { zh: zhFields.usage,     en: usage },
      detail_md: { zh: zhFields.detail_md, en: rawContent },
      github_url: `https://github.com/${REPO}/blob/HEAD/${file.path}`,
    });
    console.log(`  ✓ ${name} (${category})`);
  }

  const output = {
    meta: { total: cases.length, updated: new Date().toISOString().slice(0,10), source: `https://github.com/${REPO}` },
    categories: CATEGORIES,
    cases,
  };

  writeFileSync('data/cases.json', JSON.stringify(output, null, 2));
  console.log(`\n✅ Done! Written ${cases.length} cases to data/cases.json`);
}

main().catch(e => { console.error(e); process.exit(1); });
```

- [ ] **Step 2: Install dependencies**

```bash
npm install
```

- [ ] **Step 3: Test build script with real data**

```bash
ANTHROPIC_API_KEY=<your_key> npm run fetch
# Replace <your_key> with your actual Anthropic API key.
# Alternatively, set it in your shell first: export ANTHROPIC_API_KEY=sk-ant-...
```

Expected output:
```
Fetching repository file tree...
Found N markdown files:
  social/...
  ...
Processing: social/...
  ✓ [case name] (social)
...
✅ Done! Written N cases to data/cases.json
```

- [ ] **Step 4: Verify cases.json is valid and reload browser**

Check that the site now shows real cases instead of the 3 mock cases. Verify category tabs filter correctly.

- [ ] **Step 5: Commit**

```bash
git add scripts/fetch-and-translate.js package.json package-lock.json data/cases.json
git commit -m "feat: build script to fetch and translate cases from GitHub"
```

---

## Task 8: Polish & Deploy

**Files:**
- Modify: `css/style.css` (minor polish)
- Modify: `index.html` (meta tags)

- [ ] **Step 1: Add page title and meta tags to index.html**

Replace `<title>` and add meta tags in `<head>`:

```html
<title>Zs · 龙虾应用案例 | OpenClaw Use Cases</title>
<meta name="description" content="汇集 OpenClaw 真实应用案例，按 6 大分类组织，支持中英双语切换。">
<meta property="og:title" content="Zs · 龙虾应用案例">
<meta property="og:description" content="OpenClaw Use Cases — 真实场景 · 6 大分类 · 持续更新">
```

- [ ] **Step 2: Add footer to render.js**

```js
// Add to js/render.js
export function renderFooter() {
  return `
    <footer style="text-align:center;padding:32px 24px;font-size:12px;color:var(--muted);border-top:1px solid var(--border);margin-top:40px;">
      数据来源：<a href="https://github.com/hesamsheikh/awesome-openclaw-usecases" target="_blank">awesome-openclaw-usecases</a>
    </footer>`;
}
```

Add `renderFooter()` to `renderListPage()` and `renderDetailPage()` in `app.js`.

- [ ] **Step 3: Verify full flow**

Manual checklist:
- [ ] Language toggle works on both list and detail pages
- [ ] All 6 category tabs filter correctly
- [ ] Card expand/collapse works on multiple cards simultaneously
- [ ] Detail page renders Markdown (code blocks, lists, headings)
- [ ] "返回列表" restores the previously selected category tab
- [ ] Responsive: resize to 768px (2 cols) and 375px (1 col)
- [ ] Direct URL `#/case/some-slug` loads correctly

- [ ] **Step 4: Final commit**

```bash
git add index.html js/render.js js/app.js css/style.css
git commit -m "feat: meta tags, footer, polish"
```

- [ ] **Step 5: Deploy to Vercel**

```bash
# Option A: Vercel CLI
npx vercel --prod

# Option B: GitHub → Vercel dashboard
# 1. Push repo to GitHub
# 2. Go to vercel.com → Add New Project → Import from GitHub
# 3. Framework Preset: Other
# 4. Build Command: (leave empty)
# 5. Output Directory: ./
# 6. Deploy
```

- [ ] **Step 6: Verify production URL**

Open the Vercel-provided URL. Confirm all features work identically to local.

- [ ] **Step 7: Final commit with deployment note**

```bash
git tag v1.0.0
git push origin main --tags
```
