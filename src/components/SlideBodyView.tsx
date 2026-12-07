import {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {
  Accent,
  SlideBody,
  SplitRatio,
  TableCell,
  TableRow,
} from '../types/slide';
import { getAsset } from '../assets/manifest';
import { useActiveTheme } from '../themes';
import { FONT_STYLESHEET } from '../themes/fonts';
import { Asset } from './Asset';
import { CodeTabs } from './CodeTabs';

/* ── 色票對照（Tailwind 需要完整字串，不能動態拼接）────────── */

const accentText: Record<Accent, string> = {
  acid: 'text-acid',
  coral: 'text-coral',
  teal: 'text-teal',
  blue: 'text-blue',
  lime: 'text-lime',
  sky: 'text-sky',
  violet: 'text-violet',
  amber: 'text-amber',
};

/*
 * 淡色卡片的邊框：強調色 /55（純裝飾，語意靠下面的 6px 實心左框）。
 * 底色是不透明的 tint-*（見 accentBg）：五套主題都驗過 paper、muted 壓在上面 ≥ 4.5:1
 * （scripts/check-themes.mjs）。深色的「開發者」主題下 tint 會比較暗，存在感一樣靠左框。
 */
const accentBorder: Record<Accent, string> = {
  acid: 'border-acid/55',
  coral: 'border-coral/55',
  teal: 'border-teal/55',
  blue: 'border-blue/55',
  lime: 'border-lime/55',
  sky: 'border-sky/55',
  violet: 'border-violet/55',
  amber: 'border-amber/55',
};

/* 淡色卡片的底：不透明的 tint-*（強調色 14% 混進 panel，見 index.css 的 tint-*） */
const accentBg: Record<Accent, string> = {
  acid: 'tint-acid',
  coral: 'tint-coral',
  teal: 'tint-teal',
  blue: 'tint-blue',
  lime: 'tint-lime',
  sky: 'tint-sky',
  violet: 'tint-violet',
  amber: 'tint-amber',
};

/*
 * 不透明的左側粗條，跟 accentBg 搭配使用。
 *
 * 為什麼需要它：投影機做不出黑、環境光會把黑階抬起來，1.2:1 這種等級的
 * 淡色填色在教室後排會被整片吃掉。填色在筆電上是清楚的分組訊號，
 * 但不能單獨承擔語意，所以每張卡片再給一條實心的 accent 邊。
 */
const accentEdge: Record<Accent, string> = {
  acid: 'border-l-acid',
  coral: 'border-l-coral',
  teal: 'border-l-teal',
  blue: 'border-l-blue',
  lime: 'border-l-lime',
  sky: 'border-l-sky',
  violet: 'border-l-violet',
  amber: 'border-l-amber',
};

const ratioColumns: Record<SplitRatio, string> = {
  '1:1': '1fr 1fr',
  '3:2': '3fr 2fr',
  '2:3': '2fr 3fr',
  '2:1': '2fr 1fr',
  '1:2': '1fr 2fr',
};

/**
 * 目前是不是在 split 的某一欄裡。
 * split 的另一欄（demo、diagram、code 的面板）會撐滿整欄高度，
 * 所以 points 在 split 裡也要撐滿，兩欄的底緣才對得齊（見 PointsBody）。
 */
const InSplitColumn = createContext(false);

/* ── 共用外框 ───────────────────────────────────────────── */

function Panel({
  children,
  caption,
  padded = true,
}: {
  children: ReactNode;
  caption?: string;
  padded?: boolean;
}) {
  return (
    <figure className="flex h-full min-h-0 w-full flex-col gap-4">
      <div
        className={`elevate flex min-h-0 flex-1 items-center justify-center overflow-auto rounded-2xl border-frame border-line bg-panel ${
          padded ? 'p-10' : ''
        }`}
      >
        {children}
      </div>
      {caption && (
        <figcaption className="shrink-0 text-center text-[18px] tracking-wide text-faint">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/* ── 各版型 ─────────────────────────────────────────────── */

/**
 * 標題的「視覺寬度」（以字級為單位）：中日韓全形字算 1，英數與空白約 0.55。
 * 用來決定封面大標用 112 還是 96：只數字元數的話，「用 Claude Code 寫一個 CLI」
 * 這種中英混排會被高估一倍。
 */
function headingEms(text: string): number {
  let ems = 0;
  for (const char of text) {
    ems += /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]/.test(char) ? 1 : 0.55;
  }
  return ems;
}

/**
 * 章節封面。
 *
 * 版面：文字欄（彈性寬）＋ 560 的素材畫框，兩欄都撐滿內容區的高度。
 * 字級用 `min(固定值, cqw)`：整頁封面時取固定值（大標 112 / 96、導言 30），
 * 被放進 split 的窄欄（例如「紙本」範本的封面）時跟著欄寬縮小，不會一個字一行。
 */
function TitleBody({
  kicker,
  heading,
  lead,
  assetId,
  image,
  byline,
}: Extract<SlideBody, { kind: 'title' }>) {
  const paragraphs = typeof lead === 'string' ? [lead] : (lead ?? []);
  const hasArt = Boolean(assetId || image);
  const headingSize =
    headingEms(heading) > 12
      ? 'text-[length:min(96px,7.2cqw)]'
      : 'text-[length:min(112px,8.4cqw)]';

  return (
    <div
      className={`@container grid h-full min-h-0 gap-20 ${
        hasArt ? 'grid-cols-[minmax(0,1fr)_auto]' : 'grid-cols-1'
      }`}
    >
      <div className="flex min-h-0 min-w-0 flex-col">
        <div className="flex min-h-0 flex-1 flex-col justify-center">
          {kicker && (
            <p className="kicker-prefix font-display text-[length:min(28px,2.2cqw)] font-semibold tracking-[0.14em] text-acid">
              {kicker}
            </p>
          )}
          <h2
            className={`mt-6 max-w-[1100px] font-display leading-[1.06] font-bold tracking-tight text-balance text-paper ${headingSize}`}
          >
            {heading}
          </h2>
          {paragraphs.map((paragraph, index) => (
            <p
              key={paragraph}
              className={`max-w-[1100px] text-[length:min(30px,2.4cqw)] leading-[1.6] text-muted ${
                index === 0 ? 'mt-10' : 'mt-4'
              }`}
            >
              {paragraph}
            </p>
          ))}
        </div>
        {byline && (
          <p className="max-w-[1100px] shrink-0 border-t border-line-soft pt-6 text-[22px] text-faint">
            {byline}
          </p>
        )}
      </div>

      {hasArt && <CoverArt assetId={assetId} image={image} />}
    </div>
  );
}

/**
 * 封面的素材畫框：一層 panel 的「襯紙」包住深色的素材底板，頂端再接主題的細條。
 *
 * 素材底板刻意用 bg-asset-plate（每一套主題都是深色）而不是 bg-panel。
 * 素材是奶白線稿配深色填色，為深底畫的；直接放在亮色面板上輪廓線會整條消失，
 * 圖形退化成深色剪影。墊一塊深色底板就能維持原本的關係，12 個檔案一個位元都不用改。
 * ⚠ 這是刻意的設計語言，不是漏改。改回 bg-panel 不會有錯誤訊息，
 *   稽核也不會擋（剪影的對比反而更高），但素材會全部退化。
 *
 * 外面那圈 panel 襯紙是為了深色主題：「開發者」的 asset-plate 幾乎等於舞台底色，
 * 少了這一圈，畫框只剩一條 1px 的線，看起來像一個黑洞。亮色主題下它就是相框的白邊。
 * 細條（chrome-stripe）、邊框粗細、圓角、陰影都由主題決定，這裡不判斷是哪一套。
 * 點陣圖（image）多半是為亮底畫的，所以 image 直接放在 panel 上、不墊深色底板。
 */
function CoverArt({
  assetId,
  image,
}: Pick<Extract<SlideBody, { kind: 'title' }>, 'assetId' | 'image'>) {
  return (
    <div className="flex min-h-0 items-center">
      {/* 上緣多留一條細條的高度：細條壓在襯紙裡面，不補的話上緣的白邊會比另外三邊窄（輕鬆主題的細條有 6px，最明顯） */}
      <figure className="elevate-lg relative size-[560px] shrink-0 overflow-hidden rounded-3xl border-frame border-line bg-panel px-6 pt-[calc(24px+var(--chrome-stripe-height,0px))] pb-6">
        <span aria-hidden className="chrome-stripe absolute inset-x-0 top-0" />
        {image ? (
          <img
            src={image.src}
            alt={image.alt}
            className="size-full object-contain"
          />
        ) : (
          assetId && (
            <div className="grid size-full place-items-center rounded-2xl bg-asset-plate">
              <Asset id={assetId} size={360} />
            </div>
          )
        )}
      </figure>
    </div>
  );
}

function DemoBody({
  render: Render,
  caption,
  bare,
}: Extract<SlideBody, { kind: 'demo' }>) {
  if (bare) {
    return (
      <figure className="flex h-full min-h-0 w-full flex-col gap-4">
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto">
          <Render />
        </div>
        {caption && (
          <figcaption className="shrink-0 text-center text-[18px] text-faint">
            {caption}
          </figcaption>
        )}
      </figure>
    );
  }

  return (
    <Panel caption={caption}>
      <Render />
    </Panel>
  );
}

/**
 * sandbox iframe 讀不到外層的 CSS 變數，所以把目前主題的色票抄一份進去。
 * 這份清單就是 html 版型「保證可用」的變數（寫法是 --acid，不是 --color-acid）。
 */
const IFRAME_TOKENS = [
  'ink',
  'ink-soft',
  'panel',
  'panel-lift',
  'line',
  'line-soft',
  'paper',
  'muted',
  'faint',
  'on-accent',
  'acid',
  'coral',
  'teal',
  'blue',
  'lime',
  'sky',
  'violet',
  'amber',
  'danger',
  'highlight',
] as const;

function readIframeVars(el: Element): string {
  const computed = getComputedStyle(el);
  const colors = IFRAME_TOKENS.map(
    (token) =>
      `--${token}: ${computed.getPropertyValue(`--color-${token}`).trim()};`,
  );
  const fonts = ['sans', 'display', 'mono'].map(
    (font) =>
      `--font-${font}: ${computed.getPropertyValue(`--font-${font}`).trim()};`,
  );
  const radius = ['lg', 'xl', '2xl'].map(
    (size) =>
      `--radius-${size}: ${computed.getPropertyValue(`--radius-${size}`).trim()};`,
  );
  // 連字設定也跟著外層走：「開發者」整套關掉連字（index.css），iframe 的 body 照抄
  const ligatures = [
    `--ligatures: ${computed.fontVariantLigatures || 'normal'};`,
    `--font-features: ${computed.fontFeatureSettings || 'normal'};`,
  ];
  return [...colors, ...fonts, ...radius, ...ligatures].join('\n    ');
}

function HtmlBody({
  html,
  css,
  caption,
}: Extract<SlideBody, { kind: 'html' }>) {
  const theme = useActiveTheme();
  const frameRef = useRef<HTMLDivElement>(null);
  const [vars, setVars] = useState<{ theme: string; css: string } | null>(null);

  /*
   * 主題的值要等 data-theme 掛上 DOM 之後才讀得到，所以在 layout effect 裡讀，
   * 換主題（?theme=）時重讀一次。讀到之前不渲染 iframe，避免先閃一次預設主題。
   */
  useLayoutEffect(() => {
    if (frameRef.current) {
      setVars({ theme: theme.id, css: readIframeVars(frameRef.current) });
    }
  }, [theme.id]);

  const srcDoc = useMemo(
    () =>
      vars &&
      `<!doctype html>
<html lang="zh-TW">
<head>
<meta charset="utf-8">
<link rel="stylesheet" href="${FONT_STYLESHEET}">
<style>
  /*
   * 色票由外層的主題即時抄進來（見 readIframeVars），換主題會跟著換。
   * 可用：--ink --ink-soft --panel --panel-lift --line --line-soft
   *       --paper --muted --faint --on-accent --highlight
   *       --acid --coral --teal --blue --lime --sky --violet --amber --danger
   *       --font-sans --font-display --font-mono --radius-lg --radius-xl --radius-2xl
   *       --ligatures --font-features（外層主題的連字設定，body 已經套用，一般不用管）
   */
  :root {
    color-scheme: ${theme.dark ? 'dark' : 'light'};
    ${vars.css}
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 40px;
    background: var(--ink-soft);
    color: var(--paper);
    font-family: var(--font-sans);
    font-size: 20px;
    line-height: 1.7;
    font-variant-ligatures: var(--ligatures);
    font-feature-settings: var(--font-features);
  }
  /* 等寬字不用連字：=> !== -> >= 照原樣顯示（同 index.css） */
  code, kbd, pre, samp {
    font-variant-ligatures: none;
    font-feature-settings: "liga" 0, "calt" 0;
  }
  ${css ?? ''}
</style>
</head>
<body>
${html}
<script>
  // 焦點在 iframe 裡時，父層收不到 keydown。把翻頁按鍵轉發回簡報，
  // 這樣操作過範例之後還是能直接用鍵盤翻頁。
  (function () {
    var NAV = ['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' ','f','F','b','B','h','H'];
    addEventListener('keydown', function (event) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      var target = event.target;
      if (target && (target.isContentEditable ||
          ['INPUT', 'TEXTAREA', 'SELECT'].indexOf(target.tagName) !== -1)) return;
      if (NAV.indexOf(event.key) === -1) return;
      event.preventDefault();
      parent.postMessage({ type: 'slide-key', key: event.key }, '*');
    });
  })();
</script>
</body>
</html>`,
    [html, css, vars, theme.dark],
  );

  return (
    <figure className="flex h-full min-h-0 w-full flex-col gap-4">
      <div
        ref={frameRef}
        className="elevate min-h-0 flex-1 overflow-hidden rounded-2xl border-frame border-line bg-ink-soft"
      >
        {srcDoc && (
          <iframe
            key={vars?.theme}
            srcDoc={srcDoc}
            sandbox="allow-scripts"
            className="size-full border-0"
            title="HTML 範例"
          />
        )}
      </div>
      {caption && (
        <figcaption className="shrink-0 text-center text-[18px] text-faint">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

function DiagramBody({
  render: Render,
  caption,
}: Extract<SlideBody, { kind: 'diagram' }>) {
  return (
    <Panel caption={caption}>
      {/* 圖解等比放大填滿面板寬度，高度不足時由 viewBox 自動 letterbox */}
      <div className="flex size-full items-center justify-center [&>svg]:h-auto [&>svg]:max-h-full [&>svg]:w-full">
        <Render />
      </div>
    </Panel>
  );
}

function PointsBody({
  heading,
  items,
}: Extract<SlideBody, { kind: 'points' }>) {
  // 項目多的時候自動收緊，避免超出舞台高度
  const dense = items.length > 4;
  /*
   * 在 split 裡：卡片平均分掉整欄的高度，內容在卡片裡垂直置中，
   * 最後一張的底緣會對齊另一欄面板的底緣。
   * 用 `auto-rows-[1fr]` 而不是 `auto-rows-fr`：後者是 minmax(0, 1fr)，空間不夠時卡片會比字矮、
   * 字溢出卡片；1fr 的下限是內容高度，放不下時跟原本一樣由 ul 捲動。
   * 整頁的 points 維持從上往下排、卡片照內容高度：撐滿 848px 的話三張卡各兩百多 px，反而空。
   */
  const fill = useContext(InSplitColumn);

  return (
    <div
      className={`flex h-full min-h-0 flex-col ${dense ? 'gap-6' : 'gap-8'}`}
    >
      {heading && (
        <h3 className="shrink-0 font-display text-[40px] font-bold tracking-tight text-paper">
          {heading}
        </h3>
      )}
      <ul
        className={`grid min-h-0 flex-1 overflow-auto ${
          fill ? 'auto-rows-[1fr]' : 'content-start'
        } ${dense ? 'gap-3' : 'gap-4'}`}
      >
        {items.map((item, index) => {
          const accent = item.accent ?? 'acid';

          return (
            <li
              key={item.text}
              className={`flex flex-col justify-center rounded-2xl border-frame border-l-[6px] px-8 ${
                dense ? 'py-5' : 'py-6'
              } ${accentBorder[accent]} ${accentEdge[accent]} ${accentBg[accent]}`}
            >
              <div className="flex items-start gap-6">
                <span
                  className={`font-display leading-none font-semibold tabular-nums ${
                    dense ? 'text-[26px]' : 'text-[30px]'
                  } ${accentText[accent]}`}
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <p
                    className={`leading-snug text-paper ${
                      dense ? 'text-[26px]' : 'text-[28px]'
                    }`}
                  >
                    {item.href ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        className={`inline-flex items-center gap-2 underline underline-offset-4 transition-colors hover:text-acid ${accentText[accent]}`}
                      >
                        {item.text}
                        <ExternalLinkArrow />
                      </a>
                    ) : (
                      item.text
                    )}
                  </p>
                  {item.note && (
                    <p
                      className={`mt-1.5 leading-relaxed text-muted ${
                        dense ? 'text-[19px]' : 'text-[21px]'
                      }`}
                    >
                      {item.note}
                    </p>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function AssetsBody({
  heading,
  items,
}: Extract<SlideBody, { kind: 'assets' }>) {
  return (
    <div className="flex h-full min-h-0 flex-col gap-8">
      {heading && (
        <h3 className="shrink-0 font-display text-[40px] font-bold tracking-tight text-paper">
          {heading}
        </h3>
      )}
      <div className="grid min-h-0 flex-1 auto-rows-min grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-5 overflow-auto">
        {items.map((item) => {
          const meta = getAsset(item.id);

          return (
            <div
              key={item.id}
              className="flex flex-col items-center gap-4 rounded-2xl border-frame border-line bg-panel px-5 py-7"
            >
              {/* 素材本身墊一塊 bg-asset-plate 深色底板，卡片其餘部分維持面板色。
                  理由同 TitleBody 的畫框：素材是為深底畫的，直接放在亮色面板上
                  輪廓線會消失。把底板收在素材周圍而不是整張卡，
                  說明文字才能留在面板上、維持既有的 paper / faint 階層。 */}
              <div className="grid size-[176px] place-items-center rounded-xl bg-asset-plate">
                <Asset id={item.id} size={140} />
              </div>
              <div className="text-center">
                <p className="text-[22px] text-paper">
                  {item.label ?? meta.name}
                </p>
                <p className="mt-1.5 text-[17px] leading-snug text-faint">
                  {item.note ?? meta.purpose}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** 外部連結儲存格尾端的小箭頭，用 currentColor 跟著文字色與 hover 走 */
function ExternalLinkArrow() {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M9.5 2.5h4v4" />
      <path d="M13.5 2.5 7.5 8.5" />
      <path d="M11.5 9v4.5h-9v-9H7" />
    </svg>
  );
}

/**
 * 表格儲存格。字級三階：一般 22、有 accent 的 26 粗體（mono 的 20 → 22 粗體）、note 小標 16。
 *
 * accent 是「這一格是重點」：第一欄的概念名稱、對照表裡的新做法、KPI 的目標值。
 * 只換顏色不夠：22px 的細字換成強調色，在投影上反而比上面 16px 的 note 小標還不起眼，
 * 所以 accent 一定同時放大一階、加粗。
 */
function TableCellView({ cell }: { cell: string | TableCell }) {
  const data: TableCell = typeof cell === 'string' ? { text: cell } : cell;
  const size = data.mono
    ? data.accent
      ? 'font-mono text-[22px]'
      : 'font-mono text-[20px]'
    : data.accent
      ? 'text-[26px] leading-snug'
      : '';
  const weight = data.accent ? 'font-semibold' : '';
  const face = `${size} ${weight}`;

  const body = data.href ? (
    <a
      href={data.href}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex items-center gap-1.5 underline underline-offset-4 transition-colors hover:text-acid ${
        data.accent ? accentText[data.accent] : 'text-blue'
      } ${face}`}
    >
      {data.text}
      <ExternalLinkArrow />
    </a>
  ) : (
    <span
      className={`${data.accent ? accentText[data.accent] : 'text-paper'} ${face}`}
    >
      {data.text}
    </span>
  );

  if (!data.note) return body;

  // 小標接在主文上方：16px faint，比主文小兩階、不加粗，不跟主文搶視線
  return (
    <span className="block">
      <span className="mb-1 block font-display text-[16px] leading-tight tracking-[0.08em] text-faint">
        {data.note}
      </span>
      {body}
    </span>
  );
}

/** 同一份表格內文字可能重複，把整列的文字併起來當 key */
function rowKey(row: TableRow, index: number) {
  const label = row
    .map((cell) => (typeof cell === 'string' ? cell : cell.text))
    .join('|');

  return `${index}-${label}`;
}

function TableBody({
  heading,
  columns,
  rows,
  note,
}: Extract<SlideBody, { kind: 'table' }>) {
  // 列數多時自動收緊列高。簡報不該出現捲軸，超過約 10 列就該拆頁。
  const rowPadding =
    rows.length > 8 ? 'py-3' : rows.length > 6 ? 'py-4' : 'py-5';

  return (
    <div className="flex h-full min-h-0 flex-col gap-6">
      {heading && (
        <h3 className="shrink-0 font-display text-[40px] font-bold tracking-tight text-paper">
          {heading}
        </h3>
      )}

      <div className="elevate min-h-0 flex-1 overflow-hidden rounded-2xl border-frame border-line bg-panel px-6 py-7">
        <table className="h-full w-full border-collapse text-left">
          <thead>
            {/* h-0 讓表頭不去吸收 h-full 分配下來的多餘高度 */}
            <tr className="h-0">
              {columns.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className="border-b-2 border-line px-5 pb-4 font-display text-[18px] font-semibold tracking-[0.12em] text-faint"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr
                key={rowKey(row, rowIndex)}
                className="border-b border-line-soft last:border-b-0"
              >
                {row.map((cell, cellIndex) => (
                  <td
                    key={`${rowIndex}-${cellIndex}`}
                    className={`px-5 align-middle text-[22px] leading-snug ${rowPadding}`}
                  >
                    <TableCellView cell={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {note && (
        <p className="shrink-0 text-[19px] leading-relaxed text-faint">
          {note}
        </p>
      )}
    </div>
  );
}

function SplitBody({
  left,
  right,
  ratio = '1:1',
}: Extract<SlideBody, { kind: 'split' }>) {
  return (
    <div
      className="grid h-full min-h-0 gap-8"
      style={{ gridTemplateColumns: ratioColumns[ratio] }}
    >
      <InSplitColumn.Provider value>
        <div className="min-h-0 min-w-0">
          <SlideBodyView body={left} />
        </div>
        <div className="min-h-0 min-w-0">
          <SlideBodyView body={right} />
        </div>
      </InSplitColumn.Provider>
    </div>
  );
}

/* ── 分派 ───────────────────────────────────────────────── */

export function SlideBodyView({ body }: { body: SlideBody }) {
  switch (body.kind) {
    case 'title':
      return <TitleBody {...body} />;
    case 'demo':
      return <DemoBody {...body} />;
    case 'html':
      return <HtmlBody {...body} />;
    case 'diagram':
      return <DiagramBody {...body} />;
    case 'code':
      return <CodeTabs codeBlocks={body.blocks} />;
    case 'points':
      return <PointsBody {...body} />;
    case 'assets':
      return <AssetsBody {...body} />;
    case 'table':
      return <TableBody {...body} />;
    case 'split':
      return <SplitBody {...body} />;
  }
}
