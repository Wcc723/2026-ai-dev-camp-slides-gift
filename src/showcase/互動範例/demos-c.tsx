/*
 * C 組「流程與動畫場景」的互動元件。每一個元件一個檔案，檔案最上面是資料常數，
 * 要用哪一個就把那個檔案整個複製到自己簡報的 demos.tsx（或同資料夾的新檔），只改資料。
 * 它們只 import react 與 src/components/demo-kit，不 import 這個資料夾裡的其他檔案。
 *
 *   c-morph.tsx     MorphStoryboard      同一批卡片換位置：全貌 → 重點 → 流程 → 聚焦
 *   c-pipeline.tsx  PipelineTrack        一張小卡沿著流程一站一站走，邊走邊變樣子
 *   c-decision.tsx  DecisionTreeWalker   選一個情境，沿著是／否走到該用的那一招
 *   c-drift.tsx     PathDriftBoard       同一句話跑三次、步驟一多就越偏
 *   c-context.tsx   ContextBudgetGrid    上下文視窗的格子被塞滿、最早的規則被擠出去
 */
export { MorphStoryboard } from './c-morph';
export { PipelineTrack } from './c-pipeline';
export { DecisionTreeWalker } from './c-decision';
export { PathDriftBoard } from './c-drift';
export { ContextBudgetGrid } from './c-context';
