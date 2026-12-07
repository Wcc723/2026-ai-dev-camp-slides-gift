import type { ReactNode } from 'react';
import { solidFrame } from './tones';

/**
 * AppWindow：一個假的視窗框。三種長相：
 * - window：一般 App（標題列 + 內容）
 * - browser：多一條網址列（給 url）
 * - terminal：終端機，內容區是程式碼井的底色、等寬字；裡面放 TermLine
 *
 * 何時用：要讓學員「認得這是在哪個畫面裡發生的」：對話視窗、編輯器、瀏覽器、終端機。
 * 何時不要用：
 * - 只是想要一張卡片 → 直接 `rounded-2xl border-frame border-line bg-panel`，不必假裝成視窗
 * - 真的截圖 → 不要用任何截圖或點陣圖，用零件拼出來
 *
 * 尺寸：視窗本身不定高，由外面決定（給 className="h-[420px]" 或放進 flex 欄 flex-1）。
 * 內容區是 `flex min-h-0 flex-1 flex-col`，表格、清單可以撐滿。
 * 內距預設 window／browser 是 p-6 gap-4、terminal 是 px-6 py-5 gap-1；給 bodyClassName 就整個換掉。
 * 外框有 overflow-hidden（圓角要把標題列裁乾淨）：放不下的內容會被裁掉，溢出稽核會抓到，
 * 而「輕鬆」主題的硬邊陰影在裡面也會被裁，裡面的卡片不要再加 elevate。
 */

export type AppWindowVariant = 'window' | 'browser' | 'terminal';

/** 標題列左邊的三顆圓點 */
export function WindowDots({ size = 14 }: { size?: number }) {
  return (
    <span className="flex shrink-0 items-center gap-2" aria-hidden>
      {['bg-coral', 'bg-amber', 'bg-teal'].map((fill) => (
        <span
          key={fill}
          className={`rounded-full ${fill} ${solidFrame} border-line`}
          style={{ width: size, height: size }}
        />
      ))}
    </span>
  );
}

function UrlBar({ url, sm }: { url: string; sm: boolean }) {
  return (
    <span
      className={`flex min-w-0 flex-1 items-center gap-2 rounded-full bg-ink-soft px-4 font-mono text-muted ${
        sm ? 'h-7 text-[16px]' : 'h-9 text-[17px]'
      }`}
    >
      <svg
        viewBox="0 0 16 16"
        className="size-4 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        aria-hidden
      >
        <rect x="3" y="7" width="10" height="7" rx="1.5" />
        <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" strokeLinecap="round" />
      </svg>
      <span className="min-w-0 truncate">{url}</span>
    </span>
  );
}

const bodyDefault: Record<AppWindowVariant, string> = {
  window: 'gap-4 p-6',
  browser: 'gap-4 p-6',
  terminal: 'gap-1 px-6 py-5 text-[20px] leading-[1.6]',
};

export function AppWindow({
  variant = 'window',
  title,
  url,
  right,
  footer,
  size = 'md',
  elevated = true,
  label,
  className = '',
  bodyClassName,
  children,
}: {
  variant?: AppWindowVariant;
  /** 標題列的字（browser 會放在網址列左邊；terminal 是等寬字） */
  title?: ReactNode;
  /** browser 的網址（虛構的就好，例如 app.example.dev/login） */
  url?: string;
  /** 標題列最右邊的小字（muted），例如「示意」「3 個檔案」 */
  right?: ReactNode;
  /** 視窗底部一條說明 */
  footer?: ReactNode;
  /** md：標題列 52；sm：標題列 40（小視窗、並排三個以上時） */
  size?: 'md' | 'sm';
  /** 外框陰影（elevate），預設 true */
  elevated?: boolean;
  /** 念給螢幕閱讀器聽的視窗名稱 */
  label?: string;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}) {
  const terminal = variant === 'terminal';
  const sm = size === 'sm';
  return (
    <section
      aria-label={label}
      className={`flex min-h-0 flex-col overflow-hidden rounded-2xl border-frame border-line ${
        terminal ? 'bg-code-bg' : 'bg-panel'
      } ${elevated ? 'elevate' : ''} ${className}`}
    >
      <div
        className={`flex shrink-0 items-center border-b-[length:var(--frame-width,1px)] border-line bg-panel-lift ${
          sm ? 'h-10 gap-2.5 px-3' : 'h-[52px] gap-3 px-4'
        }`}
      >
        <WindowDots size={sm ? 11 : 14} />
        {title !== undefined && (
          <div
            className={`flex min-w-0 shrink items-center gap-2 font-semibold whitespace-nowrap text-paper ${
              terminal ? 'font-mono' : ''
            } ${sm ? 'ml-0.5 text-[16px]' : 'ml-1 text-[18px]'} ${
              variant === 'browser' ? '' : 'flex-1'
            }`}
          >
            {title}
          </div>
        )}
        {variant === 'browser' && <UrlBar url={url ?? ''} sm={sm} />}
        {right !== undefined && (
          <div
            className={`ml-auto flex shrink-0 items-center gap-2 whitespace-nowrap text-muted ${
              sm ? 'text-[16px]' : 'text-[17px]'
            }`}
          >
            {right}
          </div>
        )}
      </div>
      <div
        className={`flex min-h-0 flex-1 flex-col ${
          terminal ? 'font-mono text-code-text' : ''
        } ${bodyClassName ?? bodyDefault[variant]}`}
      >
        {children}
      </div>
      {footer !== undefined && (
        <div className="shrink-0 border-t-[length:var(--frame-width,1px)] border-line bg-panel-lift px-5 py-3 text-[20px] leading-snug text-paper">
          {footer}
        </div>
      )}
    </section>
  );
}
