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
