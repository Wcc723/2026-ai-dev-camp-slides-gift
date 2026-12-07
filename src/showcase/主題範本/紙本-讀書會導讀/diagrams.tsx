import {
  CHAPTERS,
  CONCEPT_MAP,
  CONCEPTS,
  TOC_TEXT,
  pageLabel,
  type ChapterStatus,
} from './book';

/**
 * 這份簡報的兩張 SVG 圖解。圖上的每一個字都在 book.ts（TOC_TEXT、CONCEPTS、CONCEPT_MAP），
 * 這個檔只管怎麼畫，換一本書不用動。
 *
 *   TocDiagram          第 2 頁：全書目錄（一章一列，最多 8 章）
 *   ConceptMapDiagram   第 5 頁：概念之間的關係（CONCEPTS 排成一圈，3～6 個）
 *
 * 慣例（跟版型示範一樣）：
 * - 不畫背景矩形，讓面板的 bg-panel 透出來
 * - 顏色一律 var(--color-*)，換主題時圖解自動跟著換
 * - 文字最小 16（viewBox 座標）
 * - 字壓在色塊上時，對比照「字底下那一塊」算（稽核也是這樣比）：
 *   方塊用 ink-soft 底配強調色字、淡色底配 paper 字，不要把 on-accent 的字壓在實心色塊上。
 */

const v = (token: string) => `var(--color-${token})`;

/** 強調色 14% 混進面板，跟 tint-* utility 同一個公式 */
const tint = (token: string) =>
  `color-mix(in srgb, var(--color-${token}) 14%, var(--color-panel))`;

/** 中文一個字算一格，英數算半格：估算標題寬度，拿來接目錄的點線 */
function textWidth(text: string, size: number) {
  return [...text].reduce(
    (sum, ch) => sum + (/[\x20-\x7e]/.test(ch) ? 0.56 : 1) * size,
    0,
  );
}

/* ────────────────────────────────────────────────────────────
 * 全書目錄：今天讀的章節標出來（資料在 book.ts 的 CHAPTERS）
 * ──────────────────────────────────────────────────────────── */

const TOC = {
  width: 620,
  headerHeight: 64,
  rowHeight: 92,
  titleX: 96,
  pageX: 604,
} as const;

/** 狀態字的顏色（字在 book.ts 的 TOC_TEXT.status） */
const statusColor: Record<ChapterStatus, string> = {
  done: v('teal'),
  today: v('paper'),
  next: v('blue'),
  later: v('faint'),
};

export function TocDiagram() {
  const height = TOC.headerHeight + CHAPTERS.length * TOC.rowHeight + 8;

  return (
    <svg
      width={TOC.width}
      height={height}
      viewBox={`0 0 ${TOC.width} ${height}`}
      role="img"
    >
      <title>{TOC_TEXT.title}</title>

      <text x={0} y={34} fill={v('paper')} fontSize={24} fontWeight={700}>
        {TOC_TEXT.heading}
      </text>
      <text
        x={TOC.width}
        y={34}
        textAnchor="end"
        fill={v('muted')}
        fontSize={19}
      >
        {TOC_TEXT.count}
      </text>
      <line
        x1={0}
        x2={TOC.width}
        y1={52}
        y2={52}
        stroke={v('line')}
        strokeWidth={2}
      />

      {CHAPTERS.map((chapter, index) => {
        const y = TOC.headerHeight + index * TOC.rowHeight;
        const today = chapter.status === 'today';
        const accent = chapter.accent ?? 'acid';
        // 頁碼還沒查到（0）時 pageLabel 是空字串：不畫頁碼，也不畫點線
        const page = pageLabel(chapter.page);
        const leaderFrom = TOC.titleX + textWidth(chapter.title, 24) + 14;
        const leaderTo = page ? TOC.pageX - textWidth(page, 21) - 12 : 0;

        return (
          <g key={chapter.no}>
            {today && (
              <>
                <rect
                  x={0}
                  y={y + 6}
                  width={TOC.width}
                  height={TOC.rowHeight - 12}
                  rx={10}
                  style={{ fill: tint(accent) }}
                />
                {/* 淡色底不單獨承擔語意：再給一條實心左框 */}
                <rect
                  x={0}
                  y={y + 6}
                  width={6}
                  height={TOC.rowHeight - 12}
                  fill={v(accent)}
                />
              </>
            )}

            <text
              x={26}
              y={y + 58}
              fill={today ? v(accent) : v('muted')}
              fontSize={34}
              fontWeight={700}
              fontFamily="var(--font-display)"
            >
              {String(chapter.no).padStart(2, '0')}
            </text>

            <text
              x={TOC.titleX}
              y={y + 42}
              fill={v('paper')}
              fontSize={24}
              fontWeight={today ? 700 : 400}
            >
              {chapter.title}
            </text>

            {leaderTo > leaderFrom && (
              <line
                x1={leaderFrom}
                x2={leaderTo}
                y1={y + 40}
                y2={y + 40}
                stroke={v('line')}
                strokeWidth={2}
                strokeDasharray="2 7"
                strokeLinecap="round"
              />
            )}

            <text
              x={TOC.pageX}
              y={y + 42}
              textAnchor="end"
              fill={v('muted')}
              fontSize={21}
              // 用 class 不用 fontFamily 屬性：index.css 只在 .font-mono 上關掉連字
              className="font-mono"
            >
              {page}
            </text>

            <text
              x={TOC.titleX}
              y={y + 72}
              fill={statusColor[chapter.status]}
              fontSize={18}
              fontWeight={today ? 700 : 400}
            >
              {TOC_TEXT.status[chapter.status]}
            </text>

            {!today && index < CHAPTERS.length - 1 && (
              <line
                x1={TOC.titleX}
                x2={TOC.width}
                y1={y + TOC.rowHeight}
                y2={y + TOC.rowHeight}
                stroke={v('line-soft')}
                strokeWidth={1.5}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

/* ────────────────────────────────────────────────────────────
 * 概念之間的關係（資料在 book.ts 的 CONCEPTS、CONCEPT_MAP）
 *
 * CONCEPTS 照順序排成一圈（左上開始、順時針），每個概念一條箭頭指向下一個，
 * 箭頭上的字是它的 next；最後一個用虛線指回第一個（回頭檢查）。next 空字串就不畫那一條。
 * 方塊的位置照數量排，不看概念叫什麼：
 *   3 個：上 2、下 1；4 個：上 2、下 2；5 個：上 3、下 2；6 個：上 3、下 3
 * 同一排的用橫箭頭、上下對齊的用直箭頭，其他的走外圈轉一個直角，不會穿過中間那一塊。
 * 容量：3～6 個概念（五套主題實測過）；name 6 個字、gist 10 個字、next 10 個字以內。
 * ──────────────────────────────────────────────────────────── */

const MAP = {
  width: 1600,
  height: 612,
  /** 上排、下排方塊的中心 y */
  rowY: [86, 526],
  nodeH: 140,
  /** 中間那一塊（CONCEPT_MAP.center） */
  hub: { w: 320, h: 116 },
  /** 箭頭上的字離線多遠 */
  labelGap: 18,
  labelSize: 21,
} as const;

interface MapNode {
  cx: number;
  cy: number;
  w: number;
  h: number;
}

/** 一排 n 個方塊的中心 x：只有一個就置中，其他平均分在 spread 這麼寬的範圍裡 */
function rowXs(n: number, spread: number) {
  if (n <= 1) return [MAP.width / 2];
  return Array.from(
    { length: n },
    (_, i) => MAP.width / 2 - spread / 2 + (i * spread) / (n - 1),
  );
}

/** 依數量排位置：上排 ceil(n/2) 個（左到右），下排其餘（右到左），整圈是順時針 */
function placeNodes(count: number): MapNode[] {
  const top = Math.ceil(count / 2);
  const bottom = count - top;
  const cols = Math.max(top, 2);
  // 兩個一排時方塊寬一點、間距收在中間；三個一排鋪到左右兩側（超過 6 個是容量外，只保證不當掉）
  const w = cols === 2 ? 340 : cols === 3 ? 300 : 240;
  const spread = cols === 2 ? 800 : cols === 3 ? 1200 : MAP.width - w - 40;
  return [
    ...rowXs(top, spread).map((cx) => ({ cx, cy: MAP.rowY[0], w, h: MAP.nodeH })),
    ...rowXs(bottom, spread)
      .reverse()
      .map((cx) => ({ cx, cy: MAP.rowY[1], w, h: MAP.nodeH })),
  ];
}

interface EdgeLabel {
  x: number;
  y: number;
  anchor: 'start' | 'middle' | 'end';
}

/** 橫的線段：字放在線的上方、置中 */
function aboveLabel(x1: number, x2: number, y: number): EdgeLabel {
  return { x: (x1 + x2) / 2, y: y - MAP.labelGap + 2, anchor: 'middle' };
}

/** 直的線段：字放在外側（離中間遠的那一邊）；外側放不下就放內側 */
function sideLabel(x: number, y1: number, y2: number, width: number): EdgeLabel {
  const outwardRight = x >= MAP.width / 2;
  const outsideRoom = outwardRight ? MAP.width - x - MAP.labelGap : x - MAP.labelGap;
  const toRight = outsideRoom >= width ? outwardRight : !outwardRight;
  return {
    x: toRight ? x + MAP.labelGap : x - MAP.labelGap,
    y: (y1 + y2) / 2 + MAP.labelSize * 0.35,
    anchor: toRight ? 'start' : 'end',
  };
}

/**
 * 從 a 到 b 的箭頭路徑與字的位置。起點離方塊 4、終點離方塊 8（留給箭頭尖）。
 * 不同排、不同欄時轉一個直角：轉角選離圖中心遠的那一個，線就走外圈、不穿過中間。
 */
function routeEdge(a: MapNode, b: MapNode, labelWidth: number) {
  const dx = Math.sign(b.cx - a.cx);
  const dy = Math.sign(b.cy - a.cy);

  if (Math.abs(a.cy - b.cy) < 1) {
    const x1 = a.cx + dx * (a.w / 2 + 4);
    const x2 = b.cx - dx * (b.w / 2 + 8);
    return { d: `M${x1},${a.cy} L${x2},${a.cy}`, label: aboveLabel(x1, x2, a.cy) };
  }
  if (Math.abs(a.cx - b.cx) < 1) {
    const y1 = a.cy + dy * (a.h / 2 + 4);
    const y2 = b.cy - dy * (b.h / 2 + 8);
    return { d: `M${a.cx},${y1} L${a.cx},${y2}`, label: sideLabel(a.cx, y1, y2, labelWidth) };
  }

  const far = (x: number, y: number) => Math.hypot(x - MAP.width / 2, y - MAP.height / 2);
  if (far(a.cx, b.cy) >= far(b.cx, a.cy)) {
    // 先直走、再橫走進 b 的側邊
    const y1 = a.cy + dy * (a.h / 2 + 4);
    const x2 = b.cx - dx * (b.w / 2 + 8);
    const label =
      Math.abs(b.cy - y1) >= Math.abs(x2 - a.cx)
        ? sideLabel(a.cx, y1, b.cy, labelWidth)
        : aboveLabel(a.cx, x2, b.cy);
    return { d: `M${a.cx},${y1} L${a.cx},${b.cy} L${x2},${b.cy}`, label };
  }
  // 先橫走、再直走進 b 的上下緣
  const x1 = a.cx + dx * (a.w / 2 + 4);
  const y2 = b.cy - dy * (b.h / 2 + 8);
  const label =
    Math.abs(y2 - a.cy) >= Math.abs(b.cx - x1)
      ? sideLabel(b.cx, a.cy, y2, labelWidth)
      : aboveLabel(x1, b.cx, a.cy);
  return { d: `M${x1},${a.cy} L${b.cx},${a.cy} L${b.cx},${y2}`, label };
}

function ConceptNode({
  node,
  name,
  sub,
  tone,
}: {
  node: MapNode;
  name: string;
  sub: string;
  tone: string;
}) {
  const x = node.cx - node.w / 2;
  const y = node.cy - node.h / 2;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={node.w}
        height={node.h}
        rx={16}
        fill={v('ink-soft')}
        stroke={v(tone)}
        strokeWidth={3}
      />
      <rect x={x} y={y + 18} width={8} height={node.h - 36} fill={v(tone)} />
      <text
        x={node.cx + 4}
        y={y + 64}
        textAnchor="middle"
        fill={v(tone)}
        fontSize={34}
        fontWeight={700}
      >
        {name}
      </text>
      <text
        x={node.cx + 4}
        y={y + 104}
        textAnchor="middle"
        fill={v('muted')}
        fontSize={21}
      >
        {sub}
      </text>
    </g>
  );
}

export function ConceptMapDiagram() {
  const nodes = placeNodes(CONCEPTS.length);
  const last = CONCEPTS.length - 1;
  const edges = CONCEPTS.flatMap((concept, i) => {
    const to = (i + 1) % CONCEPTS.length;
    if (!concept.next || to === i) return [];
    return [
      {
        key: i,
        tone: concept.accent,
        text: concept.next,
        // 最後一個指回第一個：回頭檢查，畫虛線
        dashed: i === last,
        ...routeEdge(nodes[i], nodes[to], textWidth(concept.next, MAP.labelSize) * 1.05),
      },
    ];
  });
  /** 每一種用到的顏色各一個箭頭尖（重複的顏色只定義一次） */
  const arrowTones = [...new Set(edges.map((edge) => edge.tone))];
  const { center } = CONCEPT_MAP;

  return (
    <svg
      width={MAP.width}
      height={MAP.height}
      viewBox={`0 0 ${MAP.width} ${MAP.height}`}
      role="img"
    >
      <title>{CONCEPT_MAP.title}</title>

      <defs>
        {arrowTones.map((tone) => (
          // 細一點的箭頭（6 × 線寬 3.5 ≈ 21px）：跟書的細線氣質一致，也不搶方塊的字
          <marker
            key={tone}
            id={`concept-head-${tone}`}
            markerWidth={6}
            markerHeight={6}
            refX={8}
            refY={5}
            orient="auto"
            markerUnits="strokeWidth"
            viewBox="0 0 10 10"
          >
            <path d="M0,0 L10,5 L0,10 z" fill={v(tone)} />
          </marker>
        ))}
      </defs>

      {/* 中間那一塊：這一圈繞著什麼轉 */}
      {center.name && (
        <g>
          <rect
            x={(MAP.width - MAP.hub.w) / 2}
            y={(MAP.height - MAP.hub.h) / 2}
            width={MAP.hub.w}
            height={MAP.hub.h}
            rx={16}
            fill={v('panel-lift')}
            stroke={v('line')}
            strokeWidth={2}
            strokeDasharray="10 8"
          />
          <text
            x={MAP.width / 2}
            y={MAP.height / 2 - 6}
            textAnchor="middle"
            fill={v('paper')}
            fontSize={28}
            fontWeight={700}
          >
            {center.name}
          </text>
          {center.sub && (
            <text
              x={MAP.width / 2}
              y={MAP.height / 2 + 32}
              textAnchor="middle"
              fill={v('muted')}
              fontSize={21}
            >
              {center.sub}
            </text>
          )}
        </g>
      )}

      {edges.map((edge) => (
        <path
          key={edge.key}
          d={edge.d}
          fill="none"
          stroke={v(edge.tone)}
          strokeWidth={3.5}
          strokeDasharray={edge.dashed ? '10 8' : undefined}
          strokeLinejoin="round"
          markerEnd={`url(#concept-head-${edge.tone})`}
        />
      ))}

      {CONCEPTS.map((concept, i) => (
        <ConceptNode
          key={i}
          node={nodes[i]}
          name={concept.name}
          sub={concept.gist}
          tone={concept.accent}
        />
      ))}

      {/* 箭頭上的字 */}
      {edges.map((edge) => (
        <text
          key={edge.key}
          x={edge.label.x}
          y={edge.label.y}
          textAnchor={edge.label.anchor}
          fill={v(edge.tone)}
          fontSize={MAP.labelSize}
          fontWeight={700}
        >
          {edge.text}
        </text>
      ))}
    </svg>
  );
}
