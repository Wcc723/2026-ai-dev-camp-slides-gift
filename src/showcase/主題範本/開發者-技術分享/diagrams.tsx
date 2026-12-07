/**
 * 技術分享範本的 SVG 圖解（第 6 頁的流程圖，資料在 talk-data.ts 的 STAGES、PIPELINE_TEXT）。
 *
 * 圖解慣例（跟〈版型示範〉一樣）：
 * - 不畫背景矩形，讓面板的 bg-panel 透出來
 * - 顏色一律 var(--color-*)，換主題自動跟著換
 * - 文字最小 16（viewBox 座標）
 * - ⚠ 稽核拿 SVG 文字去比「面板」的底色，不是比字後面的形狀：
 *   字不要壓在實心色塊上，號碼圈用空心圈 + 強調色字。
 *
 * 圖上的每一個字都來自 talk-data.ts：步驟的名稱、檔名、交給下一步的資料在 STAGES，
 * 「要連網路」、純函式的說明、--dry-run 分岔、最下面的結論在 PIPELINE_TEXT。這個檔只管怎麼畫。
 * 步驟數 3～5 個都排得下：節點寬度固定，間距自動平均分配。
 */
import { NETWORK_STAGE, PIPELINE_TEXT, PURE_STAGE, STAGES } from './talk-data';

const VIEW_W = 1700;
const VIEW_H = 650;

const NODE_W = 248;
const NODE_H = 190;
const X0 = 8;
/** 節點之間的間距：步驟少的時候自動拉開，整排永遠鋪滿圖寬 */
const GAP =
  STAGES.length > 1 ? (VIEW_W - X0 * 2 - NODE_W * STAGES.length) / (STAGES.length - 1) : 0;
const Y = 74;
/** 長條箭頭的高度（節點的垂直中線） */
const MID = Y + NODE_H / 2;

const nodeX = (i: number) => X0 + i * (NODE_W + GAP);

/**
 * 等寬字用 font-mono 這個 class，不要寫 fontFamily 屬性：index.css 只在 code、pre 與 .font-mono 上關掉連字，
 * 寫成屬性的話，進化、專業、輕鬆、紙本主題會把 --dry-run、=> 這類字畫成連字（開發者主題整套關掉，看不出來）。
 */
const MONO = 'font-mono';

function Arrowheads() {
  return (
    <defs>
      {(
        [
          ['pipeline-head', 'var(--color-muted)'],
          ['pipeline-head-coral', 'var(--color-coral)'],
        ] as const
      ).map(([id, fill]) => (
        <marker
          key={id}
          id={id}
          markerUnits="userSpaceOnUse"
          markerWidth={14}
          markerHeight={14}
          refX={12}
          refY={7}
          orient="auto"
        >
          <path d="M0,0 L14,7 L0,14 z" fill={fill} />
        </marker>
      ))}
    </defs>
  );
}

function StageNode({ index }: { index: number }) {
  const stage = STAGES[index];
  const x = nodeX(index);
  const network = stage.id === NETWORK_STAGE;
  const cx = x + NODE_W / 2;

  return (
    <g>
      <rect
        x={x}
        y={Y}
        width={NODE_W}
        height={NODE_H}
        rx={16}
        fill="var(--color-ink-soft)"
        stroke={network ? 'var(--color-amber)' : 'var(--color-line)'}
        strokeWidth={network ? 3 : 2}
      />
      {/* 號碼：空心圈 + 強調色字（字不壓在實心色塊上） */}
      <circle
        cx={x + 38}
        cy={Y + 36}
        r={19}
        fill="none"
        stroke="var(--color-acid)"
        strokeWidth={2.5}
      />
      <text
        x={x + 38}
        y={Y + 37}
        textAnchor="middle"
        dominantBaseline="central"
        fill="var(--color-acid)"
        fontSize={20}
        fontWeight={700}
        className={MONO}
      >
        {index + 1}
      </text>
      <text
        x={cx}
        y={Y + 112}
        textAnchor="middle"
        fill="var(--color-paper)"
        fontSize={32}
        fontWeight={700}
      >
        {stage.name}
      </text>
      <text
        x={cx}
        y={Y + 154}
        textAnchor="middle"
        fill="var(--color-muted)"
        fontSize={20}
        className={MONO}
      >
        {stage.file}
      </text>
    </g>
  );
}

/** 每一步：誰把什麼交給誰、哪一步要連網路、--dry-run 在哪裡分岔 */
export function PipelineDiagram() {
  const { networkBadge, pureNote, branch, conclusion } = PIPELINE_TEXT;
  const aiIndex = STAGES.findIndex((s) => s.id === NETWORK_STAGE);
  const aiCx = nodeX(aiIndex) + NODE_W / 2;
  const lastX = nodeX(STAGES.length - 1);
  /** 唯一的純函式（PURE_STAGE）：其他步驟都會讀檔、寫檔或連網路 */
  const pureIndex = STAGES.findIndex((s) => s.id === PURE_STAGE);
  const pureX = nodeX(pureIndex);
  const pureCx = pureX + NODE_W / 2;
  /** 分岔畫在連網路那一步的正下方；連網路的就是最後一步時沒有地方畫，就不畫 */
  const showBranch = Boolean(branch.flag) && aiIndex >= 0 && aiIndex < STAGES.length - 1;

  return (
    <svg
      width={VIEW_W}
      height={VIEW_H}
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      role="img"
    >
      <title>{PIPELINE_TEXT.title}</title>
      <Arrowheads />

      {/* 步驟之間的箭頭與交給下一步的資料 */}
      {STAGES.slice(0, -1).map((stage, i) => {
        const from = nodeX(i) + NODE_W + 6;
        const to = nodeX(i + 1) - 6;
        return (
          <g key={stage.id}>
            <line
              x1={from}
              y1={MID}
              x2={to}
              y2={MID}
              stroke="var(--color-muted)"
              strokeWidth={3}
              markerEnd="url(#pipeline-head)"
            />
            <text
              x={(from + to) / 2}
              y={MID - 18}
              textAnchor="middle"
              fill="var(--color-muted)"
              fontSize={17}
              className={MONO}
            >
              {stage.out}
            </text>
          </g>
        );
      })}

      {STAGES.map((stage, i) => (
        <StageNode key={stage.id} index={i} />
      ))}

      {/* 唯一要連網路的那一步 */}
      {aiIndex >= 0 && (
        <>
          <rect
            x={aiCx - 76}
            y={Y - 52}
            width={152}
            height={38}
            rx={19}
            fill="var(--color-ink-soft)"
            stroke="var(--color-amber)"
            strokeWidth={2}
          />
          <text
            x={aiCx}
            y={Y - 33}
            textAnchor="middle"
            dominantBaseline="central"
            fill="var(--color-amber)"
            fontSize={19}
            fontWeight={700}
          >
            {networkBadge}
          </text>
        </>
      )}

      {/*
        PURE_STAGE 那一步下方的括號與說明：範本裡只有它不碰檔案、不連網路，
        其他步驟都有 I/O（讀參數、讀檔、寫檔、連網路）。
      */}
      {pureIndex >= 0 && pureNote && (
        <>
          <path
            d={`M${pureX} ${Y + NODE_H + 20} v14 H${pureX + NODE_W} v-14`}
            fill="none"
            stroke="var(--color-line)"
            strokeWidth={2}
          />
          <text
            x={pureCx}
            y={Y + NODE_H + 76}
            textAnchor="middle"
            fill="var(--color-muted)"
            fontSize={22}
          >
            {pureNote}
          </text>
        </>
      )}

      {/* --dry-run 的分岔：從連網路那一步往下，接到最後一步正下方的虛線框 */}
      {showBranch && (
        <>
          <path
            d={`M${aiCx} ${Y + NODE_H + 6} V${Y + NODE_H + 152} H${lastX - 8}`}
            fill="none"
            stroke="var(--color-coral)"
            strokeWidth={3}
            strokeDasharray="10 8"
            markerEnd="url(#pipeline-head-coral)"
          />
          <text
            x={aiCx + 16}
            y={Y + NODE_H + 80}
            fill="var(--color-coral)"
            fontSize={19}
            fontWeight={700}
            className={MONO}
          >
            {branch.flag}
          </text>
          <rect
            x={lastX}
            y={Y + NODE_H + 102}
            width={NODE_W}
            height={96}
            rx={14}
            fill="var(--color-ink-soft)"
            stroke="var(--color-coral)"
            strokeWidth={2}
            strokeDasharray="10 8"
          />
          <text
            x={lastX + NODE_W / 2}
            y={Y + NODE_H + 142}
            textAnchor="middle"
            fill="var(--color-paper)"
            fontSize={24}
            fontWeight={700}
          >
            {branch.title}
          </text>
          <text
            x={lastX + NODE_W / 2}
            y={Y + NODE_H + 176}
            textAnchor="middle"
            fill="var(--color-muted)"
            fontSize={18}
          >
            {branch.note}
          </text>
        </>
      )}

      {/* 結論 */}
      {conclusion && (
        <>
          <rect
            x={X0}
            y={VIEW_H - 86}
            width={VIEW_W - X0 * 2}
            height={78}
            rx={14}
            fill="var(--color-ink-soft)"
            stroke="var(--color-line)"
            strokeWidth={2}
          />
          <rect x={X0} y={VIEW_H - 86} width={8} height={78} rx={4} fill="var(--color-acid)" />
          <text
            x={X0 + 40}
            y={VIEW_H - 38}
            fill="var(--color-paper)"
            fontSize={24}
            fontWeight={600}
          >
            {conclusion}
          </text>
        </>
      )}
    </svg>
  );
}
