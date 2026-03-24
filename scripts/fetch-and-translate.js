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

// Slug → category mapping extracted from README
const SLUG_CATEGORY_MAP = {
  'daily-reddit-digest':             'social',
  'daily-youtube-digest':            'social',
  'x-account-analysis':              'social',
  'multi-source-tech-news-digest':   'social',
  'x-twitter-automation':            'social',
  'overnight-mini-app-builder':      'creative',
  'youtube-content-pipeline':        'creative',
  'content-factory':                 'creative',
  'autonomous-game-dev-pipeline':    'creative',
  'podcast-production-pipeline':     'creative',
  'n8n-workflow-orchestration':      'devops',
  'self-healing-home-server':        'devops',
  'autonomous-project-management':   'productivity',
  'multi-channel-customer-service':  'productivity',
  'phone-based-personal-assistant':  'productivity',
  'inbox-declutter':                 'productivity',
  'personal-crm':                    'productivity',
  'health-symptom-tracker':          'productivity',
  'multi-channel-assistant':         'productivity',
  'project-state-management':        'productivity',
  'dynamic-dashboard':               'productivity',
  'todoist-task-manager':            'productivity',
  'family-calendar-household-assistant': 'productivity',
  'multi-agent-team':                'productivity',
  'aionui-cowork-desktop':           'productivity',
  'custom-morning-brief':            'productivity',
  'meeting-notes-action-items':      'productivity',
  'habit-tracker-accountability-coach': 'productivity',
  'second-brain':                    'productivity',
  'event-guest-confirmation':        'productivity',
  'phone-call-notifications':        'productivity',
  'local-crm-framework':             'productivity',
  'earnings-tracker':                'research',
  'knowledge-base-rag':              'research',
  'market-research-product-factory': 'research',
  'pre-build-idea-validator':        'research',
  'semantic-memory-search':          'research',
  'arxiv-paper-reader':              'research',
  'latex-paper-writing':             'research',
  'polymarket-autopilot':            'finance',
};

function inferCategory(filePath) {
  const slug = filePath.split('/').pop().replace(/\.md$/i, '');
  const cat = SLUG_CATEGORY_MAP[slug];
  if (!cat) {
    console.warn(`  ⚠ Cannot infer category for: ${filePath} → defaulting to 'other'`);
    return 'other';
  }
  return cat;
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

async function withRetry(fn, retries = 3, delayMs = 10000) {
  for (let i = 0; i < retries; i++) {
    try { return await fn(); }
    catch (e) {
      const isRetryable = e.message === 'RATE_LIMIT' || e.code === 'ECONNRESET' || e.code === 'ETIMEDOUT' || e.code === 'ENOTFOUND';
      if (isRetryable && i < retries - 1) {
        const wait = e.message === 'RATE_LIMIT' ? 60000 : delayMs;
        console.log(`  Network error (${e.code || e.message}). Waiting ${wait/1000}s...`);
        await new Promise(r => setTimeout(r, wait));
      } else throw e;
    }
  }
}

function parseMarkdown(content, filename) {
  const lines = content.split('\n');
  const filenameFallback = filename.replace(/\.md$/i, '').replace(/-/g, ' ');

  // a. Try YAML Frontmatter first
  if (content.trimStart().startsWith('---')) {
    const end = content.indexOf('\n---', 3);
    if (end !== -1) {
      const fm = content.slice(content.indexOf('\n') + 1, end);
      const get = (key) => { const m = fm.match(new RegExp(`^${key}:\\s*(.+)`, 'm')); return m ? m[1].trim().replace(/^["']|["']$/g, '') : ''; };
      const getList = (key) => { const idx = fm.search(new RegExp(`^${key}:`, 'm')); if (idx === -1) return []; const block = fm.slice(idx).split('\n').slice(1); const items = []; for (const l of block) { const m = l.match(/^\s+[-*]\s+(.+)/); if (m) items.push(m[1].trim()); else if (l.trim() && !l.startsWith(' ')) break; } return items; };
      const name = get('name') || get('title');
      if (name) return { name, summary: get('summary') || get('description'), skills: getList('skills'), usage: get('usage') };
    }
  }

  // b. Heading-based parsing
  let name = '';
  let summary = '';
  let skills = [];
  let usage = '';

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
  return { name: name || filenameFallback, summary, skills, usage };
}

async function translateShortFields(fields) {
  // Translate only name/summary/usage as JSON (short, safe fields)
  const prompt = `Translate these fields from English to Chinese. Return ONLY valid JSON, no markdown, no extra text.

{"name":"${fields.name.replace(/"/g,'\\"')}","summary":"${fields.summary.replace(/"/g,'\\"')}","usage":"${fields.usage.replace(/\n/g,'\\n').replace(/"/g,'\\"')}"}`;

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const msg = await anthropic.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }],
      });
      const raw = msg.content[0].text.trim().replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
      return JSON.parse(raw);
    } catch (e) {
      if (attempt === 2) {
        console.warn(`  ⚠ Short-field translation failed. Using English.`);
        return { name: fields.name, summary: fields.summary, usage: fields.usage };
      }
      console.warn(`  Short-field translation attempt ${attempt} failed: ${e.message}. Retrying...`);
    }
  }
}

async function translateMarkdown(mdContent) {
  // Translate full markdown as plain text (no JSON wrapping)
  const prompt = `Translate the following markdown document from English to Chinese.
Rules:
- Preserve all markdown syntax, code blocks, URLs, and formatting exactly as-is
- Only translate prose text
- Return ONLY the translated markdown, no extra commentary

${mdContent}`;

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const msg = await anthropic.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 8096,
        messages: [{ role: 'user', content: prompt }],
      });
      return msg.content[0].text.trim();
    } catch (e) {
      if (attempt === 2) {
        console.warn(`  ⚠ Markdown translation failed. Using English.`);
        return mdContent;
      }
      console.warn(`  Markdown translation attempt ${attempt} failed: ${e.message}. Retrying...`);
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
      if (res.status === 429) throw new Error('RATE_LIMIT');
      if (!res.ok) throw new Error(`Raw fetch failed: ${res.status}`);
      return res.text();
    });

    const filename = file.path.split('/').pop();
    const { name, summary, skills, usage } = parseMarkdown(rawContent, filename);
    const category = inferCategory(file.path);
    const slug = toSlug(filename);

    const enFields = { name, summary, usage };
    const zhFields = await translateShortFields(enFields);
    const zhDetailMd = await translateMarkdown(rawContent);

    cases.push({
      slug,
      category,
      name:      { zh: zhFields.name,    en: name },
      summary:   { zh: zhFields.summary, en: summary },
      skills,
      usage:     { zh: zhFields.usage,   en: usage },
      detail_md: { zh: zhDetailMd,       en: rawContent },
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
