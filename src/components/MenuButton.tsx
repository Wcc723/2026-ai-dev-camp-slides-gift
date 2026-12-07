import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { themes, useActiveTheme, type ThemeId } from '../themes';
import {
  courses,
  getAllSeries,
  getAllWeeks,
  getCoursesBySeries,
  getCoursesByWeek,
  getReferenceCourses,
  type Course,
} from '../data/courses';

/** 這份簡報的目錄：每一步的標題、目前在哪一步（0 起算）、跳頁 */
export interface MenuToc {
  titles: string[];
  current: number;
  onGoTo: (index: number) => void;
}

/** 選單開著時，這些翻頁鍵先拿來關選單，不翻頁（簡報筆按第二下才翻） */
const NAV_KEYS = new Set([
  'ArrowRight',
  'ArrowLeft',
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  ' ',
]);

/*
 * 「目前這一項」的樣式：淡色底只是輔助，真正的訊號是 6px 的實心左框加粗體
 * （CLAUDE.md：低透明度填色不得單獨承擔語意）。沒選到的項目留一條透明左框佔位，
 * 切換時文字才不會左右跳。
 */
const itemBase =
  'flex items-center gap-3 rounded-lg border-l-[6px] px-3 text-left transition-colors';
const itemCurrent = 'tint-acid border-l-acid font-semibold text-paper';
const itemIdle = 'border-l-transparent hover:bg-panel-lift';

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="px-4 py-2 font-display text-[15px] tracking-[0.16em] text-faint">
      {children}
    </p>
  );
}

/** 主題色票的小圓點：直接掛 data-theme，點裡的 bg-acid 就是那一套的主強調 */
function ThemeDot({ id }: { id: ThemeId }) {
  return (
    <span
      data-theme={id}
      aria-hidden
      className="flex h-6 w-10 shrink-0 overflow-hidden rounded-md border border-line bg-ink"
    >
      <span className="w-1/2 bg-acid" />
      <span className="w-1/2 bg-highlight" />
    </span>
  );
}

/** 打勾：「使用中」「目前這一頁」的實心訊號 */
function CheckMark() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      className="ml-auto size-4 shrink-0 text-paper"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 8.5 6.5 12 13 4.5" />
    </svg>
  );
}

/**
 * 目錄超過這麼多頁，而且視窗夠高，才讓目錄自己捲動（見 TocSection）。
 * 12 頁以內（高 432 以內）整段展開就好，多切一層捲動反而看不出哪裡還有。
 */
const TOC_SCROLL_MIN_ITEMS = 12;

/**
 * 本份簡報目錄：所有步驟的標題，點了直接跳頁。
 *
 * 以前目錄一律限高 40vh 自己捲動：1280×720 時 9 頁只露出 8 頁、剛好切在兩項之間，
 * 看不出底下還有，外層選單又是另一層捲動。現在分兩種：
 * - 一般情況（所有矮視窗、12 頁以內的簡報）：目錄整段展開，跟選單其他區塊一起由外層捲動，
 *   只有一層捲動；外層底部有「往下捲還有更多」。
 * - 頁數多（超過 12 頁）而且視窗夠高（900 以上）：目錄自己限高 360 捲動，
 *   30 頁的範例集才不會把主題切換擠到很下面。這時清單下面多一行「往下捲還有 N 頁」。
 * 打開時把目前這一頁捲進視野：目錄自己捲動就放在清單中間，否則捲外層、捲到剛好看得到就停。
 */
function TocSection({ toc, onDone }: { toc: MenuToc; onDone: () => void }) {
  const listRef = useRef<HTMLOListElement>(null);
  const currentRef = useRef<HTMLButtonElement>(null);
  const [hidden, setHidden] = useState({ above: 0, below: 0 });
  const total = toc.titles.length;
  const canScroll = total > TOC_SCROLL_MIN_ITEMS;

  // 只捲目錄或選單本身；scrollIntoView 會連頁面一起捲
  useLayoutEffect(() => {
    const list = listRef.current;
    const item = currentRef.current;
    if (!list || !item) return;
    if (list.scrollHeight > list.clientHeight + 1) {
      list.scrollTop =
        item.offsetTop - list.clientHeight / 2 + item.offsetHeight / 2;
      return;
    }
    // data-menu-scroll 是 MenuPanel 的捲動區
    const scroller = list.closest<HTMLElement>('[data-menu-scroll]');
    if (!scroller) return;
    // 清單是 relative、外層捲動區也是：兩段 offsetTop 相加就是這一項在捲動區裡的位置。
    // 多留 64：底部的「往下捲還有更多」會蓋住最下面那一行
    const bottom = list.offsetTop + item.offsetTop + item.offsetHeight + 64;
    if (bottom > scroller.scrollTop + scroller.clientHeight) {
      scroller.scrollTop = bottom - scroller.clientHeight;
    }
  }, []);

  // 目錄自己捲動時，數一數上下各有幾頁看不到
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || !canScroll) return;
    const update = () => {
      const { scrollTop, clientHeight, scrollHeight } = list;
      if (scrollHeight <= clientHeight + 1) {
        setHidden({ above: 0, below: 0 });
        return;
      }
      let above = 0;
      let below = 0;
      for (const li of Array.from(list.children) as HTMLElement[]) {
        const middle = li.offsetTop + li.offsetHeight / 2;
        if (middle < scrollTop) above += 1;
        else if (middle > scrollTop + clientHeight) below += 1;
      }
      setHidden({ above, below });
    };
    update();
    list.addEventListener('scroll', update, { passive: true });
    // 視窗高度跨過 900 時限高會開關
    const observer = new ResizeObserver(update);
    observer.observe(list);
    return () => {
      list.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, [canScroll]);

  return (
    <div className="border-t border-line-soft p-2">
      <div className="flex items-baseline justify-between pr-4">
        <SectionLabel>本份簡報目錄</SectionLabel>
        <span className="text-[15px] text-faint tabular-nums">共 {total} 頁</span>
      </div>
      <ol
        ref={listRef}
        className={`relative ${
          canScroll
            ? '[@media(min-height:900px)]:max-h-[360px] [@media(min-height:900px)]:overflow-y-auto'
            : ''
        }`}
      >
        {toc.titles.map((title, index) => {
          const isCurrent = index === toc.current;
          return (
            <li key={`${title}-${index}`}>
              <button
                ref={isCurrent ? currentRef : undefined}
                type="button"
                aria-current={isCurrent ? 'step' : undefined}
                onClick={() => {
                  toc.onGoTo(index);
                  onDone();
                }}
                className={`${itemBase} w-full py-1.5 text-[16px] ${
                  isCurrent
                    ? itemCurrent
                    : `${itemIdle} text-muted hover:text-paper`
                }`}
              >
                <span
                  className={`w-7 shrink-0 font-display tabular-nums ${
                    isCurrent ? 'text-paper' : 'text-faint'
                  }`}
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="min-w-0 truncate">{title}</span>
              </button>
            </li>
          );
        })}
      </ol>
      {(hidden.below > 0 || hidden.above > 0) && (
        <p className="flex items-center gap-2 border-t border-line-soft px-4 pt-2 pb-1 text-[15px] text-muted">
          <ScrollArrow up={hidden.below === 0} />
          {hidden.below > 0
            ? `往下捲還有 ${hidden.below} 頁`
            : `往上捲還有 ${hidden.above} 頁`}
        </p>
      )}
    </div>
  );
}

/** 「往下／往上還有」的小箭頭 */
function ScrollArrow({ up = false }: { up?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      className={`size-4 shrink-0 ${up ? 'rotate-180' : ''}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" />
    </svg>
  );
}

/**
 * 選單捲動區下面還有沒有內容（捲到底就是 false）。
 * 捲動、選單本身變高變矮、裡面的區塊變高變矮（目錄的提示列出現）時都重算。
 */
function useMoreBelow(ref: RefObject<HTMLElement | null>) {
  const [more, setMore] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () =>
      setMore(el.scrollTop + el.clientHeight < el.scrollHeight - 2);
    update();
    el.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    for (const child of Array.from(el.children)) observer.observe(child);
    return () => {
      el.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, [ref]);

  return more;
}

/**
 * 主題切換：改的是網址的 `?theme=`，不是程式碼。
 * 用來「看看這份簡報換成別套長怎樣」；要正式換主題，改 slides.ts 的 slideTheme。
 */
function ThemeSwitcher({ onDone }: { onDone: () => void }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const active = useActiveTheme();
  const isOverride = searchParams.has('theme');

  const choose = (id: ThemeId | null) => {
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev);
        if (id) params.set('theme', id);
        else params.delete('theme');
        return params;
      },
      { replace: true },
    );
    onDone();
  };

  return (
    <div className="border-t border-line-soft p-2">
      <SectionLabel>切換主題（預覽）</SectionLabel>
      <div className="grid grid-cols-2 gap-1">
        {themes.map((theme) => {
          const isActive = theme.id === active.id;
          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => choose(theme.id)}
              aria-pressed={isActive}
              title={isActive ? '使用中' : undefined}
              className={`${itemBase} py-2.5 text-[17px] ${
                isActive
                  ? itemCurrent
                  : `${itemIdle} text-muted hover:text-paper`
              }`}
            >
              <ThemeDot id={theme.id} />
              {theme.name}
              {isActive && <CheckMark />}
            </button>
          );
        })}
      </div>
      {isOverride && (
        <button
          type="button"
          onClick={() => choose(null)}
          className="mt-1 w-full rounded-lg px-4 py-2.5 text-left text-[16px] text-muted transition-colors hover:bg-panel-lift hover:text-paper"
        >
          還原成這份簡報的主題
        </button>
      )}
    </div>
  );
}

/** 選單裡的一份簡報；目前開著的那一份標 aria-current 與實心左框 */
function CourseLink({
  course,
  isCurrent,
  onDone,
}: {
  course: Course;
  isCurrent: boolean;
  onDone: () => void;
}) {
  return (
    <Link
      to={course.path}
      onClick={onDone}
      aria-current={isCurrent ? 'page' : undefined}
      className={`${itemBase} py-3 text-[18px] ${
        isCurrent ? itemCurrent : `${itemIdle} text-paper hover:text-acid`
      }`}
    >
      <span className="min-w-0 flex-1">{course.title}</span>
      {isCurrent && <CheckMark />}
    </Link>
  );
}

/**
 * 打開的下拉選單。
 *
 * 外框（陰影、邊框、圓角、限高）跟捲動區分開：捲動區在裡面，外框底部才放得下
 * 「往下捲還有更多」。矮視窗（1280×720、1024×768）選單一定放不下，沒有這一列的話，
 * 最下面剛好切在一個分組標題上，看起來像選單已經結束。
 */
function MenuPanel({
  toc,
  scale,
  onDone,
}: {
  toc?: MenuToc;
  scale: number;
  onDone: () => void;
}) {
  const { pathname } = useLocation();
  const weeks = getAllWeeks();
  const series = getAllSeries();
  const references = getReferenceCourses();
  const scrollRef = useRef<HTMLDivElement>(null);
  const moreBelow = useMoreBelow(scrollRef);

  const isCurrentCourse = (course: Course) => course.path === pathname;

  const scrollDown = () => {
    const el = scrollRef.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({
      top: el.clientHeight * 0.7,
      behavior: reduced ? 'auto' : 'smooth',
    });
  };

  return (
    /* 陰影交給主題（elevate-menu）：亮色主題是柔和的暈開、輕鬆主題是硬邊位移、
       開發者主題是更深的黑影。max-h 讓選單不會超出視窗（頁首高度 84 × scale，再留一點邊），
       放不下的部分在裡面的捲動區捲動 */
    <div
      style={{
        zoom: 1 / scale,
        maxHeight: `calc(100vh - ${Math.round(84 * scale + 24)}px)`,
      }}
      className="elevate-menu absolute top-full left-0 z-50 mt-3 flex w-[380px] flex-col overflow-hidden rounded-xl border-frame border-line bg-panel"
    >
      <div
        ref={scrollRef}
        data-menu-scroll
        className="relative min-h-0 shrink overflow-y-auto"
      >
        <div className="p-2">
          <Link
            to="/"
            onClick={onDone}
            className="block rounded-lg px-4 py-3 text-[18px] text-muted transition-colors hover:bg-panel-lift hover:text-paper"
          >
            課程首頁
          </Link>
        </div>

        {toc && toc.titles.length > 0 && (
          <TocSection toc={toc} onDone={onDone} />
        )}

        <ThemeSwitcher onDone={onDone} />

        {references.length > 0 && (
          <div className="border-t border-line-soft p-2">
            <SectionLabel>參考範本</SectionLabel>
            {references.map((course) => (
              <CourseLink
                key={course.id}
                course={course}
                isCurrent={isCurrentCourse(course)}
                onDone={onDone}
              />
            ))}
          </div>
        )}

        {series.map((name) => (
          <div key={name} className="border-t border-line-soft p-2">
            <SectionLabel>{name}</SectionLabel>
            {getCoursesBySeries(name).map((course) => (
              <CourseLink
                key={course.id}
                course={course}
                isCurrent={isCurrentCourse(course)}
                onDone={onDone}
              />
            ))}
          </div>
        ))}

        {weeks.map((week) => (
          <div key={week} className="border-t border-line-soft p-2">
            <SectionLabel>Week {week}</SectionLabel>
            {getCoursesByWeek(week).map((course) => (
              <CourseLink
                key={course.id}
                course={course}
                isCurrent={isCurrentCourse(course)}
                onDone={onDone}
              />
            ))}
          </div>
        ))}

        {courses.length === 0 && (
          <p className="p-6 text-center text-[17px] text-faint">尚無課程</p>
        )}
      </div>

      {/* 蓋在捲動區最下面一行上；捲到底就消失。點一下往下捲一段（滑鼠滾輪照常可以捲） */}
      {moreBelow && (
        <button
          type="button"
          tabIndex={-1}
          onClick={scrollDown}
          className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 border-t border-line-soft bg-panel-lift py-2.5 text-[15px] text-muted transition-colors hover:text-paper"
        >
          <ScrollArrow />
          往下捲還有更多
        </button>
      )}
    </div>
  );
}

export function MenuButton({
  toc,
  scale = 1,
}: {
  /** 給了就在選單最上面列出這份簡報的目錄 */
  toc?: MenuToc;
  /**
   * 頁首的倍率。頁首用 CSS zoom 整條縮放，選單在頁首裡面也會跟著縮；
   * 下拉選單用 1/scale 抵銷回來，維持固定的 CSS 像素，小視窗下字才不會小到看不清。
   */
  scale?: number;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const close = () => setIsOpen(false);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  /*
   * 選單開著時接管鍵盤（capture 階段，比 SlideTemplate 的翻頁先收到）：
   * - Esc 關閉，焦點還給選單鈕
   * - 翻頁鍵（含簡報筆的 PageUp / PageDown）先關選單、不翻頁，選單不會一直蓋在投影上
   * - 焦點在選單裡的按鈕或連結上時，Space / Enter 照常按下它，只是不翻頁
   * F、B、H 照常交給簡報；B（黑幕）順便把選單收掉，離開黑幕時才不會又看到它。
   */
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setIsOpen(false);
        toggleRef.current?.focus();
        return;
      }

      if (event.key === 'b' || event.key === 'B') {
        setIsOpen(false);
        return;
      }

      if (!NAV_KEYS.has(event.key)) return;

      event.stopPropagation();
      const target = event.target;
      const activatesControl =
        event.key === ' ' &&
        target instanceof HTMLElement &&
        menuRef.current?.contains(target) &&
        target.matches('button, a');
      if (activatesControl) return;

      event.preventDefault();
      setIsOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen]);

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        ref={toggleRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="課程選單"
        title="課程選單（Esc 關閉）"
        aria-expanded={isOpen}
        className={`elevate-sm grid size-11 place-items-center rounded-lg border-frame transition-colors ${
          isOpen
            ? 'border-acid bg-acid text-on-accent'
            : 'border-line bg-panel text-muted hover:bg-panel-lift hover:text-paper'
        }`}
      >
        <svg
          className="size-6"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
          aria-hidden
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>
      </button>

      {isOpen && <MenuPanel toc={toc} scale={scale} onDone={close} />}
    </div>
  );
}
