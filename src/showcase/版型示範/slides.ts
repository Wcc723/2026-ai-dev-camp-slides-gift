import type { Step } from '../../types/slide';
import type { ThemeId } from '../../themes';
import { assets } from '../../assets/manifest';
import {
  LayoutKindsDemo,
  PaletteDemo,
  SplitRatioDemo,
  ThemeCompareDemo,
} from './demos';
import { RequestFlowDiagram } from './diagrams';

export const slideTitle = '簡報版型示範';
/** 頁首會顯示「簡報名稱 · 這一行」，每一頁都看得到，寫給觀眾看的字 */
export const slideSubtitle = '版型與色票的參考標準';
/** 這份簡報用哪套主題（預設的「進化」）；網址加 ?theme= 可以臨時換別套預覽 */
export const slideTheme: ThemeId = 'evolve';

export const steps: Step[] = [
  {
    id: 'cover',
    title: '封面',
    body: {
      kind: 'title',
      kicker: 'Slide System',
      heading: '簡報版型示範',
      lead: '這份簡報是版型的參考標準與活文件，每一頁對應一種 SlideBody。要開新簡報，用 pnpm new-deck 從五套主題範本挑一份建立。',
      assetId: 'planning-copy',
    },
  },

  {
    id: 'layout-kinds',
    title: '九種版型',
    description:
      '一頁投影片的內容由 SlideBody 決定，九種積木分成三類。點任何一格，跳到那一種版型的示範頁。',
    body: { kind: 'demo', render: LayoutKindsDemo, bare: true },
  },

  {
    id: 'themes',
    title: '五套主題',
    description:
      '同一段 JSX、五個 data-theme。元件只寫 token，顏色、字體、圓角、邊框、陰影都由主題決定。點按鈕把整份簡報換成那一套。',
    body: {
      kind: 'demo',
      render: ThemeCompareDemo,
      bare: true,
      caption:
        '一份簡報用哪套主題，寫在 slides.ts 的 slideTheme；網址加 ?theme= 可以臨時預覽',
    },
  },

  {
    id: 'palette',
    title: '專案色票',
    description:
      '每套主題的色票寫在 src/styles/themes/，名稱都一樣、值不一樣。下方數值是即時從目前主題讀出來的，換主題這頁就會跟著變。',
    body: {
      kind: 'demo',
      render: PaletteDemo,
      caption: 'demo 版型：任何有狀態的 React 元件都可以直接放進來',
    },
  },

  {
    id: 'html-embed',
    title: 'HTML 內嵌範例',
    description:
      'html 版型跑在 sandbox iframe 裡，跟簡報的樣式完全隔離，色票已經以 CSS 變數注入。左邊是實際執行結果，按鈕真的會動。',
    body: {
      kind: 'split',
      ratio: '1:1',
      left: {
        kind: 'html',
        css: `
.card {
  width: 600px;
  padding: 48px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: var(--panel);
}
.card h3 { color: var(--acid); font-size: 40px; }
.card p { margin-top: 14px; color: var(--muted); font-size: 26px; }
.card button {
  margin-top: 32px;
  padding: 16px 28px;
  color: var(--on-accent);
  border: 0;
  border-radius: 10px;
  background: var(--teal);
  font: inherit;
  font-size: 26px;
  cursor: pointer;
}
.card output { margin-left: 20px; color: var(--teal); font-size: 32px; }`,
        html: `<div class="card">
  <h3>互動卡片</h3>
  <p>iframe 內可以寫任何 HTML、CSS 與 JavaScript。</p>
  <button id="btn">點我 +1</button>
  <output id="out">0</output>
</div>
<script>
  let count = 0;
  const out = document.getElementById('out');
  document.getElementById('btn').addEventListener('click', () => {
    out.textContent = ++count;
  });
</script>`,
      },
      right: {
        kind: 'code',
        blocks: [
          {
            language: 'typescript',
            filename: 'slides.ts',
            code: `{
  kind: 'html',
  caption: '實際執行結果（含 JavaScript）',
  css: '.card { ... }',
  html: '<div class="card">...</div>',
}

// iframe 內會自動帶入目前主題的變數：
// --ink  --ink-soft  --panel  --line  --paper
// --muted  --faint  --acid  --teal  --highlight
// --font-sans  --radius-xl …（完整清單見 SlideBodyView）`,
            highlightLines: [4, 5],
          },
        ],
      },
    },
  },

  {
    id: 'diagram',
    title: 'SVG 圖解',
    description:
      '圖解不畫自己的背景，顏色一律走 CSS 變數。這樣同一份圖解在調色票之後不需要重畫。',
    body: {
      kind: 'diagram',
      render: RequestFlowDiagram,
      caption: 'diagram 版型：src/showcase/版型示範/diagrams.tsx',
    },
  },

  {
    id: 'code',
    title: '程式碼版型',
    description:
      '多筆 codeBlock 會自動變成分頁。highlightLines 可以標出這一頁要講的重點行。',
    body: {
      kind: 'code',
      blocks: [
        {
          language: 'typescript',
          filename: 'slides.ts',
          code: `import type { Step } from '../../types/slide';
import type { ThemeId } from '../../themes';

export const slideTitle = '課程名稱';
export const slideSubtitle = '第一週';
export const slideTheme: ThemeId = 'evolve';

export const steps: Step[] = [
  {
    id: 'unique-id',
    title: '頁首顯示的步驟名稱',
    description: '內容區上方的導言，可省略',
    body: { kind: 'demo', render: MyDemo },
  },
];`,
          highlightLines: [4, 5, 6],
        },
        {
          language: 'tsx',
          filename: 'index.tsx',
          code: `import { SlideTemplate } from '../../template';
import { slideTheme, slideTitle, slideSubtitle, steps } from './slides';

export function MyCourseSlide() {
  return (
    <SlideTemplate
      title={slideTitle}
      subtitle={slideSubtitle}
      steps={steps}
      theme={slideTheme}
    />
  );
}`,
          highlightLines: [8, 10],
        },
        {
          language: 'tsx',
          filename: 'router.tsx',
          code: `// 每一份簡報都是「用到才載入」：一份壞掉，只有它自己的網址會顯示錯誤頁
export const router = createHashRouter([
  { path: '/', element: <Home />, errorElement: <DeckError /> },
  /* 自己的簡報放這裡。pnpm new-deck 會加在下面那行標記的上方，請保留標記 */
  deck('/decks/my-course', () => import('./decks/課程名稱').then((m) => m.MyCourseSlide)),
  /* deck-guide:routes */
  deck('/showcase/layouts', () =>
    import('./showcase/版型示範').then((m) => m.LayoutShowcaseSlide),
  ),
]);`,
          highlightLines: [5],
        },
      ],
    },
  },

  {
    id: 'split',
    title: '分割版型',
    description:
      'split 的 left 與 right 各自又是一個 SlideBody，所以 right 可以再放一個 split，切出三欄的版面。左邊的按鈕可以切換比例。',
    body: {
      kind: 'split',
      ratio: '3:2',
      /* 左邊不放 caption：右邊的 points 在 split 裡會撐滿整欄，左邊多一行 caption，面板就比右欄短一截 */
      left: {
        kind: 'demo',
        render: SplitRatioDemo,
      },
      right: {
        kind: 'points',
        items: [
          {
            text: '左圖右碼：ratio 1:1',
            note: '範例和程式碼一樣重要，兩邊各佔一半',
            accent: 'teal',
          },
          {
            text: '左碼右說明：ratio 2:1',
            note: '程式碼是主角，右邊只放三、四個重點',
            accent: 'blue',
          },
          {
            text: 'right 再放一個 split',
            note: '切成三欄：範例、程式碼、重點各一欄',
            accent: 'violet',
          },
        ],
      },
    },
  },

  {
    id: 'assets',
    title: 'SVG 素材庫',
    description:
      '素材放在 src/assets/svg/，在 manifest.ts 補一筆 metadata 就能用 <Asset id="..." /> 取用，id 有型別提示。',
    body: {
      kind: 'assets',
      items: assets.map((asset) => ({ id: asset.id })),
    },
  },

  {
    id: 'table',
    title: '表格版型',
    description:
      'table 版型用來整理規格、對照與資源清單。儲存格可以只寫字串，也可以指定 mono、accent，或給 href 變成新分頁開啟的外部連結。',
    body: {
      kind: 'table',
      heading: '這套簡報系統的技術棧',
      columns: ['項目', '本專案的用法', '官方文件'],
      rows: [
        [
          'React',
          { text: '19 / function component', mono: true },
          { text: 'react.dev', href: 'https://react.dev' },
        ],
        [
          'Vite',
          { text: '7 / @vitejs/plugin-react', mono: true },
          { text: 'vite.dev', href: 'https://vite.dev' },
        ],
        [
          'Tailwind CSS',
          { text: 'v4 / @theme static', mono: true, accent: 'acid' },
          { text: 'tailwindcss.com', href: 'https://tailwindcss.com' },
        ],
        [
          'TypeScript',
          { text: 'strict: true', mono: true },
          {
            text: 'typescriptlang.org',
            href: 'https://www.typescriptlang.org/docs/',
          },
        ],
        [
          '語法高亮',
          { text: 'prism-react-renderer', mono: true },
          {
            text: 'github.com/FormidableLabs',
            href: 'https://github.com/FormidableLabs/prism-react-renderer',
          },
        ],
        [
          '翻頁動畫',
          { text: '.slide-enter（純 CSS）', mono: true, accent: 'teal' },
          {
            text: 'MDN: CSS animation',
            href: 'https://developer.mozilla.org/docs/Web/CSS/animation',
          },
        ],
      ],
      note: '儲存格三種寫法：純字串、{ text, mono: true }、{ text, href }。有 href 的會加上外部連結箭頭，並以 target="_blank" 開新分頁。',
    },
  },

  {
    id: 'shortcuts',
    title: '簡報操作',
    description: '直播與實體授課常用的操作都綁在鍵盤上，滑鼠只是備援。',
    body: {
      kind: 'points',
      items: [
        {
          text: '→ Space PageDown 下一步　← PageUp 上一步',
          note: '簡報筆送出的就是 PageUp / PageDown；↑ ↓ 也可以',
          accent: 'acid',
        },
        { text: 'Home / End　跳到第一步 / 最後一步', accent: 'blue' },
        {
          text: 'F 全螢幕　B 黑幕　H 隱藏頁首頁尾',
          note: '頁首頁尾滿版貼齊視窗；H 收起來之後內容佔滿整個 16:9 舞台，右下角留一個頁碼',
          accent: 'teal',
        },
        {
          text: '課程選單：目錄跳頁、切換主題　Esc 關閉',
          note: '切換主題改的是網址的 ?theme=，翻頁時會保留；正式換主題改 slides.ts 的 slideTheme',
          accent: 'blue',
        },
        {
          text: '網址會記住目前步驟（?s=3）',
          note: '直播中可以直接跳頁，或把某一頁的連結貼給學員',
          accent: 'lime',
        },
        {
          text: '範例輸入框內打字不會翻頁',
          note: '游標在 input / textarea 時，方向鍵與空白鍵交還給範例',
          accent: 'violet',
        },
      ],
    },
  },
];
