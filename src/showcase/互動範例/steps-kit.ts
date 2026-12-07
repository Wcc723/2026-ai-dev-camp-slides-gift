import type { Step } from '../../types/slide';
import { KitScreenDemo, KitStatusDemo } from './kit-demos';

/**
 * 共用零件（src/components/demo-kit）的總覽：兩頁「零件盒」。
 * 每一塊左上角的名字就是 import 的名字；頁面最上面有一行完整的 import（名單在 kit-names.ts），
 * 一鍵複製到自己的 demos.tsx 就能用。
 */
export const kitSteps: Step[] = [
  {
    id: 'kit-status',
    title: '零件盒：狀態與按鈕',
    description: '學員簡報最常用的狀態標記與按鈕。每一塊左上角就是 import 的名字，上面那一行可以整段複製。',
    body: { kind: 'demo', render: KitStatusDemo, bare: true },
  },
  {
    id: 'kit-screen',
    title: '零件盒：畫面零件',
    description: '假視窗、對話、終端機、檔案、提示詞卡。每一塊上面就是 import 的名字，最上面那一行可以整段複製。',
    body: { kind: 'demo', render: KitScreenDemo, bare: true },
  },
];
