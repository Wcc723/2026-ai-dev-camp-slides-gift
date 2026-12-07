import { useLayoutEffect, useRef, useState } from 'react';
import {
  Badge,
  SectionLabel,
  StatusMark,
  Tag,
  TailText,
  Verdict,
  pillClass,
  solidBg,
  solidFrame,
  thinFrame,
  tintBg,
  toneEdge,
  type StatusKind,
} from '../../../components/demo-kit';
import {
  BOOK,
  CHECK_TEXT,
  DISCUSS_TEXT,
  NEXT_SESSION,
  PROMPT_PARTS,
  QUESTIONS,
  QUOTE_TEXT,
  QUOTES,
  pageLabel,
  type Quote,
} from './book';

/**
 * 這份簡報的互動範例。畫面上的每一個字（書名、金句、討論題，以及標題、按鈕、說明句、aria-label）
 * 都在 book.ts，這個檔只管長相與互動；換一本書不用動這裡。
 *
 *   BookCover       第 1 頁：書的封面（純 CSS）
 *   QuoteCarousel   第 3 頁：書中金句，左右切換
 *   PromptCheck     第 7 頁：少了一段會怎樣（這本虛構書專用，只讀 PROMPT_PARTS；換書通常整頁刪掉）
 *   DiscussionDeck  第 8 頁：討論題，一題一題揭曉
 *   NextMeeting     第 9 頁：下次聚會的資訊卡
 *
 * 用色只寫 token；依強調色換色一律查 demo-kit 的 solidBg / tintBg / toneEdge 表。
 */

/**
 * 書名與引文用襯線字（宋體），像印刷品；五套主題都一樣，因為「這是一本書」不隨主題改變。
 * 思源宋體 Noto Serif TC 已經由 src/themes/fonts.ts 載入，沒載到時退回系統的宋體。
 */
const BOOK_SERIF = {
  fontFamily: '"Noto Serif TC", "Source Han Serif TC", "Songti TC", serif',
} as const;

/* ────────────────────────────────────────────────────────────
 * 第 1 頁：書的封面（純 CSS，沒有圖片）
 * ──────────────────────────────────────────────────────────── */

/** 書名的字級，由大到小。一行塞不下時往下退，最小 38 */
const TITLE_SIZES = [56, 50, 44, 38];

/**
 * 書名有一行塞不下（多半是英文長字，例如 'A Philosophy' 在輕鬆主題的 3px 框線裡）就整組縮小一階，
 * 不讓一行被拆成兩行、把封面撐破。量的是舞台像素的版面寬度，不受縮放影響；
 * 襯線字載入完再量一次。只會縮、不會放大（跟 CodeBlock 的 useRoomyFit 同一個做法）。
 */
function useTitleSize(lines: readonly string[]) {
  const ref = useRef<HTMLHeadingElement>(null);
  const key = lines.join('\n');
  // 記住「哪一組書名」量出來要用多大；書名改了就從最大重新量
  const [fit, setFit] = useState<{ key: string; size: number } | null>(null);
  const size = fit?.key === key ? fit.size : TITLE_SIZES[0];

  useLayoutEffect(() => {
    let active = true;
    const check = () => {
      const title = ref.current;
      if (!active || !title) return;
      const widest = Math.max(
        0,
        ...Array.from(title.children, (line) => (line as HTMLElement).offsetWidth),
      );
      if (widest <= title.clientWidth + 1) return;
      const needed = (size * title.clientWidth) / widest;
      const next = TITLE_SIZES.find((s) => s <= needed) ?? TITLE_SIZES[TITLE_SIZES.length - 1];
      if (next < size) setFit({ key, size: next });
    };
    check();
    void document.fonts?.ready.then(check);
    return () => {
      active = false;
    };
  }, [key, size]);

  return { titleRef: ref, titleSize: size };
}

export function BookCover() {
  const { titleRef, titleSize } = useTitleSize(BOOK.titleLines);

  return (
    <div className="relative h-[640px] w-[460px]">
      {/* 書頁的厚度：封面右後方露出一疊紙 */}
      <div
        aria-hidden
        className="absolute top-4 -right-4 bottom-4 w-8 rounded-r-lg border-frame border-line bg-panel"
        style={{
          backgroundImage:
            'repeating-linear-gradient(to bottom, var(--color-line-soft) 0 1px, transparent 1px 6px)',
        }}
      />

      <div className="elevate-lg absolute inset-0 flex flex-col overflow-hidden rounded-l-md rounded-r-2xl border-frame border-line bg-acid px-12 pt-14 pb-12 text-on-accent">
        {/* 書脊的折痕 */}
        <span aria-hidden className="absolute inset-y-0 left-6 w-0.5 bg-on-accent/30" />

        <p className="text-[19px] font-semibold tracking-[0.24em]">{BOOK.label}</p>
        <h3
          ref={titleRef}
          className="mt-8 leading-[1.2] font-bold tracking-tight"
          style={{ ...BOOK_SERIF, fontSize: titleSize }}
        >
          {/* w-max：每一行照字的實際寬度量，塞不下時 useTitleSize 才量得出來 */}
          {BOOK.titleLines.map((line, i) => (
            <span key={i} className="block w-max">
              {line}
            </span>
          ))}
        </h3>
        <span aria-hidden className="mt-9 h-1.5 w-20 rounded-full bg-on-accent" />
        <p className="mt-8 text-[22px] leading-relaxed">
          <TailText text={BOOK.subtitle} seps="、，" />
        </p>

        <div className="mt-auto flex items-end justify-between gap-4">
          <div>
            <p className="text-[26px] font-semibold">
              {BOOK.author}
              {BOOK.authorRole && <span className="ml-3">{BOOK.authorRole}</span>}
            </p>
            <p className="mt-1 text-[18px]">{BOOK.edition}</p>
          </div>
          {BOOK.fictionNote && <Tag tone="highlight">{BOOK.fictionNote}</Tag>}
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
 * 第 3 頁：書中金句，左右切換
 * ──────────────────────────────────────────────────────────── */

/** 把 quote.mark 那一段畫上螢光筆；mark 不在原文裡就整句照印 */
function QuoteText({ quote }: { quote: Quote }) {
  const at = quote.text.indexOf(quote.mark);
  const body =
    at < 0 ? (
      quote.text
    ) : (
      <>
        {quote.text.slice(0, at)}
        <span className="marker">{quote.mark}</span>
        {quote.text.slice(at + quote.mark.length)}
      </>
    );
  /*
   * 引號用強調色。開頭的引號懸掛在左邊界外（absolute 貼在第一行左邊），
   * 第二行起的字才會跟第一個字對齊；不管是「還是 “，寬度不同都對得齊。
   */
  return (
    <>
      <span className="absolute right-full text-acid">{QUOTE_TEXT.open}</span>
      {body}
      <span className="text-acid">{QUOTE_TEXT.close}</span>
    </>
  );
}

/** 幾個版本疊在同一格、只顯示一個：切換時高度不跳 */
function stackClass(shown: boolean) {
  return `col-start-1 row-start-1 transition-[opacity,visibility] duration-300 motion-reduce:transition-none ${
    shown ? 'visible opacity-100' : 'invisible opacity-0'
  }`;
}

export function QuoteCarousel() {
  const [index, setIndex] = useState(0);
  const total = QUOTES.length;
  const go = (step: number) => setIndex((i) => (i + step + total) % total);

  return (
    <div className="grid size-full grid-cols-[1fr_400px] gap-8 pr-2 pb-2">
      <section
        aria-label={QUOTE_TEXT.label}
        className="elevate flex min-h-0 flex-col rounded-2xl border-frame border-line bg-panel px-20 pt-12 pb-10"
      >
        <div className="grid flex-1 items-center">
          {QUOTES.map((quote, i) => (
            <blockquote
              key={i}
              aria-hidden={i !== index}
              className={stackClass(i === index)}
            >
              <p
                className="relative text-[64px] leading-[1.5] font-bold whitespace-pre-line text-paper"
                style={BOOK_SERIF}
              >
                <QuoteText quote={quote} />
              </p>
              <footer className="mt-10 flex items-center gap-4 text-[24px] text-muted">
                <span aria-hidden className="h-0.5 w-12 bg-acid" />
                <cite className="not-italic">
                  {quote.chapter}
                  {/* 頁碼還沒查到（0）就不顯示 */}
                  {pageLabel(quote.page) && <span className="ml-4">{pageLabel(quote.page)}</span>}
                </cite>
              </footer>
            </blockquote>
          ))}
        </div>

        <div className="mt-8 flex items-center gap-6 border-t border-line-soft pt-8">
          <Tag tone="ink">{QUOTE_TEXT.noteTag}</Tag>
          <div className="grid min-w-0 flex-1">
            {QUOTES.map((quote, i) => (
              <p
                key={i}
                aria-hidden={i !== index}
                className={`text-[22px] leading-relaxed text-muted ${stackClass(i === index)}`}
              >
                {quote.note}
              </p>
            ))}
          </div>
        </div>
      </section>

      <aside className="flex min-h-0 flex-col gap-4">
        <SectionLabel>{QUOTE_TEXT.listTitle}</SectionLabel>
        <div role="group" aria-label={QUOTE_TEXT.listLabel} className="flex flex-col gap-4">
          {QUOTES.map((quote, i) => {
            const active = i === index;
            return (
              <button
                key={i}
                type="button"
                aria-pressed={active}
                onClick={() => setIndex(i)}
                className={`pressable flex flex-col gap-3 rounded-xl border-frame border-line px-6 py-5 text-left ${
                  active
                    ? 'tint-acid border-l-[6px] border-l-acid'
                    : 'bg-panel hover:bg-panel-lift'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Badge size={34} fontSize={18} tone={active ? 'acid' : 'panel'}>
                    {i + 1}
                  </Badge>
                  {/* 沒有頁碼（0）時改顯示章節，標頭才不會只剩號碼圈 */}
                  <span className="text-[19px] leading-snug font-semibold text-paper">
                    {pageLabel(quote.page) || quote.chapter}
                  </span>
                </span>
                {/* 卡片只放 mark 那一段（一行放得下），整句留給左邊的大字 */}
                <span className="text-[21px] leading-snug text-paper">
                  {QUOTE_TEXT.open}
                  {quote.mark}
                  {QUOTE_TEXT.close}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-auto flex items-center gap-3">
          <button type="button" className={pillClass(false)} onClick={() => go(-1)}>
            {QUOTE_TEXT.prev}
          </button>
          <button type="button" className={pillClass(true)} onClick={() => go(1)}>
            {QUOTE_TEXT.next}
          </button>
          <span className="ml-auto font-display text-[24px] font-semibold text-muted tabular-nums">
            {index + 1} / {total}
          </span>
        </div>
      </aside>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
 * 第 7 頁：少了一段會怎樣（每一段各自開關）
 * 這本虛構書（提示工程）專用：只讀 book.ts 的 PROMPT_PARTS、CHECK_TEXT，不跟 CONCEPTS 連動。
 * 換一本書通常整頁刪掉（刪法見 slides.ts 最上面）。
 * ──────────────────────────────────────────────────────────── */

/** 一開始每一段都是開著的（照 PROMPT_PARTS 的順序，一段一格） */
const ALL_ON = PROMPT_PARTS.map(() => true);

const ROW_GRID = 'grid grid-cols-[230px_1fr_1fr] gap-6';

/** 段數不固定（3～5 段），一段一列平均分高度。Tailwind 看不到拼出來的 class，所以用 style */
const ROWS_STYLE = { gridTemplateRows: `repeat(${PROMPT_PARTS.length}, minmax(0, 1fr))` };

export function PromptCheck() {
  const [on, setOn] = useState(ALL_ON);
  const missing = PROMPT_PARTS.filter((_, i) => !on[i]);
  const words = CHECK_TEXT.verdict;

  let verdict: { kind: StatusKind; text: string };
  if (missing.length === 0) {
    verdict = { kind: 'ok', text: words.all };
  } else if (missing.length === 1) {
    verdict = { kind: 'partly', text: words.one(missing[0].name) };
  } else if (missing.length < PROMPT_PARTS.length) {
    verdict = { kind: 'no', text: words.some(missing.length) };
  } else {
    verdict = { kind: 'no', text: words.none };
  }

  return (
    <div className="flex size-full flex-col gap-4">
      <div className={`${ROW_GRID} shrink-0 px-1`}>
        {CHECK_TEXT.columns.map((column, i) => (
          <SectionLabel key={i}>{column}</SectionLabel>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 gap-4" style={ROWS_STYLE}>
        {PROMPT_PARTS.map((part, index) => {
          const kept = on[index];
          return (
            <div key={index} className={ROW_GRID}>
              <button
                type="button"
                aria-pressed={kept}
                onClick={() =>
                  setOn((prev) => prev.map((value, i) => (i === index ? !value : value)))
                }
                className={`pressable flex flex-col items-start justify-center gap-1 rounded-xl px-6 text-left ${
                  kept
                    ? `${solidBg[part.accent]} ${solidFrame} border-line text-on-accent`
                    : `bg-panel ${thinFrame} border-dashed border-line text-paper hover:bg-panel-lift`
                }`}
              >
                <span className="text-[30px] leading-tight font-bold">
                  {kept ? '✓' : '✕'} {part.name}
                </span>
                <span className={`text-[18px] ${kept ? '' : 'text-muted'}`}>
                  {kept ? CHECK_TEXT.on : CHECK_TEXT.off}
                </span>
              </button>

              {kept ? (
                <p
                  className={`flex items-center rounded-xl border-l-[6px] px-7 text-[24px] leading-snug text-paper ${toneEdge[part.accent]} ${tintBg[part.accent]}`}
                >
                  <span>
                    <TailText text={part.text} seps="，；" />
                  </span>
                </p>
              ) : (
                <p className="flex items-center rounded-xl border-2 border-dashed border-line px-7 text-[22px] text-muted">
                  {CHECK_TEXT.empty}
                </p>
              )}

              {/* 沒寫的那一段：多一條 6px coral 左框、字加粗，「它會開始猜」要跳出來 */}
              <div
                className={`flex items-center gap-5 rounded-xl bg-panel px-6 ${thinFrame} border-line ${
                  kept ? '' : 'border-l-[6px] border-l-coral'
                }`}
              >
                <StatusMark key={String(kept)} kind={kept ? 'ok' : 'no'} size={46} pop />
                <p className={`text-[23px] leading-snug text-paper ${kept ? '' : 'font-semibold'}`}>
                  <TailText text={kept ? part.kept : part.missing} />
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex shrink-0 items-center gap-4 pt-1 pb-2">
        <Verdict key={verdict.text} kind={verdict.kind} size="lg">
          {verdict.text}
        </Verdict>
        {/* 四段都開著時按鈕沒有作用，乾脆不顯示（按了沒反應，台上會以為壞了）；外層保住位置 */}
        <div className="ml-auto flex min-w-[180px] justify-end">
          {missing.length > 0 && (
            <button type="button" className={pillClass(false)} onClick={() => setOn(ALL_ON)}>
              {CHECK_TEXT.reset}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
 * 第 8 頁：討論題，一題一題揭曉，每題可以打開延伸提示
 * ──────────────────────────────────────────────────────────── */

/** 還沒翻開的題目卡背：斜線紋 */
const CARD_BACK = {
  backgroundImage:
    'repeating-linear-gradient(135deg, var(--color-line-soft) 0 2px, transparent 2px 16px)',
};

/** 題數不固定（2～3 題），一題一欄平均分寬度 */
const COLS_STYLE = { gridTemplateColumns: `repeat(${QUESTIONS.length}, minmax(0, 1fr))` };

export function DiscussionDeck() {
  const [revealed, setRevealed] = useState(1);
  const [open, setOpen] = useState<boolean[]>(() => QUESTIONS.map(() => false));
  const total = QUESTIONS.length;
  const touched = revealed > 1 || open.some(Boolean);

  const toggle = (index: number) =>
    setOpen((prev) => prev.map((value, i) => (i === index ? !value : value)));

  const reset = () => {
    setRevealed(1);
    setOpen(QUESTIONS.map(() => false));
  };

  return (
    <div className="flex size-full flex-col gap-5">
      <div className="flex shrink-0 items-center gap-4">
        <SectionLabel>{DISCUSS_TEXT.intro}</SectionLabel>
        <span className="ml-auto font-display text-[22px] font-semibold text-muted tabular-nums">
          {DISCUSS_TEXT.progress(revealed, total)}
        </span>
        {/* 還沒動過就沒有東西可以收回：不顯示按鈕，外層保住位置 */}
        <div className="flex min-w-[120px] justify-end">
          {touched && (
            <button type="button" className={pillClass(false, 'sm')} onClick={reset}>
              {DISCUSS_TEXT.reset}
            </button>
          )}
        </div>
      </div>

      <div className="grid min-h-0 flex-1 gap-6 pr-2 pb-2" style={COLS_STYLE}>
        {QUESTIONS.map((question, i) => {
          const number = i + 1;

          if (i >= revealed) {
            const isNext = i === revealed;
            return (
              <article
                key={i}
                aria-label={DISCUSS_TEXT.hidden(number)}
                className="flex flex-col items-center justify-center gap-6 rounded-2xl border-2 border-dashed border-line bg-ink-soft p-8"
                style={CARD_BACK}
              >
                <Badge size={80} tone="panel">
                  {number}
                </Badge>
                <p className="rounded-full bg-ink-soft px-4 text-[26px] font-semibold text-paper">
                  {DISCUSS_TEXT.number(number)}
                </p>
                {/* 按鈕與說明放進同一個固定高度的格子：兩張卡背的號碼圈才會等高 */}
                <div className="flex h-[52px] items-center">
                  {isNext ? (
                    <button
                      type="button"
                      className={pillClass(true)}
                      onClick={() => setRevealed(number)}
                    >
                      {DISCUSS_TEXT.reveal(number)}
                    </button>
                  ) : (
                    <p className="rounded-full bg-ink-soft px-4 text-[20px] text-muted">
                      {DISCUSS_TEXT.wait}
                    </p>
                  )}
                </div>
              </article>
            );
          }

          const hintOpen = open[i];
          return (
            <article
              key={i}
              className={`elevate flex min-h-0 flex-col rounded-2xl border-frame border-line bg-panel p-8 ${
                i > 0 ? 'slide-enter' : ''
              }`}
            >
              <div className="flex items-center gap-4">
                <Badge size={52} tone="acid">
                  {number}
                </Badge>
                <Tag tone="ink">{question.chapter}</Tag>
              </div>

              <h3 className="mt-7 text-[34px] leading-[1.45] font-bold whitespace-pre-line text-paper">
                {question.text}
              </h3>

              {/* 提示與占位疊在同一格，開關時卡片高度不跳；最小高度讓三張卡的提示框對齊 */}
              <div className="mt-auto grid min-h-[224px]">
                <div
                  aria-hidden={!hintOpen}
                  className={`rounded-xl border-l-[6px] border-l-amber px-6 py-5 tint-amber ${stackClass(hintOpen)}`}
                >
                  <p className="text-[19px] font-bold text-paper">{DISCUSS_TEXT.hintTitle}</p>
                  <ul className="mt-2 flex flex-col gap-2">
                    {question.hints.map((hint, h) => (
                      <li key={h} className="flex gap-2 text-[21px] leading-relaxed text-paper">
                        <span aria-hidden>・</span>
                        <span>
                          <TailText text={hint} limit={14} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div
                  aria-hidden={hintOpen}
                  className={`grid place-items-center rounded-xl border-2 border-dashed border-line-soft px-6 text-center text-[20px] text-muted ${stackClass(!hintOpen)}`}
                >
                  {DISCUSS_TEXT.hintEmpty}
                </div>
              </div>

              <button
                type="button"
                aria-expanded={hintOpen}
                className={`${pillClass(hintOpen, 'sm')} mt-5 self-start`}
                onClick={() => toggle(i)}
              >
                {hintOpen ? DISCUSS_TEXT.hintClose : DISCUSS_TEXT.hintOpen}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
 * 第 9 頁：下次聚會的資訊卡
 * ──────────────────────────────────────────────────────────── */

export function NextMeeting() {
  return (
    <div className="size-full pr-2 pb-2">
      <section
        aria-label={NEXT_SESSION.title}
        className="elevate flex size-full flex-col rounded-2xl border-frame border-line bg-panel px-10 py-9"
      >
        <SectionLabel>{NEXT_SESSION.title}</SectionLabel>
        <p className="mt-3 font-display text-[136px] leading-none font-bold tracking-tight text-acid tabular-nums">
          {NEXT_SESSION.date}
        </p>
        <p className="mt-5 text-[30px] font-semibold text-paper">
          {NEXT_SESSION.weekday}
          <span className="ml-5">{NEXT_SESSION.time}</span>
        </p>

        <dl className="mt-8 grid grid-cols-[auto_1fr] gap-x-6 gap-y-4 border-t border-line-soft pt-8 text-[24px]">
          {NEXT_SESSION.rows.map((row, i) => (
            <div key={i} className="contents">
              <dt className="text-muted">{row.label}</dt>
              <dd className="text-paper">{row.value}</dd>
            </div>
          ))}
        </dl>

        {NEXT_SESSION.bring && (
          <p className="mt-auto rounded-xl border-l-[6px] border-l-amber px-6 py-4 text-[22px] font-semibold text-paper tint-amber">
            {NEXT_SESSION.bringLabel}
            {NEXT_SESSION.bring}
          </p>
        )}
      </section>
    </div>
  );
}
