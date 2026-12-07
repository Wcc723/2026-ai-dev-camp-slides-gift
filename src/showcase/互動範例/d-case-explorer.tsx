import { useState, type ReactNode } from 'react';
import {
  AiBubble,
  AppWindow,
  Badge,
  StatusMark,
  TailText,
  TermLine,
  UserBubble,
  prefersReducedMotion,
  solidFrame,
  thinFrame,
  useEntered,
  type PillOption,
  type TermKind,
} from '../../components/demo-kit';

/*
 * CaseExplorer：常見做法 vs 改善做法
 *
 * 用途：講「常見的坑」時，光說「不要這樣做」沒有感覺。左邊列出幾個情境，
 * 選一個，右邊先演出常見的做法出了什麼事，再切到改善做法看差在哪裡。
 *   - 左邊的卡只負責選情境：選中的卡浮起來、淡色底 + 左邊一條 6px 實心條
 *   - 「✕ 常見做法／✓ 改善做法」是右邊主框標題列上的兩段式切換（22px、48 高），
 *     選中的那一段是實心色（常見做法 coral、改善做法 teal），一眼看得出現在在哪一邊
 *   - 標題列下面一行寫「這一邊的做法是什麼」，再往下是演出來的積木，從標題下面開始排（不垂直置中）
 *   - 切到改善做法，右邊的畫面從右邊滑進來；切回來從左邊滑進來；換情境從下面浮上來
 *
 * 容量：情境 2～4 個（左欄的卡平均分高度；4 個實測過五套主題）；每一邊的 scene 3～4 塊積木（右邊畫面約 500 高），
 *   泡泡每則 2 行以內、story 約 30 字、takeaway 一行（約 34 字）。
 *
 * 要改的常數：CASES，畫面上其他固定的字（切換鈕兩段、終端機標題）在 TEXT。
 * 依賴：只 import demo-kit，不用同資料夾的其他檔案；整個檔案複製過去就能用。
 *
 * 資料怎麼改：每個情境有 title、story（一句話）、problem、fix；
 * problem / fix 各有 label（卡片裡那一句）、scene（右邊要演的東西）、takeaway（最後一句結論）。
 * scene 是一串積木，照順序由上往下排：
 *   - { kind: 'you', text }：你說的話（右邊實心泡泡）
 *   - { kind: 'ai', text }：AI 的回答（左邊泡泡 + 頭像）
 *   - { kind: 'code', file, lines }：一小段程式碼或檔案內容
 *   - { kind: 'term', lines }：終端機，每一行 { kind: 'cmd' | 'out' | 'ok' | 'err' | 'dim', text }
 *   - { kind: 'gap', text }：中間的轉場（「中間又聊了 40 則」）
 *
 * 要注意：
 *   - 右邊畫面可用高度約 500：積木超過 4 塊會被裁掉。
 */

/* ── 資料 ─────────────────────────────────────────────── */

type Block =
  | { kind: 'you'; text: string }
  | { kind: 'ai'; text: string }
  | { kind: 'code'; file: string; lines: readonly string[] }
  | { kind: 'term'; lines: readonly { kind: TermKind; text: string }[] }
  | { kind: 'gap'; text: string };

interface Side {
  /** 卡片裡那一句（常見做法／改善做法是什麼） */
  label: string;
  scene: readonly Block[];
  takeaway: string;
}

interface CaseData {
  title: string;
  story: string;
  problem: Side;
  fix: Side;
}

const CASES: readonly CaseData[] = [
  {
    title: '用了不存在的 API',
    story: 'AI 寫得很順，卻呼叫了一個根本不存在的函式。',
    problem: {
      label: '直接貼上它給的程式',
      scene: [
        { kind: 'you', text: '幫我把訂單日期格式化成 2026/12/03 這種樣子。' },
        { kind: 'ai', text: '用日期套件的 toTaiwanDate() 就可以了：' },
        {
          kind: 'code',
          file: 'OrderRow.tsx',
          lines: ['const text = dateKit.toTaiwanDate(order.date);'],
        },
        {
          kind: 'term',
          lines: [
            { kind: 'cmd', text: 'pnpm dev' },
            { kind: 'err', text: 'dateKit.toTaiwanDate is not a function' },
          ],
        },
      ],
      takeaway: '看起來很合理，但這個函式根本不存在。',
    },
    fix: {
      label: '附上文件，要求每個 API 標出處',
      scene: [
        {
          kind: 'you',
          text: '照 docs/date-kit.md（v3）來寫，每個用到的函式都標出文件的段落。',
        },
        { kind: 'ai', text: '文件第 4 節的 format() 可以做到。出處：docs/date-kit.md §4。' },
        {
          kind: 'code',
          file: 'OrderRow.tsx',
          lines: ["const text = format(order.date, 'YYYY/MM/DD');"],
        },
      ],
      takeaway: '要它標出處，你才有東西可以對照。',
    },
  },
  {
    title: '對話太長，忘了約定',
    story: '聊到第 40 則，它開始用你說過不要用的寫法。',
    problem: {
      label: '同一個對話一路做到底',
      scene: [
        { kind: 'you', text: '這個專案用 pnpm，元件一律放 src/components。' },
        { kind: 'gap', text: '中間又聊了 40 則' },
        { kind: 'ai', text: '我先執行 npm install，再把新按鈕放到 src/ui/Button.tsx。' },
      ],
      takeaway: '對話越長，最前面的約定越容易被擠掉。',
    },
    fix: {
      label: '約定寫進專案記憶檔，開新對話',
      scene: [
        {
          kind: 'code',
          file: 'CLAUDE.md',
          lines: [
            '# 專案約定',
            '- 套件管理用 pnpm',
            '- 元件放 src/components',
            '- 錯誤訊息用繁體中文',
          ],
        },
        { kind: 'gap', text: '開一個新對話' },
        {
          kind: 'ai',
          text: '我先讀了 CLAUDE.md：用 pnpm 安裝，新按鈕放在 src/components/Button.tsx。',
        },
      ],
      takeaway: '約定寫進記憶檔，每次開新對話都會先讀。',
    },
  },
  {
    title: '沒跑測試就說完成',
    story: '它說「都做好了」，你一跑測試卻是紅的。',
    problem: {
      label: '相信它說的「已完成」',
      scene: [
        { kind: 'you', text: '幫登入頁加上表單驗證。' },
        { kind: 'ai', text: '已完成！Email 和密碼的驗證都加好了。' },
        {
          kind: 'term',
          lines: [
            { kind: 'cmd', text: 'pnpm test' },
            { kind: 'err', text: '2 failed：密碼少於 8 碼時沒有擋下來' },
          ],
        },
      ],
      takeaway: '「已完成」是它說的，不是你驗過的。',
    },
    fix: {
      label: '驗收條件寫「跑完測試，貼上結果」',
      scene: [
        {
          kind: 'you',
          text: '幫登入頁加上表單驗證。完成的標準：跑 pnpm test，把結果原樣貼上來。',
        },
        { kind: 'ai', text: '改好了，以下是 pnpm test 的結果：' },
        {
          kind: 'term',
          lines: [
            { kind: 'cmd', text: 'pnpm test' },
            { kind: 'ok', text: '24 passed（24 項全部通過）' },
          ],
        },
      ],
      takeaway: '驗收條件寫進提示詞，它就會拿證據給你看。',
    },
  },
];

/** 畫面上固定的字 */
const TEXT = {
  /** 右邊主框標題列上的切換：常見做法／改善做法 */
  problem: '✕ 常見做法',
  fix: '✓ 改善做法',
  /** scene 裡終端機積木的標題 */
  terminal: '終端機',
};

/* ── 版面（舞台像素） ──────────────────────────────────────
 * 寬 1760：左欄 480 + 間距 28 + 右欄 1252。
 * 高 785：左欄 3 張卡平均分（約 250）；右欄 p-7，標頭 56 + 間距 20 + 做法一行 36 + 間距 20
 *   + 畫面 flex-1（約 500，積木從上面開始排）+ 結論約 70。
 */

type Mode = 'problem' | 'fix';
const MODES: readonly PillOption<Mode>[] = [
  { id: 'problem', label: TEXT.problem },
  { id: 'fix', label: TEXT.fix },
];

/** 右邊主框標題列上的兩段式切換：選中的那一段是實心色（常見做法 coral、改善做法 teal） */
function ModeSwitch({ mode, onChange }: { mode: Mode; onChange: (next: Mode) => void }) {
  return (
    <div
      role="group"
      aria-label="切換做法"
      className={`inline-flex h-[58px] shrink-0 items-center gap-1 rounded-full bg-panel p-[4px] ${thinFrame} border-line`}
    >
      {MODES.map((option) => {
        const on = option.id === mode;
        const solid = option.id === 'problem' ? 'bg-coral' : 'bg-teal';
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(option.id)}
            className={`inline-flex h-12 items-center rounded-full px-6 text-[22px] font-bold whitespace-nowrap transition-colors duration-150 ${
              on
                ? `${solid} text-on-accent ${solidFrame} border-line`
                : 'text-paper hover:bg-panel-lift'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/* ── 右邊的積木 ───────────────────────────────────────── */

function SceneBlock({ block }: { block: Block }) {
  switch (block.kind) {
    case 'you':
      return (
        <UserBubble>
          <span className="text-[24px]">
            <TailText text={block.text} />
          </span>
        </UserBubble>
      );
    case 'ai':
      return (
        <AiBubble avatarSize={52}>
          <span className="text-[24px]">
            <TailText text={block.text} />
          </span>
        </AiBubble>
      );
    case 'code':
      return (
        <AppWindow
          title={block.file}
          size="sm"
          elevated={false}
          className="shrink-0"
          bodyClassName="bg-code-bg px-6 py-4 font-mono text-[20px] leading-relaxed text-code-text"
        >
          {block.lines.map((line, i) => (
            <span key={i} className="block min-h-[1lh] whitespace-pre">
              {line}
            </span>
          ))}
        </AppWindow>
      );
    case 'term':
      return (
        <AppWindow
          variant="terminal"
          title={TEXT.terminal}
          size="sm"
          elevated={false}
          className="shrink-0"
        >
          {block.lines.map((line, i) => (
            <TermLine key={i} kind={line.kind}>
              {line.text}
            </TermLine>
          ))}
        </AppWindow>
      );
    case 'gap':
      return (
        <p className="flex shrink-0 items-center gap-4 text-[20px] font-semibold text-muted">
          <span className="h-0 flex-1 border-t-2 border-dashed border-line" />
          {block.text}
          <span className="h-0 flex-1 border-t-2 border-dashed border-line" />
        </p>
      );
  }
}

/**
 * 轉場：掛上去的第一幀在旁邊（透明），兩幀後滑到原位。
 * dir 1＝從右邊進來（切到改善做法）、-1＝從左邊（切回常見做法）、0＝往上浮（換情境）。
 */
function SlideIn({ dir, children }: { dir: -1 | 0 | 1; children: ReactNode }) {
  const entered = useEntered();
  const still = prefersReducedMotion();
  const offset = dir === 0 ? 'translateY(24px)' : `translateX(${dir * 64}px)`;
  return (
    <div
      className="flex min-h-0 flex-1 flex-col gap-4"
      style={{
        opacity: entered ? 1 : 0,
        // 往右的位移要在 contain:paint 的框裡，不會撐出捲動範圍
        transform: entered ? 'none' : offset,
        transition: still
          ? 'none'
          : 'opacity 320ms ease, transform 520ms cubic-bezier(0.22, 1.2, 0.36, 1)',
      }}
    >
      {children}
    </div>
  );
}

/* ── 元件 ─────────────────────────────────────────────── */

export function CaseExplorer() {
  const [pick, setPick] = useState(0);
  const [mode, setMode] = useState<Mode>('problem');
  const [dir, setDir] = useState<-1 | 0 | 1>(0);
  const current = CASES[pick];
  const side = current[mode];
  const fix = mode === 'fix';

  function choose(i: number) {
    setPick(i);
    setMode('problem');
    setDir(0);
  }

  function changeMode(next: Mode) {
    if (next === mode) return;
    setMode(next);
    setDir(next === 'fix' ? 1 : -1);
  }

  return (
    <div className="grid size-full max-w-[1760px] grid-cols-[480px_minmax(0,1fr)] gap-7 pb-2">
      <div className="flex min-h-0 flex-col gap-3.5" role="group" aria-label="情境">
        {CASES.map((item, i) => {
          const selected = i === pick;
          return (
            <button
              key={item.title}
              type="button"
              aria-pressed={selected}
              onClick={() => choose(i)}
              className={`flex min-h-0 flex-1 flex-col justify-center gap-3 rounded-2xl border-frame border-line px-6 py-4 text-left ${
                selected
                  ? 'elevate tint-acid border-l-[6px] border-l-acid'
                  : 'pressable bg-panel hover:bg-panel-lift'
              }`}
            >
              <span className="flex items-center gap-4">
                <Badge size={44} tone={selected ? 'acid' : 'panel'}>
                  {i + 1}
                </Badge>
                <span className="text-[26px] leading-tight font-bold text-paper">{item.title}</span>
              </span>
              <span
                className={`text-[21px] leading-snug ${selected ? 'text-paper' : 'text-muted'}`}
              >
                <TailText text={item.story} limit={16} />
              </span>
            </button>
          );
        })}
      </div>

      <section
        aria-label={`${current.title}：${fix ? '改善後' : '常見做法'}`}
        className={`flex min-h-0 flex-col gap-5 rounded-2xl border-frame border-line px-8 py-7 transition-colors duration-500 motion-reduce:transition-none [contain:paint] ${
          fix ? 'tint-teal' : 'bg-ink-soft'
        }`}
      >
        <header className="flex h-[58px] shrink-0 items-center gap-5">
          <ModeSwitch mode={mode} onChange={changeMode} />
          <span className="min-w-0 text-[22px] text-muted">{current.title}</span>
        </header>
        <SlideIn key={`${pick}-${mode}`} dir={dir}>
          {/* 這一邊的做法是什麼：符號 + 字，不只靠底色 */}
          <p className="flex shrink-0 items-center gap-3 text-[24px] leading-snug font-bold text-paper">
            <StatusMark kind={fix ? 'ok' : 'no'} size={34} />
            {side.label}
          </p>
          {/* 積木從上面開始排；結論固定在最下面，切換前後時位置不變 */}
          <div className="flex min-h-0 flex-1 flex-col justify-start gap-5 pt-1">
            {side.scene.map((block, i) => (
              <SceneBlock key={i} block={block} />
            ))}
          </div>
          <p
            className={`shrink-0 rounded-xl border-l-[6px] bg-panel px-6 py-4 text-[24px] leading-snug font-bold text-paper ${thinFrame} border-line ${
              fix ? 'border-l-teal' : 'border-l-coral'
            }`}
          >
            {side.takeaway}
          </p>
        </SlideIn>
      </section>
    </div>
  );
}
