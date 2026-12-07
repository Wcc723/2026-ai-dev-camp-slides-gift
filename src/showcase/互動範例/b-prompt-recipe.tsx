import { useState, type ReactNode } from 'react';
import {
  AiAvatar,
  AppWindow,
  Badge,
  CorePromptCard,
  FileChip,
  PillGroup,
  SectionLabel,
  SegmentedSwitch,
  SourceTag,
  Tag,
  TermLine,
  UserBubble,
  thinFrame,
  type CorePrompt,
  type CorePromptMarks,
  type KeyResult,
  type PillOption,
} from '../../components/demo-kit';
import {
  RECIPE_TOOLS,
  setRecipeTool,
  useRecipeTool,
  type RecipeTool,
} from './b-recipe-store';

/*
 * PromptRecipeCard：照著貼就能用的提示詞，右邊附上預期成果。
 *
 * 用途：學員拿到提示詞範本，不知道「貼下去之後應該看到什麼」，也不知道哪幾句可以改。
 * 左邊是三段式提示詞（一鍵複製）+ 關鍵成果；右邊有兩種檢視：
 * - 照著貼：預期成果的假視窗，學員對照自己的畫面
 * - 改寫練習：分三類（照著換／規則照寫／這次新加）標出要動哪幾行，改成自己的專案
 * 上面的工具切換（CLI／編輯器外掛／網頁聊天）會換掉提示詞的說法與預期成果的畫面，
 * 而且整份簡報共用：切一次，同一份簡報的其他 PromptRecipeCard 頁也跟著換（畫面上不寫這句，講者知道就好）。
 *
 * 容量：一則提示詞（三段合計約 8 行，「這次新加」會再多 2 行）、關鍵成果 3 項、預期成果的表格 4 列 + 一行「沒找到」、
 *   改寫練習每一類 2 項。目前的資料就是上限，三種工具 × 兩種檢視實測過五套主題。
 *
 * 要改的常數：RECIPES、ASK_LINE、KEY_RESULTS、REPLY、REWRITE_TIP、ADDED_LINES、REWRITES，
 *   畫面上其他固定的字（小標、切換鈕、標籤）在 TEXT。工具清單在 b-recipe-store.ts 的 RECIPE_TOOLS。
 * 依賴：demo-kit 與同資料夾的 b-recipe-store.ts（工具切換的共用狀態），兩個檔案要一起複製。
 *
 * 資料怎麼改：
 * - RECIPES：每一種工具一份提示詞（目標／上下文／成果）與「貼在哪裡」
 * - REWRITES：改寫練習的三類；marks 指到提示詞的第幾行（0 起算），那幾行會畫底色 + 底線
 * - ADDED_LINES：「這次新加」那一類會加在成果最後面的行
 *
 * 要注意：
 * - 複製鈕複製的就是畫面上的提示詞（改寫練習選「這次新加」時，多出來的行也會被複製）
 * - 一頁只放一則提示詞 + 關鍵成果；成果要細看（逐格檢查）的話，放到下一頁用 OutputSpotlight
 * - 高度預算（一行導言後 1824 × 785）：切換列 44 + 間距 20 + 主區 721（左 980 寬、右 812 寬）
 */

/* ── 資料 ─────────────────────────────────────────────── */

interface Recipe {
  /** 提示詞卡上方的小字：貼在哪裡 */
  where: string;
  prompt: CorePrompt;
}

const RECIPES: Record<RecipeTool, Recipe> = {
  cli: {
    where: '在專案資料夾開啟 AI 助理，貼上',
    prompt: {
      goal: '列出這個專案用到的技術。',
      context: [
        '先讀 CLAUDE.md，再讀 @package.json 和 @src/main.tsx',
        '這是我接手的舊專案，我只熟 React',
      ],
      result: [
        '用表格：每列寫技術名稱、用途、在哪個檔案第幾行看到',
        '沒看到的寫「沒找到」，不要猜',
      ],
    },
  },
  ide: {
    where: '先打開兩個檔案，再貼到編輯器的 AI 面板',
    prompt: {
      goal: '列出這個專案用到的技術。',
      context: [
        '參考我目前開啟的 package.json 和 main.tsx',
        '這是我接手的舊專案，我只熟 React',
      ],
      result: [
        '用表格：每列寫技術名稱、用途、在哪個檔案第幾行看到',
        '沒看到的寫「沒找到」，不要猜',
      ],
    },
  },
  web: {
    where: '貼到網頁聊天，兩個檔案的內容貼在後面',
    prompt: {
      goal: '列出這個專案用到的技術。',
      context: [
        '下面是我貼上的 package.json 和 main.tsx 內容',
        '這是我接手的舊專案，我只熟 React',
      ],
      result: [
        '用表格：每列寫技術名稱、用途、在哪個檔案第幾行看到',
        '沒看到的寫「沒找到」，不要猜',
      ],
    },
  },
};

/** 預期成果裡「你送出的那一句」的縮寫（完整提示詞在左邊） */
const ASK_LINE = '列出這個專案用到的技術。…';

const KEY_RESULTS: readonly KeyResult[] = [
  { where: '表格', should: '至少 4 列，一列一個技術' },
  { where: '出處', should: '每一列都有檔名與行號' },
  { where: '沒看到的', should: '寫「沒找到」，不要自己猜' },
];

/** 預期成果裡 AI 回的表格（三種工具都一樣，只是外框不同） */
const REPLY = {
  /** CLI：終端機標題列的資料夾、AI 讀檔的那一行 */
  folder: '~/old-shop',
  reading: '讀取 CLAUDE.md、package.json、src/main.tsx',
  /** 編輯器外掛：上面「目前開啟」的檔案 */
  openFiles: ['package.json', 'main.tsx'],
  /** 網頁聊天：你送出的那一句前面（網頁版要自己貼檔案） */
  webAttach: '（貼上兩個檔案）',
  intro: '讀完了，這個專案用到 4 項技術：',
  /** 表格的三個欄名（tech／use／where） */
  columns: ['技術', '用途', '出處'],
  rows: [
    { tech: 'React', use: '畫面元件', where: 'package.json:12' },
    { tech: 'Vite', use: '開發伺服器與打包', where: 'package.json:24' },
    { tech: 'Tailwind CSS', use: '樣式', where: 'main.tsx:3' },
    { tech: 'Vitest', use: '單元測試', where: 'package.json:31' },
  ],
  notFound: '路由套件：沒找到（package.json 裡沒有）',
};

type RewriteId = 'swap' | 'keep' | 'add';

type RewriteItem =
  | { kind: 'swap'; from: string; to: string }
  | { kind: 'keep' | 'add'; text: string; why: string };

interface Rewrite {
  label: string;
  /** 一句話：這一類是什麼 */
  say: string;
  /** 提示詞裡要做記號的行 */
  marks: CorePromptMarks;
  items: RewriteItem[];
}

/** 改寫練習最下面的提醒 */
const REWRITE_TIP = '改完貼上之後，一樣對照左下的關鍵成果，一處一處檢查。';

/** 「這次新加」會接在成果最後面的行 */
const ADDED_LINES = ['表格多一欄：版本號', '最後列出看不出用途的檔案'];

const REWRITES: Record<RewriteId, Rewrite> = {
  swap: {
    label: '照著換',
    say: '這個範例專屬的資訊，換成你專案裡的。',
    marks: { context: [0, 1] },
    items: [
      { kind: 'swap', from: 'package.json、main.tsx', to: '你專案的設定檔與進入點' },
      { kind: 'swap', from: '我只熟 React', to: '你熟悉的技術' },
    ],
  },
  keep: {
    label: '規則照寫',
    say: '這兩句讓結果可以檢查，每次都照抄。',
    marks: { result: [0, 1] },
    items: [
      { kind: 'keep', text: '每列寫在哪個檔案第幾行看到', why: '有出處，才對得回原始檔' },
      { kind: 'keep', text: '沒看到的寫「沒找到」，不要猜', why: '擋住 AI 自己補答案' },
    ],
  },
  add: {
    label: '這次新加',
    say: '這次多想知道的事，加在成果的最後面。',
    marks: { result: [2, 3] },
    items: [
      { kind: 'add', text: ADDED_LINES[0], why: '例如準備升級，想先盤點版本' },
      { kind: 'add', text: ADDED_LINES[1], why: '接手舊專案時最常卡住的地方' },
    ],
  },
};

/** 畫面上固定的字。帶參數的是小函式：只改反引號裡的字，${…} 照抄 */
const TEXT = {
  /** 最上面一排：工具切換前的小標、右邊兩種檢視 */
  toolLabel: '你用哪一種 AI 工具',
  modes: { paste: '照著貼', rewrite: '改寫練習' },
  /** 左欄：提示詞卡的小標與卡上的標籤、關鍵成果的小標 */
  promptTitle: '提示詞（右上角一鍵複製）',
  cardLabel: '貼這一段',
  keyTitle: (count: number) => `關鍵成果：貼上之後，看這 ${count} 處`,
  /** 右欄的小標：照著貼／改寫練習 */
  expectedTitle: '預期成果（示意）',
  rewriteTitle: '改寫成你的專案',
  /** 預期成果的外框：CLI 標題列右邊、編輯器外掛的面板名稱與右上、網頁聊天的網址、「目前開啟」 */
  cliTag: 'AI 助理',
  idePanel: 'AI 面板',
  ideTag: '編輯器外掛',
  webUrl: 'chat.example.dev',
  openLabel: '目前開啟',
  /** 改寫練習：說明句的開頭、三種項目的標籤 */
  markedPrefix: '左邊畫底色的行：',
  swapTag: '換掉',
  swapLabel: '原本寫的',
  keepTag: '照寫',
  addTag: '＋ 新加',
};

/* ── 元件 ─────────────────────────────────────────────── */

type Mode = 'paste' | 'rewrite';

const MODES: readonly PillOption<Mode>[] = [
  { id: 'paste', label: TEXT.modes.paste },
  { id: 'rewrite', label: TEXT.modes.rewrite },
];

const REWRITE_OPTIONS: readonly PillOption<RewriteId>[] = (
  ['swap', 'keep', 'add'] as const
).map((id) => ({ id, label: REWRITES[id].label }));

export function PromptRecipeCard() {
  const tool = useRecipeTool();
  const [mode, setMode] = useState<Mode>('paste');
  const [rewriteId, setRewriteId] = useState<RewriteId>('swap');
  const recipe = RECIPES[tool];
  const rewriting = mode === 'rewrite';
  const adding = rewriting && rewriteId === 'add';

  const prompt: CorePrompt = adding
    ? { ...recipe.prompt, result: [...recipe.prompt.result, ...ADDED_LINES] }
    : recipe.prompt;

  return (
    <div className="flex size-full flex-col gap-5">
      <div className="flex h-11 shrink-0 items-center gap-4">
        <SectionLabel>{TEXT.toolLabel}</SectionLabel>
        <SegmentedSwitch
          label="AI 工具"
          options={RECIPE_TOOLS}
          value={tool}
          onChange={setRecipeTool}
        />
        <SegmentedSwitch
          className="ml-auto"
          label="檢視"
          options={MODES}
          value={mode}
          onChange={setMode}
        />
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[980px_1fr] gap-8">
        <div className="flex min-h-0 flex-col gap-3">
          <SectionLabel>{TEXT.promptTitle}</SectionLabel>
          <CorePromptCard
            key={tool}
            className="slide-enter shrink-0"
            label={TEXT.cardLabel}
            where={recipe.where}
            prompt={prompt}
            marks={rewriting ? REWRITES[rewriteId].marks : undefined}
            textClass="text-[25px] leading-[1.6]"
          />
          <KeyChecks items={KEY_RESULTS} />
        </div>

        <div className="flex min-h-0 flex-col gap-3">
          <SectionLabel>{rewriting ? TEXT.rewriteTitle : TEXT.expectedTitle}</SectionLabel>
          {rewriting ? (
            <RewritePanel value={rewriteId} onChange={setRewriteId} />
          ) : (
            <Expected key={tool} tool={tool} />
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * 關鍵成果（「看哪裡：應該是什麼」）。跟 demo-kit 的 KeyResults 同一種資料，
 * 這裡字放大到 24，因為它是這一頁的第二重點。
 */
function KeyChecks({ items }: { items: readonly KeyResult[] }) {
  return (
    <section
      aria-label="關鍵成果"
      className="mt-2 flex min-h-0 flex-1 flex-col justify-center gap-4 rounded-2xl border-2 border-dashed border-line bg-panel px-7 py-5"
    >
      <SectionLabel>{TEXT.keyTitle(items.length)}</SectionLabel>
      <ul className="flex flex-col gap-4">
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-4">
            <Badge size={40} tone="teal" fontSize={20} label="檢查">
              ✓
            </Badge>
            <p className="min-w-0 flex-1 text-[24px] leading-snug text-muted">
              <span className="font-bold text-paper">{item.where}</span>
              {'：'}
              {item.should}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ── 預期成果：三種工具三種外框，裡面是同一張表 ─────────────── */

function Expected({ tool }: { tool: RecipeTool }) {
  if (tool === 'cli') {
    return (
      <AppWindow
        variant="terminal"
        title={REPLY.folder}
        right={TEXT.cliTag}
        label="預期成果：終端機"
        className="slide-enter min-h-0 flex-1"
        bodyClassName="flex flex-col gap-3 px-7 py-7 text-[22px] leading-[1.6]"
      >
        <TermLine kind="cmd" prompt=">">
          {ASK_LINE}
        </TermLine>
        <TermLine kind="dim">{REPLY.reading}</TermLine>
        <TermLine>{REPLY.intro}</TermLine>
        <div className="my-3 grid grid-cols-[200px_1fr_auto] gap-x-6 gap-y-2.5">
          {REPLY.columns.map((name) => (
            <span key={name} className="text-code-comment">
              {name}
            </span>
          ))}
          {REPLY.rows.map((row) => (
            <TermRow key={row.tech} {...row} />
          ))}
        </div>
        <TermLine kind="dim">{REPLY.notFound}</TermLine>
      </AppWindow>
    );
  }

  return (
    <AppWindow
      variant={tool === 'web' ? 'browser' : 'window'}
      title={tool === 'web' ? undefined : TEXT.idePanel}
      url={TEXT.webUrl}
      right={tool === 'ide' ? TEXT.ideTag : undefined}
      label={tool === 'web' ? '預期成果：網頁聊天' : '預期成果：編輯器外掛'}
      className="slide-enter min-h-0 flex-1"
      bodyClassName="flex flex-col justify-center gap-5 px-6 py-6"
    >
      {tool === 'ide' && (
        <div className="flex items-center gap-3">
          <span className="text-[18px] text-muted">{TEXT.openLabel}</span>
          {REPLY.openFiles.map((name) => (
            <FileChip key={name} name={name} size="sm" />
          ))}
        </div>
      )}
      <UserBubble>
        {tool === 'web' ? `${REPLY.webAttach}${ASK_LINE}` : ASK_LINE}
      </UserBubble>
      <ReplyBlock />
    </AppWindow>
  );
}

function TermRow({ tech, use, where }: { tech: string; use: string; where: string }) {
  return (
    <>
      <span className="font-semibold text-code-text">{tech}</span>
      <span className="text-code-text">{use}</span>
      <span className="text-code-string">{where}</span>
    </>
  );
}

/** AI 的回覆：頭像 + 一句話 + 表格 + 沒找到 */
function ReplyBlock() {
  return (
    <div className="flex items-start gap-3">
      <AiAvatar size={48} variant="mono" />
      <div
        className={`min-w-0 flex-1 rounded-3xl rounded-tl-md bg-panel-lift px-5 py-4 ${thinFrame} border-line`}
      >
        <p className="text-[21px] leading-snug text-paper">{REPLY.intro}</p>
        <div className="mt-3 overflow-hidden rounded-xl border-frame border-line bg-panel">
          <div className="grid h-10 grid-cols-[150px_1fr_auto] items-center gap-x-4 bg-ink-soft px-4 text-[18px] font-bold text-muted">
            {REPLY.columns.map((name) => (
              <span key={name}>{name}</span>
            ))}
          </div>
          {REPLY.rows.map((row) => (
            <div
              key={row.tech}
              className="grid h-12 grid-cols-[150px_1fr_auto] items-center gap-x-4 border-t border-line-soft px-4 text-[20px] text-paper"
            >
              <span className="font-semibold">{row.tech}</span>
              <span>{row.use}</span>
              <SourceTag label={null} className="font-mono">
                {row.where}
              </SourceTag>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[19px] leading-snug text-muted">{REPLY.notFound}</p>
      </div>
    </div>
  );
}

/* ── 改寫練習 ─────────────────────────────────────────── */

function RewritePanel({
  value,
  onChange,
}: {
  value: RewriteId;
  onChange: (id: RewriteId) => void;
}) {
  const rewrite = REWRITES[value];
  return (
    <section
      aria-label="改寫練習"
      className="elevate flex min-h-0 flex-1 flex-col gap-5 rounded-2xl border-frame border-line bg-panel p-7"
    >
      <PillGroup
        label="改寫類別"
        options={REWRITE_OPTIONS}
        value={value}
        onChange={onChange}
      />
      <div key={value} className="slide-enter flex min-h-0 flex-1 flex-col gap-5">
        <p className="flex items-center gap-3 text-[22px] leading-snug text-paper">
          {/* 色塊跟左邊提示詞的記號同一個樣子：底色 + 實心底線（highlight 每套主題色相不同，所以不說顏色） */}
          <span
            className="inline-block h-7 w-10 shrink-0 rounded-md bg-highlight shadow-[inset_0_-4px_0_var(--color-acid)]"
            aria-hidden
          />
          <span>
            {TEXT.markedPrefix}
            {rewrite.say}
          </span>
        </p>
        <ul className="flex flex-col gap-4">
          {rewrite.items.map((item, i) => (
            <li
              key={i}
              className="flex flex-col gap-3 rounded-xl border-l-[6px] border-l-acid bg-panel-lift px-6 py-5"
            >
              <RewriteRow item={item} />
            </li>
          ))}
        </ul>
      </div>
      <p className="shrink-0 rounded-xl border-2 border-dashed border-line px-5 py-3 text-[20px] leading-snug text-muted">
        {REWRITE_TIP}
      </p>
    </section>
  );
}

function RewriteRow({ item }: { item: RewriteItem }) {
  if (item.kind === 'swap') {
    return (
      <>
        <span className="flex items-center gap-2 text-[18px] font-bold text-muted">
          <Tag tone="coral" size="sm">
            {TEXT.swapTag}
          </Tag>
          {TEXT.swapLabel}
        </span>
        <span className="flex flex-wrap items-center gap-3 text-[24px]">
          <Struck>{item.from}</Struck>
          <span aria-hidden className="font-bold text-muted">
            →
          </span>
          <Pill>{item.to}</Pill>
        </span>
      </>
    );
  }
  const keep = item.kind === 'keep';
  return (
    <>
      <span className="flex items-center gap-3 text-[24px] leading-snug font-semibold text-paper">
        {keep ? (
          <Tag tone="teal" size="sm">
            {TEXT.keepTag}
          </Tag>
        ) : (
          <Tag tone="acid" size="sm">
            {TEXT.addTag}
          </Tag>
        )}
        {keep ? `「${item.text}」` : <Pill>{item.text}</Pill>}
      </span>
      <span className="text-[19px] leading-snug text-muted">{item.why}</span>
    </>
  );
}

/** 被劃掉的舊字：刪除線從左畫過去（減少動態效果時直接是完整的線） */
function Struck({ children }: { children: ReactNode }) {
  return (
    <span className="relative text-muted">
      {children}
      <span
        aria-hidden
        className="animate-strike-draw absolute inset-x-0 top-[calc(50%-1.5px)] h-[3px] rounded-full bg-coral"
        style={{ animationDelay: '200ms' }}
      />
    </span>
  );
}

/** 新的字：highlight 填色膠囊（上面只放 paper） */
function Pill({ children }: { children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded-full bg-highlight px-4 py-0.5 font-semibold text-paper ${thinFrame} border-line`}
    >
      {children}
    </span>
  );
}
