import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { SlideTemplateProps } from '../types/slide';
import { isPublic } from '../env';
import { CONTENT_HEIGHT, Stage, STAGE_HEIGHT, STAGE_WIDTH } from '../stage';
import {
  DEFAULT_THEME,
  isThemeId,
  ThemeContext,
  useDocumentTheme,
} from '../themes';
import {
  SlideHeader,
  NavigationControls,
  SlideBodyView,
  Watermark,
  SHOW_WATERMARK,
} from '../components';
import { DeckStepsContext } from '../components/demo-kit';

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
  );
}

/** 頁首頁尾倍率的上下限：再小按鈕就點不到，再大就像一條粗工具列 */
const CHROME_SCALE_MIN = 0.66;
const CHROME_SCALE_MAX = 1.5;

function readChromeScale(): number {
  const fit = Math.min(
    window.innerWidth / STAGE_WIDTH,
    window.innerHeight / STAGE_HEIGHT,
  );
  return Math.min(Math.max(fit, CHROME_SCALE_MIN), CHROME_SCALE_MAX);
}

/**
 * 頁首頁尾的倍率：跟「整張 1920×1080 塞進視窗」的倍率一樣，夾在 0.66–1.5 之間。
 *
 * 頁首頁尾以前是固定的 84／76 CSS 像素，1280×720 時就吃掉 22% 的高度，
 * 內容區反而縮得比 16:9 應有的更小，頁首的字還比內容主文大一倍。
 * 跟著視窗等比縮放之後，16:9 的視窗看起來就是一張完整縮放的投影片；
 * 4:3 的投影機停在下限，頁首不會比內容搶戲。
 */
function useChromeScale(): number {
  const [scale, setScale] = useState(readChromeScale);

  useEffect(() => {
    const update = () => setScale(readChromeScale());
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return scale;
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await document.documentElement.requestFullscreen();
    }
  } catch {
    // 瀏覽器拒絕全螢幕時安靜略過，不影響簡報進行
  }
}

/**
 * 簡報主版型。
 *
 * 鍵盤操作：
 * - → / ↓ / Space / PageDown：下一步
 * - ← / ↑ / PageUp：上一步
 * - Home / End：第一步 / 最後一步
 * - F：全螢幕、B：黑幕、H：隱藏頁首頁尾（滿版）
 *
 * 目前步驟會同步到網址 `?s=3`，直播中可以直接跳頁或分享特定頁面。
 *
 * 主題：`theme` 是這份簡報的主題（寫在 slides.ts 的 slideTheme），沒給就用預設。
 * 網址加 `?theme=dev` 可以臨時換一套預覽（課程選單的「切換主題」也是改這個參數），
 * 翻頁時會保留它，所以整份簡報都會用同一套看。
 */
export function SlideTemplate({
  title,
  subtitle,
  steps,
  theme,
}: SlideTemplateProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isBlackout, setIsBlackout] = useState(false);
  const [isChromeHidden, setIsChromeHidden] = useState(false);
  const chromeScale = useChromeScale();

  const themeParam = searchParams.get('theme');
  const activeTheme = isThemeId(themeParam)
    ? themeParam
    : (theme ?? DEFAULT_THEME);
  useDocumentTheme(activeTheme);

  const lastIndex = Math.max(steps.length - 1, 0);
  const parsed = Number.parseInt(searchParams.get('s') ?? '1', 10);
  const currentStepIndex = Number.isFinite(parsed)
    ? Math.min(Math.max(parsed - 1, 0), lastIndex)
    : 0;

  /*
   * 目前步驟的「最新值」。setSearchParams 的函式形式拿到的是這一次 render 的參數，
   * 不是最新的網址：簡報筆連按兩下時，第二下會跟第一下算出同一頁。
   * 翻頁一律從這個 ref 往前後推，連按幾下就走幾步。
   */
  const indexRef = useRef(currentStepIndex);
  useEffect(() => {
    indexRef.current = currentStepIndex;
  }, [currentStepIndex]);

  const goTo = useCallback(
    (next: number) => {
      const clamped = Math.min(Math.max(next, 0), lastIndex);
      indexRef.current = clamped;
      // 用函式形式保留其他參數（例如 ?theme=），只換掉 s
      setSearchParams(
        (prev) => {
          const params = new URLSearchParams(prev);
          params.set('s', String(clamped + 1));
          return params;
        },
        { replace: true },
      );
    },
    [lastIndex, setSearchParams],
  );

  const goToPrev = useCallback(() => goTo(indexRef.current - 1), [goTo]);
  const goToNext = useCallback(() => goTo(indexRef.current + 1), [goTo]);

  useEffect(() => {
    /** 回傳 true 表示這個鍵有被簡報接手 */
    const handleKey = (key: string): boolean => {
      switch (key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case 'PageDown':
        case ' ':
          goToNext();
          return true;
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'PageUp':
          goToPrev();
          return true;
        case 'Home':
          goTo(0);
          return true;
        case 'End':
          goTo(lastIndex);
          return true;
        case 'f':
        case 'F':
          void toggleFullscreen();
          return true;
        case 'b':
        case 'B':
          setIsBlackout(true);
          return true;
        case 'h':
        case 'H':
          setIsChromeHidden((hidden) => !hidden);
          return true;
        default:
          return false;
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      // 黑幕時吃掉所有按鍵，任何鍵都用來離開黑幕
      if (isBlackout) {
        event.preventDefault();
        setIsBlackout(false);
        return;
      }

      // 範例裡有輸入框，打字時不要觸發翻頁
      if (isTypingTarget(event.target)) return;

      if (handleKey(event.key)) event.preventDefault();
    };

    // html 版型的 iframe 會把按鍵轉發過來（焦點在 iframe 裡時父層收不到 keydown）
    const handleMessage = (event: MessageEvent) => {
      // 只收這一頁自己的 iframe 送來的訊息；別的視窗（把簡報嵌進去的網頁、開啟它的分頁）不能遙控翻頁
      const fromOwnFrame = Array.from(document.querySelectorAll('iframe')).some(
        (frame) => frame.contentWindow === event.source,
      );
      if (!fromOwnFrame) return;

      const data: unknown = event.data;
      if (
        typeof data !== 'object' ||
        data === null ||
        (data as { type?: unknown }).type !== 'slide-key'
      ) {
        return;
      }

      const key = (data as { key?: unknown }).key;
      if (typeof key !== 'string') return;

      if (isBlackout) {
        setIsBlackout(false);
        return;
      }

      handleKey(key);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('message', handleMessage);
    };
  }, [goTo, goToNext, goToPrev, isBlackout, lastIndex]);

  const currentStep = steps[currentStepIndex];
  const stepTitles = useMemo(() => steps.map((step) => step.title), [steps]);
  /* demo-kit 的 useJumpToStep／usePageOf 靠它把頁的 id 換成頁碼 */
  const stepIds = useMemo(() => steps.map((step) => step.id), [steps]);
  // 滿版的範例（body.bleed）不留內容區的邊距，範例自己鋪滿整個舞台
  const bleed =
    currentStep?.body.kind === 'demo' && currentStep.body.bleed === true;

  if (!currentStep) {
    return (
      <div
        data-theme={activeTheme}
        className="bg-stage fixed inset-0 grid place-items-center text-[24px] text-muted"
      >
        沒有可顯示的步驟
      </div>
    );
  }

  return (
    <ThemeContext.Provider value={activeTheme}>
      <DeckStepsContext.Provider value={stepIds}>
        {/*
        外層掛 data-theme：同一次 render 就套上主題，不必等 effect（html 上那一份見 useDocumentTheme）。
        頁首、頁尾貼齊視窗上下緣、撐滿整個寬度，高度與字級跟著 chromeScale 等比縮放（見 useChromeScale）；
        中間的內容區是等比縮放的舞台（1920×920），視窗比例不是 16:9 時置中，旁邊露出底紋。
        16:9 的視窗下，整個畫面就是一張等比縮放的 1920×1080。
      */}
        <div
          data-theme={activeTheme}
          data-chrome={isChromeHidden ? 'hidden' : 'shown'}
          className="bg-stage fixed inset-0 flex flex-col overflow-hidden text-paper"
        >
          {!isChromeHidden && (
            <SlideHeader
              title={subtitle ? `${title} · ${subtitle}` : title}
              stepTitle={currentStep.title}
              currentStep={currentStepIndex + 1}
              stepTitles={stepTitles}
              onGoTo={goTo}
              scale={chromeScale}
            />
          )}

          <div className="min-h-0 flex-1">
            <Stage
              width={STAGE_WIDTH}
              height={isChromeHidden ? STAGE_HEIGHT : CONTENT_HEIGHT}
            >
              <div className="relative size-full">
                <main className={bleed ? 'size-full' : 'size-full px-12 py-9'}>
                  {/* key 一變就重新掛載並播放 CSS 進場動畫，沒有退場等待 */}
                  <div
                    key={currentStep.id}
                    className="slide-enter flex h-full min-h-0 flex-col gap-6"
                  >
                    {/* 導言：左邊一條主強調色的粗線，像筆記本上的重點標記 */}
                    {currentStep.description && !bleed && (
                      <p className="max-w-[1560px] shrink-0 border-l-[6px] border-acid pl-5 text-[24px] leading-relaxed text-muted">
                        {currentStep.description}
                      </p>
                    )}
                    <div className="min-h-0 flex-1">
                      <SlideBodyView body={currentStep.body} />
                    </div>
                  </div>
                </main>

                {/* 對外版才有，且受 SHOW_WATERMARK 總開關控制。
                  放在舞台裡，跟內容區一起縮放，座標也是舞台像素 */}
                {isPublic && SHOW_WATERMARK && <Watermark />}

                {/* H 收起頁首頁尾之後，講者還是要知道講到第幾頁。
                  放右下角：右上是浮水印的位置。底色用 chrome，壓在滿版範例上也讀得到 */}
                {isChromeHidden && (
                  <p
                    aria-hidden
                    className="pointer-events-none absolute right-12 bottom-2 rounded-md border border-line-soft bg-chrome px-2.5 py-0.5 font-display text-[16px] text-faint tabular-nums"
                  >
                    {String(currentStepIndex + 1).padStart(2, '0')} /{' '}
                    {String(steps.length).padStart(2, '0')}
                  </p>
                )}
              </div>
            </Stage>
          </div>

          {!isChromeHidden && (
            <NavigationControls
              currentStep={currentStepIndex + 1}
              stepTitles={stepTitles}
              scale={chromeScale}
              hasPrev={currentStepIndex > 0}
              hasNext={currentStepIndex < lastIndex}
              onPrev={goToPrev}
              onNext={goToNext}
              onGoTo={goTo}
            />
          )}

          {isBlackout && (
            <button
              type="button"
              onClick={() => setIsBlackout(false)}
              aria-label="離開黑幕"
              className="fixed inset-0 z-50 cursor-default bg-black"
            />
          )}
        </div>
      </DeckStepsContext.Provider>
    </ThemeContext.Provider>
  );
}
