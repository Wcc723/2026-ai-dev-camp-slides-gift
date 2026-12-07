import { Fragment, useState } from 'react';
import {
  EnterMover,
  FileChip,
  fadeStyle,
  ReplayButton,
  SectionLabel,
  Tag,
  TailText,
  pillClass,
  thinFrame,
  tintBg,
  toneBorder,
  type Pose,
  type Tone,
} from '../../components/demo-kit';

/*
 * ContextBudgetGrid：AI 的工作記憶（上下文視窗）有上限，自己按按鈕把格子塞滿。
 *
 * 用途：「上下文會被擠掉」講了大家點頭，但不知道是怎麼被擠掉的。這裡把工作記憶畫成
 * 8 × 5 = 40 格：一開始的專案規則是 ★，每傳一則訊息、讀一個檔案、跑一次測試都會佔格子；
 * 塞滿之後整排往前推，最早的（包括 ★）被擠到左邊的「被擠出去」。上面的臉會從輕鬆變成快爆炸。
 * 修正：「把規則寫進記憶檔」讓 ★ 搬進左上的記憶檔，不再被擠掉；/clear 清空對話時，
 * 沒寫進記憶檔的規則會一起消失，寫進去的還在：新對話一開始，記憶檔的 ★ 會複製一份
 * 落進格子的第 1 格（記憶檔也要佔上下文，只是每次都會重新讀進來），已用 1 格。
 *
 * 容量：格子固定 8 × 5 = 40 格；格子種類 4 種（右邊圖例兩欄 × 兩列）、放東西的按鈕 3 顆（一排）、
 *   START 建議 10～20 格。說明段約 50 字、RULE 約 30 個字元（一行）。目前的資料就是上限，實測過五套主題。
 *
 * 要改的常數：KINDS、ADDS、START、RULE、MEMORY_FILE，畫面上其他固定的字（臉旁的泡泡、標題、說明、按鈕）在 TEXT。
 * 依賴：只 import demo-kit，不用同資料夾的其他檔案；整個檔案複製過去就能用。
 *
 * 資料怎麼改：
 * - KINDS：格子的種類，每一種有一個字（字本身就是意思，不只靠顏色）、說明與顏色。
 * - ADDS：右邊的按鈕，一按放進幾格。
 * - START：一開始已經在記憶裡的格子（第一格建議是 ★）。
 * - RULE：★ 代表的專案規則；MEMORY_FILE：記憶檔的檔名。
 *
 * 要注意：
 * - 格子永遠掛著、只換位置：放進來是從右邊飛進來，被擠出去是移到左邊的格子，清空是往下掉並淡出。
 * - 被擠出去的格子只排得下 6 格（最早的 6 格），更多的會在同一格淡掉，數字照實算。
 * - 從記憶檔讀進來的 ★（copy）固定在第 1 格、不會被擠出去；取消「寫進記憶檔」時它跟著淡掉。
 * - 格數是示意，不是真實的 token 數；畫面右下角有寫，別拿掉。
 * - 減少動態效果時格子直接到位，沒有飛行。
 */

/* ── 資料 ─────────────────────────────────────────────── */

type Kind = 'key' | 'msg' | 'file' | 'test';

const KINDS: Record<Kind, { glyph: string; label: string; tone: Tone | 'highlight' }> = {
  key: { glyph: '★', label: '專案規則', tone: 'highlight' },
  msg: { glyph: '訊', label: '一則訊息', tone: 'amber' },
  file: { glyph: '檔', label: '讀一個檔案', tone: 'violet' },
  test: { glyph: '測', label: '測試輸出', tone: 'coral' },
};

const ADDS: { kind: Kind; size: number }[] = [
  { kind: 'msg', size: 1 },
  { kind: 'file', size: 4 },
  { kind: 'test', size: 6 },
];

const START: Kind[] = [
  'key',
  'msg',
  'file',
  'file',
  'file',
  'file',
  'msg',
  'test',
  'test',
  'test',
  'test',
  'test',
  'test',
  'msg',
];

const RULE = '用 pnpm、元件放 src/components、不要用 default export';
const MEMORY_FILE = 'CLAUDE.md';

/** 畫面上固定的字。帶參數的是小函式：只改反引號裡的字，${…} 照抄 */
const TEXT = {
  /** 臉旁邊的泡泡：清空後（有／沒有寫進記憶檔）、規則被擠掉、開始擠出去、快滿、還有空 */
  bubble: {
    clearedPinned: '新對話：先讀記憶檔，規則還在',
    clearedLost: '清空了，規則也一起不見了',
    lost: '我們一開始說好什麼？',
    pain: '塞不下了，最早的被擠出去',
    strain: '快滿了……',
    calm: '還裝得下',
  },
  /** 畫布：格子下面一行、記憶檔、被擠出去的區塊 */
  brainLabel: 'AI 的工作記憶',
  loaded: (file: string) => `★ 從 ${file} 讀進來`,
  used: (used: number, total: number) => `已用 ${used}／${total} 格`,
  fileTitle: '專案記憶檔',
  fileEmpty: '還沒寫規則',
  fileNote: '每次對話都先讀',
  dropped: (n: number) => `被擠出去 ${n} 格`,
  droppedNone: '還沒有',
  /** 右欄：標題、說明、★ 的內容 */
  heading: 'AI 的工作記憶有上限',
  lead: 'AI 回答前會回頭看這些格子。訊息、讀過的檔案、測試輸出都會佔格子；滿了，最早放進去的就被擠出去。',
  rulePrefix: '★ 的內容：',
  /** 右欄：放東西的區塊 */
  addTitle: '試試看：放東西進去',
  restart: '重來',
  cells: (n: number) => `${n} 格`,
  /** 右欄：修正的區塊 */
  fixTitle: '修正',
  pin: '把規則寫進記憶檔',
  pinned: '✓ 規則寫進記憶檔了',
  clear: '開新對話',
  fixNote: (file: string) => `寫進 ${file} 的規則不會被擠掉，/clear 之後新對話也會先讀它。`,
  /** 最下面的註記：格數是示意，別拿掉 */
  disclaimer: '格數是示意，不是真實的 token 數。',
};

/* ── 版面（畫布座標，舞台像素） ─────────────────────────── */

const LAYOUT = {
  width: 840,
  height: 572,
  cols: 8,
  rows: 5,
  cell: 54,
  gap: 10,
  /** 工作記憶的外框：臉 96 高、格子區內距 20 */
  brain: { x: 236, y: 68, pad: 20, face: 96 },
  /** 左上：記憶檔 */
  file: { x: 0, y: 68, w: 196, h: 190 },
  /** 左下：被擠出去的格子（2 欄 × 3 列） */
  tray: { x: 0, y: 266, w: 196, h: 248 },
  /** 新格子從右邊這裡飛進來 */
  enterX: 786,
} as const;

const SLOTS = LAYOUT.cols * LAYOUT.rows;
const STEP = LAYOUT.cell + LAYOUT.gap;
const BRAIN_W = LAYOUT.brain.pad * 2 + LAYOUT.cols * STEP - LAYOUT.gap;
const BRAIN_H = LAYOUT.brain.face + LAYOUT.brain.pad * 2 + LAYOUT.rows * STEP - LAYOUT.gap;
const TRAY_SHOWN = 6;
/** 用了幾格之後，臉變成「快滿了」 */
const STRAIN_AT = 30;

function slotPose(i: number): Pose {
  const { brain } = LAYOUT;
  return {
    x: brain.x + brain.pad + (i % LAYOUT.cols) * STEP,
    y: brain.y + brain.face + brain.pad + Math.floor(i / LAYOUT.cols) * STEP,
  };
}

function trayPose(i: number): Pose {
  const { tray } = LAYOUT;
  const k = Math.min(i, TRAY_SHOWN - 1);
  const x0 = tray.x + (tray.w - (STEP * 2 - LAYOUT.gap)) / 2;
  return {
    x: x0 + (k % 2) * STEP,
    y: tray.y + 56 + Math.floor(k / 2) * STEP,
    o: i < TRAY_SHOWN ? 1 : 0,
  };
}

const PINNED: Pose = {
  x: LAYOUT.file.x + (LAYOUT.file.w - LAYOUT.cell) / 2,
  y: LAYOUT.file.y + 92,
};

/* ── 狀態 ─────────────────────────────────────────────── */

interface Cell {
  id: number;
  kind: Kind;
  /** 進場的延遲（同一批依序飛進來） */
  delay: number;
  /** 一開始就在記憶裡：直接擺在位置上，不飛進來（開場畫面不靠動畫才完整） */
  still?: boolean;
  /** 清空時往下掉的位置；有值就是已經不在記憶裡 */
  fall?: Pose;
  /** 新對話開始時從記憶檔讀進來的那一份 ★：固定在第 1 格 */
  copy?: boolean;
}

interface Brain {
  cells: Cell[];
  /** 規則寫進記憶檔了 */
  pinned: boolean;
  /** 剛按過 /clear */
  cleared: boolean;
  next: number;
}

function initialBrain(): Brain {
  return {
    cells: START.map((kind, i) => ({ id: i, kind, delay: 0, still: true })),
    pinned: false,
    cleared: false,
    next: START.length,
  };
}

/** 現在還在記憶格子裡排隊的（不含掉下去的、搬進記憶檔的 ★；從記憶檔讀進來的那份算在內） */
function queueOf(brain: Brain) {
  return brain.cells.filter((c) => !c.fall && (c.copy || !(brain.pinned && c.kind === 'key')));
}

/** 排隊的格子分兩種：從記憶檔讀進來的（固定在最前面）、其他（滿了就從最早的開始擠出去） */
function splitQueue(brain: Brain) {
  const queue = queueOf(brain);
  const fixed = queue.filter((c) => c.copy);
  const rest = queue.filter((c) => !c.copy);
  const dropped = Math.max(0, rest.length - (SLOTS - fixed.length));
  return { fixed, rest, dropped };
}

function poseOf(brain: Brain, cell: Cell): Pose {
  if (cell.fall) return cell.fall;
  if (cell.copy) return slotPose(splitQueue(brain).fixed.indexOf(cell));
  if (brain.pinned && cell.kind === 'key') return PINNED;
  const { fixed, rest, dropped } = splitQueue(brain);
  const i = rest.indexOf(cell);
  return i < dropped ? trayPose(i) : slotPose(fixed.length + i - dropped);
}

/* ── 臉 ───────────────────────────────────────────────── */

type Face = 'calm' | 'strain' | 'pain' | 'relief' | 'lost';

const ink = {
  stroke: 'var(--color-paper)',
  strokeWidth: 6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  fill: 'none',
};

function Drop({ x, y }: { x: number; y: number }) {
  return (
    <path
      d={`M${x} ${y} C ${x + 12} ${y + 16}, ${x + 9} ${y + 26}, ${x} ${y + 26} C ${x - 9} ${y + 26}, ${x - 12} ${y + 16}, ${x} ${y} Z`}
      fill="var(--color-sky)"
      stroke="var(--color-paper)"
      strokeWidth={3}
    />
  );
}

function FaceParts({ face }: { face: Face }) {
  switch (face) {
    case 'strain':
      return (
        <>
          <path {...ink} d="M164 16 L206 26 M348 16 L306 26" />
          <circle cx={186} cy={44} r={9} fill="var(--color-paper)" />
          <circle cx={326} cy={44} r={9} fill="var(--color-paper)" />
          <path {...ink} d="M230 72 L282 72" />
          <Drop x={420} y={18} />
        </>
      );
    case 'pain':
      return (
        <>
          <path {...ink} d="M172 30 L198 44 L172 58 M340 30 L314 44 L340 58" />
          <path {...ink} d="M220 76 Q232 64 244 76 Q256 88 268 76 Q280 64 292 76" />
          <Drop x={420} y={14} />
          <Drop x={94} y={24} />
        </>
      );
    case 'lost':
      // 一臉茫然：一隻眼睛是點、一隻是漩渦，旁邊一個問號
      return (
        <>
          <circle cx={186} cy={42} r={11} fill="var(--color-paper)" />
          <path
            {...ink}
            strokeWidth={4}
            d="M326 42 m-3 0 a3 3 0 1 1 6 0 a6 6 0 1 1 -12 0 a9 9 0 1 1 18 0 a12 12 0 1 1 -24 0"
          />
          <path {...ink} d="M226 72 Q241 62 256 72 Q271 82 286 72" />
          <path {...ink} strokeWidth={5} d="M412 22 a12 12 0 1 1 16 11 c-4 2 -4 5 -4 9" />
          <circle cx={424} cy={56} r={4} fill="var(--color-paper)" />
        </>
      );
    case 'relief':
      return (
        <>
          <path {...ink} d="M170 40 Q186 56 202 40 M310 40 Q326 56 342 40" />
          <path {...ink} d="M226 66 Q256 88 286 66" />
        </>
      );
    default:
      return (
        <>
          <circle cx={186} cy={42} r={11} fill="var(--color-paper)" />
          <circle cx={326} cy={42} r={11} fill="var(--color-paper)" />
          <path {...ink} d="M228 64 Q256 86 284 64" />
        </>
      );
  }
}

function BrainFace({ face }: { face: Face }) {
  return (
    <svg viewBox="0 0 512 96" className="size-full" aria-hidden>
      <ellipse cx={128} cy={62} rx={20} ry={10} fill="var(--color-coral)" opacity={0.35} />
      <ellipse cx={384} cy={62} rx={20} ry={10} fill="var(--color-coral)" opacity={0.35} />
      <FaceParts face={face} />
    </svg>
  );
}

/* ── 格子 ─────────────────────────────────────────────── */

function CellBox({ kind, size = LAYOUT.cell }: { kind: Kind; size?: number }) {
  const look = KINDS[kind];
  const skin =
    look.tone === 'highlight'
      ? `bg-highlight ${thinFrame} border-line`
      : `${tintBg[look.tone]} border-2 ${toneBorder[look.tone]}`;
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-lg font-bold text-paper ${skin}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.44) }}
    >
      {look.glyph}
    </span>
  );
}

/* ── 元件 ─────────────────────────────────────────────── */

export function ContextBudgetGrid() {
  const [brain, setBrain] = useState(initialBrain);
  const [run, setRun] = useState(0);

  const queue = queueOf(brain);
  const used = Math.min(queue.length, SLOTS);
  const { rest, dropped } = splitQueue(brain);
  const loaded = brain.cells.some((c) => c.copy && !c.fall);
  const keyCell = brain.cells.find((c) => c.kind === 'key' && !c.fall && !c.copy);
  const keyLost = !keyCell || (!brain.pinned && rest.indexOf(keyCell) < dropped);
  const face: Face = brain.cleared
    ? brain.pinned
      ? 'relief'
      : 'lost'
    : keyLost
      ? 'lost'
      : dropped > 0
        ? 'pain'
        : used >= STRAIN_AT
          ? 'strain'
          : 'calm';
  const bubble = brain.cleared
    ? brain.pinned
      ? TEXT.bubble.clearedPinned
      : TEXT.bubble.clearedLost
    : TEXT.bubble[face as 'lost' | 'pain' | 'strain' | 'calm'];
  const { brain: B, file, tray, cell, width, height } = LAYOUT;

  function add(kind: Kind, size: number) {
    setBrain((b) => ({
      ...b,
      cleared: false,
      next: b.next + size,
      cells: [
        ...b.cells.filter((c) => !c.fall),
        ...Array.from({ length: size }, (_, i) => ({ id: b.next + i, kind, delay: i * 70 })),
      ],
    }));
  }

  function togglePin() {
    setBrain((b) => {
      const hasKey = b.cells.some((c) => c.kind === 'key' && !c.fall && !c.copy);
      // 規則已經被清掉了：寫進記憶檔等於重新寫一份
      if (!b.pinned && !hasKey) {
        return {
          ...b,
          pinned: true,
          next: b.next + 1,
          cells: [{ id: b.next, kind: 'key', delay: 0 }, ...b.cells],
        };
      }
      // 取消寫進記憶檔：從記憶檔讀進來的那一份也跟著淡掉
      return {
        ...b,
        pinned: !b.pinned,
        cells: b.pinned
          ? b.cells.map((c) => {
              if (!c.copy || c.fall) return c;
              const at = poseOf(b, c);
              return { ...c, fall: { x: at.x, y: at.y + 56, s: 0.8, o: 0 } };
            })
          : b.cells,
      };
    });
  }

  function clear() {
    setBrain((b) => {
      const cells = b.cells.map((c) => {
        if (c.fall || (b.pinned && c.kind === 'key')) return c;
        const at = poseOf(b, c);
        return { ...c, fall: { x: at.x, y: at.y + 56, s: 0.8, o: 0 } };
      });
      // 新對話一開始會先讀記憶檔：★ 複製一份，從記憶檔飛進第 1 格
      const needCopy = b.pinned && !cells.some((c) => c.copy && !c.fall);
      return {
        ...b,
        cleared: true,
        next: b.next + (needCopy ? 1 : 0),
        cells: needCopy ? [{ id: b.next, kind: 'key', delay: 350, copy: true }, ...cells] : cells,
      };
    });
  }

  function reset() {
    setBrain(initialBrain());
    setRun((r) => r + 1);
  }

  /*
   * 高度預算（可用 785）：左邊畫布 840 × 572；右邊說明欄約 690。
   */
  return (
    <div className="flex size-full items-center gap-12">
      {/* 左：工作記憶的畫布 */}
      <div
        className="relative shrink-0 [contain:paint]"
        style={{ width, height }}
        role="img"
        aria-label={`AI 的工作記憶：${SLOTS} 格用了 ${used} 格，被擠出去 ${dropped} 格；專案規則${
          brain.pinned ? '寫在記憶檔裡' : keyLost ? '已經不在記憶裡' : '還在記憶裡'
        }`}
      >
        {/* 對話泡泡 */}
        <div
          className="absolute flex justify-end"
          style={{ left: B.x, top: 4, width: BRAIN_W, height: 54 }}
        >
          <p
            key={bubble}
            className={`animate-bounce-in elevate-sm inline-flex items-center rounded-3xl rounded-br-md bg-panel px-5 text-[22px] font-bold whitespace-nowrap text-paper ${thinFrame} border-line`}
          >
            {bubble}
          </p>
        </div>

        {/* 工作記憶的外框：上面是臉，下面 40 個空格 */}
        <div
          className={`absolute overflow-hidden rounded-3xl border-frame border-line bg-panel ${dropped > 0 ? 'elevate-lg' : 'elevate'}`}
          style={{ left: B.x, top: B.y, width: BRAIN_W, height: BRAIN_H }}
        >
          <div className="tint-amber border-b-2 border-line" style={{ height: B.face }}>
            <BrainFace face={face} />
          </div>
        </div>
        {Array.from({ length: SLOTS }, (_, i) => {
          const at = slotPose(i);
          return (
            <span
              key={`slot-${i}`}
              className="absolute rounded-lg border-2 border-dashed border-line-soft bg-ink-soft"
              style={{ left: at.x, top: at.y, width: cell, height: cell }}
            />
          );
        })}
        <div
          className="absolute flex items-center justify-between px-1"
          style={{ left: B.x, top: B.y + BRAIN_H + 12, width: BRAIN_W }}
        >
          <span className="text-[20px] font-bold text-paper">{TEXT.brainLabel}</span>
          <span className="flex items-baseline gap-3">
            {loaded && (
              <span key="loaded" className="animate-bounce-in text-[17px] font-semibold text-muted">
                {TEXT.loaded(MEMORY_FILE)}
              </span>
            )}
            <span className="text-[20px] font-semibold text-muted">
              {TEXT.used(used, SLOTS)}
            </span>
          </span>
        </div>

        {/* 左上：記憶檔 */}
        <div
          className={`absolute flex flex-col items-center gap-2 rounded-2xl px-3 pt-3 ${
            brain.pinned
              ? 'tint-teal border-2 border-teal'
              : `bg-panel border-2 border-dashed border-line`
          }`}
          style={{ left: file.x, top: file.y, width: file.w, height: file.h }}
        >
          <span className="text-[18px] font-bold text-paper">{TEXT.fileTitle}</span>
          <FileChip name={MEMORY_FILE} size="sm" />
          {/* ★ 搬進來之前：寫一句「還沒寫規則」，不放空的虛線方塊（看起來像載入中） */}
          <span
            className="absolute grid place-items-center text-[19px] font-semibold text-muted"
            style={{
              left: 0,
              right: 0,
              top: PINNED.y - file.y,
              height: cell,
              ...fadeStyle(!brain.pinned),
            }}
          >
            {TEXT.fileEmpty}
          </span>
          <span className="absolute bottom-2.5 text-[19px] leading-tight font-semibold text-muted">
            {TEXT.fileNote}
          </span>
        </div>

        {/* 左下：被擠出去的 */}
        <div
          className="absolute flex flex-col items-center rounded-2xl border-2 border-dashed border-line bg-ink-soft pt-3"
          style={{ left: tray.x, top: tray.y, width: tray.w, height: tray.h }}
        >
          <Tag tone={dropped > 0 ? 'coral' : 'panel'} size="sm">
            {TEXT.dropped(dropped)}
          </Tag>
          {dropped === 0 && <span className="mt-16 text-[19px] text-muted">{TEXT.droppedNone}</span>}
        </div>

        {/* 格子：一直掛著，只換位置 */}
        <Fragment key={run}>
          {brain.cells.map((c) => (
            <EnterMover
              key={c.id}
              from={
                c.still
                  ? poseOf(brain, c)
                  : c.copy
                    ? { ...PINNED, s: 0.6 }
                    : {
                        x: LAYOUT.enterX,
                        y: slotPose(Math.min(Math.max(queueOf(brain).indexOf(c), 0), SLOTS - 1)).y,
                        s: 0.6,
                        o: 0,
                      }
              }
              pose={poseOf(brain, c)}
              w={cell}
              h={cell}
              delay={c.delay}
              ms={700}
              layer={3}
            >
              <CellBox kind={c.kind} />
            </EnterMover>
          ))}
        </Fragment>
      </div>

      {/* 右：說明與按鈕 */}
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        <h3 className="text-[36px] leading-tight font-bold text-paper">{TEXT.heading}</h3>
        <p className="text-[24px] leading-relaxed text-muted">
          <TailText text={TEXT.lead} />
        </p>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-3">
          {(Object.keys(KINDS) as Kind[]).map((kind) => (
            <li key={kind} className="flex items-center gap-3">
              <CellBox kind={kind} size={36} />
              <span className="text-[21px] font-semibold text-paper">{KINDS[kind].label}</span>
            </li>
          ))}
        </ul>
        <p className="text-[20px] text-muted">
          {TEXT.rulePrefix}
          <span className="text-paper">{RULE}</span>
        </p>

        <div className="flex flex-col gap-3 rounded-2xl border-frame border-line bg-ink-soft px-6 py-4">
          <div className="flex items-center">
            <SectionLabel className="flex-1">{TEXT.addTitle}</SectionLabel>
            <ReplayButton onClick={reset} label={TEXT.restart} size="sm" />
          </div>
          <div role="group" aria-label="放進工作記憶" className="flex flex-wrap gap-3">
            {ADDS.map((item) => (
              <button
                key={item.kind}
                type="button"
                onClick={() => add(item.kind, item.size)}
                className={`pressable inline-flex h-12 items-center gap-2.5 rounded-full bg-panel pr-5 pl-2 text-[21px] font-bold whitespace-nowrap text-paper hover:bg-panel-lift ${thinFrame} border-line`}
              >
                <CellBox kind={item.kind} size={34} />＋ {KINDS[item.kind].label}
                <span className="text-[18px] font-semibold text-muted">{TEXT.cells(item.size)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border-frame border-line bg-ink-soft px-6 py-4">
          <SectionLabel>{TEXT.fixTitle}</SectionLabel>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              aria-pressed={brain.pinned}
              onClick={togglePin}
              className={pillClass(brain.pinned)}
            >
              {brain.pinned ? TEXT.pinned : TEXT.pin}
            </button>
            <button type="button" onClick={clear} className={pillClass(false)}>
              <span className="font-mono">/clear</span>
              {TEXT.clear}
            </button>
          </div>
          <p className="text-[20px] leading-snug text-muted">
            <TailText
              text={TEXT.fixNote(MEMORY_FILE)}
            />
          </p>
        </div>
        <p className="text-[17px] text-faint">{TEXT.disclaimer}</p>
      </div>
    </div>
  );
}
