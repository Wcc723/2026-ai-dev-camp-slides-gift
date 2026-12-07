/**
 * ─────────────────────────────────────────────────────────────
 * 主題範本〈紙本〉：讀書會導讀
 * ─────────────────────────────────────────────────────────────
 *
 * 適合的場合
 *   讀書會導讀、文章或規格的知識整理、需要慢慢講的長篇內容。
 *   紙本主題沒有陰影與底紋，強調色像印刷油墨，整體讀起來像一份講義。
 *
 * 這份範本有 9 頁：
 *   1 開場、2 今天的範圍、3 書中金句（互動，開場的鉤子）、4 核心概念（表格）、
 *   5 概念之間的關係（圖解）、6 範例對照（左右兩段程式碼）、7 少了一段會怎樣（互動）、
 *   8 討論題（互動）、9 結論與下次預告
 *   節奏是「先唸三句 → 對齊定義 → 看關係 → 看範例 → 自己試 → 討論 → 收回結論」。
 *
 * 怎麼建立你自己的一份
 *   用 pnpm new-deck 複製，不要手動複製資料夾：
 *     pnpm new-deck --from paper --name 讀書會第三次 --route book-club-3 --title "讀書會導讀：書名"
 *   它會改好 import 路徑、標題、元件名稱，並加上路由與首頁卡片。
 *   （手動複製到不同深度的資料夾，'../../../' 開頭的 import 會整排斷掉。）
 *
 * 字在哪裡改（只有這兩個檔，demos.tsx、diagrams.tsx 不用動）
 *   - 這個檔 slides.ts：簡報標題 slideTitle、頁首第二段 slideSubtitle、每一頁的頁首（title）、
 *     導言（description，一行就好）、封面的 kicker 與 lead、第 2 頁回顧那一張的說明、
 *     第 4 頁的表頭與表格下方的註、第 5 頁圖下的說明、第 6 頁的兩段範例、第 9 頁的條列。
 *   - book.ts：書（封面右邊的書封）、核心概念 CONCEPTS、目錄 CHAPTERS、這次聚會 SESSION（封面大標題、
 *     底部的署名行）、金句、第 7 頁的四段、討論題、下次聚會，以及互動頁與圖解上的每一個字。
 *     依頁分組，每一組上面都寫了是第幾頁用的、最多放幾項、每項幾個字。
 *   - CONCEPTS 是一個陣列，一個概念一筆（名字、定義、例子、顏色、關係圖上的字都在同一筆）：
 *     第 4 頁的表格一個概念一列、第 5 頁的關係圖一個概念一個方塊，都照它產生。
 *     書裡有幾個概念就寫幾筆（3～6 個），改名、增減都只改 book.ts，這裡與 diagrams.tsx 不用動。
 *   - CHAPTERS 的 status 會自動決定：第 2 頁的目錄標記、條列、「今天讀幾章」，封面的範圍，
 *     第 9 頁的下次範圍與「認領導讀」。改目錄就好，不用回來改這些字。
 *   - ⚠ 書是虛構的：封面的「虛構範例」標籤是 book.ts 的 BOOK.fictionNote，換成真的書時改成空字串
 *     （封面左邊那行 ※ 免責聲明也會跟著消失）；引文請照原書一字不改。
 *   - 頁碼還沒查到就寫 0：畫面上不顯示（目錄、金句、下次範圍都會略過），記得列進待補清單。
 *   - 第 6 頁用 language: 'markdown'：markdown 的 *、** 會被當成斜體與粗體，
 *     路徑與 glob（src/**、*.tsx）要包在反引號裡，例如 `src/**`。
 *
 * 哪幾頁可以刪（刪頁＝把 steps 裡那一筆整段拿掉，再把下面 import 用不到的名字一起刪掉）
 *   - 第 3 頁「書中金句」：一起刪 import 的 QuoteCarousel，以及 './book' import 裡的 QUOTES
 *     （只有這一頁的導言用到它）。
 *   - 第 5 頁「概念之間的關係」：一起刪 ConceptMapDiagram（TocDiagram 第 2 頁還要用，留著）。
 *   - 第 7 頁「少了一段會怎樣」：這一頁是這本虛構書（提示工程）專用的「四段開關」，換書通常整頁刪掉，
 *     連同 import 的 PromptCheck。book.ts 的 PROMPT_PARTS、CHECK_TEXT 要留著：demos.tsx 的 PromptCheck
 *     還在 import 它們，單獨刪掉整份簡報會打不開。
 *     想連程式一起清掉（選做）：demos.tsx 刪掉 PromptCheck、ALL_ON、ROW_GRID、ROWS_STYLE，
 *     './book' 的 import 拿掉 PROMPT_PARTS、CHECK_TEXT，demo-kit 的 import 拿掉 StatusMark、Verdict、
 *     solidBg、solidFrame、thinFrame、tintBg、toneEdge、type StatusKind；做完這些才刪 book.ts 的
 *     PROMPT_PARTS、CHECK_TEXT 與型別 PromptPart。
 *   - 第 8 頁「討論題」：一起刪 DiscussionDeck。
 *   book.ts 的常數、demos.tsx 與 diagrams.tsx 裡沒用到的元件都留著（沒用到不會出錯）。
 *   資料常數只有在 demos.tsx、diagrams.tsx 裡用到它的元件也一起刪掉之後才能刪：
 *   單獨刪，那兩個檔會找不到它，整份簡報打不開。
 *   其他頁也想連程式一起清（選做）：先刪掉那個元件，跑 tsc，把它列出的「declared but never read」
 *   「declared but never used」的名字（只有它用到的小零件、常數、import 裡的名字）一個一個拿掉，重複到沒有錯誤；
 *   資料檔的常數最後再刪，只刪在整個資料夾搜尋只剩自己定義那一處的名字，刪完再跑一次 tsc 照樣處理。
 *   這份範本沒有「跳到第幾頁」的按鈕，刪頁、調頁序都不會讓別頁壞掉。
 *   刪完跑 npx tsc -p tsconfig.app.json --noEmit 確認沒有錯誤。
 *
 * 換主題
 *   改下面那一行 `slideTheme`：'evolve' | 'pro' | 'casual' | 'dev' | 'paper'。
 *   只是想先看看別套長怎樣，網址加 ?theme=dev 就好，不用改程式碼。
 */
import type { PointItem, Step, TableCell } from '../../../types/slide';
import type { ThemeId } from '../../../themes';
import {
  BOOK,
  CONCEPTS,
  LAST_DONE,
  OPEN_CHAPTER,
  QUOTES,
  SESSION,
  TODAY_CHAPTERS,
  type Concept,
} from './book';
import {
  BookCover,
  DiscussionDeck,
  NextMeeting,
  PromptCheck,
  QuoteCarousel,
} from './demos';
import { ConceptMapDiagram, TocDiagram } from './diagrams';

/** 簡報標題：頁首左邊、首頁卡片、課程選單都顯示它 */
export const slideTitle = '讀書會導讀：寫給工程師的提示工程';
/**
 * 頁首第二段：每一頁的頁首會顯示「簡報名稱 · 這一行」，寫場合或第幾次聚會。
 * 不需要就留空字串。pnpm new-deck 建立時會清空，記得填上你的場合。
 */
export const slideSubtitle = '第 3 次聚會';

/** 這份簡報的主題（src/themes/index.ts）。網址加 ?theme= 可以臨時換別套預覽 */
export const slideTheme: ThemeId = 'paper';

/**
 * 第 2 頁的條列：上次讀的最後一章（回顧）+ 今天的章節，全部從 book.ts 的 CHAPTERS 產生。
 * 條列文字只寫章名不寫章號：章號交給右邊的目錄，左邊的 01～04 才不會跟章號混在一起。
 */
const scopeItems: PointItem[] = [
  ...(LAST_DONE
    ? [{ text: `回顧：${LAST_DONE.title}`, note: '五分鐘，複習上次的結論', accent: 'amber' as const }]
    : []),
  ...TODAY_CHAPTERS.map((chapter) => ({
    text: chapter.title,
    note: chapter.summary,
    accent: chapter.accent,
  })),
];

/** 第 4 頁表格第一欄：概念名稱，上面一行小字是英文與章號（章號寫 0 就只顯示英文） */
function conceptCell(concept: Concept): TableCell {
  return {
    text: concept.name,
    note: concept.chapter > 0 ? `${concept.en} · 第 ${concept.chapter} 章` : concept.en,
    accent: concept.accent,
  };
}

export const steps: Step[] = [
  /*
   * 1 開場：左邊 title 版型、右邊書封（demos.tsx 的 BookCover，字在 book.ts 的 BOOK）。
   * 大標題是這次聚會的主題（SESSION.topic），書名已經在右邊的書封上，不重複；
   * byline（底部那一行小字）是導讀人・日期・地點，在 book.ts 的 SESSION。
   */
  {
    id: 'cover',
    title: '開場',
    body: {
      kind: 'split',
      ratio: '3:2',
      left: {
        kind: 'title',
        kicker: `讀書會導讀 · 第 ${SESSION.no} 次聚會`,
        heading: SESSION.topic,
        lead: [
          `今天導讀${SESSION.range}：目標、上下文、限制、驗收，少一段，AI 就從那裡開始猜。`,
          // 書是真的時，把 BOOK.fictionNote 改成空字串，這一行就會消失
          ...(BOOK.fictionNote ? ['※ 這是一本虛構的書，作者、章節與引文都是示範用的。'] : []),
        ],
        byline: SESSION.byline,
      },
      right: { kind: 'demo', render: BookCover, bare: true },
    },
  },

  /* 2 今天的範圍：左邊條列從 CHAPTERS 自動產生，右邊目錄是 diagrams.tsx 的 TocDiagram（字在 book.ts 的 TOC_TEXT） */
  {
    id: 'scope',
    title: '今天的範圍',
    description: `右邊目錄標了顏色的 ${TODAY_CHAPTERS.length} 章，就是今天要讀透的範圍。`,
    body: {
      kind: 'split',
      ratio: '3:2',
      left: {
        kind: 'points',
        heading: LAST_DONE
          ? `先回顧，再讀 ${TODAY_CHAPTERS.length} 章`
          : `今天讀 ${TODAY_CHAPTERS.length} 章`,
        items: scopeItems,
      },
      right: { kind: 'diagram', render: TocDiagram },
    },
  },

  /* 3 書中金句：字在 book.ts 的 QUOTES、QUOTE_TEXT */
  {
    id: 'quotes',
    title: '書中金句',
    description: `先唸這次劃線最多的 ${QUOTES.length} 句，再看它們背後的 ${CONCEPTS.length} 個詞。`,
    body: { kind: 'demo', render: QuoteCarousel, bare: true },
  },

  /*
   * 4 核心概念：table 版型，一個概念一列，整張由 book.ts 的 CONCEPTS 產生
   * （名字、英文、章號、顏色、定義、例子都在那裡；第 5 頁的圖也用同一組）。這裡只寫表頭與表格下方的註。
   */
  {
    id: 'concepts',
    title: '核心概念',
    description: `這 ${CONCEPTS.length} 個詞貫穿整本書。先對齊定義，討論才不會各說各話。`,
    body: {
      kind: 'table',
      columns: ['概念', '一句話定義', '書中的例子'],
      rows: CONCEPTS.map((concept) => [conceptCell(concept), concept.definition, concept.example]),
      note: '例子都出自書中同一個案例：幫登入頁補上錯誤訊息。',
    },
  },

  /*
   * 5 概念之間的關係：diagrams.tsx 的 ConceptMapDiagram。CONCEPTS 照順序排成一圈，
   * 箭頭上的字是每個概念的 next，中間那一塊是 book.ts 的 CONCEPT_MAP.center；caption 是圖下的說明。
   */
  {
    id: 'relations',
    title: '概念之間的關係',
    description: '目標定方向，上下文給材料，限制圈範圍，驗收回頭對照目標。',
    body: {
      kind: 'diagram',
      render: ConceptMapDiagram,
      caption: '實線是往前走，虛線是回頭檢查',
    },
  },

  /*
   * 6 範例對照：兩段 code 左右並排（split 裡各放一個 code），同時看得到前後兩版。
   * 程式碼框會撐滿整欄高度，兩段的行數要接近：改寫前只有一句時，補上 AI 交回來的結果與「少了哪幾段」，
   * 左欄才不會下面空一大塊。兩段都在 14 行以內，字是 22px。
   * markdown 裡的路徑包在反引號裡：沒包的 src/** 會被當成粗體。
   */
  {
    id: 'rewrite',
    title: '範例對照',
    description: '左邊一句話交給 AI，右邊照書上的四段改寫：AI 不必再猜，你也驗得了。',
    body: {
      kind: 'split',
      ratio: '2:3',
      left: {
        kind: 'code',
        blocks: [
          {
            language: 'markdown',
            filename: '改寫前.md',
            code: `幫我把登入頁的錯誤訊息弄好一點。

> AI 交回來的結果（書中記錄）
> - 錯誤訊息改成紅色粗體，文案還是英文
> - 順手把 LoginForm 拆成三個元件
> - 回報「已完成」，npm test 卻有兩項沒過

> 少了哪四段（對照右邊）
> - 目標：「弄好一點」是指哪裡？
> - 上下文：改哪個檔、用什麼套件？
> - 限制：哪些地方不能動？
> - 驗收：怎樣才算做完？`,
            highlightLines: [1],
          },
        ],
      },
      right: {
        kind: 'code',
        blocks: [
          {
            language: 'markdown',
            filename: '改寫後.md',
            code: `## 目標
登入失敗時，在表單上方顯示中文錯誤訊息。

## 上下文
- 表單元件：\`src/components/LoginForm.tsx\`
- 用 React Hook Form，文案放在 \`src/i18n/zh-TW.json\`

## 限制
- 不要修改 API 與後端回傳格式
- 不要新增任何套件

## 驗收
- 密碼錯誤時顯示「帳號或密碼不正確」
- \`npm test\` 全部通過，附上錯誤畫面的截圖`,
            highlightLines: [1, 4, 8, 12],
          },
        ],
      },
    },
  },

  /* 7 少了一段會怎樣：這本虛構書專用（換書通常整頁刪掉），字在 book.ts 的 PROMPT_PARTS、CHECK_TEXT */
  {
    id: 'missing-part',
    title: '少了一段會怎樣',
    description: '試試看：關掉任何一段，看 AI 會從哪裡開始猜。',
    body: { kind: 'demo', render: PromptCheck, bare: true },
  },

  /* 8 討論題：字在 book.ts 的 QUESTIONS、DISCUSS_TEXT */
  {
    id: 'discussion',
    title: '討論題',
    description: '一次揭曉一題。討論卡住時，再打開延伸提示。',
    body: { kind: 'demo', render: DiscussionDeck, bare: true },
  },

  /*
   * 9 收尾：先收回今天的結論，再交代下次。同一張清單只用一種強調色，靠 01～03 編號區分。
   * 右邊的資訊卡是 demos.tsx 的 NextMeeting（字在 book.ts 的 NEXT_SESSION）。
   */
  {
    id: 'next',
    title: '結論與下次預告',
    description: '帶走一句話、兩件事，下次見。',
    body: {
      kind: 'split',
      ratio: '3:2',
      left: {
        kind: 'points',
        heading: '帶回去的一句話與兩件事',
        items: [
          {
            text: '今天的結論：交辦前先寫目標、上下文、限制、驗收',
            note: '少了哪一段，AI 就從那裡開始猜',
            accent: 'acid',
          },
          {
            text: '延伸閱讀：附錄 A〈提示詞檢查表〉',
            note: '只有一頁，適合印出來貼在螢幕旁',
            accent: 'acid',
          },
          ...(OPEN_CHAPTER
            ? [
                {
                  text: `認領導讀：第 ${OPEN_CHAPTER.no} 章〈${OPEN_CHAPTER.title}〉`,
                  note: '還沒有人認領，想試試看的人在群組留言就好',
                  accent: 'acid' as const,
                },
              ]
            : []),
        ],
      },
      right: { kind: 'demo', render: NextMeeting, bare: true },
    },
  },
];
