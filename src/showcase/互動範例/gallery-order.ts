import type { Step } from '../../types/slide';
import { kitSteps } from './steps-kit';
import { groupASteps } from './steps-a';
import { groupBSteps } from './steps-b';
import { groupCSteps } from './steps-c';
import { groupDSteps } from './steps-d';

/**
 * 範例集的分組與順序。slides.ts 照這個順序把頁面接起來，目錄頁也照這個順序列出，
 * 兩邊讀同一份資料，所以增刪頁面時目錄的跳頁不會對錯頁。
 */
export interface GalleryGroup {
  key: string;
  /** 組別字母（跟組別封面的 kicker、檔名開頭一樣）；零件盒沒有 */
  letter?: string;
  /** 目錄頁的欄標題 */
  label: string;
  /** 一句話：這一組適合講什麼 */
  note: string;
  /** 這一組的程式碼在哪裡（目錄頁欄標題下的小字） */
  files: string;
  steps: Step[];
}

export const galleryGroups: GalleryGroup[] = [
  { key: 'kit', label: '零件盒', note: '共用的基本零件', files: 'demo-kit', steps: kitSteps },
  {
    key: 'a',
    letter: 'A',
    label: '對話與 Agent',
    note: '模擬對話與 Agent 工作',
    files: 'a-*.tsx',
    steps: groupASteps,
  },
  {
    key: 'b',
    letter: 'B',
    label: '提示詞與檢查',
    note: '寫提示詞、檢查 AI 的產出',
    files: 'b-*.tsx',
    steps: groupBSteps,
  },
  {
    key: 'c',
    letter: 'C',
    label: '流程與動畫',
    note: '流程、決策、概念動畫',
    files: 'c-*.tsx',
    steps: groupCSteps,
  },
  {
    key: 'd',
    letter: 'D',
    label: '測驗與比較',
    note: '先猜再揭曉、測驗、前後對照',
    files: 'd-*.tsx',
    steps: groupDSteps,
  },
];

/** 封面與目錄佔掉的頁數：第一組從第 LEAD_PAGES + 1 頁開始 */
export const LEAD_PAGES = 2;
