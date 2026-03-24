// js/app.js
import { renderNav, renderList, renderDetail, renderFooter } from './render.js';
import { lang, toggleLang } from './i18n.js';

let data = null;
let activeCategory = 'all';

async function loadData() {
  const res = await fetch('data/cases.json');
  if (!res.ok) throw new Error(`Failed to load cases.json: ${res.status}`);
  data = await res.json();
}

function getApp() { return document.getElementById('app'); }

function router() {
  if (!data) return;
  const hash = window.location.hash || '#/';

  if (hash.startsWith('#/case/')) {
    const slug = hash.slice(7);
    renderDetailPage(slug);
  } else if (hash === '#/' || hash === '#' || hash === '') {
    renderListPage();
  } else {
    window.location.hash = '#/';
  }
}

function renderListPage() {
  const app = getApp();
  app.innerHTML = renderNav() + renderList(data, activeCategory) + renderFooter();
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

function renderDetailPage(slug) {
  const caseObj = data.cases.find(c => c.slug === slug);
  const app = getApp();
  app.innerHTML = renderNav() + renderDetail(caseObj) + renderFooter();

  document.getElementById('lang-btn')?.addEventListener('click', () => {
    toggleLang();
    router();
  });
  document.getElementById('back-btn')?.addEventListener('click', () => {
    window.location.hash = '#/';
  });
}

async function init() {
  try {
    await loadData();
    router();
    window.addEventListener('hashchange', router);
  } catch (e) {
    getApp().innerHTML = `<div class="empty-state" style="padding:80px 24px;">
      <p>加载失败 / Failed to load data</p>
      <p style="margin-top:8px;font-size:12px;color:#999;">${e.message}</p>
    </div>`;
  }
}

init();
