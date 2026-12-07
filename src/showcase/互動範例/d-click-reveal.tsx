import { useEffect, useState, type ReactNode } from 'react';
import { Badge, Tag, TailText, solidBg, solidFrame, type Tone } from '../../components/demo-kit';

/*
 * ClickReveal：先猜，再揭曉
 *
 * 用途：數字或答案有反差的時候（「原本要 2 天，交給 Agent 只要 3 小時」），
 * 直接秀出來就沒有驚喜。一排 2～3 張卡，先讓台下猜，講者再點卡片揭曉。
 * 兩種卡：
 *   - strike（劃掉）：上緣小字是「以前」的做法與數字（當參考），中間是問號；
 *     揭曉時舊數字被一條線從左劃到右，新的數字從上面掉下來，再彈出一顆差距標籤
 *   - cover（掀開）：答案先被一塊實心的蓋子蓋住，點了蓋子往左上掀走，答案等蓋子掀開一半才落下
 *
 * 容量：2～3 張卡（欄數照 CARDS 的張數自動換：2 張兩欄、3 張三欄；超過 3 張會擠出畫面）。
 *   兩種卡可以任意混排、放在任何位置（三張都是 cover、cover 放最右邊都量過，五套主題不會溢出）。
 *   題目 2 行內（約 30 字），afterValue／answer 6 個字以內（96／80px 大字），detail 約 30 字。
 *   2 張與 3 張都實測過五套主題（audit + 點開每一張）。
 *
 * 要改的常數：CARDS（卡片）、INTRO（上面那一句，給台下看；空字串就連同標籤一起不顯示），
 *   其他固定的字（「以前」「答案藏在這裡」「點一下揭曉」）在 TEXT。
 * 依賴：只 import demo-kit，不用同資料夾的其他檔案；整個檔案複製過去就能用。
 *
 * 給講者的操作（不投在畫面上）：
 *   - 每一張先讓台下猜，再點卡片揭曉。
 *   - 揭曉是單向的：點過的卡變成一般的區塊、不能再按，多點一下也不會蓋回去；
 *     換一頁再回來才會重來（直播中手滑也安全）。
 *   - 只吃滑鼠點擊，方向鍵、空白鍵留給翻頁。
 *   - 系統設定「減少動態效果」時，揭曉直接停在最後的樣子、不播動畫。
 *
 * 資料怎麼改：
 *   - strike：topic 題目（問的是「新的」那個值）、before / beforeValue 以前的做法與數字（揭曉前就看得到，當參考）、
 *     after / afterValue 新的（揭曉才出現）、diff 差距標籤、note 角落小字
 *   - cover：topic 題目、answer 大字答案、unit 單位、detail 一句補充、note 角落小字
 *   數字是示意就在 note 寫「示意」，不要讓台下以為是正式數據。
 *
 * 要注意：
 *   - 題目一定要問「揭曉後才出現的值」。題目問的值如果揭曉前就印在卡上，台下就沒東西可猜了。
 */

/* ── 資料 ─────────────────────────────────────────────── */

type RevealCardData =
  | {
      kind: 'strike';
      topic: string;
      before: string;
      beforeValue: string;
      after: string;
      afterValue: string;
      diff: string;
      note: string;
    }
  | {
      kind: 'cover';
      topic: string;
      answer: string;
      unit: string;
      detail: string;
      note: string;
    };

const CARDS: readonly RevealCardData[] = [
  {
    kind: 'strike',
    topic: '30 個元件補測試，交給 Agent 要多久？',
    before: '自己一個一個寫',
    beforeValue: '約 2 天',
    after: '交給 Agent 寫，你負責審',
    afterValue: '約 3 小時',
    diff: '快了約 5 倍',
    note: '數字是示意',
  },
  {
    kind: 'cover',
    topic: '這個 300 行的檔案，大概是多少 token？',
    answer: '約 3,000',
    unit: 'token',
    detail: '一行程式碼粗估 10 個 token；中文、英文、程式碼的換算都不一樣。',
    note: '粗估',
  },
  {
    kind: 'strike',
    topic: '把驗收標準寫清楚之後，要來回幾次？',
    before: '沒寫驗收標準',
    beforeValue: '平均 4 次',
    after: '把驗收標準寫清楚',
    afterValue: '1 次',
    diff: '少來回 3 次',
    note: '數字是示意',
  },
];

/** 上面那一句：給台下看的（講者的操作說明寫在檔頭）。空字串就連同左邊的標籤一起不顯示，卡片往上長 */
const INTRO = '先想好你的答案，再一起揭曉';

/** 畫面上其他固定的字 */
const TEXT = {
  /** INTRO 左邊的標籤 */
  introTag: '先猜再揭曉',
  /** strike 卡：舊做法前的標籤 */
  before: '以前',
  /** 揭曉前的問號底下 */
  hidden: '答案藏在這裡',
  /** 卡片右下角的提示（strike／cover） */
  revealStrike: '點一下揭曉',
  revealCover: '點一下掀開',
};

/** 差距標籤的顏色 */
const DIFF_TONE: Tone = 'teal';
/** 蓋子掀走的動畫長度，要跟 index.css 的 .animate-cover-lift 一樣 */
const LIFT_MS = 560;
/** 掀開的卡：答案等蓋子掀開一半才落下，移動中的蓋子不會跟大字疊在一起 */
const ANSWER_DELAY_MS = 440;

/* ── 版面（舞台像素） ──────────────────────────────────────
 * 高 785：上排 44 + 間距 24 + 卡片 717（INTRO 是空字串時卡片 785）。
 * 寬 1760：三張卡 × 565 + 間距 32；兩張卡 × 864。
 * 卡片內：題目約 90（2 行 28px）+ 中段 flex-1（約 460）+ 底排 48。
 * strike 的中段：上面「以前」一塊（約 120）+ 箭頭 + 新做法一行 + 固定 180 高的答案格
 *   （揭曉前是問號、揭曉後是新數字 + 差距標籤），揭曉前後高度一樣，版面不會跳。
 */
const ANSWER_SLOT_H = 180;

/** 卡片的欄數照張數換（Tailwind 看不到拼接的 class，所以查表） */
const GRID_COLS: Record<number, string> = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3' };

/* ── 小零件 ───────────────────────────────────────────── */

/** 舊的值：字照常顯示，上面一條從左往右畫過去的刪除線 */
function Struck({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <s className={`relative inline-block no-underline ${className}`}>
      {children}
      <span
        aria-hidden
        className="animate-strike-draw absolute top-1/2 -left-[4%] h-[6px] w-[108%] -translate-y-1/2 rounded-full bg-danger"
      />
    </s>
  );
}

/** 「點一下揭曉」：輕輕跳，提醒講師這裡可以點 */
function RevealHint({ children }: { children: ReactNode }) {
  return (
    <span
      className={`animate-reveal-hint inline-flex h-12 items-center gap-2.5 rounded-full bg-acid px-5 text-[22px] font-bold whitespace-nowrap text-on-accent ${solidFrame} border-line`}
    >
      <svg
        viewBox="0 0 24 24"
        width={24}
        height={24}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        {/* 游標：點這張卡 */}
        <path d="M6 3.5 L18.5 13 L12.6 13.9 L15.6 20.2 L13 21.4 L10 15 L6 19 Z" />
      </svg>
      {children}
    </span>
  );
}

function DownArrow() {
  return (
    <svg
      viewBox="0 0 24 24"
      width={36}
      height={36}
      fill="none"
      stroke="var(--color-muted)"
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 4 V19 M6 13 12 19 18 13" />
    </svg>
  );
}

/** 蓋住答案的實心蓋子。揭曉時往左上掀走，播完就從畫面上拿掉 */
function Cover({ lifting }: { lifting: boolean }) {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!lifting) return;
    const timer = window.setTimeout(() => setGone(true), LIFT_MS + 60);
    return () => window.clearTimeout(timer);
  }, [lifting]);
  if (gone) return null;
  return (
    <span
      aria-hidden
      className={`absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 rounded-2xl bg-acid text-on-accent ${solidFrame} border-line ${
        lifting ? 'animate-cover-lift' : ''
      }`}
    >
      <span className="font-display text-[120px] leading-none font-bold">?</span>
      <span className="text-[22px] font-bold">{TEXT.hidden}</span>
    </span>
  );
}

/* ── 卡片的中段：揭曉前、揭曉後 ──────────────────────── */

function StrikeMiddle({
  card,
  revealed,
}: {
  card: Extract<RevealCardData, { kind: 'strike' }>;
  revealed: boolean;
}) {
  return (
    <>
      {/* 以前：揭曉前就看得到，當參考；揭曉時數字被劃掉 */}
      <span className="flex flex-col items-center gap-2">
        <span className="flex items-center gap-3">
          <Tag tone="ink" size="sm">
            {TEXT.before}
          </Tag>
          <span className="text-[21px] font-semibold text-muted">{card.before}</span>
        </span>
        {revealed ? (
          <Struck className="font-display text-[40px] leading-none font-bold text-muted">
            {card.beforeValue}
          </Struck>
        ) : (
          <span className="font-display text-[40px] leading-none font-bold text-muted">
            {card.beforeValue}
          </span>
        )}
      </span>
      <DownArrow />
      <span className="text-[24px] font-bold text-paper">{card.after}</span>
      <span
        className="flex w-full shrink-0 flex-col items-center justify-center gap-3"
        style={{ height: ANSWER_SLOT_H }}
      >
        {revealed ? (
          <>
            <span
              className="animate-value-drop font-display text-[96px] leading-none font-bold whitespace-nowrap text-paper"
              style={{ animationDelay: '260ms' }}
            >
              {card.afterValue}
            </span>
            <span className="animate-bounce-in" style={{ animationDelay: '700ms' }}>
              <span
                className={`inline-flex h-12 items-center rounded-full px-6 text-[24px] font-bold whitespace-nowrap text-on-accent ${solidBg[DIFF_TONE]} ${solidFrame} border-line`}
              >
                {card.diff}
              </span>
            </span>
          </>
        ) : (
          // 問號佔位：跟第 2 張「掀開」卡的蓋子同一個造型
          <span
            aria-hidden
            className={`flex size-full flex-col items-center justify-center gap-1 rounded-2xl bg-acid text-on-accent ${solidFrame} border-line`}
          >
            <span className="font-display text-[96px] leading-none font-bold">?</span>
            <span className="text-[22px] font-bold">{TEXT.hidden}</span>
          </span>
        )}
      </span>
    </>
  );
}

function CoverMiddle({
  card,
  revealed,
}: {
  card: Extract<RevealCardData, { kind: 'cover' }>;
  revealed: boolean;
}) {
  return (
    <span className="relative flex h-[400px] w-full flex-col items-center justify-center gap-5 rounded-2xl bg-ink-soft px-8 text-center">
      {/* 揭曉時答案晚一點才落下：蓋子先掀開一半，移動中的蓋子不會壓著大字閃一下 */}
      <span
        className={`font-display text-[80px] leading-none font-bold whitespace-nowrap text-paper ${
          revealed ? 'animate-value-drop' : ''
        }`}
        style={revealed ? { animationDelay: `${ANSWER_DELAY_MS}ms` } : undefined}
      >
        {card.answer}
        <span className="ml-3 text-[34px]">{card.unit}</span>
      </span>
      <span
        className={`text-[22px] leading-relaxed text-muted ${revealed ? 'animate-value-drop' : ''}`}
        style={revealed ? { animationDelay: `${ANSWER_DELAY_MS + 140}ms` } : undefined}
      >
        <TailText text={card.detail} />
      </span>
      {/* 揭曉前一直蓋著；揭曉時重新掛載成「掀走」的那一版 */}
      <Cover lifting={revealed} />
    </span>
  );
}

/* ── 一張卡 ───────────────────────────────────────────── */

function RevealCard({
  no,
  card,
  revealed,
  onReveal,
}: {
  no: number;
  card: RevealCardData;
  revealed: boolean;
  onReveal: () => void;
}) {
  const base =
    'flex size-full flex-col items-stretch gap-5 rounded-3xl border-frame border-line bg-panel p-8 text-left';
  const body = (
    <>
      <span className="flex h-[84px] shrink-0 items-start gap-4">
        <Badge size={44} tone="acid">
          {no}
        </Badge>
        <span className="min-w-0 flex-1 text-[28px] leading-snug font-bold text-paper">
          <TailText text={card.topic} />
        </span>
      </span>
      <span className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3">
        {card.kind === 'strike' ? (
          <StrikeMiddle card={card} revealed={revealed} />
        ) : (
          <CoverMiddle card={card} revealed={revealed} />
        )}
      </span>
      <span className="flex h-12 shrink-0 items-center justify-between gap-3">
        <Tag tone="ink" size="sm">
          {card.note}
        </Tag>
        {!revealed && (
          <RevealHint>{card.kind === 'cover' ? TEXT.revealCover : TEXT.revealStrike}</RevealHint>
        )}
      </span>
    </>
  );

  // 揭曉後換成一般的區塊：不能再按、也不會再拿到焦點
  if (revealed) return <div className={`elevate ${base}`}>{body}</div>;
  return (
    <button
      type="button"
      onClick={onReveal}
      aria-label={`第 ${no} 題：${card.topic} ${card.kind === 'cover' ? TEXT.revealCover : TEXT.revealStrike}`}
      className={`pressable cursor-pointer ${base}`}
    >
      {body}
    </button>
  );
}

/* ── 元件 ─────────────────────────────────────────────── */

export function ClickReveal() {
  const [revealed, setRevealed] = useState<readonly number[]>([]);

  return (
    <div className="flex size-full max-w-[1760px] flex-col gap-6 pb-2">
      {INTRO && (
        <div className="flex h-11 shrink-0 items-center gap-4">
          <Tag tone="highlight">{TEXT.introTag}</Tag>
          <p className="text-[24px] font-bold text-paper">{INTRO}</p>
        </div>
      )}
      <div className={`grid min-h-0 flex-1 gap-8 ${GRID_COLS[CARDS.length] ?? 'grid-cols-3'}`}>
        {CARDS.map((card, i) => (
          // aria-live 放在不會被換掉的外層：卡片從按鈕換成區塊時，螢幕閱讀器才會念出答案
          <div key={card.topic} aria-live="polite" className="min-h-0">
            <RevealCard
              no={i + 1}
              card={card}
              revealed={revealed.includes(i)}
              onReveal={() => setRevealed((list) => (list.includes(i) ? list : [...list, i]))}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
