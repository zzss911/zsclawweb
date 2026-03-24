// js/render.js
import { t, lang, getLangLabel } from './i18n.js';

function esc(str) {
  return String(str ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function safeUrl(url) {
  return (typeof url === 'string' && /^https?:\/\//i.test(url)) ? url : '#';
}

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

export function renderTabs(categories, activeCategory) {
  const tabs = [{ id: 'all', zh: '全部', en: 'All' }, ...categories]
    .map(cat => {
      const id = cat.id ?? 'all';
      const label = t(cat);
      const active = (activeCategory === id) ? 'active' : '';
      return `<button class="tab ${active}" data-cat="${id}">${label}</button>`;
    }).join('');
  return `<div class="tabs" id="tabs">${tabs}</div>`;
}

export function renderCards(cases, activeCategory) {
  const filtered = activeCategory === 'all'
    ? cases
    : cases.filter(c => c.category === activeCategory);

  if (!filtered.length) {
    return `<div class="empty-state">${lang === 'zh' ? '暂无案例' : 'No cases found'}</div>`;
  }

  const cards = filtered.map(c => `
    <div class="card" id="card-${esc(c.slug)}" data-slug="${esc(c.slug)}">
      <div class="card-category">${esc(c.category)}</div>
      <div class="card-title">${esc(t(c.name))}</div>
      <div class="card-summary">${esc(t(c.summary))}</div>
      <div class="card-expand">
        <div class="card-expand-usage">${esc(t(c.usage))}</div>
        <div class="card-skills">
          ${(c.skills || []).map(s => `<span class="skill-tag">${esc(s)}</span>`).join('')}
        </div>
      </div>
      <div class="card-actions">
        <button class="card-btn" data-action="toggle" data-slug="${esc(c.slug)}">
          ▼ ${lang === 'zh' ? '快速预览' : 'Quick Preview'}
        </button>
        <a class="card-btn" href="#/case/${esc(c.slug)}">
          → ${lang === 'zh' ? '详情' : 'Detail'}
        </a>
      </div>
    </div>`).join('');

  return `<section class="cards-section" id="cases"><div class="cards-grid">${cards}</div></section>`;
}

export function renderList(data, activeCategory) {
  return renderHero() + renderTabs(data.categories, activeCategory) + renderCards(data.cases, activeCategory);
}

export function renderDetail(caseObj) {
  if (!caseObj) {
    return `<div class="detail"><p class="empty-state">${lang === 'zh' ? '案例不存在' : 'Case not found'}</p></div>`;
  }
  const otherLang = lang === 'zh' ? 'en' : 'zh';
  const mdContent = t(caseObj.detail_md);
  const htmlContent = window.marked ? window.marked.parse(mdContent) : `<pre>${esc(mdContent)}</pre>`;
  const skills = (caseObj.skills || []).map(s => `<span class="skill-tag">${esc(s)}</span>`).join('');

  return `
    <div class="detail">
      <span class="detail-back" id="back-btn">‹ ${lang === 'zh' ? '返回列表' : 'Back'}</span>
      <div class="detail-category">${esc(caseObj.category)}</div>
      <h1 class="detail-title">${esc(t(caseObj.name))}</h1>
      <p class="detail-title-en">${esc(caseObj.name?.[otherLang] ?? '')}</p>
      <div class="detail-skills">${skills}</div>
      <div class="detail-content">${htmlContent}</div>
      <p class="detail-github">
        <a href="${safeUrl(caseObj.github_url)}" target="_blank" rel="noopener">
          ${lang === 'zh' ? '在 GitHub 查看原文 ↗' : 'View on GitHub ↗'}
        </a>
      </p>
    </div>`;
}

export function renderFooter() {
  return `
    <footer style="text-align:center;padding:32px 24px;font-size:12px;color:var(--muted);border-top:1px solid var(--border);margin-top:40px;">
      数据来源：<a href="https://github.com/hesamsheikh/awesome-openclaw-usecases" target="_blank" rel="noopener">awesome-openclaw-usecases</a>
    </footer>`;
}
