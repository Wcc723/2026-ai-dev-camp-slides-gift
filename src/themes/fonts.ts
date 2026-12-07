/**
 * 五套主題用到的網路字型（Google Fonts）。
 *
 * 只有一條網址：主頁面在 main.tsx 載入一次，`html` 版型的 sandbox iframe 也插同一條，
 * 這樣 iframe 裡的範例跟簡報本身是同一套字。
 *
 * 瀏覽器只會下載「頁面上真的用到」的字重與字集，所以五套主題的字型一起列出來，
 * 實際只會抓目前主題那幾支。離線或被擋時，每一套主題的 --font-* 都有系統字備援。
 *
 * | 主題 | 西文 | 中文 |
 * | --- | --- | --- |
 * | 進化 | Plus Jakarta Sans、Inter | 系統黑體（蘋方） |
 * | 專業 | IBM Plex Sans／Mono | 思源宋體 Noto Serif TC（標題） |
 * | 輕鬆 | Fredoka、Nunito | 粉圓 Huninn |
 * | 開發者 | JetBrains Mono、Inter | 系統黑體 |
 * | 紙本 | 系統字（Avenir Next） | 系統黑體 |
 */
export const FONT_STYLESHEET =
  'https://fonts.googleapis.com/css2' +
  '?family=Inter:wght@400;500;600;700' +
  '&family=Plus+Jakarta+Sans:wght@500;600;700;800' +
  '&family=JetBrains+Mono:wght@400;500;600;700' +
  '&family=IBM+Plex+Sans:wght@400;500;600;700' +
  '&family=IBM+Plex+Mono:wght@400;500;600' +
  '&family=Noto+Serif+TC:wght@500;600;700;900' +
  '&family=Fredoka:wght@400;500;600;700' +
  '&family=Nunito:wght@400;600;700;800' +
  '&family=Huninn' +
  '&display=swap';

/** 在主頁面插入字型樣式表（重複呼叫不會插第二次） */
export function loadThemeFonts() {
  if (document.querySelector('link[data-theme-fonts]')) return;

  for (const origin of [
    'https://fonts.googleapis.com',
    'https://fonts.gstatic.com',
  ]) {
    const preconnect = document.createElement('link');
    preconnect.rel = 'preconnect';
    preconnect.href = origin;
    if (origin.includes('gstatic')) preconnect.crossOrigin = '';
    document.head.append(preconnect);
  }

  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = FONT_STYLESHEET;
  link.dataset.themeFonts = '';
  document.head.append(link);
}
