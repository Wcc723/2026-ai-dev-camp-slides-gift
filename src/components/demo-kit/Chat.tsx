import type { ReactNode } from 'react';
import { solidFrame, thinFrame } from './tones';

/**
 * 對話的零件：你說的話、AI 的回答、AI 的頭像、「思考中」、要你按允許的確認卡。
 *
 * 何時用：示範跟 AI 的一來一往（提示詞怎麼寫、AI 怎麼回、Agent 什麼時候停下來問你）。
 * 通常放在 AppWindow 的 body 裡，body 給 `flex flex-col gap-4`。
 * 何時不要用：
 * - 要給學員照抄的提示詞 → PromptCard（有複製鈕、保留換行）
 * - 終端機裡的指令與輸出 → AppWindow variant="terminal" + TermLine
 *
 * AI 的頭像是 CSS 圓 + 「AI」字樣或一個 SVG 小機器人，不要用任何點陣圖或吉祥物。
 */

/* ── 頭像 ─────────────────────────────────────────────── */

export function AiAvatar({
  size = 52,
  variant = 'bot',
  className = '',
}: {
  /** 直徑（舞台像素），預設 52 */
  size?: number;
  /** bot：SVG 小機器人；mono：「AI」兩個字 */
  variant?: 'bot' | 'mono';
  className?: string;
}) {
  return (
    <span
      className={`inline-grid shrink-0 place-items-center rounded-full bg-ink-soft ${thinFrame} border-line ${className}`}
      style={{ width: size, height: size }}
      aria-hidden
    >
      {variant === 'mono' ? (
        <span
          className="font-display leading-none font-bold text-acid"
          style={{ fontSize: Math.max(16, Math.round(size * 0.36)) }}
        >
          AI
        </span>
      ) : (
        <svg
          viewBox="0 0 32 32"
          width={Math.round(size * 0.7)}
          height={Math.round(size * 0.7)}
        >
          {/* 天線 */}
          <path
            d="M16 4.5 V8"
            stroke="var(--color-acid)"
            strokeWidth={2.2}
            strokeLinecap="round"
          />
          <circle cx={16} cy={3.6} r={2.4} fill="var(--color-acid)" />
          {/* 頭 */}
          <rect
            x={5}
            y={8.5}
            width={22}
            height={18}
            rx={6}
            fill="var(--color-panel)"
            stroke="var(--color-acid)"
            strokeWidth={2.2}
          />
          {/* 眼睛與嘴 */}
          <rect x={10.2} y={14} width={3.6} height={5} rx={1.8} fill="var(--color-acid)" />
          <rect x={18.2} y={14} width={3.6} height={5} rx={1.8} fill="var(--color-acid)" />
          <path
            d="M13 22.4 Q16 24.2 19 22.4"
            fill="none"
            stroke="var(--color-acid)"
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        </svg>
      )}
    </span>
  );
}

/* ── 對話泡泡 ─────────────────────────────────────────── */

/** 你說的話：靠右、實心 acid、右下角是尖的 */
export function UserBubble({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex justify-end ${className}`}>
      <p
        className={`max-w-[80%] rounded-3xl rounded-br-md bg-acid px-5 py-3 text-[22px] leading-relaxed text-on-accent ${solidFrame} border-line`}
      >
        {children}
      </p>
    </div>
  );
}

/**
 * AI 的回答：靠左、頭像在旁邊。typing 為 true 時泡泡裡是「思考中」的三個點。
 * 泡泡是 panel-lift 底，放在白色的視窗裡也分得出來。
 *
 * 泡泡的寬度上限：寬的欄（約 670 以上）是整列的 84%，右邊留一段空白，看得出是對話；
 * 窄的欄（側欄、卡片裡）直接用到頭像右邊剩下的全部寬度。以前一律 84% 時，
 * 400～600 寬的欄裡泡泡比「扣掉頭像的空間」還窄，一行剛好放得下的短句會被擠成兩行
 * （或包了 whitespace-nowrap 的字壓進右內距）。
 */
/** AiBubble 頭像與泡泡之間的距離（gap-3） */
const BUBBLE_GAP = 12;

export function AiBubble({
  children,
  typing = false,
  typingLabel,
  avatar = 'bot',
  avatarSize = 52,
  className = '',
}: {
  children?: ReactNode;
  typing?: boolean;
  /** typing 時三個點旁邊的字，預設「思考中」（轉給 TypingDots 的 label） */
  typingLabel?: string;
  /** 頭像樣式；給 false 不放頭像 */
  avatar?: 'bot' | 'mono' | false;
  avatarSize?: number;
  className?: string;
}) {
  return (
    <div className={`flex items-end gap-3 ${className}`}>
      {avatar && <AiAvatar size={avatarSize} variant={avatar} />}
      <div
        className={`min-w-0 rounded-3xl rounded-bl-md bg-panel-lift px-5 py-3 text-[22px] leading-relaxed text-paper ${thinFrame} border-line`}
        // 上限：扣掉頭像之後的寬度，與「整列 84%、至少 560」取小的那個（見上面的說明）
        style={{
          maxWidth: `min(100% - ${avatar ? avatarSize + BUBBLE_GAP : 0}px, max(84%, 560px))`,
        }}
      >
        {typing ? <TypingDots bare label={typingLabel} /> : children}
      </div>
    </div>
  );
}

/** 小螢幕（手機、側欄）裡的一句話，字級 17 */
export function MiniBubble({
  from,
  children,
  className = '',
}: {
  from: 'you' | 'ai';
  children: ReactNode;
  className?: string;
}) {
  return from === 'you' ? (
    <p
      className={`max-w-[88%] self-end rounded-2xl rounded-br-sm bg-acid px-3 py-1.5 text-[17px] leading-snug text-on-accent ${solidFrame} border-line ${className}`}
    >
      {children}
    </p>
  ) : (
    <p
      className={`max-w-[92%] self-start rounded-2xl rounded-bl-sm bg-panel-lift px-3 py-1.5 text-[17px] leading-snug text-paper ${thinFrame} border-line ${className}`}
    >
      {children}
    </p>
  );
}

/**
 * 「思考中」：三個依序跳動的點 + 一個詞。減少動態效果時點不跳。
 * bare：不要外框膠囊（放進 AiBubble 裡用；AiBubble 的 typing 會自動用這個）。
 */
export function TypingDots({
  label = '思考中',
  bare = false,
  className = '',
}: {
  label?: string;
  bare?: boolean;
  className?: string;
}) {
  return (
    <span
      role="status"
      aria-label={`AI ${label}`}
      className={`inline-flex items-center gap-3 ${
        bare
          ? ''
          : `h-11 rounded-full bg-panel-lift px-4 ${thinFrame} border-line`
      } ${className}`}
    >
      <span className="flex h-6 items-end gap-1.5" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="animate-reveal-hint size-2.5 rounded-full bg-acid"
            style={{ animationDelay: `${i * 160}ms`, animationDuration: '900ms' }}
          />
        ))}
      </span>
      <span className="text-[19px] text-muted" aria-hidden>
        {label}…
      </span>
    </span>
  );
}

/* ── 確認卡 ───────────────────────────────────────────── */

export type AskChoice = 'yes' | 'no';

/**
 * Agent 停下來問你：一句問題、「允許」「先不要」兩顆按鈕；按了之後被選的那顆亮起來、兩顆都鎖住。
 *
 * - 給 onChoose：真的可以按（受控：value 由你保管，按下時 onChoose 收到 'yes' | 'no'）
 * - 不給 onChoose：純展示，value 決定畫面停在哪個狀態
 *
 * 左邊 6px 的 amber 粗框 + 「需要你確認」是它的狀態訊號，不只靠底色。
 */
export function AskCard({
  children,
  title = '需要你確認',
  yes = '允許',
  no = '先不要',
  value = null,
  onChoose,
  size = 'md',
  className = '',
}: {
  /** 問題本身 */
  children: ReactNode;
  title?: string;
  yes?: string;
  no?: string;
  value?: AskChoice | null;
  onChoose?: (choice: AskChoice) => void;
  /** md：問題 21px；sm：問題 17px（小螢幕裡） */
  size?: 'md' | 'sm';
  className?: string;
}) {
  const sm = size === 'sm';
  const pill = (choice: AskChoice, text: string) => {
    const chosen = value === choice;
    const idle = value === null;
    const look = chosen
      ? `bg-highlight text-paper ${thinFrame}`
      : idle && choice === 'yes'
        ? `bg-acid text-on-accent ${solidFrame}`
        : `bg-panel text-paper ${thinFrame}`;
    const body = (
      <>
        {chosen && <span aria-hidden>✓</span>}
        {text}
      </>
    );
    const cls = `inline-flex items-center gap-1.5 rounded-full font-bold whitespace-nowrap border-line ${
      sm ? 'h-8 px-3 text-[16px]' : 'h-10 px-4 text-[19px]'
    } ${look}`;
    return onChoose ? (
      <button
        key={choice}
        type="button"
        disabled={!idle}
        aria-pressed={chosen}
        onClick={() => onChoose(choice)}
        className={`${cls} ${idle ? 'pressable' : 'cursor-default'}`}
      >
        {body}
      </button>
    ) : (
      <span key={choice} className={cls}>
        {body}
      </span>
    );
  };

  return (
    <div
      className={`flex flex-col rounded-2xl border-l-[6px] border-l-amber bg-panel ${
        sm ? 'gap-2 px-3 py-2.5' : 'gap-3 px-5 py-4'
      } ${thinFrame} border-line ${className}`}
    >
      <p
        className={`flex items-center gap-2 font-bold text-amber ${sm ? 'text-[16px]' : 'text-[17px]'}`}
      >
        <span aria-hidden>⚠</span>
        {title}
      </p>
      <p
        className={`leading-snug text-paper ${sm ? 'text-[17px]' : 'text-[21px]'}`}
      >
        {children}
      </p>
      <div className="flex flex-wrap gap-2" role="group" aria-label={title}>
        {pill('yes', yes)}
        {pill('no', no)}
      </div>
    </div>
  );
}
