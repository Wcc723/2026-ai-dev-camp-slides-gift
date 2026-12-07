import type { Step } from '../../types/slide';
import {
  CaseExplorer,
  ClickReveal,
  ConnectMatchQuiz,
  DoneChecklist,
  OptionCompare,
  SortBuckets,
} from './demos-d';

/**
 * 第 D 組「測驗、揭曉與比較」：讓台下先猜、先選、先動手，再揭曉答案。
 * 元件與資料都在 d-*.tsx（對照表見 demos-d.tsx）。
 * 導言的格式是「元件名（檔名）：什麼時候用」，目錄頁從冒號前面取元件名，括號裡的檔名讓學員知道要複製哪個檔。
 */
export const groupDSteps: Step[] = [
  {
    id: 'd-cover',
    title: '測驗、揭曉與比較',
    body: {
      kind: 'title',
      kicker: 'D 組',
      heading: '測驗、揭曉與比較',
      lead: [
        '讓台下先猜、先選、先動手，再揭曉答案。',
        '適合講常見錯誤、怎麼選工具、交付前的檢查。',
      ],
      assetId: 'website-inspection',
    },
  },
  {
    id: 'd-connect-match',
    title: '連連看：症狀對原因',
    description: 'ConnectMatchQuiz（d-connect-match.tsx）：好幾個症狀來自少數幾個原因時，讓台下先連，再一條一條講為什麼。',
    body: { kind: 'demo', render: ConnectMatchQuiz, bare: true },
  },
  {
    id: 'd-sort-buckets',
    title: '這一項放哪一邊',
    description: 'SortBuckets（d-sort-buckets.tsx）：二選一的判斷題，台下先喊答案，再點一下揭曉它該放哪一邊。',
    body: { kind: 'demo', render: SortBuckets, bare: true },
  },
  {
    id: 'd-done-checklist',
    title: '交出去前逐項打勾',
    description: 'DoneChecklist（d-done-checklist.tsx）：驗收或準備有好幾項要看時，看完一項打一個勾，全部勾完才放行。',
    body: { kind: 'demo', render: DoneChecklist, bare: true },
  },
  {
    id: 'd-click-reveal',
    title: '先猜，再揭曉',
    description: 'ClickReveal（d-click-reveal.tsx）：數字或答案有反差時，先讓大家猜，再點卡片揭曉。',
    body: { kind: 'demo', render: ClickReveal, bare: true },
  },
  {
    id: 'd-case-explorer',
    title: '常見做法與改善做法',
    description: 'CaseExplorer（d-case-explorer.tsx）：講常見的坑時，先演出常見做法出了什麼事，再切到改善做法對照。',
    body: { kind: 'demo', render: CaseExplorer, bare: true },
  },
  {
    id: 'd-option-compare',
    title: '選條件，看推薦',
    description: 'OptionCompare（d-option-compare.tsx）：幾個選項要比較時，讓台下選最在意的條件，看推薦怎麼跟著變。',
    body: { kind: 'demo', render: OptionCompare, bare: true },
  },
];
