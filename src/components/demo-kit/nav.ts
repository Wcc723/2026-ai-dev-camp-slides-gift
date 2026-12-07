import { createContext, useCallback, useContext } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * 目前這份簡報每一頁的 id（照 steps 的順序）。SlideTemplate 會提供，demo 不用自己接。
 * 給 usePageOf／useJumpToStep 用：按鈕寫頁的 id，頁碼在畫面渲染時才換算。
 */
export const DeckStepsContext = createContext<readonly string[]>([]);

/**
 * useJumpTo：從投影片裡的按鈕跳到同一份簡報的第幾頁。
 *
 * 何時用：議程卡「點了跳到那一章」、決策樹的「回去看 →」、總結頁連回細節頁。
 * 何時不要用：跳到別份簡報 → 用 react-router 的 <Link>；一般的下一頁 → 鍵盤或頁尾的箭頭就好。
 *
 *   const jump = useJumpTo();
 *   <button type="button" onClick={() => jump(5)}>回去看第 5 頁</button>
 *
 * page 是 1 起算的頁碼（跟網址的 ?s= 一樣）。只換 s，其他參數（例如 ?theme=dev）都留著，
 * 跟 SlideTemplate 自己翻頁的寫法一樣（函式形式 + replace，不會塞滿上一頁紀錄）。
 * ⚠ 頁碼寫死在呼叫端：slides.ts 的頁序有增減時要跟著改。要跳到「某一頁」而不是「第幾頁」，
 *   用下面的 useJumpToStep（寫頁的 id，刪頁、調頁序之後還是跳到對的那一頁）。
 */
export function useJumpTo() {
  const [, setSearchParams] = useSearchParams();
  return useCallback(
    (page: number) =>
      setSearchParams(
        (prev) => {
          const params = new URLSearchParams(prev);
          params.set('s', String(Math.max(1, Math.round(page))));
          return params;
        },
        { replace: true },
      ),
    [setSearchParams],
  );
}

/**
 * usePageOf：某一頁（step 的 id）現在是第幾頁，1 起算；這一頁被刪掉了就回傳 0。
 *
 *   const pageOf = usePageOf();
 *   const page = pageOf('budget');
 *   {page > 0 && <span>第 {page} 頁</span>}
 */
export function usePageOf() {
  const ids = useContext(DeckStepsContext);
  return useCallback((id: string) => ids.indexOf(id) + 1, [ids]);
}

/**
 * useJumpToStep：跳到某一頁（step 的 id）。學員刪頁、調頁序之後按鈕還是跳到對的那一頁。
 *
 *   const jumpTo = useJumpToStep();
 *   <button type="button" onClick={() => jumpTo('budget')}>看預算</button>
 *
 * 找不到那個 id（那一頁被刪了）就什麼都不做。要不要顯示按鈕，先用 usePageOf 判斷。
 */
export function useJumpToStep() {
  const pageOf = usePageOf();
  const jump = useJumpTo();
  return useCallback(
    (id: string) => {
      const page = pageOf(id);
      if (page > 0) jump(page);
    },
    [pageOf, jump],
  );
}
