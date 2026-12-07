/**
 * 圖解撰寫慣例（新專案標準）
 *
 * - 不畫背景矩形，讓面板的 bg-panel 直接透出來
 * - 顏色一律用 CSS 變數：fill="var(--color-teal)"，換色票時圖解會跟著換
 * - viewBox 取 16:9 附近的比例，實際大小交給版型縮放
 * - 文字最小 16（舞台座標），投影時後排也讀得到
 */

const NODE_HEIGHT = 132;

function Node({
  x,
  y,
  label,
  sub,
  color,
}: {
  x: number;
  y: number;
  label: string;
  sub: string;
  color: string;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={220}
        height={NODE_HEIGHT}
        rx={16}
        fill="var(--color-ink-soft)"
        stroke={color}
        strokeWidth={2}
      />
      <text
        x={x + 110}
        y={y + 56}
        textAnchor="middle"
        fill={color}
        fontSize={26}
        fontWeight={600}
      >
        {label}
      </text>
      <text
        x={x + 110}
        y={y + 90}
        textAnchor="middle"
        fill="var(--color-muted)"
        fontSize={18}
      >
        {sub}
      </text>
    </g>
  );
}

function Arrow({
  from,
  to,
  y,
  label,
  color,
  dashed = false,
}: {
  from: number;
  to: number;
  y: number;
  label: string;
  color: string;
  dashed?: boolean;
}) {
  const markerId = `arrow-${color.replace(/[^a-z]/g, '')}-${dashed ? 'd' : 's'}`;

  return (
    <g>
      <defs>
        <marker
          id={markerId}
          markerWidth={10}
          markerHeight={10}
          refX={9}
          refY={3}
          orient="auto"
        >
          <path d="M0,0 L0,6 L9,3 z" fill={color} />
        </marker>
      </defs>
      <line
        x1={from}
        y1={y}
        x2={to}
        y2={y}
        stroke={color}
        strokeWidth={3}
        strokeDasharray={dashed ? '8 6' : undefined}
        markerEnd={`url(#${markerId})`}
      />
      <text
        x={(from + to) / 2}
        y={y - 16}
        textAnchor="middle"
        fill={color}
        fontSize={18}
      >
        {label}
      </text>
    </g>
  );
}

/** 前端 → API → 資料庫的請求／回應流程 */
export function RequestFlowDiagram() {
  return (
    <svg width={900} height={480} viewBox="0 0 900 480" role="img">
      <title>前端、API 伺服器與資料庫之間的請求與回應流程</title>

      <Node
        x={30}
        y={100}
        label="前端網頁"
        sub="Browser"
        color="var(--color-role-client)"
      />
      <Node
        x={340}
        y={100}
        label="API 伺服器"
        sub="Server"
        color="var(--color-role-server)"
      />
      <Node
        x={650}
        y={100}
        label="資料庫"
        sub="Database"
        color="var(--color-role-data)"
      />

      <Arrow
        from={256}
        to={332}
        y={140}
        label="request"
        color="var(--color-coral)"
      />
      <Arrow
        from={566}
        to={642}
        y={140}
        label="query"
        color="var(--color-coral)"
      />
      <Arrow
        from={642}
        to={566}
        y={200}
        label="rows"
        color="var(--color-teal)"
        dashed
      />
      <Arrow
        from={332}
        to={256}
        y={200}
        label="response"
        color="var(--color-teal)"
        dashed
      />

      <rect
        x={30}
        y={310}
        width={840}
        height={130}
        rx={16}
        fill="var(--color-ink-soft)"
        stroke="var(--color-line)"
      />
      <text
        x={58}
        y={352}
        fill="var(--color-paper)"
        fontSize={22}
        fontWeight={600}
      >
        圖解用色慣例
      </text>
      <text x={58} y={390} fill="var(--color-muted)" fontSize={19}>
        角色用 role-client / role-server / role-data，去程用 coral，回程用 teal
        虛線。
      </text>
      <text x={58} y={420} fill="var(--color-faint)" fontSize={17}>
        全部寫成 var(--color-*)，之後調整色票時所有圖解會同步更新。
      </text>
    </svg>
  );
}

/* ────────────────────────────────────────────────────────────
 * 九種版型的線框縮圖（第 2 頁〈九種版型〉用）
 * 每一張都是 160×90 的迷你投影片：灰色塊是內容，accent 是那一種版型的重點。
 * ──────────────────────────────────────────────────────────── */

export type LayoutKind =
  | 'title'
  | 'points'
  | 'table'
  | 'demo'
  | 'html'
  | 'code'
  | 'diagram'
  | 'assets'
  | 'split';

const BLOCK = 'var(--color-line)';
const SOFT = 'var(--color-line-soft)';

function ThumbShapes({ kind, accent }: { kind: LayoutKind; accent: string }) {
  switch (kind) {
    case 'title':
      return (
        <>
          <rect x={12} y={26} width={36} height={4} rx={2} fill={accent} />
          <rect x={12} y={36} width={78} height={12} rx={3} fill={BLOCK} />
          <rect x={12} y={54} width={66} height={5} rx={2} fill={SOFT} />
          <rect x={12} y={63} width={52} height={5} rx={2} fill={SOFT} />
          <rect x={106} y={20} width={44} height={50} rx={6} fill={BLOCK} />
        </>
      );
    case 'points':
      return (
        <>
          {[12, 32, 52].map((y) => (
            <g key={y}>
              <rect x={12} y={y} width={136} height={16} rx={3} fill={SOFT} />
              <rect x={12} y={y} width={4} height={16} rx={1} fill={accent} />
              <rect
                x={22}
                y={y + 6}
                width={70}
                height={4}
                rx={2}
                fill={BLOCK}
              />
            </g>
          ))}
        </>
      );
    case 'table':
      return (
        <>
          <rect x={12} y={12} width={136} height={8} rx={2} fill={accent} />
          {[26, 40, 54, 68].map((y) => (
            <g key={y}>
              <rect x={12} y={y} width={36} height={6} rx={2} fill={BLOCK} />
              <rect x={56} y={y} width={44} height={6} rx={2} fill={SOFT} />
              <rect x={108} y={y} width={40} height={6} rx={2} fill={SOFT} />
            </g>
          ))}
        </>
      );
    case 'demo':
      return (
        <>
          <rect x={12} y={12} width={136} height={66} rx={6} fill={SOFT} />
          <rect x={30} y={30} width={44} height={14} rx={7} fill={accent} />
          <rect x={82} y={30} width={44} height={14} rx={7} fill={BLOCK} />
          <rect x={30} y={52} width={96} height={6} rx={3} fill={BLOCK} />
          <path
            d="M112 50 l0 16 l4 -4 l5 7 l3 -2 l-5 -6 l6 0 z"
            fill={accent}
          />
        </>
      );
    case 'html':
      return (
        <>
          <rect x={12} y={12} width={136} height={66} rx={6} fill={SOFT} />
          <rect x={12} y={12} width={136} height={12} rx={6} fill={BLOCK} />
          <circle cx={20} cy={18} r={2.5} fill={accent} />
          <path
            d="M66 40 l-10 9 l10 9 M94 40 l10 9 l-10 9 M84 36 l-8 26"
            stroke={accent}
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </>
      );
    case 'code':
      return (
        <>
          <rect x={12} y={12} width={136} height={66} rx={6} fill={SOFT} />
          {[20, 30, 40, 50, 60].map((y, index) => (
            <rect
              key={y}
              x={index === 2 ? 30 : 22}
              y={y}
              width={[60, 84, 70, 48, 76][index]}
              height={5}
              rx={2}
              fill={BLOCK}
            />
          ))}
          <rect
            x={12}
            y={37}
            width={136}
            height={11}
            fill={accent}
            opacity={0.28}
          />
          <rect x={12} y={37} width={4} height={11} fill={accent} />
        </>
      );
    case 'diagram':
      return (
        <>
          <rect x={12} y={32} width={32} height={26} rx={5} fill={BLOCK} />
          <rect x={64} y={32} width={32} height={26} rx={5} fill={accent} />
          <rect x={116} y={32} width={32} height={26} rx={5} fill={BLOCK} />
          <path
            d="M46 45 h14 M98 45 h14"
            stroke={accent}
            strokeWidth={3}
            strokeLinecap="round"
          />
        </>
      );
    case 'assets':
      return (
        <>
          {[0, 1, 2].map((col) =>
            [0, 1].map((row) => (
              <rect
                key={`${col}-${row}`}
                x={14 + col * 46}
                y={12 + row * 35}
                width={40}
                height={30}
                rx={5}
                fill={col === 0 && row === 0 ? accent : BLOCK}
              />
            )),
          )}
        </>
      );
    case 'split':
      return (
        <>
          <rect x={12} y={12} width={80} height={66} rx={6} fill={SOFT} />
          <rect x={100} y={12} width={48} height={66} rx={6} fill={SOFT} />
          <rect x={95} y={16} width={2} height={58} fill={accent} />
          <rect x={22} y={24} width={52} height={5} rx={2} fill={BLOCK} />
          <rect x={108} y={24} width={30} height={5} rx={2} fill={BLOCK} />
        </>
      );
  }
}

/** 版型的線框縮圖。accent 給 CSS 變數，例如 var(--color-teal) */
export function LayoutThumb({
  kind,
  accent,
}: {
  kind: LayoutKind;
  accent: string;
}) {
  return (
    <svg viewBox="0 0 160 90" className="block h-auto w-full" aria-hidden>
      <ThumbShapes kind={kind} accent={accent} />
    </svg>
  );
}
