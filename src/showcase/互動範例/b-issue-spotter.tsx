import { useState } from 'react';
import {
  AiBubble,
  AppWindow,
  Badge,
  StatusMark,
  Tag,
  leader,
  pillClass,
  toneVar,
} from '../../components/demo-kit';

/*
 * IssueSpotter：AI 的產出看起來很完整，問題藏在這幾處。
 *
 * 用途：只丟一句話給 AI，它也會交出「看起來很完整」的東西。這一頁把產出（假的程式碼視窗）
 * 放左邊，問題用編號圈出來，引線拉到右邊的說明卡。點編號或說明卡，就只看那一處，卡片裡多出一行
 * 「怎麼補」，講師可以接著講下一句；再點一次回到全部。
 * 上面那句壞提示詞是反例，刻意不放複製鈕（不要鼓勵學員照抄）。
 * 適合放在「第一次只丟一句話」那一頁，接著再教怎麼把提示詞寫完整（PromptBuilder）。
 *
 * 容量：程式碼最多 13 行、問題 2～4 個（右欄最多 4 張卡；目前的資料就是上限，實測過五套主題）。
 *   壞提示詞一行約 14 字（34px 大字），AI 的回覆一行約 16 字。
 *
 * 要改的常數：PROMPT、AI_SAYS、FILE_NAME、CODE、ISSUES，畫面上其他固定的字（標題、按鈕、標籤）在 TEXT。
 * 依賴：只 import demo-kit，不用同資料夾的其他檔案；整個檔案複製過去就能用。
 *
 * 給講者的操作（畫面上不寫）：點編號或說明卡只看那一處，再點一次（或按「看全部」）回到全部。
 *
 * 資料怎麼改：
 * - CODE 一列一行：code 是真的程式碼（照語法色分段），fake 是假文字線的寬度（不重要的行）
 * - 要圈起來的行加 issue: 'id'，ISSUES 裡寫同一個 id。編號照 CODE 由上往下排，引線才不會交叉
 * - 行數最多 13 列（LAYOUT.win.row × 13 剛好塞滿視窗）
 * - ISSUES 的 say 一行內（約 30 字）、fix 約 30 字內：卡片高度固定，選中時 fix 才出現
 *
 * 要注意：
 * - 座標全部從 LAYOUT 算出來，不量 DOM（舞台是縮放的，量到的數字不可靠）
 * - 編號按鈕放在視窗外面（AppWindow 有 overflow-hidden，貼邊的東西會被裁）
 * - 高度預算（一行導言後 1824 × 785）：提示詞列 100 + 間距 20 + 畫布 665
 */

/* ── 資料 ─────────────────────────────────────────────── */

/** 只丟一句話的提示詞 */
const PROMPT = '幫我做一個登入頁，要安全。';

/** AI 很有自信的回覆 */
const AI_SAYS = '做好了！登入頁也處理好安全性了。';

const FILE_NAME = 'LoginPage.tsx';

type TokKind = 'kw' | 'str' | 'fn' | 'tag' | 'num';
/** 一段程式碼：純字串是一般文字，[種類, 文字] 會上語法色 */
type Tok = string | readonly [TokKind, string];

interface CodeRow {
  /** 縮排層數 */
  indent?: number;
  code?: readonly Tok[];
  /** 假文字線的寬度（px）：不重要的行用它代替 */
  fake?: number;
  /** 這一行有問題：寫 ISSUES 裡的 id */
  issue?: string;
}

const CODE: readonly CodeRow[] = [
  { code: [['kw', 'import'], ' { useState } ', ['kw', 'from'], ' ', ['str', "'react'"], ';'] },
  {
    code: [['kw', 'import'], ' { SecureForm } ', ['kw', 'from'], ' ', ['str', "'secure-auth-kit'"], ';'],
    issue: 'fake-package',
  },
  {},
  { code: [['kw', 'const'], ' API_KEY = ', ['str', "'sk-live-7f3a9c2e'"], ';'], issue: 'secret' },
  {},
  { code: [['kw', 'export function'], ' ', ['fn', 'LoginPage'], '() {'] },
  { indent: 1, fake: 360 },
  { indent: 1, fake: 280 },
  {
    indent: 1,
    code: [['kw', 'if'], ' (password.length < ', ['num', '6'], ') ', ['kw', 'return'], ';'],
    issue: 'vague',
  },
  { indent: 1, fake: 400 },
  { indent: 1, fake: 240 },
  {
    indent: 1,
    code: [['kw', 'return'], ' <', ['tag', 'SecureForm'], ' onSubmit={login} />;'],
    issue: 'incomplete',
  },
  { code: ['}'] },
];

interface Issue {
  id: string;
  /** 小標：這是哪一種問題 */
  kind: string;
  /** 大字：白話說出問題 */
  say: string;
  /** 選中時多出來的一行：怎麼補 */
  fix: string;
}

/** 順序要跟 CODE 裡出現的順序一樣 */
const ISSUES: readonly Issue[] = [
  {
    id: 'fake-package',
    kind: '幻覺',
    say: 'secure-auth-kit 這個套件根本不存在',
    fix: '改用真的存在的套件，安裝前先用 npm view 查一下',
  },
  {
    id: 'secret',
    kind: '洩漏機密',
    say: '金鑰寫死在前端，打開網頁就看得到',
    fix: '金鑰放到後端的環境變數，前端只呼叫自己的 API',
  },
  {
    id: 'vague',
    kind: '需求太籠統',
    say: '「安全」只做到密碼至少 6 碼',
    fix: '在提示詞寫清楚密碼規則、錯 5 次就鎖定、只走 HTTPS',
  },
  {
    id: 'incomplete',
    kind: '不完整',
    say: '登入失敗沒有錯誤訊息，也沒有載入中',
    fix: '在提示詞列出載入中、帳密錯誤、網路斷線三種狀態',
  },
];

/** 畫面上固定的字。帶參數的是小函式：只改反引號裡的字，${…} 照抄 */
const TEXT = {
  /** 壞提示詞旁邊的標籤 */
  badTag: '反例',
  /** 程式碼視窗標題列右邊 */
  windowTag: 'AI 的產出（示意）',
  /** 右欄標題與副標 */
  heading: (count: number) => `看起來很完整，問題藏在這 ${count} 處`,
  subline: '每一處都附上怎麼補',
  showAll: '看全部',
  /** 選中的卡片多出來的那一行 */
  fixLabel: '怎麼補：',
};

/* ── 版面（舞台像素） ──────────────────────────────────── */

const LAYOUT = {
  canvas: { w: 1824, h: 665 },
  /** 程式碼視窗：標題列 52、內距 18、每行 42（13 行 + 外框 10 = 644） */
  win: { w: 720, title: 52, pad: 18, row: 42 },
  badge: 44,
  /** 右欄：上面標題 64，四張卡 */
  cards: { x: 840, top: 84, h: 126, gap: 18 },
} as const;

const tokClass: Record<TokKind, string> = {
  kw: 'text-code-keyword',
  str: 'text-code-string',
  fn: 'text-code-function',
  tag: 'text-code-class',
  num: 'text-code-number',
};

/** 第 i 行的垂直中心（畫布座標） */
function rowCenter(i: number) {
  const { title, pad, row } = LAYOUT.win;
  return title + pad + i * row + row / 2;
}

function cardTop(i: number) {
  const { top, h, gap } = LAYOUT.cards;
  return top + i * (h + gap);
}

/* ── 元件 ─────────────────────────────────────────────── */

export function IssueSpotter() {
  const [focus, setFocus] = useState<string | null>(null);
  const pick = (id: string) => setFocus((cur) => (cur === id ? null : id));
  const { win, badge, cards, canvas } = LAYOUT;
  // + 10：外框（「輕鬆」主題 3px × 3 條）
  const winH = win.title + win.pad * 2 + CODE.length * win.row + 10;
  const cardW = canvas.w - cards.x;

  /** 每個問題在哪一行 */
  const rowOf = (id: string) => CODE.findIndex((row) => row.issue === id);
  const state = (id: string) =>
    focus === null ? 'all' : focus === id ? 'on' : 'off';

  return (
    <div className="flex size-full flex-col gap-5">
      {/* 上：只丟了一句話，AI 回得很有自信 */}
      <div className="flex h-[100px] shrink-0 items-center gap-4">
        <p className="rounded-3xl rounded-bl-md bg-acid px-8 py-4 text-[34px] leading-snug font-bold whitespace-nowrap text-on-accent">
          {PROMPT}
        </p>
        {/* 反例：不放複製鈕，免得學員把壞提示詞拿去用 */}
        <Tag tone="coral">{TEXT.badTag}</Tag>
        <AiBubble avatar="mono" avatarSize={48} className="ml-auto">
          <span className="whitespace-nowrap">{AI_SAYS}</span>
        </AiBubble>
      </div>

      <div
        className="relative shrink-0"
        style={{ width: canvas.w, height: canvas.h }}
      >
        {/* 左：AI 的產出 */}
        <div className="absolute top-0 left-0" style={{ width: win.w, height: winH }}>
          <AppWindow
            variant="terminal"
            title={FILE_NAME}
            right={TEXT.windowTag}
            label={`AI 產出的 ${FILE_NAME}`}
            className="size-full"
            bodyClassName="flex flex-col text-[20px]"
          >
            <div style={{ paddingBlock: win.pad }}>
              {CODE.map((row, i) => (
                <CodeLine
                  key={i}
                  no={i + 1}
                  row={row}
                  state={row.issue ? state(row.issue) : focus ? 'off' : 'plain'}
                />
              ))}
            </div>
          </AppWindow>
        </div>

        {/* 引線：編號 → 說明卡 */}
        <svg
          className="pointer-events-none absolute top-0 left-0"
          width={canvas.w}
          height={canvas.h}
          viewBox={`0 0 ${canvas.w} ${canvas.h}`}
          aria-hidden
        >
          {ISSUES.map((issue, i) => {
            const s = state(issue.id);
            return (
              <path
                key={issue.id}
                d={leader(
                  [win.w + badge / 2 + 4, rowCenter(rowOf(issue.id))],
                  [cards.x - 8, cardTop(i) + cards.h / 2],
                  22,
                )}
                fill="none"
                stroke={toneVar('coral')}
                strokeWidth={s === 'on' ? 5 : 3}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={s === 'off' ? 0.25 : 1}
              />
            );
          })}
        </svg>

        {/* 編號（貼在視窗右緣，跟那一行同高） */}
        {ISSUES.map((issue, i) => (
          <button
            key={issue.id}
            type="button"
            aria-label={`第 ${i + 1} 處：${issue.kind}`}
            aria-pressed={focus === issue.id}
            onClick={() => pick(issue.id)}
            className={`pressable absolute rounded-full transition-opacity ${
              state(issue.id) === 'off' ? 'opacity-35' : ''
            }`}
            style={{
              left: win.w - badge / 2,
              top: rowCenter(rowOf(issue.id)) - badge / 2,
            }}
          >
            <Badge size={badge} tone="coral" fontSize={22}>
              {i + 1}
            </Badge>
          </button>
        ))}

        {/* 右：標題 + 說明卡 */}
        <div
          className="absolute top-0 flex h-16 items-center justify-between gap-4"
          style={{ left: cards.x, width: cardW }}
        >
          <div>
            <p className="text-[28px] leading-tight font-bold text-paper">
              {TEXT.heading(ISSUES.length)}
            </p>
            <p className="text-[19px] text-muted">{TEXT.subline}</p>
          </div>
          <button
            type="button"
            disabled={focus === null}
            onClick={() => setFocus(null)}
            className={`${pillClass(focus === null, 'sm')}`}
          >
            {TEXT.showAll}
          </button>
        </div>

        {ISSUES.map((issue, i) => {
          const s = state(issue.id);
          return (
            <button
              key={issue.id}
              type="button"
              aria-pressed={s === 'on'}
              onClick={() => pick(issue.id)}
              className={`pressable absolute flex items-center gap-5 overflow-hidden rounded-2xl border-frame border-line px-7 text-left transition-opacity ${
                s === 'on' ? 'tint-coral' : 'bg-panel hover:bg-panel-lift'
              } ${s === 'off' ? 'opacity-35' : ''}`}
              style={{ left: cards.x, top: cardTop(i), width: cardW, height: cards.h }}
            >
              {/* 選中時左邊 6px 實色條：淡色底之外的實心訊號 */}
              {s === 'on' && (
                <span className="absolute inset-y-0 left-0 w-[6px] bg-coral" aria-hidden />
              )}
              <Badge size={48} tone="coral" fontSize={24}>
                {i + 1}
              </Badge>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span
                  className={`text-[20px] font-bold ${s === 'on' ? 'text-paper' : 'text-coral'}`}
                >
                  {issue.kind}
                </span>
                <span className="text-[27px] leading-snug font-semibold text-paper">
                  {issue.say}
                </span>
                {/* 選中才出現：怎麼補（✓ 實心圓章 + 字，不只靠顏色） */}
                {s === 'on' && (
                  <span className="slide-enter mt-1 flex items-center gap-2.5 text-[20px] leading-snug text-paper">
                    <StatusMark kind="ok" size={28} />
                    <span>
                      <span className="font-bold">{TEXT.fixLabel}</span>
                      {issue.fix}
                    </span>
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ── 小零件 ───────────────────────────────────────────── */

/** 程式碼的一行：行號 + 程式碼（或假文字線）。有問題的行用框圈起來 */
function CodeLine({
  no,
  row,
  state,
}: {
  no: number;
  row: CodeRow;
  /** plain：沒有問題的行；all：全部顯示；on：選中；off：變淡 */
  state: 'plain' | 'all' | 'on' | 'off';
}) {
  const frame =
    state === 'all'
      ? 'outline-[3px] outline-offset-2 outline-dashed outline-coral'
      : state === 'on'
        ? 'outline-4 outline-offset-2 outline-solid outline-coral'
        : '';
  return (
    <div
      className={`flex items-center transition-opacity ${state === 'off' ? 'opacity-35' : ''}`}
      style={{ height: LAYOUT.win.row }}
    >
      <span className="w-14 shrink-0 pr-4 text-right text-[17px] text-code-comment select-none">
        {no}
      </span>
      <span
        className={`mr-10 flex h-[34px] min-w-0 flex-1 items-center rounded-md px-2 whitespace-pre ${frame}`}
        style={{ paddingLeft: 8 + (row.indent ?? 0) * 24 }}
      >
        {row.code?.map((tok, i) =>
          typeof tok === 'string' ? (
            <span key={i}>{tok}</span>
          ) : (
            <span key={i} className={tokClass[tok[0]]}>
              {tok[1]}
            </span>
          ),
        )}
        {row.fake && (
          <span
            className="block h-2.5 rounded-full bg-code-comment/35"
            style={{ width: row.fake }}
            aria-hidden
          />
        )}
      </span>
    </div>
  );
}
