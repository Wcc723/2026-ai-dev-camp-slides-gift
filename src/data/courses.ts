import { isInternal } from '../env';
import type { ThemeId } from '../themes';

export interface Course {
  id: string;
  title: string;
  path: string;
  description?: string;
  /** 週次。既沒有週次也沒有系列的視為參考範本 */
  week?: number;
  /** 系列名稱。用來收納不屬於週次的成套簡報 */
  series?: string;
  /** 這份簡報用的主題（只用來在首頁標示，實際主題寫在簡報的 slides.ts） */
  theme?: ThemeId;
}

/**
 * 只在內部版出現的簡報。**目前是空的**，機制本身完整保留著。
 *
 * 版型示範原本放在這裡，後來改成公開：它只是版型與色票的參考標準，沒有不能給人
 * 看的內容；而且擺在內部版有個實際的壞處：浮水印只在對外版渲染，內部版永遠
 * 看不到，等於這個 repo 沒有任何一頁能驗證浮水印會不會壓到內容。
 *
 * 要放不公開的簡報時：往這個陣列加一筆，同時在 `src/router.tsx` 的
 * `internalOnlyRoutes` 加對應路由。`isInternal` 是 build 時就被換成字面值的常數
 * （見 `src/env.ts`），所以對外版的產物裡這個三元運算式會被靜態求值成 `[]`：
 * 連標題與路徑都不會出現在 JS 裡，不是「濾掉不顯示」而是根本沒被打包進去。
 *
 * 兩邊沒有自動關聯：這裡少一筆只是選單看不到，那邊少一筆才是路由連不上。
 */
const internalCourses: Course[] = isInternal
  ? [
      // 範例：{ id: 'draft', title: '課程草稿', path: '/internal/draft' }
    ]
  : [];

/**
 * 五份主題範本簡報的系列名稱。首頁沒有獨立的「主題範本」區（範本已經併進五張主題卡），
 * 這個常數現在用在兩個地方：主題卡用它找該主題的範本（getThemeStarter），
 * 課程選單用它把五份範本收成一組。
 */
export const THEME_STARTER_SERIES = '主題範本';

/** 學員自己的簡報。首頁會把這個系列放在最上面（scripts/new-deck.mjs 建立的簡報都歸在這裡） */
export const MY_DECKS_SERIES = '我的簡報';

/**
 * 兩種模式都看得到的簡報。
 *
 * 新增簡報時往這裡加，不必動下面的 helper：有 `week` 的會自動歸到 Week N，
 * 有 `series` 的會自動歸到該系列，兩者都沒有的會被當成參考範本。
 */
const publicCourses: Course[] = [
  /* deck-guide:courses（scripts/new-deck.mjs 會在這一行下面加自己的簡報，請保留這行） */
  {
    id: 'layout-showcase',
    title: '簡報版型示範',
    path: '/showcase/layouts',
    description: '九種版型各一頁、色票即時讀值。版型與色票的參考標準',
  },
  {
    id: 'pattern-gallery',
    title: '互動元件範例集',
    path: '/showcase/patterns',
    description: '對話模擬、終端機、前後對照、測驗、流程動畫…每一頁一個可以直接複製的互動元件',
  },
  {
    id: 'theme-evolve',
    title: '我的 AI 開發工作流',
    path: '/themes/evolve',
    description: '「進化」主題範本：用 Claude Code 把重複的開發工作自動化',
    series: THEME_STARTER_SERIES,
    theme: 'evolve',
  },
  {
    id: 'theme-pro',
    title: '專題提案：AI 客服知識庫',
    path: '/themes/pro',
    description: '「專業」主題範本：問題、目標、架構、時程、預算的正式提案',
    series: THEME_STARTER_SERIES,
    theme: 'pro',
  },
  {
    id: 'theme-casual',
    title: '30 天 AI 學習心得',
    path: '/themes/casual',
    description: '「輕鬆」主題範本：學習歷程、踩坑、好用提示詞與小測驗',
    series: THEME_STARTER_SERIES,
    theme: 'casual',
  },
  {
    id: 'theme-dev',
    title: 'Lightning Talk：用 Claude Code 寫一個 CLI',
    path: '/themes/dev',
    description: '「開發者」主題範本：終端機、程式碼導覽、架構與效能數字',
    series: THEME_STARTER_SERIES,
    theme: 'dev',
  },
  {
    id: 'theme-paper',
    title: '讀書會導讀：寫給工程師的提示工程',
    path: '/themes/paper',
    description: '「紙本」主題範本：章節脈絡、核心概念、引文與討論題',
    series: THEME_STARTER_SERIES,
    theme: 'paper',
  },
];

/** 首頁與課程選單看到的清單。對外版就是 `publicCourses` 本身 */
export const courses: Course[] = [...internalCourses, ...publicCourses];

/** 某一套主題的範本簡報（首頁主題卡片點下去的地方） */
export function getThemeStarter(theme: ThemeId): Course | undefined {
  return courses.find(
    (course) =>
      course.series === THEME_STARTER_SERIES && course.theme === theme,
  );
}

export function getReferenceCourses(): Course[] {
  return courses.filter(
    (course) => course.week === undefined && course.series === undefined,
  );
}

export function getCoursesByWeek(week: number): Course[] {
  return courses.filter((course) => course.week === week);
}

export function getAllWeeks(): number[] {
  const weeks = courses
    .map((course) => course.week)
    .filter((week): week is number => week !== undefined);

  return [...new Set(weeks)].sort((a, b) => a - b);
}

export function getCoursesBySeries(name: string): Course[] {
  return courses.filter((course) => course.series === name);
}

/** 系列名稱，依 courses 的出現順序去重 */
export function getAllSeries(): string[] {
  const series = courses
    .map((course) => course.series)
    .filter((name): name is string => name !== undefined);

  return [...new Set(series)];
}
