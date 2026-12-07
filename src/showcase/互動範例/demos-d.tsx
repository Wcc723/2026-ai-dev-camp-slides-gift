/*
 * D 組「測驗、揭曉與比較」的六個元件。
 *
 * 每個元件一個檔（d-*.tsx），檔案最上面是資料常數，下面是版面與互動；
 * 要用哪一個，就把那一個檔整個複製到自己簡報的資料夾，只改最上面的資料。
 * 這些檔只 import demo-kit（src/components/demo-kit），不 import 這個資料夾的其他檔，
 * 複製出去不會連帶拖進別的東西。
 *
 *   ConnectMatchQuiz  d-connect-match.tsx   連連看：症狀對上原因（主要實線、次要虛線、連錯 ✕）
 *   SortBuckets       d-sort-buckets.tsx    二選一的分類題：先猜，再點一下揭曉放進哪一邊
 *   DoneChecklist     d-done-checklist.tsx  逐項打勾：驗收清單／準備步驟（資料夾樹跟著長）
 *   ClickReveal       d-click-reveal.tsx    先猜再揭曉：舊數字劃掉、新數字掉下來，或掀開蓋子
 *   CaseExplorer      d-case-explorer.tsx   常見做法 vs 改善做法：選情境、切換前後
 *   OptionCompare     d-option-compare.tsx  選最在意的條件看推薦（長條圖）／點欄位找自己（對照表）
 */
export { ConnectMatchQuiz } from './d-connect-match';
export { SortBuckets } from './d-sort-buckets';
export { DoneChecklist } from './d-done-checklist';
export { ClickReveal } from './d-click-reveal';
export { CaseExplorer } from './d-case-explorer';
export { OptionCompare } from './d-option-compare';
