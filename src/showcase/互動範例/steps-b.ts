import type { Step } from '../../types/slide';
import {
  ClarifyingQuestions,
  IssueSpotter,
  OutputSpotlight,
  PromptBuilder,
  PromptRecipeCard,
  RepeatRunCompare,
} from './demos-b';

/**
 * B 組「提示詞與 AI 產出檢查」：怎麼把需求跟 AI 說清楚，以及 AI 交回來的東西怎麼檢查。
 * 每一頁一個元件，元件與資料都在 b-*.tsx（對照表見 demos-b.tsx）。
 * 導言的格式是「元件名（檔名）：什麼時候用」，目錄頁從冒號前面取元件名。
 */
export const groupBSteps: Step[] = [
  {
    id: 'b-cover',
    title: 'B 組：提示詞與檢查',
    body: {
      kind: 'title',
      kicker: 'B 組',
      heading: '提示詞與 AI 產出檢查',
      lead: '適合拿來講兩件事：需求怎麼跟 AI 說清楚，以及 AI 交回來的東西怎麼一處一處檢查。',
      assetId: 'work-mode',
    },
  },
  {
    id: 'b-prompt-builder',
    title: '組一個好提示詞',
    description:
      'PromptBuilder（b-prompt-builder.tsx）：教提示詞的三個核心時，讓學員看著提示詞一段一段長出來。',
    body: { kind: 'demo', render: PromptBuilder, bare: true },
  },
  {
    id: 'b-prompt-recipe',
    title: '照著貼的提示詞',
    description:
      'PromptRecipeCard（b-prompt-recipe.tsx）：照著貼就能用的提示詞，附上預期成果；要連 b-recipe-store.ts 一起複製。',
    body: { kind: 'demo', render: PromptRecipeCard, bare: true },
  },
  {
    id: 'b-issue-spotter',
    title: '找出藏起來的問題',
    description:
      'IssueSpotter（b-issue-spotter.tsx）：AI 的產出看起來很完整時，用它把藏起來的問題一個一個點出來。',
    body: { kind: 'demo', render: IssueSpotter, bare: true },
  },
  {
    id: 'b-output-spotlight',
    title: '看成果的關鍵處',
    description:
      'OutputSpotlight（b-output-spotlight.tsx）：AI 交回不錯的成果時，一處一處指給學員看好在哪裡。',
    body: { kind: 'demo', render: OutputSpotlight, bare: true },
  },
  {
    id: 'b-clarifying-questions',
    title: 'AI 先問清楚再動手',
    description:
      'ClarifyingQuestions（b-clarifying.tsx）：示範 AI 動手前先列出不確定的事，等你回答再開始。',
    body: { kind: 'demo', render: ClarifyingQuestions, bare: true },
  },
  {
    id: 'b-repeat-run',
    title: '重問幾次，答案一樣嗎',
    description:
      'RepeatRunCompare（b-repeat-run.tsx）：同一題重問幾次，說明哪些工作該請 AI 寫程式來算。',
    body: { kind: 'demo', render: RepeatRunCompare, bare: true },
  },
];
