import { createContext, useContext, useLayoutEffect } from 'react';

/**
 * 五套主題的名冊。
 *
 * 色票與版面 token 的實際值在 `src/styles/themes/<id>.css`；這裡只放「給人看的」資訊
 * （名稱、適合什麼場合、首頁主題卡上的說明），以及預設主題是哪一套。
 *
 * 一份簡報要用哪一套主題，寫在它自己的 `slides.ts`：
 *
 *   export const slideTheme: ThemeId = 'pro';
 *
 * 再由 `index.tsx` 傳給 `<SlideTemplate theme={slideTheme} />`。沒寫就用 DEFAULT_THEME。
 * 簡報網址加上 `?theme=dev` 可以臨時換一套看看（課程選單裡也有切換），不會改到程式碼。
 *
 * 新增第六套主題：
 * 1. 複製 `src/styles/themes/evolve.css` 改名、改選擇器與色值
 * 2. 在 `src/styles/index.css` 加一行 @import
 * 3. 在下面的 ThemeId 與 themes 各加一筆
 * 4. 跑 `node scripts/check-themes.mjs <id>`，所有配對都要達標
 */
export type ThemeId = 'evolve' | 'pro' | 'casual' | 'dev' | 'paper';

export interface ThemeMeta {
  id: ThemeId;
  /** 中文名稱 */
  name: string;
  /** 英文名稱 */
  en: string;
  /** 一句話描述長相 */
  look: string;
  /** 適合的場合 */
  fitFor: string[];
  /** 深色主題（影響 iframe 範例的 color-scheme） */
  dark: boolean;
}

/** 整個網站的預設主題：首頁、沒指定主題的簡報都用它 */
export const DEFAULT_THEME: ThemeId = 'evolve';

export const themes: ThemeMeta[] = [
  {
    id: 'evolve',
    name: '進化',
    en: 'Evolve',
    look: '冷白底、深靛字、電光靛紫，淡方格底紋與漸層細線',
    fitFor: ['課程教學', '工具介紹', '成果發表'],
    dark: false,
  },
  {
    id: 'pro',
    name: '專業',
    en: 'Pro',
    look: '白底、海軍藍與金色細條，襯線標題、最小圓角',
    fitFor: ['專題提案', '期末報告', '對外簡報'],
    dark: false,
  },
  {
    id: 'casual',
    name: '輕鬆',
    en: 'Casual',
    look: '奶油點陣紙、粗描邊、硬邊陰影，葡萄紫 × 陽光黃、圓體字',
    fitFor: ['學習心得', '讀書會', '社群分享'],
    dark: false,
  },
  {
    id: 'dev',
    name: '開發者',
    en: 'Developer',
    look: '深色編輯器、終端機綠、等寬標題與 GitHub Dark 語法色',
    fitFor: ['技術分享', 'Lightning Talk', '程式碼導覽'],
    dark: true,
  },
  {
    id: 'paper',
    name: '紙本',
    en: 'Paper',
    look: '淨白米紙面、墨色文字、印刷油墨強調色，沒有陰影',
    fitFor: ['讀書會', '知識整理', '長篇講解'],
    dark: false,
  },
];

export function isThemeId(value: unknown): value is ThemeId {
  return themes.some((theme) => theme.id === value);
}

export function getTheme(id: ThemeId): ThemeMeta {
  return themes.find((theme) => theme.id === id) ?? themes[0];
}

/** 目前生效的主題。SlideTemplate 與首頁會提供，元件用 useActiveTheme() 讀 */
export const ThemeContext = createContext<ThemeId>(DEFAULT_THEME);

export function useActiveTheme(): ThemeMeta {
  return getTheme(useContext(ThemeContext));
}

/**
 * 把主題掛到 `<html data-theme>`。
 *
 * 簡報外層的 div 本身也會掛同一個 data-theme（同一次 render 就生效，不會閃），
 * 這裡再掛到 html 上，是為了讓 body 底色、捲軸、overscroll 露出來的地方也跟著換。
 * 離開頁面時還原成預設主題，回到首頁不會殘留上一份簡報的深色。
 */
export function useDocumentTheme(id: ThemeId) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = id;
    return () => {
      root.dataset.theme = DEFAULT_THEME;
    };
  }, [id]);
}
