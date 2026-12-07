import { useState, type ReactNode } from 'react';
import {
  AiAvatar,
  AppWindow,
  Badge,
  SectionLabel,
  StatusMark,
  Tag,
  TargetRing,
  TermLine,
  pillClass,
  useTyping,
  type TermKind,
} from '../../components/demo-kit';

/*
 * StepScreenPlayer：左邊一張步驟清單、右邊跟著換的畫面，一格一格帶學員操作。
 *
 * 用途：「第一次安裝、第一次啟動」這種一定要照順序做的操作，截圖會過期、
 * 現場示範又容易漏講。這個元件把每一步寫成資料：終端機會自己打字、跑出輸出，
 * 要按的地方有「點這裡」的框和游標。下面的按鈕寫的是「下一個動作」（執行、授權…），
 * 按了就走到下一格；畫面裡被框起來的按鈕也可以直接按。左邊的步驟可以點，跳回任何一步。
 *
 * 容量：3～5 步（左邊清單；標題 2 行內、每步名稱約 9 字、補充約 14 字）。終端機累積約 15 行（含選項），
 *   最後一步塞滿 15 行實測過五套主題；下面說明列一句約 34 字（一行）。
 *
 * 要改的常數：PLAYER_TITLE、PLAYER_FRAMES、PLAYER_BROWSER，畫面上其他固定的字（小標、按鈕、「點這裡」）在 TEXT。
 * 依賴：只 import demo-kit，不用同資料夾的其他檔案；整個檔案複製過去就能用。
 *
 * 資料怎麼改：
 * - 每一格 lines 是這一格在終端機「新增」的行（前面的格會留著，像真的終端機）。
 *   typed: true 的那一行會一個字一個字打出來，同一格排在它後面的行等它打完才出現。
 * - choices 是終端機裡的選項；target 那一個會被框起來，按它等於按下一步。
 * - screen: 'browser' 的那一格會在終端機上面疊一個瀏覽器視窗（內容在 PLAYER_BROWSER）。
 * - cwd 是這一格終端機標題列的資料夾（cd 進專案之後就換成專案路徑）。
 * - next 是下面按鈕的字（按了會發生的事）；最後一格的按鈕固定是 TEXT.restart。
 *
 * 要注意：
 * - 指令名稱用示意的（agent），不要寫特定產品的指令或畫面文字，產品改版就會過期。
 * - 終端機字 22、行高約 37：累積的行數約 15 行內（含選項），超過會被視窗裁掉。
 * - 系統設定「減少動態效果」時，打字直接整句出現。
 */

/* ── 資料 ─────────────────────────────────────────────── */

interface PlayerLine {
  kind: TermKind;
  text: string;
  /** cmd 前面的提示字元，預設 $ */
  prompt?: string;
  /** 這一行一個字一個字打出來 */
  typed?: boolean;
}

interface PlayerFrame {
  /** 左邊步驟清單的名稱與一行補充 */
  step: string;
  hint: string;
  /** 下面說明列的一句話 */
  caption: string;
  /** 下一步按鈕上的字：按了會發生的事 */
  next: string;
  screen: 'terminal' | 'browser';
  /** 終端機標題列顯示的資料夾 */
  cwd: string;
  lines: PlayerLine[];
  choices?: { text: string; target?: boolean }[];
  /** 打完指令後，在終端機裡框出 Enter 鍵（按它等於按下一步） */
  enter?: boolean;
}

const PLAYER_TITLE = '第一次在專案裡啟動 AI 助理';

const PLAYER_FRAMES: PlayerFrame[] = [
  {
    step: '進到專案資料夾',
    hint: '先 ls 看看，再 cd my-shop',
    caption: '打開終端機，用 ls 看看有哪些資料夾，再用 cd 進到你的專案。',
    next: '執行',
    screen: 'terminal',
    cwd: '~',
    lines: [
      { kind: 'cmd', text: 'ls' },
      { kind: 'out', text: 'Desktop    my-shop    notes' },
      { kind: 'cmd', text: 'cd my-shop', typed: true },
    ],
    enter: true,
  },
  {
    step: '啟動 AI 助理',
    hint: '輸入啟動指令（示意：agent）',
    caption: '輸入啟動指令。第一次用，它會請你先登入。',
    next: '執行',
    screen: 'terminal',
    cwd: '~/my-shop',
    lines: [{ kind: 'cmd', prompt: 'my-shop $', text: 'agent', typed: true }],
    enter: true,
  },
  {
    step: '在瀏覽器授權',
    hint: '確認代碼一樣，再按授權',
    caption: '瀏覽器跳出授權頁。確認代碼跟終端機上的一樣，再按「授權」。',
    next: '授權',
    screen: 'browser',
    cwd: '~/my-shop',
    lines: [
      { kind: 'out', text: '第一次使用，要先登入。正在開啟瀏覽器…' },
      { kind: 'out', text: '裝置代碼：WXYZ-2048' },
    ],
  },
  {
    step: '信任這個資料夾',
    hint: '只有自己的專案才選信任',
    caption: '回到終端機。它會問要不要信任這個資料夾：只有自己的專案，才選信任。',
    next: '信任這個資料夾',
    screen: 'terminal',
    cwd: '~/my-shop',
    lines: [
      { kind: 'ok', text: '登入完成' },
      { kind: 'out', text: '要信任這個資料夾嗎？' },
      { kind: 'dim', text: '信任之後，它可以讀取、修改 ~/my-shop 裡的檔案。' },
    ],
    choices: [{ text: '是，信任這個資料夾', target: true }, { text: '否，離開' }],
  },
  {
    step: '說第一句話',
    hint: '用平常說話的方式交代',
    caption: '看到輸入提示，就可以用平常說話的方式交代工作了。',
    next: '重來',
    screen: 'terminal',
    cwd: '~/my-shop',
    lines: [
      { kind: 'ok', text: '已信任 ~/my-shop' },
      { kind: 'cmd', prompt: '>', text: '幫我看看這個專案在做什麼', typed: true },
      { kind: 'dim', text: '讀取 README.md、package.json…' },
      { kind: 'out', text: '這是一個 React 寫的購物網站，有商品、購物車、訂單三頁。' },
    ],
  },
];

/** 瀏覽器那一格的授權頁（網址、帳號都是虛構的） */
const PLAYER_BROWSER = {
  url: 'auth.example.dev/device',
  title: 'AI 助理想要存取你的帳號',
  codeLabel: '裝置代碼',
  code: 'WXYZ-2048',
  accountLabel: '登入帳號',
  account: 'you@example.dev',
  cancel: '取消',
  confirm: '授權',
};

/** 畫面上固定的字 */
const TEXT = {
  /** 左上的小標 */
  kicker: '跟著做',
  /** 終端機標題列右邊的標籤 */
  windowTag: '示意',
  /** 「點這裡」的框：一般按鈕、Enter 鍵 */
  target: '點這裡',
  enterTarget: '按 Enter 送出',
  enterKey: 'Enter ↵',
  /** 終端機裡已經選過的選項後面 */
  picked: '✓ 已選',
  /** 最後一格下面的按鈕 */
  restart: '↻ 重來',
};

/* ── 終端機 ───────────────────────────────────────────── */

function Line({ line, children }: { line: PlayerLine; children?: ReactNode }) {
  return (
    <TermLine kind={line.kind} prompt={line.prompt}>
      {children ?? line.text}
    </TermLine>
  );
}

/** 終端機裡的選項：target 那一個是真的按鈕，被框起來 */
function Choices({
  choices,
  live,
  onPick,
}: {
  choices: NonNullable<PlayerFrame['choices']>;
  /** 正在等你選（框起來、可以按）；false 是已經選過的歷史紀錄 */
  live: boolean;
  onPick: () => void;
}) {
  return (
    <div className={`flex flex-col items-start gap-2 ${live ? 'mt-12' : 'mt-1'}`}>
      {choices.map((choice) => {
        const row = (
          <span
            className={`inline-flex h-11 items-center gap-2 rounded-lg px-3 pr-12 ${
              choice.target ? 'bg-code-hl font-semibold text-code-text' : 'text-code-comment'
            }`}
          >
            <span aria-hidden>{choice.target ? '›' : ' '}</span>
            {choice.text}
            {!live && choice.target && <span className="font-bold">{TEXT.picked}</span>}
          </span>
        );
        if (choice.target && live) {
          return (
            <button key={choice.text} type="button" onClick={onPick} className="rounded-xl">
              <TargetRing label={TEXT.target}>{row}</TargetRing>
            </button>
          );
        }
        return <span key={choice.text}>{row}</span>;
      })}
    </div>
  );
}

/** 現在這一格新增的行：有 typed 的那一行先打字，打完後面的行才出現 */
function CurrentLines({ frame, onNext }: { frame: PlayerFrame; onNext: () => void }) {
  const typedAt = frame.lines.findIndex((l) => l.typed);
  const typedText = typedAt >= 0 ? frame.lines[typedAt].text : '';
  const { shown, done } = useTyping(typedText, 70, typedAt >= 0);
  const ready = typedAt < 0 || done;
  return (
    <>
      {frame.lines.map((line, i) => {
        if (i === typedAt) {
          return (
            <TermLine key={i} kind={line.kind} prompt={line.prompt} caret={!done}>
              {shown}
            </TermLine>
          );
        }
        if (typedAt >= 0 && i > typedAt && !done) return null;
        return <Line key={i} line={line} />;
      })}
      {frame.choices && ready && <Choices choices={frame.choices} live onPick={onNext} />}
      {frame.enter && ready && (
        <div className="mt-12 flex items-center gap-4">
          <button type="button" onClick={onNext} className="rounded-xl">
            <TargetRing label={TEXT.enterTarget}>
              <span className="inline-flex h-11 items-center rounded-lg border-2 border-line bg-panel px-4 pr-12 font-mono text-[20px] font-bold text-paper">
                {TEXT.enterKey}
              </span>
            </TargetRing>
          </button>
        </div>
      )}
    </>
  );
}

/* ── 瀏覽器授權頁 ─────────────────────────────────────── */

function BrowserPage({ onConfirm }: { onConfirm: () => void }) {
  const b = PLAYER_BROWSER;
  return (
    <AppWindow
      variant="browser"
      url={b.url}
      label="瀏覽器"
      className="slide-enter absolute top-16 right-8 bottom-8 left-[36%] z-10"
      bodyClassName="flex min-h-0 flex-1 items-center justify-center bg-ink-soft p-6"
    >
      <div className="flex w-[500px] flex-col items-center gap-5 rounded-2xl border-frame border-line bg-panel px-10 pt-8 pb-8">
        <AiAvatar size={64} />
        <p className="text-center text-[26px] font-bold text-paper">{b.title}</p>
        <div className="flex w-full flex-col gap-2 rounded-xl bg-panel-lift px-5 py-3 text-[20px]">
          <span className="flex justify-between gap-4">
            <span className="text-muted">{b.codeLabel}</span>
            <span className="font-mono font-bold text-paper">{b.code}</span>
          </span>
          <span className="flex justify-between gap-4">
            <span className="text-muted">{b.accountLabel}</span>
            <span className="font-mono text-paper">{b.account}</span>
          </span>
        </div>
        <div className="mt-6 flex gap-4">
          <span className={pillClass(false)} aria-hidden>
            {b.cancel}
          </span>
          <button type="button" onClick={onConfirm} className="rounded-full">
            <TargetRing label={TEXT.target}>
              <span className={`${pillClass(true)} pr-12`}>{b.confirm}</span>
            </TargetRing>
          </button>
        </div>
      </div>
    </AppWindow>
  );
}

/* ── 元件 ─────────────────────────────────────────────── */

export function StepScreenPlayer() {
  const [at, setAt] = useState(0);
  const frames = PLAYER_FRAMES;
  const frame = frames[at];
  const last = at === frames.length - 1;
  const next = () => setAt((n) => (n >= frames.length - 1 ? 0 : n + 1));

  return (
    <div className="grid size-full grid-cols-[420px_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto] gap-x-7 gap-y-5">
      {/* 左：步驟清單 */}
      <nav aria-label="操作步驟" className="flex min-h-0 flex-col gap-3">
        <SectionLabel>{TEXT.kicker}</SectionLabel>
        <p className="text-[26px] leading-snug font-bold text-paper">{PLAYER_TITLE}</p>
        <ol className="mt-3 flex flex-col gap-3">
          {frames.map((f, i) => {
            const state = i === at ? 'now' : i < at ? 'done' : 'todo';
            return (
              <li key={f.step}>
                <button
                  type="button"
                  onClick={() => setAt(i)}
                  aria-current={state === 'now' ? 'step' : undefined}
                  className={`relative flex w-full items-center gap-4 rounded-2xl border-frame py-3.5 pr-4 pl-6 text-left transition-colors duration-150 ${
                    state === 'now'
                      ? 'border-line bg-panel-lift'
                      : 'border-transparent hover:bg-panel'
                  }`}
                >
                  <span
                    className={`absolute top-3 bottom-3 left-1.5 w-1.5 rounded-full bg-acid ${state === 'now' ? '' : 'invisible'}`}
                    aria-hidden
                  />
                  {state === 'done' ? (
                    <StatusMark kind="ok" size={40} />
                  ) : (
                    <Badge size={40} tone={state === 'now' ? 'acid' : 'panel'}>
                      {i + 1}
                    </Badge>
                  )}
                  <span className="min-w-0">
                    <span
                      className={`block text-[23px] leading-snug text-paper ${state === 'now' ? 'font-bold' : ''}`}
                    >
                      {f.step}
                    </span>
                    <span className="block text-[18px] leading-snug text-muted">{f.hint}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* 右：跟著換的畫面 */}
      <div className="relative min-h-0">
        <AppWindow
          variant="terminal"
          label="終端機"
          title={frame.cwd}
          right={<Tag tone="ink" size="sm">{TEXT.windowTag}</Tag>}
          className="size-full"
          // 字比 demo-kit 預設的 20 大一號：前幾步只有幾行，遠處也看得清楚；最後一步 15 行仍放得下
          bodyClassName="gap-1 px-6 py-5 text-[22px] leading-[1.5]"
        >
          {frames.slice(0, at).map((f, fi) => (
            <div key={fi} className="contents">
              {f.lines.map((line, i) => (
                <Line key={i} line={line} />
              ))}
              {f.choices && <Choices choices={f.choices} live={false} onPick={next} />}
            </div>
          ))}
          <CurrentLines key={at} frame={frame} onNext={next} />
        </AppWindow>
        {frame.screen === 'browser' && <BrowserPage key={at} onConfirm={next} />}
      </div>

      {/* 下：進度、這一步在做什麼、下一個動作 */}
      <div className="col-span-2 flex h-[84px] items-center gap-5 rounded-2xl border-frame border-line bg-panel pr-4 pl-6">
        <span className="flex shrink-0 items-center gap-2" aria-hidden>
          {frames.map((f, i) => (
            <span
              key={f.step}
              className={`rounded-full border-2 border-line ${
                i === at ? 'size-5 bg-acid' : i < at ? 'size-3.5 bg-highlight' : 'size-3.5 bg-panel'
              }`}
            />
          ))}
        </span>
        <span className="shrink-0 font-display text-[20px] font-bold text-muted">
          {at + 1} / {frames.length}
        </span>
        <p
          key={at}
          aria-live="polite"
          className="slide-enter min-w-0 flex-1 text-[23px] leading-snug font-semibold text-paper"
        >
          {frame.caption}
        </p>
        <button type="button" onClick={next} className={pillClass(!last)}>
          {last ? TEXT.restart : `${frame.next} →`}
        </button>
      </div>
    </div>
  );
}
