/**
 * 〈30 天 AI 學習心得〉範本：主題「輕鬆」(casual)
 *
 * 適合的場合
 *   學習心得、讀書會、社群小聚的 15 到 20 分鐘分享。
 *   語氣是第一人稱、輕鬆、帶一點自嘲；台下最有共鳴的通常是「踩過的坑」。
 *
 * 怎麼建立你自己的一份
 *   在專案根目錄跑 pnpm new-deck（說明：pnpm new-deck --help），例如
 *     pnpm new-deck --from casual --name 學習心得 --route my-30-days --title "我的 30 天 AI 學習心得"
 *   它會把這個資料夾複製到 src/decks/<名稱>/、修好 import 路徑、改元件名稱、加路由和首頁卡片。
 *   不要手動複製：這裡的 import 寫的是 ../../../（三層），複製到 src/decks/ 底下要改成 ../../，
 *   漏改一個就整頁打不開。
 *
 * 字在哪裡改（照順序來，每一步都可以先存檔看畫面）
 *   1. 簡報名稱：改下面的 slideTitle、slideSubtitle。每一頁的頁首都會顯示。
 *   2. content.ts：互動頁與路線圖上的每一個字都在那裡，連按鈕、標籤、提示句都是，照頁分段：
 *        封面 COVER（speaker 與 event 就是署名，謝謝頁也會用）、挑戰書 CHALLENGE、
 *        時間軸 WEEKS 與 WEEK_TEXT、翻牌卡 PITFALLS 與 PITFALL_TEXT、提示詞 PROMPTS 與 PROMPT_TEXT、
 *        打卡小工具 STREAK 與 STREAK_TEXT、小測驗 QUIZ 與 QUIZ_TEXT、路線圖 NEXT_STEPS、
 *        謝謝 THANKS（記得換成你自己的連結）。也寫了每一頁的容量（最多幾項、每項幾個字）。
 *   3. 這個檔案：每一頁的頁名 title 與導言 description，以及一般版型頁的內容：
 *      第 2 頁左邊的四點、第 6 頁的程式碼 STREAK_CODE、第 7 頁的前後對照表、第 9 頁左邊的四件事。
 *   4. 第 6 頁左邊的程式碼改 STREAK_CODE；highlightLines 是要亮起來的行號（1 起算），
 *      右邊小卡上的三行在 content.ts 的 STREAK.added、行號寫在 STREAK_TEXT.fixed／missing，三處要一致。
 *      換成你自己的程式碼時，右邊的 StreakDemo 也要跟著換，或把右半邊改成 points。
 *   5. 每頁的 description 一行就好，寫這一頁的結論；寫不下就是這頁講太多了。
 *      「點一週」「按複製」這類操作提示寫在每一頁上方的註解，講的時候口頭帶。
 *   demos.tsx、diagrams.tsx、curve.ts 只管怎麼畫，換題材不用動。
 *
 * 寫 markdown 的地方要注意
 *   第 6 頁換成 language: 'markdown' 的程式碼時（例如貼你的 CLAUDE.md），* 與 ** 會被當成強調，
 *   檔名、路徑、指令（例如 `src/**`、`pnpm test`）一律包反引號，才不會整段被當成粗體。
 *   一般文字欄位（title、description、points、表格）不解析 markdown，**粗體** 會原樣顯示星號，不要用。
 *
 * 可以刪的頁（時間不夠時依序刪。整段刪掉，再把用不到的名字一起拿掉，不然 build 會失敗）
 *   - 第 6 頁「我的第一個小工具」：同時刪掉上面的 STREAK_CODE 常數，以及 import 裡的 StreakDemo。
 *   - 第 7 頁「第 1 天 vs 第 30 天」：只刪 steps 裡那一筆就好。
 *   - 第 8 頁「小測驗」：同時拿掉 import 裡的 QuizDemo。
 *   - 第 9 頁右邊的路線圖不想要：把 right 改成 points，拿掉 import 裡的 NextStepsDiagram。
 *   content.ts 的常數、demos.tsx 與 diagrams.tsx 裡沒用到的元件都留著，不會報錯（沒用到的 export 不算錯）。
 *   資料常數只有在 demos.tsx、diagrams.tsx 裡用到它的元件也一起刪掉之後才能刪：
 *   單獨刪，那兩個檔會找不到它，整份簡報打不開。
 *   想連程式一起清（選做）：先刪掉那個元件，跑 tsc，把它列出的「declared but never read」
 *   「declared but never used」的名字（只有它用到的小零件、常數、import 裡的名字）一個一個拿掉，重複到沒有錯誤；
 *   資料檔的常數最後再刪，只刪在整個資料夾搜尋只剩自己定義那一處的名字，刪完再跑一次 tsc 照樣處理。
 *   刪完跑一次 npx tsc -p tsconfig.app.json --noEmit，沒有錯誤才算刪乾淨。
 *   封面、時間軸、踩過的坑、謝謝建議留著，那是這份心得的骨架。
 *
 * 換主題
 *   改 slideTheme 那一行：'evolve'（進化）'pro'（專業）'casual'（輕鬆）'dev'（開發者）'paper'（紙本）。
 *   只想先看看：網址加 ?theme=dev，或從左上角的選單切換，不會改到程式碼。
 *   每一頁都在五套主題下驗過，換了不會跑版。
 *
 * 上台前
 *   教室投影機如果是 4:3（例如 1024×768），整頁會依寬度縮到約一半。
 *   上台前把瀏覽器縮成那個大小看一次，字太小的頁就拆成兩頁。
 */

import type { Step } from '../../../types/slide';
import type { ThemeId } from '../../../themes';
import {
  ChallengeDemo,
  CoverDemo,
  PitfallsDemo,
  PromptsDemo,
  QuizDemo,
  StreakDemo,
  ThanksDemo,
  TimelineDemo,
} from './demos';
import { NextStepsDiagram } from './diagrams';

/** 簡報名稱：首頁卡片與每一頁的頁首都會顯示 */
export const slideTitle = '30 天 AI 學習心得';
/**
 * 場合或講者，寫一行就好。頁首會顯示：簡報名稱 · 這一行（例如「30 天 AI 學習心得 · 12 月讀書會」）。
 * pnpm new-deck 建立時會清空，空字串就只顯示簡報名稱。
 */
export const slideSubtitle = '12 月讀書會';

/** 這份簡報的主題（src/themes/index.ts）。網址加 ?theme= 可以臨時換別套預覽 */
export const slideTheme: ThemeId = 'casual';

/** 第 6 頁的程式碼。亮起來的三行（6、11、12）是「我自己補的」 */
const STREAK_CODE = `import { useState } from 'react';
const GOAL = 30;

export function StudyStreak() {
  const [days, setDays] = useState(28);
  const done = days >= GOAL;
  return (
    <section className="streak">
      <h2>連續學習 {days} 天</h2>
      <progress value={days} max={GOAL} />
      <button disabled={done} onClick={() => setDays(days + 1)}>
        {done ? '30 天達成！' : '今天也有學'}
      </button>
    </section>
  );
}`;

export const steps: Step[] = [
  /*
   * 1 ── 開場（封面）：文字與署名（講者、身分、活動）在 content.ts 的 COVER。
   *      頁名 title 會顯示在頁首，寫給台下看的字（不要寫「封面」）。
   */
  {
    id: 'cover',
    title: '開場',
    body: { kind: 'demo', render: CoverDemo, bare: true },
  },

  /* 2 ── 為什麼開始（split 3:2）：左邊 points 最多 4 項，右邊挑戰書的字在 content.ts 的 CHALLENGE */
  {
    id: 'why',
    title: '我為什麼開始',
    description: '30 天前的我，其實有點怕 AI。',
    body: {
      kind: 'split',
      ratio: '3:2',
      left: {
        kind: 'points',
        heading: '老實說，一開始是被逼的',
        items: [
          {
            text: '專題卡關兩週，同學問我：你怎麼不問 AI？',
            note: '我以為 AI 只會寫作文，沒想過它能讀我的整個專案。',
            accent: 'acid',
          },
          {
            text: '看別人十分鐘做完我一個下午的事',
            note: '有點羨慕，也有點不服氣。',
            accent: 'coral',
          },
          {
            text: '怕自己再不學，就要跟不上了',
            note: '職缺的條件裡，開始出現「會用 AI 工具」。',
            accent: 'amber',
          },
          {
            text: '想知道它是神隊友，還是很會講的實習生',
            note: '所以給自己 30 天，用真的作業來試。',
            accent: 'teal',
          },
        ],
      },
      right: { kind: 'demo', render: ChallengeDemo, bare: true },
    },
  },

  /* 3 ── 時間軸：四週的內容在 content.ts 的 WEEKS。操作：點一週，看那週做了什麼、卡在哪裡 */
  {
    id: 'timeline',
    title: '30 天時間軸',
    description: '第 2 週最想放棄，第 4 週做出自己的小工具。',
    body: { kind: 'demo', render: TimelineDemo, bare: true },
  },

  /* 4 ── 踩過的坑：三張翻牌卡，內容在 content.ts 的 PITFALLS。操作：先讓台下猜，再點卡片翻開 */
  {
    id: 'pitfalls',
    title: '我踩過的坑',
    description: '三個坑，後來都變成我的工作習慣。',
    body: { kind: 'demo', render: PitfallsDemo, bare: true },
  },

  /* 5 ── 提示詞：內容在 content.ts 的 PROMPTS，複製出去的字就是畫面上的字 */
  {
    id: 'prompts',
    title: '我最常用的三個提示詞',
    description: '這三段我幾乎每天都貼，按「複製」就能帶走。',
    body: { kind: 'demo', render: PromptsDemo, bare: true },
  },

  /*
   * 6 ── 程式碼 + 跑起來的樣子（split 3:2）。
   *      操作：右上切到「少了這三行」一直按，數字會超過 30；切到「補上這三行」就停在 30。
   */
  {
    id: 'first-tool',
    title: '我的第一個小工具',
    description: 'AI 寫了初版，亮起來的三行是我補的。沒有它們，打卡會一路數過 30 天。',
    body: {
      kind: 'split',
      ratio: '3:2',
      left: {
        kind: 'code',
        blocks: [
          {
            language: 'tsx',
            filename: 'StudyStreak.tsx',
            code: STREAK_CODE,
            highlightLines: [6, 11, 12],
          },
        ],
      },
      right: { kind: 'demo', render: StreakDemo },
    },
  },

  /* 7 ── 前後對照表：列數 4 到 6 最好看（6 列是上限，每格一行寫完） */
  {
    id: 'before-after',
    title: '第 1 天 vs 第 30 天',
    description: '同一件事，30 天前和現在的我會怎麼做。',
    body: {
      kind: 'table',
      columns: ['遇到這件事', '第 1 天的我', '第 30 天的我'],
      rows: [
        [
          '要做新功能',
          '直接說「幫我做一個登入頁」',
          { text: '先寫三行需求，請它列計畫再動手', accent: 'teal' },
        ],
        [
          '畫面出現紅字',
          '整段貼上，只說「壞了」',
          { text: '附上錯誤訊息，和我剛剛改了什麼', accent: 'teal' },
        ],
        [
          'AI 說改好了',
          '「好耶」然後直接 commit',
          { text: '自己跑一次測試、看一次畫面', accent: 'teal' },
        ],
        [
          '常用的提示詞',
          '每次都從頭打',
          { text: '存成筆記，一鍵複製', accent: 'teal' },
        ],
        [
          '對話聊很久',
          '一路聊到它開始亂答',
          { text: '約定寫進 CLAUDE.md，開新對話', accent: 'teal' },
        ],
        [
          '對 AI 的印象',
          '它好像什麼都會',
          { text: '很快的實習生，但要有人驗收', accent: 'teal' },
        ],
      ],
    },
  },

  /* 8 ── 小測驗：題目在 content.ts 的 QUIZ */
  {
    id: 'quiz',
    title: '小測驗',
    description: '換你們了：選一個答案，馬上知道對不對。',
    body: { kind: 'demo', render: QuizDemo, bare: true },
  },

  /* 9 ── 收穫與下一步（split 1:1）：右邊路線圖的字在 content.ts 的 NEXT_STEPS */
  {
    id: 'takeaways',
    title: '收穫與下一步',
    description: '30 天過去，留下來的是這幾件事，還有接下來的計畫。',
    body: {
      kind: 'split',
      ratio: '1:1',
      left: {
        kind: 'points',
        heading: '我帶走的四件事',
        items: [
          {
            text: 'AI 是很快的實習生，驗收是我的工作',
            note: '它說完成不算數，測試和畫面我自己看過才算。',
            accent: 'teal',
          },
          {
            text: '一次只給一個目標',
            note: '目標越小，它越不會自作主張。',
            accent: 'acid',
          },
          {
            text: '把約定寫下來',
            note: 'CLAUDE.md 是寫給 AI，也是寫給未來的自己。',
            accent: 'amber',
          },
          {
            text: '不懂就問，問到我能講給別人聽',
            note: '看懂了才算學到，不然只是複製貼上。',
            accent: 'coral',
          },
        ],
      },
      right: { kind: 'diagram', render: NextStepsDiagram },
    },
  },

  /* 10 ── 謝謝：跟封面同一疊便利貼。字與連結在 content.ts 的 THANKS */
  {
    id: 'thanks',
    title: '謝謝',
    body: { kind: 'demo', render: ThanksDemo, bare: true },
  },
];
