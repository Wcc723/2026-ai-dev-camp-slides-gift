import { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeepNames } from '../components/demo-kit';
import { isPublic } from '../env';
import {
  courses,
  getAllSeries,
  getAllWeeks,
  getCoursesBySeries,
  getCoursesByWeek,
  getReferenceCourses,
  getThemeStarter,
  MY_DECKS_SERIES,
  THEME_STARTER_SERIES,
  type Course,
} from '../data/courses';
import {
  DEFAULT_THEME,
  getTheme,
  ThemeContext,
  themes,
  useDocumentTheme,
  type ThemeMeta,
} from '../themes';

/**
 * 中文只在標點與空格換行：「襯線標題」「圓體字」「提示工程」這種詞不會被拆成兩行、留一個孤字。
 * break-keep（word-break: keep-all）把兩個標點之間的字當成一個詞；那一段比整行還長時，
 * wrap-anywhere 才在段中換行，不會凸出卡片。text-pretty 再避免最後一行只剩一個詞。
 */
const PHRASE_WRAP = 'break-keep wrap-anywhere text-pretty';

/** 英文詞組遇到空格還是會斷，這幾個另外黏住；「葡萄紫 × 陽光黃」的 × 也不放在行尾 */
const KEEP_PHRASES = ['Claude Code', 'GitHub Dark', 'Lightning Talk'];

function Phrases({ text }: { text: string }) {
  return (
    <KeepNames
      text={text.replace(/ × /g, '\u00a0×\u00a0')}
      keep={KEEP_PHRASES}
    />
  );
}

const shortcuts = [
  { keys: '→ ↓ Space PageDown', action: '下一步' },
  { keys: '← ↑ PageUp', action: '上一步' },
  { keys: 'Home / End', action: '第一步 / 最後一步' },
  { keys: 'F', action: '全螢幕' },
  { keys: 'B', action: '黑幕' },
  { keys: 'H', action: '隱藏頁首頁尾' },
];

/**
 * 主題卡：卡片本身掛 data-theme，裡面的迷你投影片用的就是那一套主題的 token，
 * 所以這五張預覽永遠跟 src/styles/themes/*.css 同步，不是截圖。
 *
 * 迷你投影片的尺寸全部用 cqw（容器寬度的百分比）寫：它是一張等比縮小的投影片，
 * 卡片從 1920 寬的 264px 縮到 1280 寬的 227px，裡面的標籤只會一起變小、不會擠到換行。
 * 卡片下半部是這套主題的範本簡報，點整張卡就開啟它（首頁不再另外列一次範本）。
 */
function ThemeCard({ theme }: { theme: ThemeMeta }) {
  const starter = getThemeStarter(theme.id);
  const to = starter?.path ?? `/showcase/layouts?theme=${theme.id}`;

  return (
    <Link
      to={to}
      data-theme={theme.id}
      title={starter?.description ?? `用${theme.name}主題看版型示範`}
      className="group elevate flex flex-col overflow-hidden rounded-2xl border-frame border-line bg-panel text-paper transition-transform hover:-translate-y-1"
    >
      {/* 迷你投影片：頁首細條 + 標題 + 強調色 + 一行程式碼 */}
      <div className="@container bg-stage relative aspect-[16/9] overflow-hidden border-b-[length:var(--frame-width)] border-line">
        <div className="relative flex h-[22%] items-center gap-[3cqw] border-b border-line-soft bg-chrome px-[5cqw]">
          <span
            aria-hidden
            className="chrome-stripe absolute inset-x-0 top-0"
          />
          <span className="size-[4.6cqw] shrink-0 rounded-sm border border-line bg-panel" />
          <span className="min-w-0 truncate font-display text-[length:4.6cqw] font-semibold text-paper">
            {theme.en} deck
          </span>
          <span className="ml-auto font-display text-[length:4.6cqw] font-semibold text-acid tabular-nums">
            03
          </span>
        </div>
        <div className="flex h-[78%] flex-col justify-center gap-[2.4cqw] px-[6cqw] whitespace-nowrap">
          <p className="kicker-prefix font-display text-[length:3.8cqw] font-semibold tracking-[0.14em] text-acid">
            AI 開發進化營
          </p>
          <p className="font-display text-[length:8.4cqw] leading-tight font-bold text-paper">
            {theme.name}主題
          </p>
          <div className="flex items-center gap-[2cqw]">
            <span className="rounded-md bg-acid px-[2.4cqw] py-[0.6cqw] text-[length:3.8cqw] font-semibold text-on-accent">
              主強調
            </span>
            <span className="marker text-[length:4.2cqw] text-paper">
              螢光筆
            </span>
            <span className="rounded-md border border-line bg-code-bg px-[1.8cqw] py-[0.6cqw] font-mono text-[length:3.6cqw]">
              <span className="text-code-keyword">const</span>{' '}
              <span className="text-code-function">ai</span>
              <span className="text-code-punct"> = </span>
              <span className="text-code-string">'ok'</span>
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 px-5 pt-4 pb-5">
        <div className="flex items-baseline gap-2">
          <h3 className="shrink-0 font-display text-[22px] font-bold whitespace-nowrap">
            {theme.name}
          </h3>
          <span className="min-w-0 truncate font-display text-[14px] text-faint">
            {theme.en}
          </span>
          {theme.id === DEFAULT_THEME && (
            <span className="ml-auto shrink-0 self-center rounded-full bg-acid px-2.5 py-0.5 text-[12px] font-semibold whitespace-nowrap text-on-accent">
              預設
            </span>
          )}
        </div>
        <p className={`text-[14px] leading-relaxed text-muted ${PHRASE_WRAP}`}>
          <Phrases text={theme.look} />
        </p>
        <ul className="flex flex-wrap gap-1.5">
          {theme.fitFor.map((fit) => (
            <li
              key={fit}
              className="rounded-full border border-line-soft bg-panel-lift px-2.5 py-0.5 text-[12px] whitespace-nowrap text-muted"
            >
              {fit}
            </li>
          ))}
        </ul>

        {/* 範本：標題可能很長，最多兩行；「開啟」那一行固定貼底、不換行 */}
        <div className="mt-auto border-t border-line-soft pt-3">
          {starter && (
            <>
              <p className="text-[12px] tracking-[0.12em] text-faint">
                範本簡報
              </p>
              <p
                className={`mt-1 line-clamp-2 text-[14px] leading-snug font-semibold text-paper ${PHRASE_WRAP}`}
              >
                <Phrases text={starter.title} />
              </p>
            </>
          )}
          <p className="mt-2 text-[14px] font-semibold whitespace-nowrap text-acid group-hover:underline">
            {starter ? '開啟範本 →' : '用這套主題看版型示範 →'}
          </p>
        </div>
      </div>
    </Link>
  );
}

function CourseCard({ course }: { course: Course }) {
  const theme = course.theme ? getTheme(course.theme) : null;

  return (
    <Link
      to={course.path}
      className="group elevate-sm flex items-center justify-between gap-6 rounded-2xl border-frame border-line bg-panel px-7 py-5 transition-colors hover:border-acid hover:bg-panel-lift"
    >
      <div className="min-w-0">
        {/* 標題太長時，主題徽章整顆換到下一行，不會被壓成一個字一行 */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="text-xl font-semibold text-paper transition-colors group-hover:text-acid">
            {course.title}
          </h3>
          {theme && (
            <span
              data-theme={theme.id}
              className="flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-panel px-2.5 py-0.5 text-[12px] whitespace-nowrap text-muted"
            >
              <span className="size-2.5 rounded-full bg-acid" />
              {theme.name}
            </span>
          )}
        </div>
        {course.description && (
          <p className={`mt-1.5 text-sm text-muted ${PHRASE_WRAP}`}>
            <Phrases text={course.description} />
          </p>
        )}
      </div>
      <svg
        className="size-5 shrink-0 text-faint transition-transform group-hover:translate-x-1 group-hover:text-acid"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        viewBox="0 0 24 24"
        aria-hidden
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
      </svg>
    </Link>
  );
}

const NEW_DECK_COMMAND = 'pnpm new-deck --list';

/** 還沒有自己的簡報時：告訴學員簡報會出現在這裡、怎麼開始 */
function MyDecksEmpty() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(NEW_DECK_COMMAND);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // 瀏覽器不給寫剪貼簿時安靜略過，指令本身就印在按鈕上
    }
  };

  return (
    <div className="flex items-center justify-between gap-8 rounded-2xl border-2 border-dashed border-line bg-panel px-7 py-7">
      <div className="min-w-0">
        <h3 className="text-xl font-semibold text-paper">還沒有自己的簡報</h3>
        <p
          className={`mt-2 max-w-3xl text-base leading-relaxed text-muted ${PHRASE_WRAP}`}
        >
          在 Claude Code 說「我想做一份簡報」，
          <code className="mx-1 rounded bg-ink-soft px-1.5 py-0.5 text-[0.9em]">
            deck-guide
          </code>
          會帶你選主題、定大綱、建立簡報，建好就會出現在這裡。想自己動手，先用右邊的指令看有哪些範本可以複製。
        </p>
      </div>
      <button
        type="button"
        onClick={() => void copy()}
        className="flex shrink-0 items-center gap-3 rounded-xl border-frame border-line bg-code-bg px-4 py-3 font-mono text-[15px] text-code-text transition-colors hover:border-acid"
      >
        <span className="text-code-comment">$</span>
        {NEW_DECK_COMMAND}
        <span className="rounded-md bg-acid px-2 py-0.5 font-sans text-[13px] font-semibold text-on-accent">
          {copied ? '已複製 ✓' : '複製'}
        </span>
      </button>
    </div>
  );
}

function SectionHeading({ label, note }: { label: string; note?: string }) {
  return (
    <div className="mb-4 flex items-baseline gap-4">
      <h2 className="font-display text-lg font-bold tracking-[0.12em] text-paper">
        {label}
      </h2>
      {note && <span className="text-sm text-faint">{note}</span>}
    </div>
  );
}

export function Home() {
  useDocumentTheme(DEFAULT_THEME);
  const weeks = getAllWeeks();
  // 「我的簡報」單獨拉到最上面；主題範本已經放在五張主題卡上，不再重複列一次。
  // 其餘系列照 courses 的順序
  const series = getAllSeries().filter(
    (name) => name !== MY_DECKS_SERIES && name !== THEME_STARTER_SERIES,
  );
  const myDecks = getCoursesBySeries(MY_DECKS_SERIES);
  const references = getReferenceCourses();

  return (
    <ThemeContext.Provider value={DEFAULT_THEME}>
      <div
        data-theme={DEFAULT_THEME}
        className="bg-stage min-h-full overflow-auto px-8 py-16 text-paper"
      >
        {/* 1280 以上放寬到 1400：五張主題卡要排成一列，每張至少要有 227px */}
        <div className="mx-auto max-w-6xl xl:max-w-[1400px]">
          <header className="border-b border-line pb-10">
            <p className="font-display text-sm font-semibold tracking-[0.2em] text-acid">
              AI 開發進化營 · Interactive Slides
            </p>
            <h1 className="mt-4 font-display text-5xl font-bold tracking-tight text-paper">
              互動式簡報版型
            </h1>
            <p
              className={`mt-4 max-w-3xl text-base leading-relaxed text-muted ${PHRASE_WRAP}`}
            >
              固定 1920×1080 的 16:9
              舞台、五套主題、九種版型，內容以可以操作的互動範例為主。
              先挑一套主題，再從範本複製一份開始做；在 Claude Code
              裡說「我想做一份簡報」，
              <code className="mx-1 rounded bg-ink-soft px-1.5 py-0.5 text-[0.9em]">
                deck-guide
              </code>
              會一步一步帶你完成。
            </p>
          </header>

          {/*
           * 內部版（pnpm dev）：沒有簡報時照樣佔位，學員第一次打開就知道自己的簡報會出現在哪裡。
           * 對外版（部署出去、給觀眾看的首頁）：不顯示 deck-guide、pnpm new-deck 這些開發者用語，
           * 沒有簡報就整區不顯示。
           */}
          {(myDecks.length > 0 || !isPublic) && (
            <section className="mt-12">
              <SectionHeading
                label={MY_DECKS_SERIES}
                note={
                  isPublic ? undefined : 'deck-guide 或 pnpm new-deck 建立的簡報'
                }
              />
              {myDecks.length > 0 ? (
                <div className="grid grid-cols-2 gap-4">
                  {myDecks.map((course) => (
                    <CourseCard key={course.id} course={course} />
                  ))}
                </div>
              ) : (
                <MyDecksEmpty />
              )}
            </section>
          )}

          <section className="mt-14">
            <SectionHeading
              label="五套主題"
              note="每一套都附一份範本簡報，點卡片開啟；任何一份簡報都能從課程選單切換主題預覽"
            />
            <div className="grid grid-cols-2 gap-5 md:grid-cols-3 xl:grid-cols-5">
              {themes.map((theme) => (
                <ThemeCard key={theme.id} theme={theme} />
              ))}
            </div>
          </section>

          {references.length > 0 && (
            <section className="mt-14">
              <SectionHeading label="參考範本" note="版型與互動元件的活文件" />
              <div className="grid grid-cols-2 gap-4">
                {references.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            </section>
          )}

          {series.map((name) => (
            <section key={name} className="mt-14">
              <SectionHeading label={name} />
              <div className="grid grid-cols-2 gap-4">
                {getCoursesBySeries(name).map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            </section>
          ))}

          {weeks.map((week) => (
            <section key={week} className="mt-14">
              <SectionHeading label={`Week ${week}`} />
              <div className="grid grid-cols-2 gap-4">
                {getCoursesByWeek(week).map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            </section>
          ))}

          {courses.length === 0 && (
            <p className="mt-12 text-center text-muted">目前沒有可用的簡報</p>
          )}

          <section className="elevate mt-16 rounded-2xl border-frame border-line bg-panel px-7 py-6">
            <SectionHeading label="鍵盤操作" />
            <dl className="grid grid-cols-3 gap-x-8 gap-y-3">
              {shortcuts.map((shortcut) => (
                <div
                  key={shortcut.keys}
                  className="flex items-baseline justify-between gap-4 border-b border-line-soft pb-2"
                >
                  <dt className="font-mono text-sm text-paper">
                    {shortcut.keys}
                  </dt>
                  <dd className="text-sm text-muted">{shortcut.action}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-sm text-faint">
              目前步驟會記在網址（?s=3），可以直接跳頁或把單頁連結分享出去；加上
              ?theme=dev 可以臨時換主題預覽。
            </p>
          </section>
        </div>
      </div>
    </ThemeContext.Provider>
  );
}
