interface NavigationControlsProps {
  currentStep: number;
  stepTitles: string[];
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onGoTo: (index: number) => void;
  /** 頁首頁尾的倍率（SlideTemplate 的 useChromeScale），1 就是 1920×1080 時的大小 */
  scale?: number;
}

const buttonClass =
  'flex items-center gap-3 rounded-lg border-frame px-6 py-2.5 font-display text-[20px] font-semibold transition-[filter,background-color,color,border-color] disabled:cursor-not-allowed disabled:opacity-35 disabled:shadow-none';

/** 頁數超過這個值，進度條每 5 段分成一組，30 頁時才數得出位置 */
const GROUP_THRESHOLD = 20;
const GROUP_SIZE = 5;

/**
 * 頁尾：滿版寬度，1920×1080 時 76 CSS 像素高，跟頁首一樣用 zoom 整條等比縮放。
 */
export function NavigationControls({
  currentStep,
  stepTitles,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  onGoTo,
  scale = 1,
}: NavigationControlsProps) {
  const grouped = stepTitles.length > GROUP_THRESHOLD;

  return (
    <nav
      style={{ zoom: scale }}
      className="relative z-10 flex h-[76px] shrink-0 items-center gap-8 border-t-[length:var(--frame-width)] border-line bg-chrome px-12"
    >
      <button
        type="button"
        onClick={onPrev}
        disabled={!hasPrev}
        className={`${buttonClass} elevate-sm border-line bg-panel text-paper enabled:hover:bg-panel-lift`}
      >
        <svg
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          viewBox="0 0 24 24"
          aria-hidden
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 19l-7-7 7-7"
          />
        </svg>
        上一步
      </button>

      {/*
        進度條：每一段都可以直接點擊跳頁，直播時很好用。
        三種狀態同時用「顏色」與「高度」區分，不是只靠顏色：
        目前（acid、最高）> 看過（實心 faint、中）> 還沒看（line-soft、最矮）。
        頁數多時每 5 段之間多留一點空隙，30 頁也數得出「第四組的第二頁」。
        滑過去會在上方浮出「21・對話氣泡」，不靠要等很久的原生 title。
      */}
      <ol className="flex flex-1 items-center gap-1.5">
        {stepTitles.map((stepTitle, index) => {
          const position = index + 1;
          const isCurrent = position === currentStep;
          const state = isCurrent
            ? 'h-3 bg-acid'
            : position < currentStep
              ? 'h-2 bg-faint'
              : 'h-1.5 bg-line-soft';
          const groupStart = grouped && index > 0 && index % GROUP_SIZE === 0;

          return (
            <li
              key={`${stepTitle}-${index}`}
              className={`relative flex-1 ${groupStart ? 'ml-3' : ''}`}
            >
              <button
                type="button"
                onClick={() => onGoTo(index)}
                aria-label={`跳到第 ${position} 步：${stepTitle}`}
                aria-current={isCurrent ? 'step' : undefined}
                className="peer group flex h-9 w-full items-center"
              >
                <span
                  className={`w-full rounded-full transition-colors group-hover:bg-acid/60 ${state}`}
                />
              </button>
              <span
                aria-hidden
                className="elevate-sm pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 rounded-lg border-frame border-line bg-panel px-3 py-1.5 text-[16px] whitespace-nowrap text-paper opacity-0 transition-opacity peer-hover:opacity-100 peer-focus-visible:opacity-100"
              >
                <span className="font-display text-acid tabular-nums">
                  {String(position).padStart(2, '0')}
                </span>
                ・{stepTitle}
              </span>
            </li>
          );
        })}
      </ol>

      {/* hover 用 brightness 而不是手調的 hex，換主題不用跟著改 */}
      <button
        type="button"
        onClick={onNext}
        disabled={!hasNext}
        className={`${buttonClass} elevate-sm border-acid bg-acid text-on-accent enabled:hover:brightness-110`}
      >
        下一步
        <svg
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          viewBox="0 0 24 24"
          aria-hidden
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </nav>
  );
}
