import { useState, type ReactNode } from 'react';
import {
  AiAvatar,
  Cursor,
  FileChip,
  FolderGlyph,
  Mover,
  Place,
  SceneFrame,
  SegmentedSwitch,
  SourceTag,
  Tag,
  TailText,
  TreeChildren,
  TreeRow,
  thinFrame,
  useStepper,
  useTyping,
  type Phase,
  type PillOption,
  type TagTone,
} from '../../components/demo-kit';

/*
 * ComposerWalkthrough：在輸入框用 @ 指定檔案、用 / 叫出指令，一步一步演出來。
 *
 * 用途：「打 @ 會跳出檔案清單」「打 / 會跳出指令」這種操作，用講的很抽象、
 * 現場示範又要切視窗。這個元件在一張固定座標的畫布上演四個階段：
 * 打出符號 → 清單跳出來 → 選好、接著打需求 → 送出、AI 讀檔回答。
 * 上面的切換鈕換「@ 指定檔案」或「/ 斜線指令」，階段膠囊可以點、↻ 重播。
 *
 * 容量：輸入方式 2～4 種（上面的切換鈕）；每一種的資料夾樹最多 9 列（資料夾也算一列，folderNote 一行），
 *   跳出來的清單最多 5 列；需求（request）約 30 字、回覆正文約 60 字或 3 項清單。目前的資料就是上限，實測過五套主題。
 *
 * 要改的常數：COMPOSER_MODES，畫面上其他固定的字（面板標題、輸入框提示、「Enter 選取」）在 TEXT。
 * 依賴：只 import demo-kit，不用同資料夾的其他檔案；整個檔案複製過去就能用。
 *
 * 資料怎麼改：每一種輸入方式有
 * 左邊的資料夾樹（tree）、跳出來的清單（menu）、輸入框裡打的字（typed、chip、request）、
 * 四個階段的名稱與字幕（phases）、AI 的回覆（reply）。
 * 回答裡提到 AI 改了別的檔，就寫進 touched，回答那一格左邊的樹會一起掛上標籤（跟 PermissionFlow 的「已修改」同一套）。
 *
 * 要注意：
 * - 座標都寫在 LAYOUT 裡（畫布 1740 × 600）。字超過上面的容量會超出泡泡或輸入框。
 * - 畫布是一張「圖」（role=img），裡面不放可以按的按鈕；互動都在上面的階段列。
 * - 系統設定「減少動態效果」時直接停在最後一格（送出、回答），不自動播。
 */

/* ── 資料 ─────────────────────────────────────────────── */

type ModeId = 'mention' | 'slash';

interface TreeItem {
  name: string;
  children?: TreeItem[];
}

interface ComposerMode {
  id: ModeId;
  /** 切換鈕上的字 */
  label: string;
  /** 左邊面板的標題與底下一句說明 */
  folder: string;
  folderNote: string;
  tree: TreeItem[];
  /** 這次選到的那一列（左邊樹裡的名字），選到之後與回答之後各掛一個標籤 */
  picked: string;
  pickedTag: [string, string];
  /** 回答之後，樹裡其他被 AI 動到的檔（例如改了樣式檔）：名字、標籤字、顏色 */
  touched?: { name: string; tag: string; tone: TagTone }[];
  /** 跳出來的清單：標題、每一列（file：檔名；command：指令 + 說明） */
  menuTitle: string;
  menuKind: 'file' | 'command';
  menu: { name: string; note?: string }[];
  /** 第 1、2 格清單停在第幾列（0 起算）；filter：第 2 格只剩那一列 */
  focus: [number, number];
  filter: boolean;
  /** 第 1、2 格輸入框裡的字 */
  typed: [string, string];
  /** 選好之後的那一顆標籤，與接著打的需求 */
  chip: string;
  request: string;
  phases: Phase[];
  reply: {
    badge: string;
    text: string;
    list?: string[];
    source?: string;
  };
}

const COMPOSER_MODES: ComposerMode[] = [
  {
    id: 'mention',
    label: '@ 指定檔案',
    folder: 'my-shop',
    folderNote: '@ 列出的，就是這個資料夾裡的檔案',
    tree: [
      {
        name: 'src',
        children: [
          { name: 'components', children: [{ name: 'Nav.tsx' }] },
          { name: 'pages', children: [{ name: 'Home.tsx' }] },
          { name: 'styles', children: [{ name: 'nav.css' }] },
        ],
      },
      { name: 'package.json' },
      { name: 'CLAUDE.md' },
    ],
    picked: 'Nav.tsx',
    pickedTag: ['指定', '讀過'],
    touched: [{ name: 'nav.css', tag: '已修改', tone: 'amber' }],
    menuTitle: 'my-shop 裡的檔案',
    menuKind: 'file',
    menu: [
      { name: 'src/components/Nav.tsx' },
      { name: 'src/pages/Home.tsx' },
      { name: 'src/styles/nav.css' },
      { name: 'package.json' },
      { name: 'CLAUDE.md' },
    ],
    focus: [0, 0],
    filter: true,
    typed: ['@', '@Nav'],
    chip: 'Nav.tsx',
    request: '這個導覽列在手機寬度會跑版，幫我修正，不要動到桌機版',
    phases: [
      { name: '輸入 @', caption: '在輸入框打 @，就會跳出這個專案裡的檔案。' },
      { name: '打幾個字', caption: '再打檔名的前幾個字，例如 Nav，清單只剩下要的那一個。' },
      { name: '選檔、打需求', caption: '按 Enter 選好，檔名變成一顆標籤，接著打你要它做什麼。' },
      { name: '送出、回答', caption: 'AI 先讀了你指定的檔案才回答，還標出是第幾行。' },
    ],
    reply: {
      badge: '讀了 Nav.tsx、nav.css',
      text: '第 42 行的 flex 容器沒有設定換行，手機寬度下選單被擠出畫面。我在 nav.css 加了一段只在窄螢幕生效的樣式，桌機版不受影響。',
      source: 'Nav.tsx:42',
    },
  },
  {
    id: 'slash',
    label: '/ 斜線指令',
    folder: 'my-shop',
    folderNote: '.claude/commands 裡一個檔就是一個指令',
    tree: [
      {
        name: '.claude',
        children: [
          {
            name: 'commands',
            children: [{ name: 'explain.md' }, { name: 'review.md' }, { name: 'test.md' }],
          },
        ],
      },
      { name: 'src', children: [{ name: 'auth' }] },
      { name: 'package.json' },
    ],
    picked: 'review.md',
    pickedTag: ['/review', '照這份做'],
    menuTitle: '這個專案的指令',
    menuKind: 'command',
    menu: [
      { name: '/explain', note: '用白話解釋一段程式碼' },
      { name: '/review', note: '照團隊規範檢查改動' },
      { name: '/test', note: '補測試、跑測試' },
    ],
    focus: [0, 1],
    filter: false,
    typed: ['/', '/'],
    chip: '/review',
    request: 'src/auth',
    phases: [
      { name: '輸入 /', caption: '在輸入框打 /，跳出這個專案可以用的指令。' },
      { name: '選指令', caption: '移到 /review 按 Enter。每個指令都是 .claude/commands 裡的一份檔案。' },
      { name: '補上範圍', caption: '指令後面補上要檢查的資料夾，這次只看 src/auth。' },
      { name: '送出、回答', caption: 'AI 照 review.md 寫好的步驟檢查，列出三個要注意的地方。' },
    ],
    reply: {
      badge: '照 review.md 檢查了 src/auth',
      text: '找到 3 個要注意的地方：',
      list: [
        'login.ts 第 18 行：密碼錯誤時，訊息會透露帳號存不存在',
        'token.ts：過期時間寫死在程式裡，建議改成設定值',
        '登出流程還沒有測試',
      ],
    },
  },
];

/** 畫布上固定的字 */
const TEXT = {
  /** 左邊面板標題列右邊的小字 */
  folderLabel: '專案資料夾',
  /** 對話視窗標題列：AI 的名字 */
  assistant: '專案助理',
  /** 送出之後輸入框裡的提示字 */
  placeholder: '輸入訊息…',
  /** 清單裡被選中那一列右邊的按鍵提示 */
  pickKey: 'Enter 選取',
};

/** 每一格停多久（毫秒）：第 3 格要等需求打完 */
const COMPOSER_HOLD = [1700, 1900, 3400];

/** 畫布座標（1740 × 600）。高度預算：階段列 48 + 畫布約 650 + 字幕 64 = 785 */
const LAYOUT = {
  width: 1740,
  height: 600,
  panel: { x: 0, y: 0, w: 420, h: 600 },
  chat: { x: 444, y: 0, w: 1296, h: 600 },
  composer: { x: 468, y: 496, w: 1248, h: 80 },
  /** 清單的底邊貼在輸入框上面 12px */
  menu: { x: 484, bottom: 484, w: 660, h: 330 },
  user: { x: 816, y: 76, w: 900, h: 64 },
  reply: { x: 468, y: 164, w: 1248, h: 300 },
  /** 輸入框裡那顆標籤的位置（輸入框左內距 20、垂直置中） */
  chip: { x: 488, y: 518, w: 200, h: 36 },
};

const MODE_OPTIONS: PillOption<ModeId>[] = COMPOSER_MODES.map((m) => ({
  id: m.id,
  label: m.label,
}));

/* ── 小零件 ───────────────────────────────────────────── */

/** 輸入框裡的直線游標 */
function InputCaret() {
  return (
    <span
      className="caret-blink ml-0.5 inline-block h-[1.1em] w-[3px] translate-y-[0.2em] rounded-full bg-acid"
      aria-hidden
    />
  );
}

/** 選好的那一顆標籤：檔案用 FileChip，指令用實心膠囊 */
function PickedChip({ mode }: { mode: ComposerMode }) {
  return mode.menuKind === 'file' ? (
    <FileChip name={mode.chip} size="sm" />
  ) : (
    <span
      className={`inline-flex h-9 shrink-0 items-center rounded-xl bg-panel px-3 font-mono text-[19px] font-bold whitespace-nowrap text-violet ${thinFrame} border-line`}
    >
      {mode.chip}
    </span>
  );
}

/** 選好之後接著打需求（掛上去才開始打） */
function TypedRequest({ text }: { text: string }) {
  const { shown, done } = useTyping(text, 55);
  return (
    <span className="min-w-0 truncate">
      {shown}
      {!done && <InputCaret />}
    </span>
  );
}

/** 樹上一列的樣子：要不要亮起來、右邊掛什麼標籤 */
interface RowLook {
  active: boolean;
  pill?: ReactNode;
}

/** 資料夾樹：回傳一列一列（TreeChildren 要拿到「每一個子項」才畫得出連線） */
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
        folder={!item.name.includes('.')}
        active={row.active}
        pill={row.pill}
      />
    );
  });
}

/** 跳出來的清單（檔案或指令），底邊貼著輸入框 */
function MenuBox({ mode, frame }: { mode: ComposerMode; frame: number }) {
  const at = frame >= 1 ? mode.focus[1] : mode.focus[0];
  const rows = mode.filter && frame >= 1 ? [at] : mode.menu.map((_, i) => i);
  return (
    <div
      className={`elevate absolute inset-x-0 bottom-0 flex flex-col gap-1 rounded-2xl bg-panel p-3 ${thinFrame} border-line`}
    >
      <p className="px-3 pt-1 pb-1.5 text-[18px] font-bold text-muted">{mode.menuTitle}</p>
      {rows.map((i) => {
        const row = mode.menu[i];
        const on = i === at;
        return (
          <div
            key={row.name}
            className={`flex h-14 items-center gap-4 rounded-xl px-3 ${
              on ? 'bg-highlight shadow-[inset_6px_0_0_0_var(--color-acid)]' : ''
            }`}
          >
            {mode.menuKind === 'file' ? (
              <FileChip name={row.name} size="sm" />
            ) : (
              <>
                <span className="w-[120px] shrink-0 pl-2 font-mono text-[21px] font-bold text-paper">
                  {row.name}
                </span>
                <span className="text-[19px] text-muted">{row.note}</span>
              </>
            )}
            {on && (
              <span className="ml-auto inline-flex h-8 shrink-0 items-center rounded-lg bg-panel px-2.5 text-[17px] font-bold text-paper">
                {TEXT.pickKey}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ── 畫布 ─────────────────────────────────────────────── */

function ComposerCanvas({ mode, frame }: { mode: ComposerMode; frame: number }) {
  const L = LAYOUT;
  const sent = frame >= 3;
  const menuOpen = frame <= 1;
  const pickedTag: { text: string; tone: TagTone } | null =
    frame >= 3
      ? { text: mode.pickedTag[1], tone: 'teal' }
      : frame >= 1
        ? { text: mode.pickedTag[0], tone: 'acid' }
        : null;

  // 游標：第 2 格指在清單裡被選的那一列，其他時候藏起來
  const focusRow = mode.filter ? 0 : mode.focus[1];
  const shownRows = mode.filter ? 1 : mode.menu.length;
  const rowY = L.menu.bottom - 12 - (shownRows - focusRow) * 60 + 30;
  const cursorPose = { x: L.menu.x + 440, y: rowY, o: frame === 1 ? 1 : 0 };

  return (
    <>
      {/* 左：專案資料夾 */}
      <Place x={L.panel.x} y={L.panel.y} w={L.panel.w} h={L.panel.h}>
        <div className="flex size-full flex-col rounded-2xl border-frame border-line bg-panel">
          <div className="flex h-[52px] shrink-0 items-center gap-2.5 border-b-[length:var(--frame-width,1px)] border-line px-4">
            <FolderGlyph size={28} />
            <span className="font-mono text-[20px] font-bold text-paper">{mode.folder}</span>
            <span className="ml-auto text-[17px] text-muted">{TEXT.folderLabel}</span>
          </div>
          <div className="flex min-h-0 flex-1 flex-col px-3 py-3">
            {treeRows(mode.tree, (name) => {
              if (name === mode.picked && pickedTag) {
                return {
                  active: true,
                  pill: (
                    <Tag tone={pickedTag.tone} size="sm" className="ml-auto">
                      {pickedTag.text}
                    </Tag>
                  ),
                };
              }
              const touched = sent ? mode.touched?.find((t) => t.name === name) : undefined;
              return touched
                ? {
                    active: false,
                    pill: (
                      <Tag tone={touched.tone} size="sm" className="animate-bounce-in ml-auto">
                        {touched.tag}
                      </Tag>
                    ),
                  }
                : { active: false };
            })}
          </div>
          <p className="shrink-0 border-t-[length:var(--frame-width,1px)] border-line-soft px-4 py-3 text-[18px] leading-snug text-muted">
            {mode.folderNote}
          </p>
        </div>
      </Place>

      {/* 右：對話視窗 */}
      <Place x={L.chat.x} y={L.chat.y} w={L.chat.w} h={L.chat.h}>
        <div className="flex size-full flex-col rounded-2xl border-frame border-line bg-panel">
          <div className="flex h-[52px] shrink-0 items-center gap-2.5 rounded-t-2xl border-b-[length:var(--frame-width,1px)] border-line bg-panel-lift px-4">
            <AiAvatar size={30} variant="mono" />
            <span className="text-[18px] font-semibold text-paper">{TEXT.assistant}</span>
            <Tag tone="ink" size="sm" className="ml-auto font-mono">
              ~/{mode.folder}
            </Tag>
          </div>
        </div>
      </Place>

      {/* 輸入框 */}
      <Place x={L.composer.x} y={L.composer.y} w={L.composer.w} h={L.composer.h} layer={2}>
        <div
          className={`flex size-full items-center gap-3 rounded-2xl bg-panel pr-3 pl-5 text-[22px] text-paper ${thinFrame} ${
            sent ? 'border-line' : 'border-acid ring-2 ring-acid/40'
          }`}
        >
          <span className="flex min-w-0 flex-1 items-center gap-3">
            {frame <= 1 && (
              <span className="font-mono">
                {mode.typed[frame]}
                <InputCaret />
              </span>
            )}
            {frame === 2 && (
              <>
                {/* 標籤本身由下面的 Mover 畫，這裡只留同寬的位子 */}
                <span className="invisible" aria-hidden>
                  <PickedChip mode={mode} />
                </span>
                <TypedRequest text={mode.request} />
              </>
            )}
            {sent && <span className="text-muted">{TEXT.placeholder}</span>}
          </span>
          <span
            className={`grid size-12 shrink-0 place-items-center rounded-full bg-acid text-[24px] font-bold text-on-accent ${thinFrame} border-line`}
            aria-hidden
          >
            ↑
          </span>
        </div>
      </Place>

      {/* 跳出來的清單 */}
      <Mover
        pose={{
          x: L.menu.x,
          y: L.menu.bottom - L.menu.h,
          o: menuOpen ? 1 : 0,
          s: menuOpen ? 1 : 0.98,
        }}
        w={L.menu.w}
        h={L.menu.h}
        ms={360}
        fade="even"
        layer={4}
      >
        <MenuBox mode={mode} frame={Math.min(frame, 1)} />
      </Mover>

      {/* 游標 */}
      <Mover pose={cursorPose} w={36} h={36} ms={500} fade="even" layer={6}>
        <Cursor size={36} pressed={frame === 1} />
      </Mover>

      {/* 選好的標籤：先在輸入框裡，送出時飛向 AI（讀檔） */}
      <Mover
        pose={
          sent
            ? { x: L.reply.x + 90, y: L.reply.y + 20, s: 0.9, o: 0 }
            : { x: L.chip.x, y: L.chip.y, o: frame === 2 ? 1 : 0 }
        }
        w={L.chip.w}
        h={L.chip.h}
        ms={sent ? 900 : 300}
        fade={sent ? 'late' : 'even'}
        layer={5}
      >
        <PickedChip mode={mode} />
      </Mover>

      {/* 送出之後：你的訊息 */}
      <Mover
        pose={{ x: L.user.x, y: sent ? L.user.y : L.composer.y, o: sent ? 1 : 0 }}
        w={L.user.w}
        h={L.user.h}
        ms={600}
        fade="even"
        layer={3}
      >
        <div className="flex size-full items-center justify-end">
          <p
            className={`flex items-center gap-3 rounded-3xl rounded-br-md bg-acid py-2 pr-5 pl-2 text-[22px] whitespace-nowrap text-on-accent ${thinFrame} border-line`}
          >
            <PickedChip mode={mode} />
            {mode.request}
          </p>
        </div>
      </Mover>

      {/* AI 的回答 */}
      <Mover
        pose={{ x: L.reply.x, y: sent ? L.reply.y : L.reply.y + 24, o: sent ? 1 : 0 }}
        w={L.reply.w}
        h={L.reply.h}
        delay={sent ? 700 : 0}
        ms={500}
        fade="even"
        layer={3}
      >
        <div className="flex size-full items-start gap-3">
          <AiAvatar size={52} />
          <div
            className={`flex max-w-[1100px] min-w-0 flex-col gap-2.5 rounded-3xl rounded-tl-md bg-panel-lift px-6 py-4 text-[22px] leading-relaxed text-paper ${thinFrame} border-line`}
          >
            <Tag tone="teal" className="self-start">
              ✓ {mode.reply.badge}
            </Tag>
            <p>
              <TailText text={mode.reply.text} />
              {mode.reply.source && <SourceTag>{mode.reply.source}</SourceTag>}
            </p>
            {mode.reply.list && (
              <ol className="flex flex-col gap-1">
                {mode.reply.list.map((item, i) => (
                  <li key={item} className="flex gap-3">
                    <span className="w-6 shrink-0 font-display font-bold text-acid">
                      {i + 1}.
                    </span>
                    {item}
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </Mover>
    </>
  );
}

/* ── 元件 ─────────────────────────────────────────────── */

export function ComposerWalkthrough() {
  const [modeId, setModeId] = useState<ModeId>(COMPOSER_MODES[0].id);
  const mode = COMPOSER_MODES.find((m) => m.id === modeId) ?? COMPOSER_MODES[0];
  const s = useStepper(mode.phases.length - 1, COMPOSER_HOLD);

  const pick = (id: ModeId) => {
    setModeId(id);
    s.replay();
  };

  return (
    <div className="size-full">
      <SceneFrame
        phases={mode.phases}
        phase={s.frame}
        run={s.run}
        onGo={s.go}
        onReplay={s.replay}
        width={LAYOUT.width}
        height={LAYOUT.height}
        label={mode.label}
        lead={
          <SegmentedSwitch
            label="輸入方式"
            options={MODE_OPTIONS}
            value={modeId}
            onChange={pick}
            className="mr-4"
          />
        }
      >
        <ComposerCanvas mode={mode} frame={s.frame} />
      </SceneFrame>
    </div>
  );
}
