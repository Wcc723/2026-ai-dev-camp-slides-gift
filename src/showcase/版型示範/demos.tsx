import { useLayoutEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePageOf, useJumpToStep } from '../../components/demo-kit';
import { themes, useActiveTheme, type ThemeId } from '../../themes';
import { LayoutThumb, type LayoutKind } from './diagrams';

/* ────────────────────────────────────────────────────────────
 * 九種版型：3×3 的格子，一格一種，點了跳到那一種版型的示範頁
 * ──────────────────────────────────────────────────────────── */

interface LayoutGroup {
  label: string;
  /** 這一組的強調色：左邊的實心粗條、組名、縮圖的重點都用它 */
  accent: string;
  edge: string;
  text: string;
  kinds: { kind: LayoutKind; name: string; note: string; step: string }[];
}

/**
 * 三組各用一色，同一組同一色。step 是 slides.ts 裡示範那一種版型的頁的 id：
 * 頁碼在畫面上才換算（usePageOf），刪頁、調頁序之後格子還是跳到對的那一頁。
 */
const layoutGroups: LayoutGroup[] = [
  {
    label: '文字',
    accent: 'var(--color-acid)',
    edge: 'border-l-acid',
    text: 'text-acid',
    kinds: [
      {
        kind: 'title',
        name: '章節封面',
        note: 'kicker、大標、導言，可配一張素材',
        step: 'cover',
      },
      {
        kind: 'points',
        name: '重點條列',
        note: '三到六點，每點可加一行補充',
        step: 'shortcuts',
      },
      {
        kind: 'table',
        name: '表格',
        note: '規格對照、資源清單，儲存格可放連結',
        step: 'table',
      },
    ],
  },
  {
    label: '互動',
    accent: 'var(--color-teal)',
    edge: 'border-l-teal',
    text: 'text-teal',
    kinds: [
      {
        kind: 'demo',
        name: 'React 互動範例',
        note: '主力版型，講到哪就操作到哪',
        step: 'palette',
      },
      {
        kind: 'html',
        name: '原生 HTML／CSS',
        note: '跑在 sandbox iframe，色票已注入',
        step: 'html-embed',
      },
      {
        kind: 'code',
        name: '程式碼',
        note: '多筆自動變分頁，可標出重點行',
        step: 'code',
      },
    ],
  },
  {
    label: '圖像與版面',
    accent: 'var(--color-blue)',
    edge: 'border-l-blue',
    text: 'text-blue',
    kinds: [
      {
        kind: 'diagram',
        name: 'SVG 圖解',
        note: '顏色寫 var(--color-*)，跟著主題換色',
        step: 'diagram',
      },
      {
        kind: 'assets',
        name: '素材展示牆',
        note: 'src/assets/svg 的共用素材',
        step: 'assets',
      },
      {
        kind: 'split',
        name: '左右分割',
        note: '五種比例，left、right 可以再放 split',
        step: 'split',
      },
    ],
  },
];

export function LayoutKindsDemo() {
  const pageOf = usePageOf();
  const jumpTo = useJumpToStep();

  return (
    <div className="grid size-full grid-cols-3 grid-rows-3 gap-5">
      {layoutGroups.flatMap((group) =>
        group.kinds.map(({ kind, name, note, step }) => (
          <button
            key={kind}
            type="button"
            onClick={() => jumpTo(step)}
            className={`group flex min-h-0 items-center gap-6 rounded-2xl border-frame border-l-[6px] border-line bg-panel py-5 pr-6 pl-5 text-left transition-colors hover:bg-panel-lift ${group.edge}`}
          >
            <span className="w-[176px] shrink-0 overflow-hidden rounded-lg border border-line-soft bg-ink">
              <LayoutThumb kind={kind} accent={group.accent} />
            </span>
            <span className="flex min-w-0 flex-col gap-1.5">
              <span
                className={`font-display text-[16px] font-semibold tracking-[0.14em] ${group.text}`}
              >
                {group.label}
              </span>
              <span className="text-[24px] leading-snug text-paper">
                <span className="font-mono font-semibold">{kind}</span>：{name}
              </span>
              <span className="text-[19px] leading-snug text-muted">
                {note}
              </span>
              {pageOf(step) > 0 && (
                <span className="text-[16px] text-faint group-hover:text-paper">
                  第 {pageOf(step)} 頁示範 →
                </span>
              )}
            </span>
          </button>
        )),
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
 * 色票總覽：直接從 CSS 變數讀值，theme.css 改了這裡就會跟著改
 * ──────────────────────────────────────────────────────────── */

interface TokenGroup {
  label: string;
  note: string;
  tokens: string[];
}

const tokenGroups: TokenGroup[] = [
  {
    label: '基底',
    note: '表面與分隔線，panel 最亮',
    tokens: [
      'panel',
      'ink',
      'panel-lift',
      'ink-soft',
      'line',
      'line-soft',
      'letterbox',
    ],
  },
  {
    label: '前景',
    note: '文字三層 + 色塊上的挖空字',
    tokens: ['paper', 'muted', 'faint', 'on-accent'],
  },
  {
    label: '第二強調與底板',
    note: 'highlight 不當字色',
    tokens: ['highlight', 'asset-plate', 'chrome'],
  },
  {
    label: '強調',
    note: '主色系，一頁最多用兩個',
    tokens: ['acid', 'coral', 'teal', 'blue'],
  },
  {
    label: '延伸',
    note: '圖解需要更多可辨識色時',
    tokens: ['lime', 'sky', 'violet', 'amber', 'danger'],
  },
  {
    label: '語意',
    note: '指向強調色的別名，改上面就會跟著動',
    tokens: ['ok', 'warn', 'error', 'info'],
  },
  {
    label: '角色',
    note: '前後端與資料流圖解共用',
    tokens: ['role-user', 'role-client', 'role-server', 'role-data'],
  },
];

const allTokens = tokenGroups.flatMap((group) => group.tokens);

/** 淡色底與邊框的慣例：底色用不透明的 tint-*（14% 混進 panel），邊框用 /55 */
const alphaSteps = [
  { alpha: 14, kind: 'bg', note: 'tint-*（一般底色）' },
  { alpha: 24, kind: 'bg', note: '強調底色' },
  { alpha: 55, kind: 'border', note: '邊框' },
] as const;

/**
 * 從「這個元素」讀出目前生效的色票值。
 * 不能讀 document.documentElement：主題掛在簡報外層的 [data-theme] 上，
 * 而 html 上那一份是在 effect 裡才換的，第一次 render 時還是上一套主題。
 */
function readTokenValues(el: Element): Record<string, string> {
  const computed = getComputedStyle(el);
  return Object.fromEntries(
    allTokens.map((token) => [
      token,
      computed.getPropertyValue(`--color-${token}`).trim(),
    ]),
  );
}

export function PaletteDemo() {
  const theme = useActiveTheme();
  const rootRef = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState('acid');

  // 換主題（?theme=）時重讀一次
  useLayoutEffect(() => {
    if (rootRef.current) setValues(readTokenValues(rootRef.current));
  }, [theme.id]);

  const selectedVar = `var(--color-${selected})`;

  return (
    <div ref={rootRef} className="flex size-full min-h-0 flex-col gap-4">
      <div className="grid min-h-0 flex-1 grid-cols-4 gap-x-7 gap-y-3 overflow-auto">
        {tokenGroups.map((group) => (
          <section key={group.label}>
            {/* 註解寫短、跟標題同一行不換行：四欄的標題區一樣高，第一列色票才會對齊 */}
            <h4 className="flex items-baseline gap-3 font-display text-[20px] tracking-[0.14em] text-paper">
              <span className="shrink-0">{group.label}</span>
              <span className="min-w-0 truncate font-sans text-[16px] tracking-normal text-faint">
                {group.note}
              </span>
            </h4>

            <div className="mt-2 grid gap-1">
              {group.tokens.map((token) => (
                <button
                  key={token}
                  type="button"
                  onClick={() => setSelected(token)}
                  aria-pressed={selected === token}
                  /*
                   * 選中的那一列：淡色底只是輔助，實心訊號是左邊 6px 的 acid 粗條（inset 陰影，
                   * 不佔版面、切換時不會跳）加粗體。投影機吃得掉淡色底，吃不掉一條實線。
                   */
                  className={`flex items-center gap-3 rounded-lg border py-1 pr-3 pl-4 text-left transition-colors ${
                    selected === token
                      ? 'tint-acid border-acid/55 shadow-[inset_6px_0_0_var(--color-acid)]'
                      : 'border-line-soft bg-panel-lift hover:border-line'
                  }`}
                >
                  <span
                    className="size-5 shrink-0 rounded border border-line"
                    style={{ background: `var(--color-${token})` }}
                  />
                  <span
                    className={`min-w-0 flex-1 truncate font-mono text-[16px] text-paper ${
                      selected === token ? 'font-semibold' : ''
                    }`}
                  >
                    --color-{token}
                  </span>
                  {/* muted 而不是 faint：選取中的那一列是 tint 底，faint 壓在上面只剩 3.2:1 */}
                  <span className="font-mono text-[16px] text-muted uppercase">
                    {values[token] ?? ''}
                  </span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* 選取色的淡色階示範。
          文字一律用 paper 而不是強調色本身：強調色壓在自己的淡色底上
          只有 1.2–4:1，過不了稽核，這正是「填色不能單獨承擔語意」的例子。 */}
      <div className="shrink-0 rounded-xl border border-line bg-ink-soft px-4 py-3">
        <p className="font-mono text-[16px] text-muted">
          --color-{selected} 的淡色階
          <span className="ml-3 font-sans text-[16px] text-faint">
            填色配不透明的粗邊，語意才不會被投影機吃掉
          </span>
        </p>
        <div className="mt-2 grid grid-cols-3 gap-3">
          {alphaSteps.map(({ alpha, kind, note }) => (
            <div
              key={alpha}
              className="rounded-lg px-4 py-1.5 text-[17px] text-paper"
              style={
                kind === 'bg'
                  ? {
                      borderLeft: `6px solid ${selectedVar}`,
                      background: `color-mix(in srgb, ${selectedVar} ${alpha}%, var(--color-panel))`,
                    }
                  : {
                      border: `2px solid color-mix(in srgb, ${selectedVar} ${alpha}%, transparent)`,
                    }
              }
            >
              {/* note 也用 paper：muted 壓在 /20 的色底上只有 4.43:1，差一點就不合格 */}
              <span className="font-mono">/{alpha}</span>
              <span className="ml-2 text-[16px]">{note}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
 * 互動範例：示範 demo 版型可以放任何有狀態的 React 元件
 * ──────────────────────────────────────────────────────────── */

const ratios = ['1:1', '3:2', '2:3', '2:1', '1:2'] as const;

export function SplitRatioDemo() {
  const [ratio, setRatio] = useState<(typeof ratios)[number]>('3:2');
  const [left, right] = ratio.split(':');

  return (
    <div className="flex w-full max-w-[900px] flex-col gap-6">
      <div className="flex flex-wrap justify-center gap-2">
        {ratios.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setRatio(value)}
            className={`rounded-lg border px-5 py-2.5 font-mono text-[18px] transition-colors ${
              ratio === value
                ? 'border-acid bg-acid text-on-accent'
                : 'border-line-soft bg-panel-lift text-muted hover:border-line hover:text-paper'
            }`}
          >
            {value}
          </button>
        ))}
      </div>

      <div
        className="grid h-[420px] gap-4"
        style={{ gridTemplateColumns: `${left}fr ${right}fr` }}
      >
        {/* 字用 paper：強調色壓在自己的淡色底上不到 4.5:1 */}
        <div className="tint-teal grid place-items-center rounded-xl border-frame border-l-[6px] border-teal/55 border-l-teal font-mono text-[22px] text-paper">
          left
        </div>
        <div className="tint-blue grid place-items-center rounded-xl border-frame border-l-[6px] border-blue/55 border-l-blue font-mono text-[22px] text-paper">
          right
        </div>
      </div>

      <p className="text-center font-mono text-[17px] text-faint">
        {`{ kind: 'split', ratio: '${ratio}', left, right }`}
      </p>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
 * 五套主題對照：同一張迷你投影片，各自掛上 data-theme
 * ──────────────────────────────────────────────────────────── */

/**
 * 每一格都是同一段 JSX，只差外層的 data-theme。
 * 這就是主題系統的全部：元件只寫 token（bg-panel、text-acid、border-frame、elevate），
 * 值由 [data-theme] 決定。點「整份簡報換成這套」會改網址的 ?theme=。
 */
export function ThemeCompareDemo() {
  const active = useActiveTheme();
  const [, setSearchParams] = useSearchParams();

  const apply = (id: ThemeId) =>
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev);
        params.set('theme', id);
        return params;
      },
      { replace: true },
    );

  return (
    <div className="grid w-full max-w-[1760px] grid-cols-5 gap-6">
      {themes.map((theme) => (
        <div
          key={theme.id}
          data-theme={theme.id}
          className={`flex flex-col overflow-hidden rounded-2xl border-frame border-line bg-ink text-paper ${
            theme.id === active.id
              ? 'outline-[3px] outline-offset-4 outline-acid outline-solid'
              : ''
          }`}
        >
          <div className="relative flex h-[52px] items-center gap-3 border-b-[length:var(--frame-width)] border-line bg-chrome px-4">
            <span
              aria-hidden
              className="chrome-stripe absolute inset-x-0 top-0"
            />
            <span className="label-prefix truncate font-display text-[17px] font-semibold">
              {theme.en}
            </span>
            <span className="ml-auto font-display text-[20px] font-semibold text-acid tabular-nums">
              03
            </span>
          </div>

          <div className="bg-stage flex flex-1 flex-col gap-4 p-5">
            <p className="kicker-prefix font-display text-[16px] font-semibold tracking-[0.12em] text-acid">
              {theme.name}
            </p>
            <p className="font-display text-[30px] leading-tight font-bold">
              一頁只講<span className="marker">一件事</span>
            </p>
            <div className="elevate rounded-xl border-frame border-line bg-panel p-4">
              <p className="text-[18px] text-paper">卡片 panel</p>
              <p className="mt-1 text-[16px] text-muted">次要文字 muted</p>
            </div>
            <div className="tint-teal rounded-xl border-l-[6px] border-l-teal px-4 py-3 text-[17px]">
              tint-teal + 左框
            </div>
            <pre className="rounded-lg border border-line-soft bg-code-bg px-3 py-2 font-mono text-[15px]">
              <span className="text-code-keyword">const</span>{' '}
              <span className="text-code-function">deck</span>
              <span className="text-code-punct"> = </span>
              <span className="text-code-string">&apos;ok&apos;</span>
            </pre>
            {/* 目前的主題不用「按不下去的按鈕」表示（看起來像壞掉），
                改成一塊狀態標示：實心邊框 + ✓ + 字，整張卡外面再加一圈 acid 外框 */}
            {theme.id === active.id ? (
              <p className="mt-auto flex items-center justify-center gap-2 rounded-lg border-2 border-acid bg-panel px-4 py-2.5 text-[17px] font-semibold text-paper">
                <span aria-hidden className="text-acid">
                  ✓
                </span>
                目前使用中
              </p>
            ) : (
              <button
                type="button"
                onClick={() => apply(theme.id)}
                className="elevate-sm mt-auto rounded-lg border-frame border-acid bg-acid px-4 py-2.5 text-[17px] font-semibold text-on-accent hover:brightness-110"
              >
                整份簡報換成這套
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
