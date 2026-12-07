import { useState, type ReactNode } from 'react';
import {
  AiBubble,
  AppWindow,
  AskCard,
  Badge,
  CopyButton,
  CorePromptCard,
  FileChip,
  FileTile,
  KeyResults,
  PillGroup,
  PromptCard,
  ReplayButton,
  SegmentedSwitch,
  StatusMark,
  Tag,
  TailText,
  TermLine,
  UserBubble,
  Verdict,
  fadeStyle,
  useBeat,
  useTyping,
  type AskChoice,
  type BadgeTone,
  type CorePrompt,
  type FileState,
  type PillOption,
  type StatusKind,
  type TagTone,
  statusLook,
} from '../../components/demo-kit';
import { KIT_SCREEN_NAMES, KIT_STATUS_NAMES, kitImport } from './kit-names';

/*
 * 「零件盒」兩頁：src/components/demo-kit 有哪些零件、長什麼樣、怎麼用。
 * 每一塊左上角是零件的名字（就是 import 的那個名字），旁邊一句「什麼時候用」。
 * 這兩頁只 import demo-kit，不 import 別份簡報的檔案。
 *
 * 每一頁最上面是一行完整的 import（名單在 kit-names.ts），右邊一鍵複製。
 *
 * 高度預算（一行導言之後可用 1824 × 785）：import 列 52 + 間距 20，剩 713。
 * 第 1 頁：2 列 × (713 − 24) / 2 ≈ 344；卡片內距 24、標頭 28、間距 16，內容區約 248。
 * 第 2 頁：3 欄 600 / 600 / 576，每一欄上面一行 28 的零件名，下面是零件本身。
 */

/* ── 共用：import 列、零件名稱 ─────────────────────────── */

/** 頁面最上面那一行：這一頁展示的零件的完整 import，複製的字跟畫面一字不差 */
function ImportLine({ names }: { names: readonly string[] }) {
  const code = kitImport(names);
  return (
    <div className="flex h-[52px] shrink-0 items-center gap-4 rounded-xl bg-code-bg pr-2 pl-5">
      <code className="min-w-0 flex-1 truncate font-mono text-[18px] text-code-text">{code}</code>
      <CopyButton text={code} what="import" size="sm" />
    </div>
  );
}

/** 卡片的標頭：零件名（等寬、主強調色）+ 一句什麼時候用 */
function KitCard({
  name,
  use,
  className = '',
  children,
}: {
  name: string;
  use: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={`elevate flex min-h-0 flex-col gap-4 rounded-2xl border-frame border-line bg-panel p-6 ${className}`}
    >
      <header className="flex h-7 shrink-0 items-center gap-3 whitespace-nowrap">
        <code className="font-mono text-[20px] font-bold text-acid">{name}</code>
        <span className="text-[18px] text-muted">{use}</span>
      </header>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </section>
  );
}

/** 第 2 頁每一塊上面那一行：零件名 + 用到的子零件 */
function Spec({ name, parts }: { name: string; parts?: string }) {
  return (
    <p className="flex h-7 shrink-0 items-center gap-2.5 font-mono text-[18px] whitespace-nowrap">
      <span className="font-bold text-acid">{name}</span>
      {parts && <span className="text-muted">{parts}</span>}
    </p>
  );
}

/* ════════════════════════════════════════════════════════
 * 第 1 頁：狀態與按鈕
 * ════════════════════════════════════════════════════════ */

const checks: { kind: StatusKind; text: string }[] = [
  { kind: 'ok', text: 'Email 格式不對時會擋下來' },
  { kind: 'no', text: '密碼錯了沒有任何提示' },
  { kind: 'ask', text: '要不要記住登入狀態？' },
  { kind: 'partly', text: '錯誤訊息只翻了一半' },
];

/** StatusMark 依序蓋下去的間隔 */
const STAMP_GAP = 140;

function StatusCard() {
  const [round, setRound] = useState(0);
  return (
    <KitCard
      name="StatusMark · Verdict"
      use="狀態一律是「符號 + 字 + 實心色」，不只靠顏色"
      className="col-span-2"
    >
      <div key={round} className="flex min-h-0 flex-1 flex-col justify-between">
        <ul className="grid grid-cols-2 gap-4">
          {checks.map((check, i) => (
            <li
              key={check.kind}
              className="flex h-[84px] items-center gap-4 rounded-xl bg-ink-soft px-5"
            >
              <StatusMark
                kind={check.kind}
                size={52}
                pop
                delay={i * STAMP_GAP}
              />
              <span className="flex min-w-0 flex-col gap-0.5">
                {/* 圓章旁的字從 statusLook 拿，跟 StatusMark 的 word 是同一個 */}
                <span className="text-[22px] leading-tight font-bold text-paper">
                  {statusLook[check.kind].word}
                </span>
                <span className="text-[19px] leading-snug text-muted">
                  {check.text}
                </span>
              </span>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between gap-6">
          <Verdict kind="no" delay={checks.length * STAMP_GAP + 120}>
            還不能合併：先修好密碼提示
          </Verdict>
          <ReplayButton onClick={() => setRound((r) => r + 1)} label="再蓋一次" />
        </div>
      </div>
    </KitCard>
  );
}

type Stage = 'plan' | 'build' | 'check';
type View = 'prompt' | 'reply';

const stages: PillOption<Stage>[] = [
  { id: 'plan', label: '規劃' },
  { id: 'build', label: '實作' },
  { id: 'check', label: '驗收' },
];

const views: PillOption<View>[] = [
  { id: 'prompt', label: '提示詞' },
  { id: 'reply', label: 'AI 回覆' },
];

const samples: Record<Stage, Record<View, string>> = {
  plan: {
    prompt: '先列出登入頁要做的三件事，先不要寫程式。',
    reply: '表單欄位、驗證規則、錯誤訊息，各一項。',
  },
  build: {
    prompt: '照剛才的三件事，修改 LoginForm.tsx。',
    reply: '改好 LoginForm.tsx，另外新增 validate.ts。',
  },
  check: {
    prompt: '跑一次 npm test，列出沒通過的項目。',
    reply: '12 項通過、1 項失敗：密碼長度少於 8 碼。',
  },
};

function SwitchCard() {
  const [stage, setStage] = useState<Stage>('build');
  const [view, setView] = useState<View>('prompt');
  const fromYou = view === 'prompt';
  return (
    <KitCard
      name="PillGroup · SegmentedSwitch"
      use="只能選一個的切換，按了真的會換"
      className="col-span-2"
    >
      <div className="flex min-h-0 flex-1 flex-col gap-5">
        <div className="flex shrink-0 items-center justify-between gap-6">
          <PillGroup
            label="開發階段"
            options={stages}
            value={stage}
            onChange={setStage}
          />
          <SegmentedSwitch
            label="檢視"
            options={views}
            value={view}
            onChange={setView}
          />
        </div>
        {/* 換內容時高度固定（撐滿剩下的空間），切換不會推動版面 */}
        <div
          aria-live="polite"
          className={`relative flex min-h-0 flex-1 items-center gap-6 rounded-xl border-l-[6px] bg-ink-soft px-8 ${
            fromYou ? 'border-l-acid' : 'border-l-teal'
          }`}
        >
          <Badge tone={fromYou ? 'acid' : 'teal'} size={56} fontSize={fromYou ? 22 : 20}>
            {fromYou ? '你' : 'AI'}
          </Badge>
          <p className="min-w-0 flex-1 text-[26px] leading-snug text-paper">
            <TailText text={samples[stage][view]} keep={['npm test']} />
          </p>
          <code className="absolute right-5 bottom-3 font-mono text-[16px] text-faint">
            value: {stage} · {view}
          </code>
        </div>
      </div>
    </KitCard>
  );
}

const badgeRow: { tone: BadgeTone; n: number }[] = [
  { tone: 'acid', n: 1 },
  { tone: 'teal', n: 2 },
  { tone: 'coral', n: 3 },
  { tone: 'violet', n: 4 },
];

const badgeSteps = ['讀檔', '改寫', '回報'];

/** 下排卡片的內容一律從標頭下方 24px 開始（KitCard 的 gap 16 + 這裡 8），四張卡對齊 */
const lowerBody = 'flex flex-1 flex-col justify-start pt-2';

function BadgeCard() {
  return (
    <KitCard name="Badge" use="號碼、小圓點">
      <div className={`${lowerBody} gap-6`}>
        <div className="flex items-center gap-3">
          {badgeRow.map((b) => (
            <Badge key={b.n} tone={b.tone} size={60}>
              {b.n}
            </Badge>
          ))}
        </div>
        <div className="flex items-end gap-6">
          {/* 小字寫什麼時候用；寫法（tone、lift）放在 title，滑過去看得到 */}
          {(
            [
              ['次要', 'tone="panel"', 'panel', '5', false],
              ['已完成', 'tone="highlight"', 'highlight', '✓', false],
              ['強調', 'lift', 'blue', '7', true],
            ] as const
          ).map(([use, code, tone, text, lift]) => (
            <span key={use} title={code} className="flex flex-col items-center gap-2">
              <Badge tone={tone} size={48} lift={lift}>
                {text}
              </Badge>
              <span className="text-[17px] text-muted">{use}</span>
            </span>
          ))}
        </div>
        {/* 實際用法：步驟前面的號碼 */}
        <ol className="flex items-center gap-2 text-[19px] font-semibold text-paper">
          {badgeSteps.map((step, i) => (
            <li key={step} className="flex items-center gap-2">
              {i > 0 && (
                <span className="text-faint" aria-hidden>
                  →
                </span>
              )}
              <Badge size={30} tone="acid" fontSize={16}>
                {i + 1}
              </Badge>
              {step}
            </li>
          ))}
        </ol>
      </div>
    </KitCard>
  );
}

const tagRows: {
  label: string;
  size?: 'sm';
  tags: { text: string; tone: TagTone; soft?: boolean }[];
}[] = [
  {
    label: 'solid',
    tags: [
      { text: '新增', tone: 'teal' },
      { text: '已修改', tone: 'amber' },
      { text: '刪除', tone: 'danger' },
    ],
  },
  {
    label: 'soft',
    tags: [
      { text: '前端', tone: 'blue', soft: true },
      { text: '後端', tone: 'violet', soft: true },
      { text: '資料', tone: 'teal', soft: true },
    ],
  },
  {
    label: '其他',
    tags: [
      { text: '示意', tone: 'panel' },
      { text: '草稿', tone: 'ink' },
      { text: '重點', tone: 'highlight' },
    ],
  },
  {
    label: 'sm',
    size: 'sm',
    tags: [
      { text: '必填', tone: 'acid' },
      { text: 'v2', tone: 'ink' },
      { text: 'Beta', tone: 'violet', soft: true },
    ],
  },
];

function TagCard() {
  return (
    <KitCard name="Tag" use="一個詞的標籤">
      <div className={`${lowerBody} gap-5`}>
        {tagRows.map((row) => (
          <div key={row.label} className="flex items-center gap-2.5">
            <span className="w-14 shrink-0 font-mono text-[16px] text-faint">
              {row.label}
            </span>
            {row.tags.map((tag) => (
              <Tag
                key={tag.text}
                tone={tag.tone}
                variant={tag.soft ? 'soft' : 'solid'}
                size={row.size}
              >
                {tag.text}
              </Tag>
            ))}
          </div>
        ))}
      </div>
    </KitCard>
  );
}

const copyPrompt = '先讀 README.md，再列出三個可以改進的地方。';
const copyCommand = 'npm run dev';

function CopyCard() {
  return (
    <KitCard name="CopyButton" use="按了真的會複製">
      <div className={`${lowerBody} gap-4`}>
        <div className="flex flex-col gap-3 rounded-xl bg-ink-soft p-4">
          <p className="text-[20px] leading-relaxed text-paper">
            <TailText text={copyPrompt} limit={14} />
          </p>
          <CopyButton text={copyPrompt} className="self-end" />
        </div>
        <div className="flex h-14 items-center gap-3 rounded-xl bg-code-bg pr-2 pl-4">
          <code className="min-w-0 flex-1 font-mono text-[19px] text-code-text">
            <span className="text-acid select-none">$ </span>
            {copyCommand}
          </code>
          <CopyButton text={copyCommand} what="指令" size="sm" />
        </div>
      </div>
    </KitCard>
  );
}

function FileCard() {
  return (
    <KitCard name="FileChip" use="提到檔案的時候">
      <div className={`${lowerBody} gap-2.5`}>
        <FileChip name="LoginForm.tsx" />
        <FileChip name="validate.ts" />
        <FileChip name="README.md" />
        <FileChip name="package.json" />
        <FileChip
          name=".env.local"
          note={
            <Tag tone="danger" size="sm">
              別上傳
            </Tag>
          }
        />
      </div>
    </KitCard>
  );
}

/** 第 1 頁：狀態與按鈕 */
export function KitStatusDemo() {
  return (
    <div className="flex size-full flex-col gap-5">
      <ImportLine names={KIT_STATUS_NAMES} />
      <div className="grid min-h-0 flex-1 grid-cols-4 grid-rows-2 gap-6">
        <StatusCard />
        <SwitchCard />
        <BadgeCard />
        <TagCard />
        <CopyCard />
        <FileCard />
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════
 * 第 2 頁：畫面零件
 * ════════════════════════════════════════════════════════ */

/** AI 先想 1.5 秒才回答；按了「允許」之後再想 1.2 秒 */
const ANSWER_BEATS = [1500];
const AFTER_BEATS = [1200];

function ChatAfter({ choice }: { choice: AskChoice }) {
  const beat = useBeat(AFTER_BEATS);
  if (choice === 'no') {
    return <AiBubble>好，我先不動檔案，等你決定再說。</AiBubble>;
  }
  return beat === 0 ? (
    <AiBubble typing />
  ) : (
    <AiBubble>
      <TailText text="改好了：Email 格式、密碼長度都會檢查，錯誤訊息是中文。" />
    </AiBubble>
  );
}

function ChatThread() {
  const beat = useBeat(ANSWER_BEATS);
  const [choice, setChoice] = useState<AskChoice | null>(null);
  return (
    <>
      <div className="flex flex-col gap-4">
        <UserBubble>
          <TailText text="幫登入頁加上表單驗證，錯誤訊息用繁體中文。" />
        </UserBubble>
        {beat === 0 ? (
          <AiBubble typing />
        ) : (
          <AiBubble>
            <TailText text="好，我會改 LoginForm.tsx，再新增一個 validate.ts。" />
          </AiBubble>
        )}
        {beat >= 1 && (
          <AskCard value={choice} onChoose={setChoice}>
            要修改 LoginForm.tsx 嗎？
          </AskCard>
        )}
        {choice && <ChatAfter key={choice} choice={choice} />}
      </div>
      {/* 假的輸入列：只是讓它看起來像對話 App */}
      <div
        className="mt-auto flex h-12 shrink-0 items-center gap-3 rounded-full bg-ink-soft pr-2 pl-5"
        aria-hidden
      >
        <span className="flex-1 text-[18px] text-faint">輸入訊息…</span>
        <span className="grid size-9 place-items-center rounded-full bg-acid text-[18px] font-bold text-on-accent">
          ↑
        </span>
      </div>
    </>
  );
}

function ChatBlock() {
  const [round, setRound] = useState(0);
  return (
    <div className="flex min-h-0 flex-col gap-3">
      <Spec name='AppWindow variant="browser"' parts="+ Chat" />
      <AppWindow
        variant="browser"
        url="agent.example.dev/chat"
        label="對話視窗"
        right={
          <ReplayButton
            size="sm"
            label="重來"
            onClick={() => setRound((r) => r + 1)}
          />
        }
        className="min-h-0 flex-1"
      >
        <ChatThread key={round} />
      </AppWindow>
    </div>
  );
}

const testCommand = 'npm test';
/** 指令打完之後，輸出一行一行出來 */
const OUTPUT_BEATS = [200, 600, 1000, 1400];

const outputLines: { kind: 'dim' | 'ok' | 'err'; text: string }[] = [
  { kind: 'dim', text: '> vitest run' },
  { kind: 'ok', text: '12 passed' },
  { kind: 'err', text: '1 failed：密碼長度少於 8 碼' },
];

function TermOutput() {
  const beat = useBeat(OUTPUT_BEATS);
  return (
    <>
      {outputLines.map((line, i) => (
        <TermLine key={line.text} kind={line.kind}>
          <span style={fadeStyle(beat > i, 0, 200)}>{line.text}</span>
        </TermLine>
      ))}
      <TermLine kind="cmd" caret={beat > outputLines.length} />
    </>
  );
}

function TermSession() {
  const { shown, done } = useTyping(testCommand, 110);
  return (
    <>
      <TermLine kind="cmd" caret={!done}>
        {shown}
      </TermLine>
      {done && <TermOutput />}
    </>
  );
}

function TerminalBlock() {
  const [round, setRound] = useState(0);
  return (
    <div className="flex shrink-0 flex-col gap-3">
      <Spec name='AppWindow variant="terminal"' parts="+ TermLine" />
      <AppWindow
        variant="terminal"
        title="~/login-app"
        label="終端機"
        right={
          <ReplayButton
            size="sm"
            label="重播"
            onClick={() => setRound((r) => r + 1)}
          />
        }
        className="h-[300px]"
      >
        <TermSession key={round} />
      </AppWindow>
    </div>
  );
}

const files: { name: string; state: FileState }[] = [
  { name: 'LoginForm.tsx', state: 'modified' },
  { name: 'validate.ts', state: 'new' },
  { name: 'README.md', state: 'reading' },
  { name: 'package.json', state: 'idle' },
];

function FilesBlock() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <Spec name="AppWindow" parts="+ FileTile" />
      <AppWindow
        title="login-app"
        right="4 個檔案"
        label="專案資料夾"
        footer="AI 讀了 1 個、改了 1 個、新增 1 個檔案"
        bodyClassName="items-center justify-center px-5"
        className="min-h-0 flex-1"
      >
        <div className="flex gap-2">
          {files.map((file) => (
            <FileTile key={file.name} name={file.name} state={file.state} />
          ))}
        </div>
      </AppWindow>
    </div>
  );
}

const loginPrompt: CorePrompt = {
  goal: '幫登入頁加上表單驗證',
  context: ['表單用 React Hook Form', '錯誤訊息用繁體中文'],
  result: ['Email 格式不對時顯示提示', 'npm test 全部通過'],
};

const followUp = '跑一次 npm test，\n把沒通過的項目整理成一張表。';

function PromptBlock() {
  return (
    <div className="flex min-h-0 flex-col gap-3">
      <Spec name="CorePromptCard" />
      <CorePromptCard prompt={loginPrompt} where="貼到 Agent" />
      <Spec name="PromptCard" parts="+ KeyResults" />
      <PromptCard text={followUp} label="追問" marks={[1]} />
      <div className="flex min-h-0 flex-1 flex-col justify-center rounded-2xl border-2 border-dashed border-line px-6">
        <KeyResults
          items={[
            { where: '表格', should: '一列一個沒通過的測試' },
            { where: '原因', should: '寫出是哪一行、為什麼' },
          ]}
        />
      </div>
    </div>
  );
}

/** 第 2 頁：畫面零件 */
export function KitScreenDemo() {
  return (
    <div className="flex size-full flex-col gap-5">
      <ImportLine names={KIT_SCREEN_NAMES} />
      <div className="grid min-h-0 flex-1 grid-cols-[600px_600px_1fr] gap-6">
        <ChatBlock />
        <div className="flex min-h-0 flex-col gap-5">
          <TerminalBlock />
          <FilesBlock />
        </div>
        <PromptBlock />
      </div>
    </div>
  );
}
