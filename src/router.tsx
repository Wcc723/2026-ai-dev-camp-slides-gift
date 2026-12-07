import type { ComponentType } from 'react';
import { Navigate, createHashRouter, type RouteObject } from 'react-router-dom';
import { DeckError, DeckLoading } from './components/DeckError';
import { isInternal } from './env';
import { Home } from './pages/Home';

/**
 * 每一份簡報都是「用到才載入」的路由。
 *
 * 1. 一份簡報壞掉（import 的名稱打錯、存檔存到一半、語法錯誤），只有它自己的網址會顯示
 *    錯誤頁，首頁與其他簡報照常。全部靜態 import 的話，任何一份壞掉整個網站都會白屏。
 * 2. 每份簡報各自打包成一個檔，打開首頁不必下載全部簡報。
 *
 * 寫法：`deck('/網址', () => import('./資料夾').then((m) => m.元件名稱))`。
 * `pnpm new-deck` 建立的簡報會自動加一行在下面的 deck-guide:routes 標記上方。
 */
function deck(path: string, load: () => Promise<ComponentType>): RouteObject {
  return {
    path,
    lazy: async () => ({ Component: await load() }),
    errorElement: <DeckError />,
    hydrateFallbackElement: <DeckLoading />,
  };
}

/**
 * 只在內部版掛載的路由，對應 `src/data/courses.ts` 的 `internalCourses`。
 * **目前是空的**，機制本身完整保留著（理由與用法見 `courses.ts` 的註解）。
 *
 * `isInternal` 是 build 時就被換成字面值的常數（見 `src/env.ts`），所以對外版產物裡
 * 這個三元運算式會被靜態求值成 `[]`，裡面的動態 import 跟著消失，
 * 那份簡報不只是「連不到」，而是根本沒被打包進去。
 *
 * ⚠ 不要在別的地方靜態 import 內部簡報（包括共用元件），那會把它拉回對外產物。
 *
 * 新增／移除時記得同步 `courses.ts` 的 `internalCourses`，兩邊沒有自動關聯。
 */
const internalOnlyRoutes: RouteObject[] = isInternal
  ? [
      // 範例：deck('/internal/draft', () => import('./internal/草稿').then((m) => m.DraftSlide)),
    ]
  : [];

export const router = createHashRouter([
  {
    path: '/',
    element: <Home />,
    errorElement: <DeckError />,
  },
  ...internalOnlyRoutes,
  /* 自己的簡報放這裡。scripts/new-deck.mjs 會在下面那行標記的上方加路由，請保留標記 */
  /* deck-guide:routes */
  deck('/showcase/layouts', () =>
    import('./showcase/版型示範').then((m) => m.LayoutShowcaseSlide),
  ),
  deck('/showcase/patterns', () =>
    import('./showcase/互動範例').then((m) => m.PatternGallerySlide),
  ),
  /* 五套主題各一份範本簡報。路徑跟主題 id 一樣，首頁的主題卡會連過來 */
  deck('/themes/evolve', () =>
    import('./showcase/主題範本/進化-我的AI開發工作流').then((m) => m.EvolveStarterSlide),
  ),
  deck('/themes/pro', () =>
    import('./showcase/主題範本/專業-專題提案').then((m) => m.ProStarterSlide),
  ),
  deck('/themes/casual', () =>
    import('./showcase/主題範本/輕鬆-學習心得').then((m) => m.CasualStarterSlide),
  ),
  deck('/themes/dev', () =>
    import('./showcase/主題範本/開發者-技術分享').then((m) => m.DevStarterSlide),
  ),
  deck('/themes/paper', () =>
    import('./showcase/主題範本/紙本-讀書會導讀').then((m) => m.PaperStarterSlide),
  ),
  /*
   * 認不得的網址一律回首頁。沒有這一條的話，react-router 會直接把它內建的
   * 開發者錯誤畫面（「Unexpected Application Error! 💿 Hey developer 👋」）
   * 端到台下：對外版拿掉 internalOnly 的路由之後，舊書籤與分享出去的連結
   * 就會踩到這個。
   */
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
