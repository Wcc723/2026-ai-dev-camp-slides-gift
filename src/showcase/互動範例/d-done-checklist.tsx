import { useState, type ReactNode } from 'react';
import {
  AiBubble,
  AppWindow,
  Badge,
  FileChip,
  SectionLabel,
  FolderGlyph,
  SegmentedSwitch,
  StatusMark,
  Tag,
  TailText,
  TermLine,
  TreeChildren,
  TreeRow,
  fileStateLook,
  pillClass,
  prefersReducedMotion,
  solidFrame,
  thinFrame,
  useEntered,
  type FileState,
  type PillOption,
  type TagTone,
} from '../../components/demo-kit';

/*
 * DoneChecklist：交出去之前，逐項打勾
 *
 * 用途：AI 說「做完了」之後，要看的地方其實有好幾處。把它們排成一張清單，
 * 講師（或學員）看完一處就點一下打勾，全部勾完才出現「可以合併」的橫幅。
 * 兩種用法用上面的切換鈕換：
 *   - 驗收：右邊是「AI 交出來的東西」（它的回報 + 改了哪些檔案），左邊逐項核對。
 *     勾一項，右邊對應的檔案列就多一條 6px 左粗條 + ✓；全部勾完，右下的「合併」才按得下去
 *   - 準備：左邊是動手前的準備步驟，右邊的資料夾樹與終端機跟著長出來
 *     （還沒 clone 時資料夾是空的；勾了第 2 步才出現 node_modules、第 3 步才出現 .env.local…）
 * 勾選的列有 ✓ 圓章 + 左邊 6px 實心條，不是只換底色。
 *
 * 容量：清單 4～7 列（auto-rows-fr 平均分高度；7 列實測過五套主題），超過 7 列字會太擠，拆成兩頁。
 *   where／title 約 6 字（驗收欄寬 170、準備欄寬 250），should／note 一行約 22 字；
 *   右邊檔案清單 4 個、資料夾樹 7 列（TREE_BODY_H 鎖高）；終端機最多 6 行：有 cmd 的準備步驟最多 5 個
 *   （加上最後一行 server.ok；6 個 cmd 會溢出 11px，實測過）。
 *
 * 要改的常數：ACCEPT、PR、MERGE、PREP、TREE，畫面上其他固定的字（切換鈕、提示、小標、進度字）在 TEXT。
 * 依賴：只 import demo-kit，不用同資料夾的其他檔案；整個檔案複製過去就能用。
 *
 * 資料怎麼改：
 *   - ACCEPT：驗收清單（where 看哪裡、should 應該長怎樣、files 對到右邊 PR.files 的第幾個、
 *     diff 對到右邊的 +/− 行數）與勾滿時的一句話
 *   - PR：右邊的回報與檔案清單（state：new 新增、modified 已修改、reading 讀取中）
 *   - PREP：準備步驟（title、note、cmd 終端機裡出現的指令，沒有就不給）與勾滿時的一句話
 *   - TREE：資料夾樹。step 是「勾了第幾步（0 起算）才出現」，tag 是那一列右邊的小標籤；
 *     名字照原樣顯示（.env.local 的點不另外標色，要強調隱藏檔就用 tag）；
 *     server 是終端機的最後一行，勾了它的 step 才跑起 pnpm dev
 *
 * 要注意：
 *   - 底下那一條固定 72 高：沒勾滿時是進度，勾滿時換成橫幅，版面不會跳。
 *   - 資料夾樹的框鎖高度（TREE_BODY_H）：從空的到長滿，右邊的框都不會跳。
 *     最新長出來的那幾列用 TreeRow 的 active（淡色底 + 6px 左粗條）標出「剛出現」。
 */

/* ── 資料 ─────────────────────────────────────────────── */

const ACCEPT = {
  title: '合併 AI 寫的 PR 之前，看這 6 處',
  done: '6 處都看過了，可以合併',
  rows: [
    { where: '測試', should: '全部通過，而且是你親眼看到的結果', files: [2] },
    { where: 'diff', should: '只動到這次該動的檔案', diff: true },
    { where: '金鑰', should: '沒有任何一把寫死在程式碼裡', files: [0, 1] },
    { where: '錯誤處理', should: '輸入有錯時有提示，畫面不會整個壞掉', files: [0, 1] },
    { where: 'README', should: '新的指令與設定都寫進去了', files: [3] },
    { where: '每個改動', should: '你都講得出為什麼要這樣改', files: [0, 1, 2, 3] },
  ] as readonly { where: string; should: string; files?: readonly number[]; diff?: boolean }[],
};

const PR: {
  title: string;
  /** 新增、刪除的行數（diff 的 +、−） */
  added: number;
  removed: number;
  claim: string;
  files: readonly { name: string; state: Exclude<FileState, 'idle'> }[];
  reminder: string;
} = {
  title: 'PR #42　登入頁加上表單驗證',
  added: 128,
  removed: 14,
  claim: '已完成！Email 與密碼的驗證都加好了，也補上了測試。',
  files: [
    { name: 'src/components/LoginForm.tsx', state: 'modified' },
    { name: 'src/lib/validate.ts', state: 'new' },
    { name: 'src/lib/validate.test.ts', state: 'new' },
    { name: 'README.md', state: 'modified' },
  ],
  reminder: '它說做完了，不等於你驗過了。左邊勾完再按合併。',
};
/** 合併鈕上的字 */
const MERGE = { label: '合併 PR #42', done: '已合併到 main' };

const PREP = {
  title: '請 AI 動手之前，先把環境準備好',
  done: '環境準備好了，可以開始請 AI 幫忙',
  rows: [
    {
      title: 'clone 專案',
      note: 'git clone，把專案抓到自己的電腦',
      cmd: 'git clone example.dev/you/login-app',
    },
    { title: '安裝套件', note: 'pnpm install，套件會裝進 node_modules', cmd: 'pnpm install' },
    {
      title: '建立 .env.local',
      note: '金鑰放這裡，這個檔不要 commit',
      cmd: 'cp .env.example .env.local',
    },
    { title: '寫 CLAUDE.md', note: '專案約定寫下來，AI 每次對話都會讀' },
    { title: '啟動開發伺服器', note: 'pnpm dev，瀏覽器打開就看得到畫面', cmd: 'pnpm dev' },
  ] as readonly { title: string; note: string; cmd?: string }[],
};

const TREE: {
  root: string;
  rootStep: number;
  items: readonly {
    name: string;
    folder?: boolean;
    step: number;
    tag?: { text: string; tone: TagTone };
  }[];
  /** 終端機的最後一行：勾了 step 才跑起來 */
  server: { step: number; ok: string };
  /** 還沒 clone 時，資料夾框裡的一句話 */
  empty: string;
} = {
  root: 'login-app',
  rootStep: 0,
  items: [
    { name: 'src', folder: true, step: 0 },
    {
      name: 'node_modules',
      folder: true,
      step: 1,
      tag: { text: '套件都在這', tone: 'ink' },
    },
    { name: '.env.local', step: 2, tag: { text: '不進版控', tone: 'danger' } },
    {
      name: 'CLAUDE.md',
      step: 3,
      tag: { text: '每次對話都會讀', tone: 'teal' },
    },
    { name: 'package.json', step: 0 },
    { name: 'README.md', step: 0 },
  ],
  server: { step: 4, ok: 'ready：http://localhost:5173' },
  empty: 'clone 之後，這裡會出現專案的檔案',
};

/** 畫面上固定的字。帶參數的是小函式：只改反引號裡的字，${…} 照抄 */
const TEXT = {
  /** 上面的切換鈕、右上角的提示（驗收／準備各一句） */
  variants: { accept: '驗收', prep: '準備' },
  hint: { accept: '看完一項，點一下打勾', prep: '做完一項，點一下打勾' },
  /** 底下進度條前面的字（驗收／準備），勾滿之後的按鈕 */
  progressWord: { accept: '看過', prep: '做完' },
  progress: (word: string, count: number, total: number) => `${word} ${count}／${total}`,
  again: '重新勾選',
  /** 驗收：右欄的兩個小標、合併鈕旁邊的一句 */
  reportTitle: 'Agent 的回報',
  filesTitle: '這次改了哪些檔案',
  left: (n: number) => `還有 ${n} 處沒看`,
  ready: '都看過了，可以合併',
  /** 準備：資料夾框的標題、終端機的標題與還沒有指令時的一句 */
  explorer: (root: string) => `檔案總管：${root}`,
  terminal: '終端機',
  termEmpty: '做完一步，指令會出現在這裡',
};

/* ── 版面（舞台像素） ──────────────────────────────────────
 * 高 785：上排 44 + 間距 20 + 主列 721。
 * 主列 = 左欄（清單 auto-rows-fr + 間距 12 + 底條 72）＋ 右欄 620。
 * 右欄（準備）：資料夾框 標題 52 + 身體 TREE_BODY_H（7 列 × 44 + 上下內距 24）＋ 間距 20 + 終端機 flex-1（約 300，5 行）。
 */
const TREE_BODY_H = 7 * 44 + 24;

type Variant = 'accept' | 'prep';
const VARIANTS: readonly PillOption<Variant>[] = [
  { id: 'accept', label: TEXT.variants.accept },
  { id: 'prep', label: TEXT.variants.prep },
];

/* ── 小零件 ───────────────────────────────────────────── */

function CheckGlyph({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={3.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M5 12.5 9.5 17 19 7.5" />
    </svg>
  );
}

/** 清單的一列：整列是按鈕，點一下勾、再點一下取消 */
function CheckRow({
  no,
  done,
  onToggle,
  title,
  detail,
  titleClass,
}: {
  no: number;
  done: boolean;
  onToggle: () => void;
  title: string;
  detail: string;
  titleClass: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={done}
      onClick={onToggle}
      // 勾選時左框變 6px；沒勾時把差的寬度補在左內距，內容才不會左右跳
      className={`pressable flex size-full items-center gap-5 rounded-2xl border-frame border-line pr-5 text-left ${
        done
          ? 'tint-acid border-l-[6px] border-l-acid pl-5'
          : 'bg-panel pl-[calc(26px_-_var(--frame-width,1px))] hover:bg-panel-lift'
      }`}
    >
      {done ? (
        <Badge size={46} tone="acid" label="已勾選" className="animate-stamp-pop">
          <CheckGlyph size={26} />
        </Badge>
      ) : (
        <Badge size={46} tone="panel">
          {no}
        </Badge>
      )}
      <span className={`shrink-0 text-[24px] leading-snug font-bold text-paper ${titleClass}`}>
        {title}
      </span>
      <span className="min-w-0 flex-1 text-[21px] leading-snug text-muted">
        <TailText text={detail} />
      </span>
    </button>
  );
}

/** 底下那一條：沒勾滿是進度，勾滿換成橫幅 */
function ProgressSlot({
  count,
  total,
  word,
  doneText,
  onReset,
}: {
  count: number;
  total: number;
  /** 進度前面的字：看過、做完 */
  word: string;
  doneText: string;
  onReset: () => void;
}) {
  return (
    <div className="h-[72px] shrink-0">
      {count === total ? (
        <div
          role="status"
          className={`slide-enter flex size-full items-center gap-4 rounded-2xl bg-highlight px-5 ${thinFrame} border-line`}
        >
          <StatusMark kind="ok" size={48} pop />
          <p className="min-w-0 flex-1 text-[26px] font-bold text-paper">{doneText}</p>
          <button type="button" onClick={onReset} className={pillClass(false)}>
            {TEXT.again}
          </button>
        </div>
      ) : (
        <div className="flex size-full items-center gap-5 px-1">
          <p className="shrink-0 font-display text-[24px] font-bold text-paper tabular-nums">
            {TEXT.progress(word, count, total)}
          </p>
          <div className="flex min-w-0 flex-1 gap-2" aria-hidden>
            {Array.from({ length: total }, (_, k) => (
              <span
                key={k}
                className={`h-5 flex-1 rounded-full ${thinFrame} border-line ${
                  k < count ? 'bg-acid' : 'bg-panel'
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/** 新長出來的樹狀列：從左邊滑進來 */
function Grow({ children }: { children: ReactNode }) {
  const entered = useEntered();
  const still = prefersReducedMotion();
  return (
    <div
      style={{
        opacity: entered ? 1 : 0,
        transform: entered ? 'none' : 'translateX(-28px)',
        transition: still
          ? 'none'
          : 'opacity 260ms ease, transform 420ms cubic-bezier(0.22, 1.2, 0.36, 1)',
      }}
    >
      {children}
    </div>
  );
}

/* ── 右欄：驗收 ───────────────────────────────────────── */

function AcceptSide({
  checked,
  merged,
  onMerge,
}: {
  checked: readonly number[];
  merged: boolean;
  onMerge: () => void;
}) {
  const rows = ACCEPT.rows;
  const left = rows.length - checked.length;
  // 勾過的項目對到哪些檔案：那幾列加 6px 左粗條 + ✓（只加陰影，不換底色，內容不會左右跳）
  const seen = (file: number) => checked.some((r) => rows[r].files?.includes(file));
  const diffSeen = checked.some((r) => rows[r].diff);
  const bar = 'shadow-[inset_6px_0_0_0_var(--color-acid)]';
  return (
    <section
      aria-label="AI 交出來的東西"
      className="elevate-sm flex min-h-0 flex-col justify-between gap-5 rounded-2xl border-frame border-line bg-panel p-6"
    >
      <div className="flex flex-col gap-3">
        <SectionLabel>{TEXT.reportTitle}</SectionLabel>
        <AiBubble avatarSize={52}>
          <TailText text={PR.claim} />
        </AiBubble>
      </div>
      <div className="flex flex-col gap-3">
        <SectionLabel>{TEXT.filesTitle}</SectionLabel>
        <div
          className={`flex h-11 items-center gap-4 rounded-lg pr-3 pl-4 transition-shadow duration-200 ${
            diffSeen ? bar : ''
          }`}
        >
          <p className="text-[22px] font-bold text-paper">{PR.title}</p>
          <p className="ml-auto flex items-center gap-3 font-mono text-[20px] font-bold whitespace-nowrap">
            {diffSeen && <StatusMark kind="ok" size={26} />}
            <span className="text-teal">+{PR.added}</span>
            <span className="text-coral">−{PR.removed}</span>
          </p>
        </div>
        <ul className="flex flex-col gap-3">
          {PR.files.map((file, f) => {
            const look = fileStateLook[file.state];
            const on = seen(f);
            return (
              <li key={file.name}>
                <FileChip
                  name={file.name}
                  className={`w-full transition-shadow duration-200 ${on ? bar : ''}`}
                  note={
                    <span className="ml-auto flex items-center gap-2">
                      {on && <StatusMark kind="ok" size={26} />}
                      <Tag tone={look.tone} size="sm">
                        {look.word}
                      </Tag>
                    </span>
                  }
                />
              </li>
            );
          })}
        </ul>
      </div>
      <div className="flex flex-col gap-3">
        <p
          className={`rounded-xl border-l-[6px] border-l-amber bg-panel-lift px-5 py-3 text-[21px] leading-snug font-bold text-paper ${thinFrame} border-line`}
        >
          <TailText text={PR.reminder} />
        </p>
        {/* 合併鈕：全部勾完才按得下去；按了換成「已合併」，高度不變 */}
        <div className="flex h-12 items-center gap-4" aria-live="polite">
          {merged ? (
            <p className="animate-bounce-in flex items-center gap-3 text-[22px] font-bold text-paper">
              <StatusMark kind="ok" size={40} />
              {MERGE.done}
            </p>
          ) : (
            <>
              <button
                type="button"
                disabled={left > 0}
                onClick={onMerge}
                className={`inline-flex h-12 shrink-0 items-center rounded-full px-6 text-[22px] font-bold whitespace-nowrap disabled:cursor-not-allowed ${
                  left > 0
                    ? `border-2 border-dashed border-line bg-ink-soft text-muted`
                    : `pressable bg-acid text-on-accent ${solidFrame} border-line`
                }`}
              >
                {MERGE.label}
              </button>
              <span className="text-[21px] font-semibold text-muted">
                {left > 0 ? TEXT.left(left) : TEXT.ready}
              </span>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

/* ── 右欄：準備 ───────────────────────────────────────── */

function PrepSide({ checked }: { checked: readonly number[] }) {
  const has = (step: number) => checked.includes(step);
  const cloned = has(TREE.rootStep);
  // 最後勾的那一步長出來的列：標成「剛出現」（clone 那一步是整棵樹，不另外標）
  const latest = checked.length > 0 ? checked[checked.length - 1] : -1;
  const fresh = (step: number) => step === latest && step !== TREE.rootStep;
  // 終端機：照步驟順序列出做過的指令，最後一步跑起開發伺服器
  const lines = PREP.rows.flatMap((row, i) => (row.cmd && has(i) ? [{ i, cmd: row.cmd }] : []));
  return (
    <div className="flex min-h-0 flex-col gap-5">
      <AppWindow
        title={TEXT.explorer(TREE.root)}
        label="專案資料夾"
        elevated={false}
        className="shrink-0"
        bodyClassName="flex flex-col px-6 py-3"
      >
        <div style={{ height: TREE_BODY_H - 24 }} className="flex flex-col">
          {cloned ? (
            <Grow>
              <TreeRow name={TREE.root} folder plainName />
              <TreeChildren>
                {TREE.items
                  .filter((item) => has(item.step))
                  .map((item) => (
                    <Grow key={item.name}>
                      <TreeRow
                        name={item.name}
                        folder={item.folder}
                        plainName
                        active={fresh(item.step)}
                        className={fresh(item.step) ? 'animate-bounce-in' : ''}
                        pill={
                          item.tag && (
                            <Tag tone={item.tag.tone} size="sm">
                              {item.tag.text}
                            </Tag>
                          )
                        }
                      />
                    </Grow>
                  ))}
              </TreeChildren>
            </Grow>
          ) : (
            <div className="m-auto flex flex-col items-center gap-4 text-center">
              <FolderGlyph size={56} tone="amber" />
              <p className="text-[22px] text-muted">{TREE.empty}</p>
            </div>
          )}
        </div>
      </AppWindow>
      <AppWindow
        variant="terminal"
        title={TEXT.terminal}
        label={TEXT.terminal}
        elevated={false}
        className="min-h-0 flex-1"
      >
        {lines.length === 0 ? (
          <>
            <TermLine kind="cmd" caret />
            <TermLine kind="dim">{TEXT.termEmpty}</TermLine>
          </>
        ) : (
          lines.map((line) => (
            <Grow key={line.i}>
              <TermLine kind="cmd">{line.cmd}</TermLine>
              {line.i === TREE.server.step && <TermLine kind="ok">{TREE.server.ok}</TermLine>}
            </Grow>
          ))
        )}
      </AppWindow>
    </div>
  );
}

/* ── 元件 ─────────────────────────────────────────────── */

export function DoneChecklist() {
  const [variant, setVariant] = useState<Variant>('accept');
  // 兩種用法各自記得勾了哪些，切過去再切回來不會清掉
  const [checked, setChecked] = useState<Record<Variant, number[]>>({
    accept: [],
    prep: [],
  });
  const list = checked[variant];
  const toggle = (i: number) =>
    setChecked((cur) => ({
      ...cur,
      [variant]: cur[variant].includes(i)
        ? cur[variant].filter((n) => n !== i)
        : [...cur[variant], i],
    }));
  const [merged, setMerged] = useState(false);
  const toggle2 = (i: number) => {
    toggle(i);
    // 驗收清單有變動，合併就得重來
    if (variant === 'accept') setMerged(false);
  };
  const reset = () => {
    setChecked((cur) => ({ ...cur, [variant]: [] }));
    if (variant === 'accept') setMerged(false);
  };

  const accept = variant === 'accept';
  const rows = accept
    ? ACCEPT.rows.map((r) => ({ title: r.where, detail: r.should }))
    : PREP.rows.map((r) => ({ title: r.title, detail: r.note }));

  return (
    <div className="flex size-full max-w-[1760px] flex-col gap-5 pb-2">
      <div className="flex h-11 shrink-0 items-center gap-5">
        <SegmentedSwitch
          label="清單的用法"
          options={VARIANTS}
          value={variant}
          onChange={setVariant}
        />
        <p className="font-display text-[26px] font-bold text-paper">
          {accept ? ACCEPT.title : PREP.title}
        </p>
        <p className="ml-auto text-[20px] text-muted">
          {TEXT.hint[variant]}
        </p>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_620px] gap-7">
        <div className="flex min-h-0 flex-col gap-3">
          <ul
            key={variant}
            className="grid min-h-0 flex-1 auto-rows-fr gap-2.5"
            aria-label={accept ? ACCEPT.title : PREP.title}
          >
            {rows.map((row, i) => (
              <li key={row.title} className="min-h-0">
                <CheckRow
                  no={i + 1}
                  done={list.includes(i)}
                  onToggle={() => toggle2(i)}
                  title={row.title}
                  detail={row.detail}
                  titleClass={accept ? 'w-[170px]' : 'w-[250px]'}
                />
              </li>
            ))}
          </ul>
          <ProgressSlot
            count={list.length}
            total={rows.length}
            word={TEXT.progressWord[variant]}
            doneText={accept ? ACCEPT.done : PREP.done}
            onReset={reset}
          />
        </div>

        {accept ? (
          <AcceptSide checked={list} merged={merged} onMerge={() => setMerged(true)} />
        ) : (
          <PrepSide checked={list} />
        )}
      </div>
    </div>
  );
}
