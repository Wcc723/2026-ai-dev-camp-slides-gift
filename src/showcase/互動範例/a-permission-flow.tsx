import { useEffect, useState, type ReactNode } from 'react';
import {
  AiBubble,
  AiAvatar,
  AppWindow,
  AskCard,
  FolderGlyph,
  SectionLabel,
  StatusMark,
  Tag,
  TailText,
  TreeChildren,
  TreeRow,
  UserBubble,
  pillClass,
  prefersReducedMotion,
  type AskChoice,
  type TagTone,
} from '../../components/demo-kit';

/*
 * PermissionFlow：Agent 讀你的專案，改檔之前先停下來問你。
 *
 * 用途：學員第一次讓 Agent 動自己的專案，最擔心「它會不會亂改」。
 * 左邊是專案的檔案樹、中間是跟 Agent 的對話、右邊是三種權限模式。按對話正中央的「＋ 選擇專案資料夾」之後：
 * Agent 一個檔一個檔讀（左邊跟著亮）→ 依權限模式不同：
 * - 每次都先問：跳出確認卡，按「允許」才新增、修改檔案；按「先不要」什麼都不動
 * - 自動接受編輯：不問，直接改好
 * - 只規劃不動手：列出計畫，一個檔都不改
 * 左邊的檔案樹會標出「讀過／新增／已修改」，學員一眼看得到 Agent 到底碰了什麼。
 * 右下角的結論跟著模式換：每一種模式各自的取捨，不會出現「結論說先問你、畫面卻寫沒有問你」。
 *
 * 容量：檔案樹最多 12 列（資料夾也算一列，含 Agent 新增的那一個檔；目前的資料就是上限）；讀檔 2～5 個；
 *   回覆約 2 行（約 40 字）、計畫清單 3 項；權限模式固定三種（ask／auto／plan 各有自己的流程，只能改字）。
 *   實測過五套主題。
 *
 * 要改的常數：PERMISSION_FOLDER、PERMISSION_TREE、PERMISSION_TASK、PERMISSION_MODES（takeaway 是那個模式的一句結論）、
 *   FILE_TAGS（檔案樹上四種標籤的字與右欄圖例），畫面上其他固定的字在 TEXT。
 * 依賴：只 import demo-kit，不用同資料夾的其他檔案；整個檔案複製過去就能用。
 *
 * 讀檔順序（task.read）、新檔（task.created）、改過的檔（task.modified）都要是樹裡真的有的名字。
 * 右欄的模式卡要點一下才會換（畫面上不寫「點一下換」，講者自己知道就好）。
 *
 * 要注意：
 * - 系統設定「減少動態效果」時，按下去直接跳到讀完的那一刻（不一個一個讀）。
 */

/* ── 資料 ─────────────────────────────────────────────── */

interface TreeItem {
  name: string;
  children?: TreeItem[];
}

const PERMISSION_FOLDER = 'my-shop';

const PERMISSION_TREE: TreeItem[] = [
  {
    name: 'src',
    children: [
      {
        name: 'pages',
        children: [
          { name: 'Order.tsx' },
          { name: 'Cart.tsx' },
          { name: 'Profile.tsx' },
          { name: 'Home.tsx' },
        ],
      },
      { name: 'utils', children: [{ name: 'price.ts' }] },
      { name: 'App.tsx' },
    ],
  },
  { name: 'package.json' },
  { name: 'README.md' },
];

const PERMISSION_TASK = {
  request: '訂單頁和購物車頁的日期格式不一樣，幫我抽成一個共用函式',
  /** 依序讀的檔（名字 + 顯示用的路徑） */
  read: [
    { name: 'Order.tsx', path: 'src/pages/Order.tsx' },
    { name: 'Cart.tsx', path: 'src/pages/Cart.tsx' },
    { name: 'Profile.tsx', path: 'src/pages/Profile.tsx' },
    { name: 'price.ts', path: 'src/utils/price.ts' },
  ],
  /** 要新增的檔：放在哪個資料夾、叫什麼 */
  created: { folder: 'utils', name: 'formatDate.ts' },
  modified: ['Order.tsx', 'Cart.tsx', 'Profile.tsx'],
  ask: '要新增 src/utils/formatDate.ts，並修改 3 個檔案嗎？',
  replies: {
    yes: '改好了：新增 formatDate.ts，訂單、購物車、個人頁都改用它。',
    no: '好，沒有改任何檔案。想換個做法再跟我說。',
    auto: '直接改好了：新增 formatDate.ts，三頁都改用它。',
    planIntro: '這是我的計畫，還沒動任何檔案：',
    plan: [
      '新增 src/utils/formatDate.ts',
      '訂單頁、購物車頁改用同一個函式',
      '個人頁的生日欄位也一起換',
    ],
  },
};

type ModeId = 'ask' | 'auto' | 'plan';

const PERMISSION_MODES: { id: ModeId; name: string; note: string; takeaway: string }[] = [
  {
    id: 'ask',
    name: '每次都先問',
    note: '改檔、跑指令之前，都停下來等你按允許',
    takeaway: '改檔前先問你，是你在掌握專案，不是 AI。',
  },
  {
    id: 'auto',
    name: '自動接受編輯',
    note: '改檔不再問你，跑指令還是會問',
    takeaway: '改檔不再問：省時間，但要自己看 diff。',
  },
  {
    id: 'plan',
    name: '只規劃不動手',
    note: '只讀檔、列出計畫，一個檔都不改',
    takeaway: '先看計畫再決定，一個檔都不會動。',
  },
];

type FileTagId = 'reading' | 'read' | 'created' | 'modified';

/** 檔案樹上的四種標籤：字、顏色、右欄圖例的說明（圖例照這個順序列） */
const FILE_TAGS: Record<FileTagId, { text: string; tone: TagTone; note: string }> = {
  reading: { text: '讀取中', tone: 'blue', note: 'Agent 正在讀這個檔' },
  read: { text: '讀過', tone: 'ink', note: '只看過，沒有改' },
  created: { text: '新增', tone: 'teal', note: 'Agent 建立的新檔' },
  modified: { text: '已修改', tone: 'amber', note: '內容被改過' },
};

/** 畫面上固定的字。帶參數的是小函式：只改反引號裡的字，${…} 照抄 */
const TEXT = {
  /** 左邊視窗：標題列右邊的檔案數、樹上方的一行 */
  fileCount: (n: number) => `${n} 個檔案`,
  linked: 'Agent 可以讀寫這個資料夾',
  unlinked: 'Agent 還碰不到這個資料夾',
  /** 中間視窗：標題、還沒開始時的提示與按鈕 */
  agentName: 'Agent',
  pickLines: ['先選一個資料夾。', 'Agent 只碰你選的這一個。'],
  pickButton: '＋ 選擇專案資料夾',
  reading: '正在讀',
  readDone: (n: number) => `讀了 ${n} 個檔案`,
  askIntro: '讀完了，我打算這樣改：',
  autoTag: '沒有問你',
  /** 中間視窗底部 */
  noFolder: '還沒選資料夾',
  modeLine: (name: string) => `權限：${name}`,
  restart: '↻ 重來',
  /** 右欄 */
  modesTitle: '權限模式',
  current: '使用中',
  legendTitle: '左邊檔案樹的標籤',
};

/** 讀一個檔停多久（毫秒） */
const READ_MS = 520;

/* ── 狀態 ─────────────────────────────────────────────── */

/** idle 還沒選資料夾 → reading 一個一個讀 → decide 等你按允許 → done 結束 */
type Stage = 'idle' | 'reading' | 'decide' | 'done';

interface Flow {
  stage: Stage;
  readAt: number;
  choice: AskChoice | null;
}

const IDLE: Flow = { stage: 'idle', readAt: 0, choice: null };

/** 讀完之後：每次都先問 → 等你決定；其他模式直接結束 */
function afterReading(mode: ModeId): Flow {
  return {
    stage: mode === 'ask' ? 'decide' : 'done',
    readAt: PERMISSION_TASK.read.length,
    choice: null,
  };
}

/* ── 檔案樹 ───────────────────────────────────────────── */

interface RowLook {
  active: boolean;
  tag?: { text: string; tone: TagTone };
  fresh?: boolean;
}

function treeRows(items: TreeItem[], look: (name: string) => RowLook): ReactNode[] {
  return items.map((item) => {
    if (item.children) {
      return (
        <div key={item.name}>
          <TreeRow folder name={item.name} />
          <TreeChildren>{treeRows(item.children, look)}</TreeChildren>
        </div>
      );
    }
    const row = look(item.name);
    return (
      <TreeRow
        key={item.name}
        name={item.name}
        active={row.active}
        className={row.fresh ? 'slide-enter' : ''}
        pill={
          row.tag && (
            <Tag tone={row.tag.tone} size="sm" className="ml-auto">
              {row.tag.text}
            </Tag>
          )
        }
      />
    );
  });
}

/** 把新檔插進它的資料夾（排在最前面） */
function withCreated(items: TreeItem[], folder: string, name: string): TreeItem[] {
  return items.map((item) =>
    item.children
      ? {
          ...item,
          children:
            item.name === folder
              ? [{ name }, ...item.children]
              : withCreated(item.children, folder, name),
        }
      : item,
  );
}

function countFiles(items: TreeItem[]): number {
  return items.reduce((sum, item) => sum + (item.children ? countFiles(item.children) : 1), 0);
}

/* ── 元件 ─────────────────────────────────────────────── */

export function PermissionFlow() {
  const [mode, setMode] = useState<ModeId>('ask');
  const [flow, setFlow] = useState<Flow>(IDLE);
  const { stage, readAt, choice } = flow;
  const task = PERMISSION_TASK;
  const lastRead = task.read.length - 1;

  // 一個檔一個檔讀；讀完依模式決定下一步
  useEffect(() => {
    if (stage !== 'reading') return;
    const timer = window.setTimeout(() => {
      setFlow((f) => (f.readAt >= lastRead ? afterReading(mode) : { ...f, readAt: f.readAt + 1 }));
    }, READ_MS);
    return () => window.clearTimeout(timer);
  }, [stage, readAt, lastRead, mode]);

  const start = () =>
    setFlow(prefersReducedMotion() ? afterReading(mode) : { stage: 'reading', readAt: 0, choice: null });
  const pickMode = (id: ModeId) => {
    setMode(id);
    setFlow(IDLE);
  };

  const linked = stage !== 'idle';
  const readDone = stage === 'decide' || stage === 'done';
  const changed = stage === 'done' && (mode === 'auto' || (mode === 'ask' && choice === 'yes'));
  const tree = changed
    ? withCreated(PERMISSION_TREE, task.created.folder, task.created.name)
    : PERMISSION_TREE;
  const readNames = task.read.map((r) => r.name);

  const look = (name: string): RowLook => {
    if (stage === 'reading' && name === task.read[readAt]?.name) {
      return { active: true, tag: FILE_TAGS.reading };
    }
    if (changed && name === task.created.name) {
      return { active: false, tag: FILE_TAGS.created, fresh: true };
    }
    if (changed && task.modified.includes(name)) {
      return { active: false, tag: FILE_TAGS.modified };
    }
    if (readDone && readNames.includes(name)) {
      return { active: false, tag: FILE_TAGS.read };
    }
    return { active: false };
  };

  const modeInfo = PERMISSION_MODES.find((m) => m.id === mode) ?? PERMISSION_MODES[0];
  const modeName = modeInfo.name;

  return (
    <div className="grid size-full grid-cols-[480px_minmax(0,1fr)_350px] gap-6">
      {/* 左：專案資料夾 */}
      <AppWindow
        label="專案資料夾"
        title={
          <>
            <FolderGlyph size={26} />
            <span className="font-mono">{PERMISSION_FOLDER}</span>
          </>
        }
        right={TEXT.fileCount(countFiles(tree))}
        bodyClassName="flex min-h-0 flex-1 flex-col gap-3 px-4 py-4"
        footer={
          <span className="font-mono text-[18px] text-muted">~/projects/{PERMISSION_FOLDER}</span>
        }
      >
        <span className="flex h-[30px] shrink-0 items-center px-2">
          {linked ? (
            <Tag tone="teal" variant="soft" className="slide-enter">
              {TEXT.linked}
            </Tag>
          ) : (
            <span className="text-[18px] text-muted">{TEXT.unlinked}</span>
          )}
        </span>
        <div className="flex min-h-0 flex-col">{treeRows(tree, look)}</div>
      </AppWindow>

      {/* 中：跟 Agent 的對話 */}
      <AppWindow
        label="跟 Agent 的對話"
        title={
          <>
            <AiAvatar size={30} variant="mono" />
            {TEXT.agentName}
          </>
        }
        right={<Tag tone="panel">{modeName}</Tag>}
        bodyClassName="flex min-h-0 flex-1 flex-col gap-4 px-6 py-5"
        footer={
          <div className="flex h-11 items-center gap-3">
            {linked ? (
              <Tag tone="ink" className="font-mono">
                ＠ {PERMISSION_FOLDER}
              </Tag>
            ) : (
              <span className="text-[18px] text-muted">{TEXT.noFolder}</span>
            )}
            <span className="text-[18px] text-muted">{TEXT.modeLine(modeName)}</span>
            {stage === 'done' && (
              <button
                type="button"
                onClick={() => setFlow(IDLE)}
                className={`${pillClass(false, 'sm')} ml-auto`}
              >
                {TEXT.restart}
              </button>
            )}
          </div>
        }
      >
        {!linked ? (
          // 還沒選資料夾：要按的按鈕就放在提示文字正下方，講師不用去角落找
          <div className="m-auto flex flex-col items-center gap-6">
            <p className="text-center text-[22px] leading-relaxed text-muted">
              {TEXT.pickLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
            <button type="button" onClick={start} className={pillClass(true, 'lg')}>
              {TEXT.pickButton}
            </button>
          </div>
        ) : (
          <>
            <UserBubble className="slide-enter">
              <TailText text={task.request} />
            </UserBubble>

            {/* 讀檔的那一行：位子固定，讀完換成摘要 */}
            <p
              className="flex h-10 shrink-0 items-center gap-3 pl-1 text-[20px] text-paper"
              aria-live="polite"
            >
              {readDone ? (
                <>
                  <StatusMark kind="ok" size={30} />
                  {TEXT.readDone(task.read.length)}
                </>
              ) : (
                <>
                  <span className="inline-flex h-8 items-center rounded-full bg-ink-soft px-3 text-[17px] font-bold text-paper">
                    {TEXT.reading}
                  </span>
                  <span className="font-mono text-[19px]">{task.read[readAt]?.path}</span>
                </>
              )}
            </p>

            {readDone && mode === 'ask' && (
              <AiBubble className="slide-enter">
                <p className="mb-3">{TEXT.askIntro}</p>
                <AskCard value={choice} onChoose={(c) => setFlow({ stage: 'done', readAt, choice: c })}>
                  {task.ask}
                </AskCard>
              </AiBubble>
            )}
            {readDone && mode === 'ask' && choice && (
              <AiBubble key={choice} className="slide-enter">
                {choice === 'yes' ? task.replies.yes : task.replies.no}
              </AiBubble>
            )}
            {readDone && mode === 'auto' && (
              <AiBubble className="slide-enter">
                <Tag tone="amber" size="sm" className="mb-2">
                  {TEXT.autoTag}
                </Tag>
                <p>{task.replies.auto}</p>
              </AiBubble>
            )}
            {readDone && mode === 'plan' && (
              <AiBubble className="slide-enter">
                <p>{task.replies.planIntro}</p>
                <ol className="mt-1 flex flex-col gap-1">
                  {task.replies.plan.map((step, i) => (
                    <li key={step} className="flex gap-3">
                      <span className="w-6 shrink-0 font-display font-bold text-acid">{i + 1}.</span>
                      {step}
                    </li>
                  ))}
                </ol>
              </AiBubble>
            )}
          </>
        )}
      </AppWindow>

      {/* 右：權限模式 */}
      <aside className="flex min-h-0 flex-col gap-3" aria-label="權限模式">
        <SectionLabel>{TEXT.modesTitle}</SectionLabel>
        <div role="group" aria-label="權限模式" className="flex flex-col gap-3">
          {PERMISSION_MODES.map((item) => {
            const on = item.id === mode;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={on}
                onClick={() => pickMode(item.id)}
                className={`relative rounded-2xl border-frame border-line py-4 pr-5 pl-7 text-left transition-colors duration-150 ${
                  on ? 'bg-panel-lift' : 'bg-panel hover:bg-panel-lift'
                }`}
              >
                <span
                  className={`absolute top-3.5 bottom-3.5 left-2 w-1.5 rounded-full bg-acid ${on ? '' : 'invisible'}`}
                  aria-hidden
                />
                <span className="flex items-center gap-2 text-[23px] leading-snug font-bold text-paper">
                  {item.name}
                  {on && (
                    <Tag tone="acid" size="sm" className="ml-auto">
                      {TEXT.current}
                    </Tag>
                  )}
                </span>
                <span className="mt-1 block text-[19px] leading-snug text-muted">
                  <TailText text={item.note} />
                </span>
              </button>
            );
          })}
        </div>

        <SectionLabel className="mt-3">{TEXT.legendTitle}</SectionLabel>
        <ul className="flex flex-col gap-2.5 rounded-2xl border-frame border-line bg-panel px-5 py-4">
          {Object.values(FILE_TAGS).map((row) => (
            <li key={row.text} className="flex items-center gap-3 text-[19px] text-paper">
              <span className="flex w-[78px] shrink-0">
                <Tag tone={row.tone} size="sm">
                  {row.text}
                </Tag>
              </span>
              {row.note}
            </li>
          ))}
        </ul>
        <p
          key={mode}
          aria-live="polite"
          className="slide-enter mt-auto rounded-2xl bg-highlight px-5 py-4 text-[22px] leading-snug font-bold text-paper"
        >
          <TailText text={modeInfo.takeaway} limit={14} />
        </p>
      </aside>
    </div>
  );
}
