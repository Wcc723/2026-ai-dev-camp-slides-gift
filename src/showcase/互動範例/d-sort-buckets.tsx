import { useState, type ReactNode } from 'react';
import {
  Badge,
  FolderGlyph,
  Tag,
  pillClass,
  prefersReducedMotion,
  solidBg,
  solidFrame,
  thinFrame,
  tintBg,
  toneBorder,
  toneEdge,
  toneText,
  toneVar,
  useEntered,
  type Tone,
} from '../../components/demo-kit';

/*
 * SortBuckets：二選一的分類題，先猜再點
 *
 * 用途：「這個該放哪一邊？」這種判斷題，講師直接念答案很快就忘；
 * 讓台下先喊，講師再點中間的項目，答案才落到左邊或右邊。
 * 這是「揭曉」不是「考試」：沒有對錯計分，點下去就是公布答案。
 *   - 點了的項目換成那一邊的底色，再加一個箭頭（← 或 →）和那一邊的名字，答案不只靠顏色。
 *     項目名稱永遠從同一個 x 開始（箭頭固定在最右邊的槽），揭曉後一欄還是對齊的
 *   - 同時有一張小卡滑進那一欄，卡上帶一句理由
 *   - 「重來一次」全部收回；「全部揭曉」一次公布（兩顆都在中欄底部，md 尺寸）
 *   - 項目預設畫成檔案：前面一個檔案圖示、等寬字；. 開頭的隱藏檔（.env）後面加一顆「隱藏檔」小標籤
 *
 * 容量：中間的項目 4～6 個（6 個就是 785 高的上限，實測過五套主題；更多就把 ITEM_H 調小），
 *   兩邊各最多 4 張（放置區照答案多的那一邊留高度）。檔名約 16 個英數字、
 *   kind: 'text' 的項目約 12 個中文字（不換行）、why 20 字內、
 *   兩邊的名字 6 字內（揭曉後的實心標籤要放得進項目列）。
 *
 * 要改的常數：QUESTION、HINT（題目下面那一句，給台下看；空字串就不顯示）、BUCKETS、ITEMS，
 *   畫面上其他固定的字（「隱藏檔」、空欄的提示、進度、按鈕）與螢幕閱讀器念的字在 TEXT。
 * 依賴：只 import demo-kit，不用同資料夾的其他檔案；整個檔案複製過去就能用。
 *
 * 給講者的操作（畫面上不寫）：先讓大家喊答案，再點中間的項目揭曉；「全部揭曉」一次公布。
 *
 * 資料怎麼改：
 *   - BUCKETS.left / BUCKETS.right：兩邊的名字、一句「為什麼」、顏色、圖示（yes 打勾、no 禁止）
 *   - ITEMS：中間的項目。side 是答案在哪一邊，why 是落進去那張卡的理由（20 字內）
 *     kind 決定項目怎麼畫（不寫就是 'file'）：
 *       'file'   檔案圖示 + 等寬字（README.md），. 開頭的加「隱藏檔」標籤（.env）
 *       'folder' 資料夾圖示 + 等寬字，名字建議加 /（node_modules/）
 *       'text'   不畫圖示、一般字體、不加標籤：項目不是檔名時用（例如「每次對話都要遵守的規則」「open() / read()」）
 *     同一題最好全部是同一種：檔案與一般的句子混在一起，有的有圖示、有的沒有，左邊對不齊
 *
 * 要注意：
 *   - 兩邊的放置區高度照「答案最多的那一邊有幾張」算好（PER_SIDE × CARD_H），揭曉時版面不會跳，
 *     全部揭曉後也不會留下一大片空框。三欄整組在內容區垂直置中。
 *   - 中間的項目揭曉後就停用（disabled），不會被多點一下又收回去。
 */

/* ── 資料 ─────────────────────────────────────────────── */

type Side = 'left' | 'right';

const QUESTION = '這個檔案要不要 commit 進版控？';
/** 題目下面那一句：給台下看的（講者的操作寫在檔頭）。空字串就不顯示 */
const HINT = '先喊出你的答案，再一起揭曉。';

const BUCKETS: Record<Side, { name: string; why: string; tone: Tone; icon: 'yes' | 'no' }> = {
  left: { name: '要 commit', why: '別人 clone 下來就要用到的檔案', tone: 'teal', icon: 'yes' },
  right: { name: '不要 commit', why: '金鑰，或指令就能重新產生的東西', tone: 'coral', icon: 'no' },
};

/** 項目怎麼畫：file 檔案（預設）、folder 資料夾、text 一般的字（不是檔名的判斷題） */
type ItemKind = 'file' | 'folder' | 'text';

const ITEMS: readonly { name: string; kind?: ItemKind; side: Side; why: string }[] = [
  { name: '.env', side: 'right', why: '放的是金鑰，進版控等於公開' },
  { name: 'README.md', side: 'left', why: '新同事和 AI 第一個讀的說明' },
  {
    name: 'node_modules/',
    kind: 'folder',
    side: 'right',
    why: '幾萬個檔案，pnpm install 就裝得回來',
  },
  { name: 'pnpm-lock.yaml', side: 'left', why: '鎖住套件版本，大家裝到的都一樣' },
  { name: 'dist/', kind: 'folder', side: 'right', why: 'build 的產物，每次都會重新產生' },
  { name: 'CLAUDE.md', side: 'left', why: '專案記憶檔，團隊共用同一套約定' },
];

/** 畫面上固定的字。帶參數的是小函式：只改反引號裡的字，${…} 照抄 */
const TEXT = {
  /** . 開頭的檔名後面那顆小標籤（kind: 'text' 的項目不加） */
  hidden: '隱藏檔',
  /** 兩邊的放置區還是空的時候 */
  emptyDrop: '點中間的項目，答案會放到這裡',
  /** 中欄底下：進度與兩顆按鈕 */
  progress: (done: number, total: number) => `已揭曉 ${done}／${total}`,
  revealAll: '全部揭曉',
  restart: '重來一次',
  /** 以下念給螢幕閱讀器聽，畫面上看不到：中間那一排的名稱、還沒揭曉與揭曉後的項目 */
  listLabel: '要分類的項目',
  revealLabel: (name: string) => `${name}，點一下揭曉`,
  answeredLabel: (name: string, bucket: string) => `${name}：${bucket}`,
};

/* ── 版面（舞台像素） ──────────────────────────────────────
 * 寬 1780：左欄 1fr + 中欄 540 + 右欄 1fr，間距 32。
 * 高：兩邊的欄 = 標頭 76 + 間距 20 + 放置區（PER_SIDE 張卡 × CARD_H + 間距 8 + 內距 24）+ 內距 48。
 * 中欄：題目 + 提示約 90、6 顆項目（ITEM_H 68 + 間距 12）、進度 + 一排按鈕 44。
 */
const ITEM_H = 68;
/** 放進欄裡的卡高（檔名一行 + 理由一行） */
const CARD_H = 92;

/** 答案最多的那一邊有幾張：放置區照這個數字留高度 */
const PER_SIDE = Math.max(
  ITEMS.filter((item) => item.side === 'left').length,
  ITEMS.filter((item) => item.side === 'right').length,
);
const DROP_H = PER_SIDE * CARD_H + (PER_SIDE - 1) * 8 + 24 + 4;

/* ── 小零件 ───────────────────────────────────────────── */

/** 兩邊的大圖示：打勾或禁止，畫在實心圓裡 */
function BucketIcon({ icon }: { icon: 'yes' | 'no' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={40}
      height={40}
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {icon === 'yes' ? (
        <path d="M5 12.5 9.5 17 19 7.5" />
      ) : (
        <>
          <circle cx={12} cy={12} r={8} />
          <path d="M6.6 17.4 17.4 6.6" />
        </>
      )}
    </svg>
  );
}

/** 檔案圖示（資料夾用 demo-kit 的 FolderGlyph） */
function FileIcon() {
  return (
    <svg viewBox="0 0 24 28" width={22} height={26} className="shrink-0" aria-hidden>
      <path
        d="M4 2 H15 L21 8 V25 Q21 26 20 26 H4 Q3 26 3 25 V3 Q3 2 4 2 Z"
        fill="var(--color-panel)"
        stroke={toneVar('blue')}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <path
        d="M15 2 V8 H21"
        fill="none"
        stroke={toneVar('blue')}
        strokeWidth={2}
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * 項目的名字。字級跟著外層（text-[24px]…）。
 * file、folder：前面一個圖示槽 + 等寬字，. 開頭的隱藏檔在後面加一顆「隱藏檔」標籤；
 * text：不畫圖示、一般字體，也不加標籤。
 */
function ItemName({ name, kind = 'file' }: { name: string; kind?: ItemKind }) {
  if (kind === 'text') {
    return (
      <span className="block min-w-0 font-semibold whitespace-nowrap text-paper">{name}</span>
    );
  }
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <span className="flex w-8 shrink-0 justify-center">
        {kind === 'folder' ? <FolderGlyph size={28} /> : <FileIcon />}
      </span>
      <span className="font-mono font-semibold whitespace-nowrap text-paper">{name}</span>
      {name.startsWith('.') && (
        <Tag tone="panel" size="sm">
          {TEXT.hidden}
        </Tag>
      )}
    </span>
  );
}

function Arrow({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={30}
      height={30}
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0 text-paper"
      aria-hidden
    >
      {dir === 'left' ? (
        <path d="M20 12 H5 M11 5.5 4.5 12 11 18.5" />
      ) : (
        <path d="M4 12 H19 M13 5.5 19.5 12 13 18.5" />
      )}
    </svg>
  );
}

/** 揭曉時滑進欄裡的卡：掛上去先在中間那一側、透明，兩幀後滑到原位 */
function Arrive({ from, children }: { from: Side; children: ReactNode }) {
  const entered = useEntered();
  const still = prefersReducedMotion();
  return (
    <li
      style={{
        opacity: entered ? 1 : 0,
        // 左欄的卡從右邊（中欄那側）滑進來，右欄的從左邊
        transform: entered ? 'none' : `translateX(${from === 'left' ? 72 : -72}px)`,
        transition: still
          ? 'none'
          : 'opacity 280ms ease, transform 520ms cubic-bezier(0.22, 1.2, 0.36, 1)',
      }}
    >
      {children}
    </li>
  );
}

function BucketColumn({ side, answered }: { side: Side; answered: readonly number[] }) {
  const bucket = BUCKETS[side];
  const found = answered.filter((i) => ITEMS[i].side === side);
  return (
    <section
      aria-label={bucket.name}
      className="elevate-sm flex flex-col gap-5 rounded-2xl border-frame border-line bg-panel p-6"
    >
      <header className="flex shrink-0 items-center gap-5">
        <Badge size={76} tone={bucket.tone} label={bucket.name}>
          <BucketIcon icon={bucket.icon} />
        </Badge>
        <span className="flex min-w-0 flex-col gap-1">
          <span className="font-display text-[32px] leading-tight font-bold text-paper">
            {bucket.name}
          </span>
          <span className="text-[20px] leading-snug text-muted">{bucket.why}</span>
        </span>
      </header>
      <ul
        className="flex shrink-0 flex-col gap-2 rounded-xl border-2 border-dashed border-line bg-ink-soft p-3"
        style={{ height: DROP_H }}
      >
        {found.length === 0 && (
          <li className="m-auto flex flex-col items-center gap-4 px-4 text-center text-[20px] text-muted">
            <span
              aria-hidden
              className={`grid size-[104px] place-items-center rounded-full border-[3px] border-dashed ${toneBorder[bucket.tone]} ${toneText[bucket.tone]}`}
            >
              <BucketIcon icon={bucket.icon} />
            </span>
            {TEXT.emptyDrop}
          </li>
        )}
        {found.map((i) => (
          <Arrive key={ITEMS[i].name} from={side}>
            <div
              className={`flex flex-col justify-center gap-0.5 rounded-xl px-4 ${thinFrame} border-line border-l-[6px] ${toneEdge[bucket.tone]} ${tintBg[bucket.tone]}`}
              style={{ height: CARD_H }}
            >
              <span className="flex h-10 items-center text-[24px]">
                <ItemName name={ITEMS[i].name} kind={ITEMS[i].kind} />
              </span>
              <span className="text-[20px] leading-snug text-muted">{ITEMS[i].why}</span>
            </div>
          </Arrive>
        ))}
      </ul>
    </section>
  );
}

/* ── 元件 ─────────────────────────────────────────────── */

export function SortBuckets() {
  const [answered, setAnswered] = useState<number[]>([]);
  const reveal = (i: number) => setAnswered((list) => (list.includes(i) ? list : [...list, i]));
  const allDone = answered.length === ITEMS.length;

  return (
    <div className="grid size-full max-w-[1780px] grid-cols-[minmax(0,1fr)_540px_minmax(0,1fr)] items-center gap-8 pb-2">
      <BucketColumn side="left" answered={answered} />

      <div className="flex flex-col justify-center gap-6">
        <div className="flex flex-col items-center gap-1.5 text-center">
          <p className="font-display text-[30px] leading-snug font-bold text-paper">{QUESTION}</p>
          {HINT && <p className="text-[20px] text-muted">{HINT}</p>}
        </div>

        <ul className="flex flex-col gap-3" aria-label={TEXT.listLabel}>
          {ITEMS.map((item, i) => {
            const done = answered.includes(i);
            const bucket = BUCKETS[item.side];
            return (
              <li key={item.name}>
                <button
                  type="button"
                  disabled={done}
                  onClick={() => reveal(i)}
                  aria-label={
                    done ? TEXT.answeredLabel(item.name, bucket.name) : TEXT.revealLabel(item.name)
                  }
                  className={`flex w-full items-center gap-3 rounded-2xl border-frame border-line px-4 text-left text-[24px] disabled:cursor-default ${
                    done ? tintBg[bucket.tone] : 'pressable bg-panel hover:bg-panel-lift'
                  }`}
                  style={{ height: ITEM_H }}
                >
                  <span className="min-w-0 flex-1">
                    <ItemName name={item.name} kind={item.kind} />
                  </span>
                  {done ? (
                    <span
                      className={`inline-flex h-[34px] shrink-0 items-center rounded-full px-3.5 text-[18px] leading-none font-bold whitespace-nowrap text-on-accent ${solidBg[bucket.tone]} ${solidFrame} border-line`}
                    >
                      {bucket.name}
                    </span>
                  ) : (
                    <span
                      className="shrink-0 font-display text-[26px] font-bold text-muted"
                      aria-hidden
                    >
                      ？
                    </span>
                  )}
                  {/* 箭頭固定在最右邊的 32px 槽：要 commit ←、不要 commit →，檔名不會跟著左右跳 */}
                  <span className="flex w-8 shrink-0 justify-center">
                    {done && <Arrow dir={item.side} />}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center justify-center gap-4">
          <span className="font-display text-[22px] font-bold whitespace-nowrap text-paper tabular-nums">
            {TEXT.progress(answered.length, ITEMS.length)}
          </span>
          <button
            type="button"
            className={pillClass(false)}
            disabled={allDone}
            onClick={() => setAnswered(ITEMS.map((_, i) => i))}
          >
            {TEXT.revealAll}
          </button>
          <button type="button" className={pillClass(false)} onClick={() => setAnswered([])}>
            {TEXT.restart}
          </button>
        </div>
      </div>

      <BucketColumn side="right" answered={answered} />
    </div>
  );
}
