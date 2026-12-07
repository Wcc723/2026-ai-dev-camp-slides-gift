import { Children, type ReactNode } from 'react';
import {
  extOf,
  fileStateLook,
  toneOfExt,
  type FileState,
} from './files';
import {
  solidBg,
  solidFrame,
  thinFrame,
  tintBg,
  toneBorder,
  type Tone,
} from './tones';

/**
 * 文件與檔案的零件，全部是 HTML / inline SVG，沒有任何圖片。
 *
 * - FakeLines：文件上的灰色假文字線條（純裝飾）
 * - Marked：螢光筆標出來的原文
 * - FileChip：檔名 + 彩色副檔名小方塊（清單、對話裡提到檔案）
 * - FileTile：檔案總管裡的一個檔案圖示，有「讀取中／新增／已修改」狀態
 * - TreeRow / TreeChildren：資料夾樹的一列與它的子層（L 形連線）
 * - DotName：.env、.claude 這種開頭有點的名字，把點標出來
 * - FolderGlyph：資料夾圖示（SVG）
 * - MiniDoc / MiniTable / MiniDiff：沿著流程移動的小文件、小表格、小 diff 圖示
 *
 * 何時用：專案結構、AI 讀了哪些檔、改了哪些檔、資料怎麼流動。
 * 何時不要用：要看懂的程式碼 → CodeBlock；真的檔案內容 → PromptCard 或 CodeBlock。
 */

/* ── FakeLines、Marked ─────────────────────────────────── */

/** 假文字線條。widths 是每一條的寬度：數字是像素，字串是 CSS（'80%'） */
export function FakeLines({
  widths,
  height = 10,
  gap = 8,
  tone = 'bg-faint/25',
  className = '',
}: {
  widths: readonly (number | string)[];
  height?: number;
  gap?: number;
  /** 線條的底色 class，預設 bg-faint/25（裝飾，不承擔語意，所以可以用淡色） */
  tone?: string;
  className?: string;
}) {
  return (
    <span className={`flex flex-col ${className}`} style={{ gap }} aria-hidden>
      {widths.map((width, i) => (
        <span
          key={i}
          className={`block shrink-0 rounded-full ${tone}`}
          style={{ width, height }}
        />
      ))}
    </span>
  );
}

/** 螢光筆：只畫在字的下半部（主題的 highlight 色），換行時每一行各自一段 */
export function Marked({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return <span className={`marker text-paper ${className}`}>{children}</span>;
}

/* ── FileChip ─────────────────────────────────────────── */

export function FileChip({
  name,
  ext,
  tone,
  note,
  size = 'md',
  className = '',
}: {
  /** 檔名，例如 LoginForm.tsx */
  name: string;
  /** 副檔名方塊上的字，沒給就從檔名推 */
  ext?: string;
  /** 方塊顏色，沒給就照副檔名（files.ts 的 extTone） */
  tone?: Tone;
  /** 檔名右邊的補充（Tag、行數…） */
  note?: ReactNode;
  /** md：高 44、檔名 19；sm：高 36、檔名 17 */
  size?: 'md' | 'sm';
  className?: string;
}) {
  const label = ext ?? (extOf(name) || 'FILE');
  const fill = tone ?? toneOfExt(label);
  const sm = size === 'sm';
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-xl bg-panel ${thinFrame} border-line ${
        sm ? 'h-9 gap-2 pr-3 pl-1' : 'h-11 gap-2.5 pr-4 pl-1.5'
      } ${className}`}
    >
      <span
        className={`inline-flex items-center justify-center rounded-lg font-mono leading-none font-bold text-on-accent ${solidBg[fill]} ${solidFrame} border-line ${
          sm ? 'h-[26px] min-w-[44px] px-1.5 text-[16px]' : 'h-8 min-w-[52px] px-2 text-[16px]'
        }`}
        aria-hidden
      >
        {label}
      </span>
      <span
        className={`font-mono whitespace-nowrap text-paper ${sm ? 'text-[17px]' : 'text-[19px]'}`}
      >
        {name}
      </span>
      {note}
    </span>
  );
}

/* ── FileTile ─────────────────────────────────────────── */

/**
 * 檔案總管裡的一個檔案：摺角的紙 + 彩色副檔名色帶 + 檔名，下面一顆狀態標籤。
 * 狀態不只靠底色：每一種都有一個字（讀取中／新增／已修改）。
 * 標籤的位置一直留著（idle 時看不見），換狀態時旁邊的東西不會跳。
 *
 * 寬度預設 128：檔名 18px 比例字，一行約放得下 10 個英數字（Login.tsx、App.tsx）。
 * 更長的檔名會在最後一個點前面換行（LoginForm / .tsx），兩行高度不一樣，排成一列時會參差。
 * 不想換行就把 width 加大：150 約 12 個字（ExpenseList.tsx），180 約 15 個字（useLocalStorage.ts）。
 * 一列放幾個 FileTile 時，全部給同一個 width，對齊才整齊。
 *
 * 狀態字要換說法就給 statusLabels，只寫要換的那幾個：statusLabels={{ reading: '讀取', new: '新檔' }}。
 * 狀態標籤不換行，128 寬約放得下 5 個中文字。
 */
export function FileTile({
  name,
  ext,
  tone,
  state = 'idle',
  statusLabels,
  width = 128,
  className = '',
}: {
  name: string;
  ext?: string;
  tone?: Tone;
  state?: FileState;
  /** 換掉狀態字（預設 reading 讀取中、new 新增、modified 已修改），只給要換的那幾個 */
  statusLabels?: Partial<Record<Exclude<FileState, 'idle'>, string>>;
  /** 方塊的寬（舞台像素），預設 128；檔名比較長時加大，見上面的說明 */
  width?: number;
  className?: string;
}) {
  const label = ext ?? (extOf(name) || 'FILE');
  const fill = tone ?? toneOfExt(label);
  const look = state === 'idle' ? null : fileStateLook[state];
  const word = state === 'idle' ? null : (statusLabels?.[state] ?? look?.word);
  return (
    <div
      className={`flex shrink-0 flex-col items-center gap-2 rounded-xl border-2 px-1.5 pt-3 pb-2 transition-colors duration-300 ${
        look ? `${tintBg[look.tone]} ${toneBorder[look.tone]}` : 'border-transparent'
      } ${className}`}
      style={{ width }}
    >
      <span className="relative block h-20 w-16" aria-hidden>
        <svg viewBox="0 0 64 80" width={64} height={80} className="absolute inset-0">
          <path
            d="M5 2 H44 L62 20 V75 Q62 78 59 78 H5 Q2 78 2 75 V5 Q2 2 5 2 Z"
            fill="var(--color-panel)"
            stroke="var(--color-line)"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <path
            d="M44 2 V17 Q44 20 47 20 H62"
            fill="var(--color-panel-lift)"
            stroke="var(--color-line)"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <rect x={10} y={26} width={36} height={4} rx={2} fill="var(--color-line-soft)" />
          <rect x={10} y={35} width={28} height={4} rx={2} fill="var(--color-line-soft)" />
        </svg>
        <span
          className={`absolute right-[3px] bottom-[10px] left-[3px] flex h-6 items-center justify-center font-mono text-[16px] leading-none font-bold text-on-accent ${solidBg[fill]}`}
        >
          {label}
        </span>
      </span>
      {/* 檔名用比例字（像檔案總管），太長時優先在最後一個點前面換行：LoginForm / .tsx */}
      <span className="w-full text-center text-[18px] leading-tight break-words text-paper">
        <FileName name={name} />
      </span>
      <span
        className={`inline-flex h-7 items-center rounded-full px-2.5 text-[16px] leading-none font-bold whitespace-nowrap ${
          look
            ? `${solidBg[look.tone]} text-on-accent ${solidFrame} border-line`
            : 'invisible'
        }`}
      >
        {word ?? '　'}
      </span>
    </div>
  );
}

/** 在最後一個點前面放一個 <wbr>：要換行時斷在副檔名前，不會斷在字中間 */
function FileName({ name }: { name: string }) {
  const dot = name.lastIndexOf('.');
  if (dot <= 0) return <>{name}</>;
  return (
    <>
      {name.slice(0, dot)}
      <wbr />
      {name.slice(dot)}
    </>
  );
}

/* ── 資料夾樹 ─────────────────────────────────────────── */

/** 一列的高度與圖示的中心（TreeChildren 的連線照這兩個數字畫） */
const ROW_H = 44;
const ICON_CENTER = 22;

/** 資料夾圖示（SVG）。tone 是填色的強調色，預設 amber */
export function FolderGlyph({
  size = 28,
  tone = 'amber',
  className = '',
}: {
  size?: number;
  tone?: Tone;
  className?: string;
}) {
  const color = `var(--color-${tone})`;
  return (
    <svg
      viewBox="0 0 32 28"
      width={size}
      height={Math.round((size * 28) / 32)}
      className={`shrink-0 ${className}`}
      aria-hidden
    >
      <path
        d="M3 6 Q3 3 6 3 H12 L15 6.5 H26 Q29 6.5 29 9.5 V22 Q29 25 26 25 H6 Q3 25 3 22 Z"
        fill={color}
        fillOpacity={0.28}
        stroke={color}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <path d="M3 11 H29" stroke={color} strokeWidth={2.2} />
    </svg>
  );
}

/** 小檔案圖示（TreeRow 的檔案列用） */
function FileGlyph({ tone }: { tone: Tone }) {
  const color = `var(--color-${tone})`;
  return (
    <svg viewBox="0 0 24 28" width={22} height={26} className="shrink-0" aria-hidden>
      <path
        d="M4 2 H15 L21 8 V25 Q21 26 20 26 H4 Q3 26 3 25 V3 Q3 2 4 2 Z"
        fill="var(--color-panel)"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <path d="M15 2 V8 H21" fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" />
    </svg>
  );
}

/**
 * .env、.claude 這種開頭有點的名字：把點用 highlight 底色框出來，學員才不會漏看。
 * 何時不要用：畫面上只是順帶出現 .env.local，不是在教「開頭有點的隱藏檔」時，
 * 那塊底色投影出來容易被看成反白選取；直接寫名字就好（TreeRow 給 plainName）。
 */
export function DotName({
  name,
  className = '',
}: {
  name: string;
  className?: string;
}) {
  if (!name.startsWith('.')) {
    return <span className={`whitespace-nowrap ${className}`}>{name}</span>;
  }
  return (
    <span className={`whitespace-nowrap ${className}`}>
      <span className="mr-0.5 rounded-md bg-highlight px-1 text-paper">.</span>
      {name.slice(1)}
    </span>
  );
}

/**
 * 資料夾樹的一列：資料夾（圖示 + 粗體名字）或檔案（小檔案圖示 + 名字）。
 * 高度固定 44，TreeChildren 的連線才對得準。
 * 名字是 . 開頭時預設用 DotName 把點標出來（在教隱藏檔時有用）；
 * 只是順帶出現 .env.local、.gitignore 時給 plainName，名字照原樣顯示，不會看起來像反白選取。
 * active：這一列被選中／正在看（淡色底 + 左邊 6px 實心粗條，不會推動版面）。
 */
export function TreeRow({
  name,
  folder = false,
  pill,
  active = false,
  tone,
  plainName = false,
  className = '',
}: {
  name: string;
  folder?: boolean;
  /** 名字右邊的狀態膠囊（Tag、StatusMark…） */
  pill?: ReactNode;
  active?: boolean;
  /** 圖示顏色：資料夾預設 amber，檔案預設照副檔名 */
  tone?: Tone;
  /** true：. 開頭的名字不用 DotName 標點，照原樣顯示 */
  plainName?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`flex shrink-0 items-center gap-2.5 rounded-lg px-2 ${
        active ? 'tint-acid shadow-[inset_6px_0_0_0_var(--color-acid)]' : ''
      } ${className}`}
      style={{ height: ROW_H }}
    >
      <span className="flex w-7 shrink-0 justify-center">
        {folder ? (
          <FolderGlyph size={28} tone={tone ?? 'amber'} />
        ) : (
          <FileGlyph tone={tone ?? toneOfExt(extOf(name))} />
        )}
      </span>
      {plainName ? (
        <span
          className={`font-mono whitespace-nowrap text-paper ${folder ? 'text-[20px] font-bold' : 'text-[19px]'}`}
        >
          {name}
        </span>
      ) : (
        <DotName
          name={name}
          className={`font-mono text-paper ${folder ? 'text-[20px] font-bold' : 'text-[19px]'}`}
        />
      )}
      {pill}
    </div>
  );
}

/**
 * 子層：每一個子項目左邊畫 L 形連線，最後一個是 └、其他是 ├。
 * 子項目是 TreeRow，或「TreeRow + 另一個 TreeChildren」包成的 Fragment／div。
 */
export function TreeChildren({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const items = Children.toArray(children);
  return (
    <div
      className={`flex flex-col ${className}`}
      // 連線對齊上一層圖示的中心（px-2 + 圖示寬 28 的一半）
      style={{ marginLeft: 8 + 14 - 1 }}
    >
      {items.map((child, i) => {
        const last = i === items.length - 1;
        return (
          <div key={i} className="relative pl-6">
            {last ? (
              <span
                aria-hidden
                className="absolute left-0 w-5 rounded-bl-lg border-b-2 border-l-2 border-line"
                style={{ top: -6, height: ICON_CENTER + 6 + 1 }}
              />
            ) : (
              <>
                <span
                  aria-hidden
                  className="absolute bottom-0 left-0 w-[2px] bg-line"
                  style={{ top: i === 0 ? -6 : 0 }}
                />
                <span
                  aria-hidden
                  className="absolute left-0 h-[2px] w-5 bg-line"
                  style={{ top: ICON_CENTER - 1 }}
                />
              </>
            )}
            {child}
          </div>
        );
      })}
    </div>
  );
}

/* ── 沿著流程移動的小圖示（純裝飾，aria-hidden） ─────── */

/** 小文件：頂端一條色帶 + 兩條假文字。寬 40、高 52 */
export function MiniDoc({
  tone = 'blue',
  rotate = 0,
  className = '',
}: {
  tone?: Tone;
  rotate?: number;
  className?: string;
}) {
  return (
    <span
      className={`flex h-[52px] w-10 flex-col overflow-hidden rounded-md bg-panel ${thinFrame} border-line ${className}`}
      style={{ transform: rotate ? `rotate(${rotate}deg)` : undefined }}
      aria-hidden
    >
      <span className={`h-3 shrink-0 ${solidBg[tone]}`} />
      <span className="mx-1 mt-1.5 h-1.5 shrink-0 rounded-full bg-faint/30" />
      <span className="mx-1 mt-1 h-1.5 w-1/2 shrink-0 rounded-full bg-faint/30" />
    </span>
  );
}

/** 小表格：第一列是色帶的表頭。預設 3 欄 × 4 列 */
export function MiniTable({
  tone = 'teal',
  cols = 3,
  rows = 4,
  className = '',
}: {
  tone?: Tone;
  cols?: number;
  rows?: number;
  className?: string;
}) {
  return (
    <span
      className={`inline-grid overflow-hidden rounded-md bg-panel ${thinFrame} border-line ${className}`}
      style={{ gridTemplateColumns: `repeat(${cols}, 22px)` }}
      aria-hidden
    >
      {Array.from({ length: cols * rows }, (_, k) => (
        <span
          key={k}
          className={`h-3 border-line-soft ${
            k < cols ? solidBg[tone] : 'border-t'
          } ${k % cols === 0 ? '' : 'border-l'}`}
        />
      ))}
    </span>
  );
}

/** 小 diff：紅的是刪掉的行、綠的是加上的行（形狀也不同：− 與 +）。寬 44、高 52 */
export function MiniDiff({
  removed = 1,
  added = 2,
  className = '',
}: {
  removed?: number;
  added?: number;
  className?: string;
}) {
  const lines = [
    ...Array.from({ length: removed }, () => 'del' as const),
    ...Array.from({ length: added }, () => 'add' as const),
  ].slice(0, 4);
  return (
    <svg
      viewBox="0 0 44 52"
      width={44}
      height={52}
      className={`shrink-0 ${className}`}
      aria-hidden
    >
      <rect
        x={1.5}
        y={1.5}
        width={41}
        height={49}
        rx={5}
        fill="var(--color-panel)"
        stroke="var(--color-line)"
        strokeWidth={2}
      />
      {lines.map((kind, i) => {
        const y = 11 + i * 10;
        const color = kind === 'del' ? 'var(--color-coral)' : 'var(--color-teal)';
        return (
          <g key={i}>
            <path
              d={kind === 'del' ? `M7 ${y} H13` : `M7 ${y} H13 M10 ${y - 3} V${y + 3}`}
              stroke={color}
              strokeWidth={2}
              strokeLinecap="round"
            />
            <rect x={16} y={y - 2.5} width={i % 2 ? 16 : 21} height={5} rx={2.5} fill={color} />
          </g>
        );
      })}
    </svg>
  );
}
