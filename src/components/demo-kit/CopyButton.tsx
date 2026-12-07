import { useEffect, useState } from 'react';
import { writeClipboard } from './clipboard';
import { thinFrame } from './tones';

/** CopyButton 畫面上的兩個字：還沒按、按下去之後 */
export interface CopyLabels {
  copy: string;
  copied: string;
}

const DEFAULT_LABELS: CopyLabels = { copy: '複製', copied: '已複製' };

/** 念給螢幕閱讀器的名稱：中文直接接（複製提示詞），兩邊都是英數字時中間補一個空格（Copy prompt） */
function spoken(verb: string, what: string) {
  const latin = /[A-Za-z0-9]$/.test(verb) && /^[A-Za-z0-9]/.test(what);
  return latin ? `${verb} ${what}` : `${verb}${what}`;
}

/**
 * CopyButton：一鍵複製投影片上那段文字。按下去圖示變勾、字變「已複製」、底色換成 highlight，1.5 秒後回來。
 *
 * 何時用：提示詞、指令、設定檔片段，這些學員下課要自己貼的東西。
 * 何時不要用：
 * - 要複製的跟畫面上顯示的不一樣 → 不要。複製的字必須一字不差等於投影片上看到的字
 * - 一整份程式碼 → CodeBlock 已經有自己的呈現，不必再加
 *
 * what 是螢幕閱讀器念的「複製什麼」：what="指令" → 「複製指令」。
 * labels 換掉畫面上的兩個字，例如 { copy: '拷貝', copied: '已拷貝' }。螢幕閱讀器念的是「這兩個字＋what」
 * （「拷貝指令」「已拷貝指令」），所以兩個字都寫成動詞。
 * 兩個字疊在同一格裡（寬度取長的那個），按下去寬度不會變，旁邊的東西不會被推動。
 */
export function CopyButton({
  text,
  what = '提示詞',
  labels,
  size = 'md',
  className = '',
}: {
  /** 要複製的原文（跟畫面上一字不差） */
  text: string;
  what?: string;
  /** 畫面上的「複製／已複製」，預設 { copy: '複製', copied: '已複製' }；只給一個就只換那一個 */
  labels?: Partial<CopyLabels>;
  /** md：高 40、字 19；sm：高 34、字 17 */
  size?: 'md' | 'sm';
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const sm = size === 'sm';
  const words = { ...DEFAULT_LABELS, ...labels };

  return (
    <button
      type="button"
      onClick={async () => setCopied(await writeClipboard(text))}
      aria-label={spoken(copied ? words.copied : words.copy, what)}
      className={`pressable inline-flex shrink-0 items-center gap-1.5 rounded-full font-bold whitespace-nowrap text-paper ${thinFrame} border-line ${
        sm ? 'h-[34px] px-3 text-[17px]' : 'h-10 px-4 text-[19px]'
      } ${copied ? 'bg-highlight' : 'bg-panel hover:bg-panel-lift'} ${className}`}
    >
      <svg
        className={sm ? 'size-4' : 'size-[18px]'}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        viewBox="0 0 24 24"
        aria-hidden
      >
        {copied ? (
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        ) : (
          <>
            <rect x="9" y="9" width="11" height="11" rx="2" />
            <path
              strokeLinecap="round"
              d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3"
            />
          </>
        )}
      </svg>
      <span className="grid" aria-hidden>
        <span className={`col-start-1 row-start-1 ${copied ? 'invisible' : ''}`}>
          {words.copy}
        </span>
        <span className={`col-start-1 row-start-1 ${copied ? '' : 'invisible'}`}>
          {words.copied}
        </span>
      </span>
    </button>
  );
}
