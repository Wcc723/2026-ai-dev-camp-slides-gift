import { MenuButton } from './MenuButton';

interface SlideHeaderProps {
  title: string;
  stepTitle: string;
  /** 目前第幾步（1 起算） */
  currentStep: number;
  /** 每一步的標題，課程選單的「本份簡報目錄」用 */
  stepTitles: string[];
  /** 跳到第 index 步（0 起算） */
  onGoTo: (index: number) => void;
  /** 頁首頁尾的倍率（SlideTemplate 的 useChromeScale），1 就是 1920×1080 時的大小 */
  scale?: number;
}

/**
 * 頁首：滿版寬度，1920×1080 時 84 CSS 像素高（見 SlideTemplate）。
 *
 * 尺寸都用 1920×1080 時的像素寫，再用 CSS zoom 整條等比縮放：
 * zoom 會重新排版（不是 transform 的點陣放大），字一樣銳利，滿版的寬度也不受影響。
 *
 * 長相交給主題：頂端細條（chrome-stripe）、底色（chrome）、簡報名稱前綴（label-prefix）、
 * 字體（font-display）都由 `src/styles/themes/<id>.css` 決定，這裡不判斷現在是哪一套。
 */
export function SlideHeader({
  title,
  stepTitle,
  currentStep,
  stepTitles,
  onGoTo,
  scale = 1,
}: SlideHeaderProps) {
  const totalSteps = stepTitles.length;

  return (
    <header
      style={{ zoom: scale }}
      className="relative z-20 flex h-[84px] shrink-0 items-center gap-6 border-b-[length:var(--frame-width)] border-line bg-chrome px-12"
    >
      {/* 主題的頂端細條：裝飾用、不承擔語意 */}
      <span aria-hidden className="chrome-stripe absolute inset-x-0 top-0" />

      <MenuButton
        scale={scale}
        toc={{ titles: stepTitles, current: currentStep - 1, onGoTo }}
      />

      <span className="h-9 w-px shrink-0 bg-line-soft" />

      <div className="min-w-0 flex-1">
        <p className="label-prefix truncate font-display text-[16px] tracking-[0.14em] text-faint">
          {title}
        </p>
        <h1 className="mt-0.5 truncate font-display text-[28px] leading-tight font-semibold text-paper">
          {stepTitle}
        </h1>
      </div>

      <div className="flex shrink-0 items-baseline gap-2 font-display tabular-nums">
        <span className="text-[32px] leading-none font-semibold text-acid">
          {String(currentStep).padStart(2, '0')}
        </span>
        <span className="text-[20px] text-faint">
          / {String(totalSteps).padStart(2, '0')}
        </span>
      </div>
    </header>
  );
}
