import type { Step } from '../../types/slide';
import { PatternIndexDemo } from './gallery-index';
import { galleryGroups } from './gallery-order';

export const slideTitle = '互動元件範例集';
export const slideSubtitle = 'Interactive Patterns';

/*
 * 互動元件範例集：每一頁示範一種可以直接複製到自己簡報裡的互動元件。
 *
 * 要用某一個元件：每一頁導言的括號裡寫著它的檔名（例如 a-chat-playground.tsx），把那個檔案整個複製到
 * 自己簡報的資料夾，只改檔案最上面的資料常數。共用零件從 src/components/demo-kit import。
 * 不要從這個資料夾 import：範例集之後可能被刪掉，自己的簡報會跟著壞。
 *
 * 頁面順序與目錄都來自 gallery-order.ts。
 */
export const steps: Step[] = [
  {
    id: 'cover',
    title: '封面',
    body: {
      kind: 'title',
      kicker: 'Interactive Patterns',
      heading: '互動元件範例集',
      lead: '每一頁示範一種互動元件。看中哪一個，就把它複製到自己的簡報，只改資料。',
      assetId: 'site-files-edit',
    },
  },
  {
    id: 'index',
    title: '目錄',
    description: '點元件名稱直接跳過去，右邊是頁碼；看完一頁，按瀏覽器的「上一頁」就回到這裡。',
    body: { kind: 'demo', render: PatternIndexDemo, bare: true },
  },
  ...galleryGroups.flatMap((group) => group.steps),
];
