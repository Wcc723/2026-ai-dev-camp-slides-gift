import type { CSSProperties } from 'react';
import {
  Badge,
  MOVE_EASE,
  SceneFrame,
  Tag,
  fadeStyle,
  prefersReducedMotion,
  solidFrame,
  thinFrame,
  tintBg,
  toneEdge,
  useStepper,
  type BadgeTone,
  type Phase,
  type Tone,
} from '../../components/demo-kit';

/*
 * MorphStoryboard：同一批卡片換位置說故事（全貌 → 重點 → 流程 → 聚焦）。
 *
 * 用途：一次列出十幾個概念，學員只會看到一面牆。這個元件讓「同一批卡片」
 * 先排成總表、再縮成三個重點、再排進一個真實任務的流程、最後只亮出關鍵的那幾張。
 * 卡片從頭到尾是同一張（只換位置與大小），學員看得出「剛剛那張跑去哪裡了」。
 *
 * 容量：卡片固定 12 張（總表 4 × 3，三組各一列）；重點框 3 個、一框最多 2 張；流程最多 6 步；聚焦 3 張。
 *   名稱 6 字內、說明 30 字內、流程每一步的說明約 10 字。目前的資料就是上限，實測過五套主題。
 *
 * 要改的常數：GROUPS、ABILITIES、PHASES、KEY_BOXES、TASK、FLOW、FLOW_GROUPS、FOCUS，
 *   畫面上其他固定的字（「任務」標籤、「你」）在 TEXT。
 * 依賴：只 import demo-kit，不用同資料夾的其他檔案；整個檔案複製過去就能用。
 *
 * 資料怎麼改：
 * - ABILITIES：12 張卡片，照分組一列四張（4 × 3）。名稱 6 個字以內，說明 30 個字以內。
 * - KEY_BOXES：第 2 格的三個重點框，ids 填卡片的 id（一框最多 2 張）。
 * - FLOW：第 3 格的流程列，最多 6 步；id 對到卡片，human 是「你」自己做的那一步。
 * - FLOW_GROUPS：流程列上方的括號（from、to 是 FLOW 的索引）。
 * - FOCUS：第 4 格要亮起來的卡片。
 *
 * 要注意：
 * - 卡片永遠掛著、只換位置（不用 && 讓它出現消失）；用不到的卡片原地淡出（200ms、不錯開），
 *   不會在別的東西淡入時還半透明地擋在那裡。
 * - 卡片上的圓形號碼：第 1、2 格是總表的編號（看得出「剛剛那張跑去哪」），
 *   第 3、4 格換成流程裡的第幾步（1、2、3…，「你」那一步不編號），學員不會把總表編號當成步驟順序。
 * - 文字要等卡片落位才出現（TEXT_DELAY）：移動中的卡片不會壓過說明、任務標題、括號。
 * - KEY_BOXES 與 FLOW_GROUPS 的分組要一致：第 2 格某張卡在哪一框，第 3 格它就在同名的括號下。
 * - 座標都在 LAYOUT 常數裡，畫布 1760 × 620（一行導言 + 階段列 + 字幕之後剩約 1818 × 643）。
 * - 卡片的寬高會跟著變（總表 420 × 182 → 膠囊 76 高），所以字級固定、說明行在縮小時淡掉並被裁掉。
 * - 減少動態效果時直接停在最後一格（聚焦），點階段膠囊一樣可以一格一格看。
 */

/* ── 資料 ─────────────────────────────────────────────── */

type GroupId = 'context' | 'act' | 'extend';

const GROUPS: Record<GroupId, { name: string; tone: Tone }> = {
  context: { name: '上下文', tone: 'blue' },
  act: { name: '動手', tone: 'teal' },
  extend: { name: '擴充', tone: 'violet' },
};

interface Ability {
  id: string;
  name: string;
  group: GroupId;
  line: string;
}

/** 12 張能力卡，照分組一列四張 */
const ABILITIES: Ability[] = [
  {
    id: 'read',
    name: '讀檔',
    group: 'context',
    line: '打開專案裡的檔案，看懂現在怎麼寫',
  },
  {
    id: 'search',
    name: '搜尋程式碼',
    group: 'context',
    line: '在整個專案裡找函式、找關鍵字',
  },
  {
    id: 'plan',
    name: '規劃模式',
    group: 'context',
    line: '先列出要改哪些地方，再動手',
  },
  {
    id: 'memory',
    name: '專案記憶檔',
    group: 'context',
    line: '每次對話開始都會先讀的規則',
  },
  {
    id: 'edit',
    name: '修改檔案',
    group: 'act',
    line: '照計畫改程式碼，留下 diff',
  },
  {
    id: 'run',
    name: '執行指令',
    group: 'act',
    line: '在終端機跑 npm、git 這類指令',
  },
  {
    id: 'test',
    name: '跑測試',
    group: 'act',
    line: '跑一次測試，看改完有沒有壞',
  },
  {
    id: 'agent',
    name: '子代理',
    group: 'act',
    line: '把一件小事交給另一個 Agent 做',
  },
  {
    id: 'mcp',
    name: 'MCP 連外部服務',
    group: 'extend',
    line: '連上外部服務，例如專案管理工具',
  },
  {
    id: 'hooks',
    name: 'Hooks',
    group: 'extend',
    line: '某個事件發生時，自動執行指令',
  },
  {
    id: 'slash',
    name: '斜線指令',
    group: 'extend',
    line: '把常用的提示詞存成一個指令',
  },
  {
    id: 'skill',
    name: 'Skill',
    group: 'extend',
    line: '一整套做法打包好，要用時叫出來',
  },
];

const PHASES: Phase[] = [
  {
    name: '全部能力',
    caption: 'AI 助理有 12 種能力，分成上下文、動手、擴充三組。',
  },
  { name: '三個重點', caption: '先抓三個重點：讀懂、動手改、驗證。' },
  { name: '套進流程', caption: '套進一個真實任務：修一個登入錯誤，六步走完。' },
  { name: '聚焦', caption: '先會這三招，其他能力都是在幫這三招加速。' },
];

/** 每一格停多久（毫秒），放在模組層級 */
const HOLD = [3600, 3400, 3600];
/**
 * 文字等卡片落位才淡入（毫秒）：卡片移動 850ms + 最多錯開約 210ms。
 * box 是第 2 格框裡的標籤與說明，flow 是第 3 格的任務標題、括號、箭頭與每一步的說明。
 */
const TEXT_DELAY = {
  boxLabel: 700,
  boxNote: 950,
  flowTitle: 900,
  bracket: 950,
  arrow: 850,
  note: 1000,
};

/** 第 2 格：三個重點框 */
const KEY_BOXES: { label: string; ids: string[]; note: string }[] = [
  { label: '讀懂', ids: ['read', 'search'], note: '先知道專案現在長怎樣' },
  { label: '動手改', ids: ['edit', 'run'], note: '照計畫改程式碼、跑指令' },
  { label: '驗證', ids: ['test'], note: '跑測試，確認沒有改壞' },
];

/** 第 3 格：流程列的任務名稱 */
const TASK = '修一個登入錯誤';

/** 第 3 格：流程列。id 對到卡片；human 是你自己做的那一步 */
const FLOW: { id?: string; human?: string; suffix?: string; note: string }[] = [
  { id: 'search', note: '找到出錯的函式' },
  { id: 'read', note: '看懂它現在怎麼寫' },
  { id: 'plan', note: '列出要改的兩個地方' },
  { id: 'edit', note: '改程式碼，產生 diff' },
  { id: 'test', suffix: '×2', note: '第一次沒過，修正後通過' },
  { human: '檢查 diff', note: '你看過才合併' },
];

/** 流程列上方的括號：from、to 是 FLOW 的索引 */
const FLOW_GROUPS = [
  { label: '讀懂', from: 0, to: 1 },
  { label: '動手改', from: 2, to: 3 },
  { label: '驗證', from: 4, to: 5 },
];

/** 第 4 格：亮起來的三張 */
const FOCUS = ['read', 'edit', 'test'];

/** 畫面上固定的字 */
const TEXT = {
  /** 第 3 格任務名稱前的標籤 */
  taskTag: '任務',
  /** 流程裡你自己做的那一步的圓章 */
  you: '你',
};

/* ── 版面（畫布座標，舞台像素） ─────────────────────────── */

const LAYOUT = {
  width: 1760,
  height: 620,
  /** 第 1 格：4 × 3 的總表，卡片 420 × 182 */
  grid: { x0: 1, y0: 11, w: 420, h: 182, dx: 446, dy: 208 },
  /** 第 2 格：三個框 480 寬、框距 120（放箭頭），框裡的膠囊從框頂往下 92 */
  box: {
    x0: 40,
    y: 118,
    w: 480,
    h: 384,
    dx: 600,
    pad: 24,
    chipTop: 92,
    chipDy: 92,
  },
  /** 第 2 格膠囊的高度 */
  chipH: 76,
  /** 第 3、4 格：六格流程，每格 260 × 100、格距 40（放箭頭）；title、bracket、note 是各列的 y */
  row: {
    x0: 0,
    w: 260,
    h: 100,
    dx: 300,
    title: 112,
    bracket: 200,
    y: 290,
    note: 414,
  },
  /** 第 4 格亮起來的卡片往上浮幾像素 */
  lift: 12,
} as const;

/* ── 元件 ─────────────────────────────────────────────── */

type Look = 'full' | 'chip' | 'key' | 'dim';

interface CardPose {
  x: number;
  y: number;
  w: number;
  h: number;
  o: number;
  look: Look;
}

function gridPose(index: number): Omit<CardPose, 'look' | 'o'> {
  const { grid } = LAYOUT;
  return {
    x: grid.x0 + (index % 4) * grid.dx,
    y: grid.y0 + Math.floor(index / 4) * grid.dy,
    w: grid.w,
    h: grid.h,
  };
}

function boxPose(id: string) {
  const { box, chipH } = LAYOUT;
  const b = KEY_BOXES.findIndex((item) => item.ids.includes(id));
  if (b < 0) return null;
  return {
    x: box.x0 + b * box.dx + box.pad,
    y: box.y + box.chipTop + KEY_BOXES[b].ids.indexOf(id) * box.chipDy,
    w: box.w - box.pad * 2,
    h: chipH,
  };
}

/** 一張卡片在第 frame 格的位置、大小、透明度與長相 */
function cardPose(ability: Ability, index: number, frame: number): CardPose {
  const grid = gridPose(index);
  if (frame === 0) return { ...grid, o: 1, look: 'full' };
  const inBox = boxPose(ability.id);
  if (frame === 1) {
    return inBox ? { ...inBox, o: 1, look: 'chip' } : { ...grid, o: 0, look: 'full' };
  }
  const step = FLOW.findIndex((item) => item.id === ability.id);
  // 流程用不到的卡片：原地淡掉
  if (step < 0) {
    return inBox ? { ...inBox, o: 0, look: 'chip' } : { ...grid, o: 0, look: 'full' };
  }
  const { row, lift } = LAYOUT;
  const focus = frame >= 3;
  const key = focus && FOCUS.includes(ability.id);
  return {
    x: row.x0 + step * row.dx,
    y: row.y - (key ? lift : 0),
    w: row.w,
    h: row.h,
    o: 1,
    look: focus ? (key ? 'key' : 'dim') : 'chip',
  };
}

const lookClass: Record<Look, (tone: Tone) => string> = {
  full: (tone) => `${tintBg[tone]} ${thinFrame} border-line border-l-[6px] ${toneEdge[tone]}`,
  chip: (tone) => `${tintBg[tone]} ${thinFrame} border-line border-l-[6px] ${toneEdge[tone]}`,
  key: () => `bg-acid ${solidFrame} border-line elevate`,
  dim: () => `bg-ink-soft ${thinFrame} border-dashed border-line`,
};

function MorphCard({
  ability,
  no,
  pose,
  suffix,
  showSuffix,
  delay,
}: {
  ability: Ability;
  /** 圓形號碼：總表的編號，或流程裡的第幾步 */
  no: number;
  pose: CardPose;
  suffix?: string;
  showSuffix: boolean;
  delay: number;
}) {
  const group = GROUPS[ability.group];
  const reduced = prefersReducedMotion();
  const full = pose.look === 'full';
  const key = pose.look === 'key';
  const badgeTone: BadgeTone = pose.look === 'full' || pose.look === 'chip' ? group.tone : 'panel';
  // 要退場的卡：馬上、很快地淡掉（不跟著錯開），別的東西淡入時它已經不在了
  const fade = pose.o === 0 ? 'opacity 200ms ease 0ms' : `opacity 450ms ease ${delay}ms`;
  const style: CSSProperties = {
    width: pose.w,
    height: pose.h,
    opacity: pose.o,
    zIndex: key ? 3 : 2,
    transform: `translate(${pose.x}px, ${pose.y}px)`,
    transition: reduced
      ? 'none'
      : `transform 850ms ${MOVE_EASE} ${delay}ms, width 650ms ease ${delay}ms, height 650ms ease ${delay}ms, ${fade}, background-color 300ms ease, border-color 300ms ease`,
  };

  return (
    <div
      className={`absolute top-0 left-0 rounded-2xl [contain:paint] ${lookClass[pose.look](group.tone)} ${
        pose.o === 0 ? 'pointer-events-none' : ''
      }`}
      style={style}
      aria-hidden={pose.o === 0 || undefined}
    >
      <div
        className="absolute inset-x-0 top-0 flex items-center gap-3 px-4"
        style={{
          height: full ? 74 : pose.h,
          transition: reduced ? 'none' : `height 650ms ease ${delay}ms`,
        }}
      >
        <Badge size={40} tone={badgeTone} fontSize={20}>
          {no}
        </Badge>
        <span
          className={`shrink-0 text-[26px] leading-none font-bold whitespace-nowrap ${
            key ? 'text-on-accent' : pose.look === 'dim' ? 'text-muted' : 'text-paper'
          }`}
        >
          {ability.name}
        </span>
        {suffix && (
          <span
            className={`font-display text-[24px] leading-none font-bold whitespace-nowrap ${
              key ? 'text-on-accent' : 'text-paper'
            }`}
            style={fadeStyle(showSuffix && pose.o === 1)}
          >
            {suffix}
          </span>
        )}
      </div>
      <span className="absolute top-[22px] right-4" style={fadeStyle(full)}>
        <Tag tone={group.tone} size="sm">
          {group.name}
        </Tag>
      </span>
      <p
        className="absolute top-[78px] right-5 left-5 text-[22px] leading-snug text-muted"
        style={fadeStyle(full, 200)}
      >
        {ability.line}
      </p>
    </div>
  );
}

export function MorphStoryboard() {
  const s = useStepper(PHASES.length - 1, HOLD);
  const frame = s.frame;
  const { box, row, width, height } = LAYOUT;
  const inBoxes = frame === 1;
  const inFlow = frame >= 2;
  const focus = frame >= 3;

  return (
    <div className="flex size-full flex-col">
      <SceneFrame
        phases={PHASES}
        phase={frame}
        run={s.run}
        onGo={s.go}
        onReplay={s.replay}
        width={width}
        height={height}
        label="同一批能力卡換位置"
      >
        {/* 第 2 格：三個重點框 + 箭頭 */}
        {KEY_BOXES.map((item, b) => (
          <div
            key={item.label}
            className="absolute rounded-2xl border-frame border-line bg-ink-soft"
            style={{
              left: box.x0 + b * box.dx,
              top: box.y,
              width: box.w,
              height: box.h,
              ...fadeStyle(inBoxes, 250),
            }}
            aria-hidden={!inBoxes || undefined}
          >
            <span
              className={`absolute top-5 left-6 inline-flex h-11 items-center gap-2.5 rounded-full bg-highlight px-4 text-[22px] font-bold text-paper ${thinFrame} border-line`}
              style={fadeStyle(inBoxes, TEXT_DELAY.boxLabel)}
            >
              <span className="font-display">{b + 1}</span>
              {item.label}
            </span>
            <p
              className="absolute right-6 left-6 text-[23px] leading-snug text-paper"
              style={{
                top: box.chipTop + box.chipDy * 2 + 6,
                ...fadeStyle(inBoxes, TEXT_DELAY.boxNote),
              }}
            >
              {item.note}
            </p>
          </div>
        ))}
        {KEY_BOXES.slice(1).map((item, b) => (
          <span
            key={`arrow-${item.label}`}
            className="absolute grid place-items-center text-[56px] leading-none font-bold text-acid"
            style={{
              left: box.x0 + (b + 1) * box.dx - (box.dx - box.w),
              top: box.y + box.h / 2 - 40,
              width: box.dx - box.w,
              height: 80,
              ...fadeStyle(inBoxes, 500),
            }}
            aria-hidden
          >
            →
          </span>
        ))}

        {/* 第 3、4 格：任務名稱、括號、箭頭、你自己做的那一步、每一步的說明 */}
        <div
          className="absolute flex items-center justify-center gap-3"
          style={{
            left: 0,
            top: row.title,
            width,
            height: 48,
            ...fadeStyle(inFlow, TEXT_DELAY.flowTitle),
          }}
          aria-hidden={!inFlow || undefined}
        >
          <Tag tone="ink">{TEXT.taskTag}</Tag>
          <span className="text-[30px] font-bold text-paper">{TASK}</span>
        </div>
        {FLOW_GROUPS.map((group) => (
          <div
            key={group.label}
            className="absolute flex flex-col items-center gap-2"
            style={{
              left: row.x0 + group.from * row.dx,
              top: row.bracket,
              width: (group.to - group.from) * row.dx + row.w,
              ...fadeStyle(inFlow, TEXT_DELAY.bracket),
            }}
            aria-hidden={!inFlow || undefined}
          >
            <span
              className={`inline-flex h-10 items-center rounded-full bg-highlight px-4 text-[21px] font-bold text-paper ${thinFrame} border-line`}
            >
              {group.label}
            </span>
            <span className="block h-4 w-full rounded-t-lg border-2 border-b-0 border-line" />
          </div>
        ))}
        {FLOW.slice(1).map((_, i) => (
          <span
            key={`flow-arrow-${i}`}
            className="absolute grid place-items-center text-[30px] font-bold text-faint"
            style={{
              left: row.x0 + (i + 1) * row.dx - (row.dx - row.w),
              top: row.y,
              width: row.dx - row.w,
              height: row.h,
              ...fadeStyle(inFlow, TEXT_DELAY.arrow),
            }}
            aria-hidden
          >
            →
          </span>
        ))}
        {FLOW.map((step, i) =>
          step.human ? (
            <div
              key={`human-${i}`}
              className={`absolute flex items-center gap-3 rounded-2xl border-2 border-dashed border-line px-4 ${
                focus ? 'bg-ink-soft' : 'bg-panel'
              }`}
              style={{
                left: row.x0 + i * row.dx,
                top: row.y,
                width: row.w,
                height: row.h,
                ...fadeStyle(inFlow, 450),
              }}
              aria-hidden={!inFlow || undefined}
            >
              <Badge size={40} tone="highlight" fontSize={20}>
                {TEXT.you}
              </Badge>
              <span
                className={`text-[26px] leading-none font-bold whitespace-nowrap ${
                  focus ? 'text-muted' : 'text-paper'
                }`}
              >
                {step.human}
              </span>
            </div>
          ) : null,
        )}
        {FLOW.map((step, i) => {
          const key = focus && !!step.id && FOCUS.includes(step.id);
          return (
            <p
              key={`note-${i}`}
              className={`absolute text-center text-[22px] leading-snug [word-break:keep-all] ${
                key ? 'font-bold text-paper' : 'text-muted'
              }`}
              style={{
                left: row.x0 + i * row.dx,
                top: row.note,
                width: row.w,
                ...fadeStyle(inFlow, TEXT_DELAY.note),
              }}
              aria-hidden={!inFlow || undefined}
            >
              {step.note}
            </p>
          );
        })}

        {/* 12 張卡片：永遠掛著，只換位置、大小與長相 */}
        {ABILITIES.map((ability, i) => {
          const step = FLOW.findIndex((item) => item.id === ability.id);
          return (
            <MorphCard
              key={ability.id}
              ability={ability}
              // 進了流程就換成「第幾步」，總表的編號在流程裡沒有意義
              no={inFlow && step >= 0 ? step + 1 : i + 1}
              pose={cardPose(ability, i, frame)}
              suffix={FLOW.find((step) => step.id === ability.id)?.suffix}
              showSuffix={inFlow}
              delay={i * 35}
            />
          );
        })}
      </SceneFrame>
    </div>
  );
}
