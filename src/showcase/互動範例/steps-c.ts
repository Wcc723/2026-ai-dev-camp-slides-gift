import type { Step } from '../../types/slide';
import {
  ContextBudgetGrid,
  DecisionTreeWalker,
  MorphStoryboard,
  PathDriftBoard,
  PipelineTrack,
} from './demos-c';

/**
 * 第 C 組「流程與動畫場景」：章節封面 + 5 個元件，元件與資料都在 c-*.tsx（對照表見 demos-c.tsx）。
 * 導言的格式是「元件名（檔名）：什麼時候用」，目錄頁從冒號前面取元件名，括號裡的檔名讓學員知道要複製哪個檔。
 * 四組的封面都是 title 版型 + 一張素材（assetId），換素材只改這裡。
 */
export const groupCSteps: Step[] = [
  {
    id: 'c-cover',
    title: 'C 組：流程與動畫場景',
    body: {
      kind: 'title',
      kicker: 'C 組',
      heading: '流程與動畫場景',
      lead: [
        '一件事怎麼一步步走、怎麼選、為什麼會偏。',
        '讓東西在畫面上動起來，比條列更好懂。',
      ],
      assetId: 'planning-copy',
    },
  },
  {
    id: 'c-morph-storyboard',
    title: '卡片換位置說故事',
    description: 'MorphStoryboard（c-morph.tsx）：概念一多時，讓同一批卡片從總表縮成重點、再排進流程，看得出誰去了哪裡。',
    body: { kind: 'demo', render: MorphStoryboard, bare: true },
  },
  {
    id: 'c-pipeline-track',
    title: '小卡沿著流程走',
    description: 'PipelineTrack（c-pipeline.tsx）：一件工作要經過很多站、每站都會變樣子時，讓小卡一站一站走給大家看。',
    body: { kind: 'demo', render: PipelineTrack, bare: true },
  },
  {
    id: 'c-decision-tree-walker',
    title: '跟著決策樹走一次',
    description: 'DecisionTreeWalker（c-decision.tsx）：要教「這種情況該用哪一招」時，讓情境沿著是／否一路走到答案。',
    body: { kind: 'demo', render: DecisionTreeWalker, bare: true },
  },
  {
    id: 'c-path-drift-board',
    title: '路線為什麼會偏',
    description: 'PathDriftBoard（c-drift.tsx）：講「AI 每次不一樣、步驟越多越偏」時，讓大家親手跑幾次，看路線怎麼散開。',
    body: { kind: 'demo', render: PathDriftBoard, bare: true },
  },
  {
    id: 'c-context-budget-grid',
    title: '工作記憶有上限',
    description: 'ContextBudgetGrid（c-context.tsx）：講上下文視窗會被塞滿、最早的規則被擠掉時，讓大家自己按按鈕把格子塞滿。',
    body: { kind: 'demo', render: ContextBudgetGrid, bare: true },
  },
];
