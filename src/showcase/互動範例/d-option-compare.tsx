import { useState } from 'react';
import {
  PillGroup,
  SegmentedSwitch,
  StatusMark,
  TailText,
  solidFrame,
  thinFrame,
  type PillOption,
  type StatusKind,
} from '../../components/demo-kit';

/*
 * OptionCompare：選你最在意的條件，看推薦怎麼變
 *
 * 用途：「該選哪一個？」沒有標準答案，要看你在意什麼。
 * 同一組選項（OPTIONS）有兩種畫法，用上面的切換鈕換：
 *   - 長條圖：先選「你最在意什麼」，長條照那個條件重新縮放，最好的那一條變實心、
 *     右邊多一顆「推薦」標籤，下面換一句推薦理由
 *   - 對照表：同樣三個選項排成欄，欄位標題是按鈕（「你會選哪一個？點一下」），點了整欄標起來，
 *     台下每個人都能找到自己的那一欄。格子是 ✓ ✕ △ 圓章 + 字，不只靠顏色
 *
 * 容量：選項 2～3 個（長條圖每列 112 高，第 4 個會把推薦理由擠出畫面）；條件 2～4 個（4 個實測過五套主題）；
 *   對照表 2～4 列（每列 118 高，目前 4 列就是上限）。選項名稱 6 字內、sub 約 10 字、對照表的格子 6 字內、
 *   推薦理由一行半（約 30 字）。
 *
 * 要改的常數：TITLE（上面的題目）、OPTIONS、CRITERIA、FEATURES，畫面上其他固定的字（切換鈕、問句、
 *   「推薦」、底下的示意註記）在 TEXT。
 * 依賴：只 import demo-kit，不用同資料夾的其他檔案；整個檔案複製過去就能用。
 *
 * 資料怎麼改：
 *   - OPTIONS：要比較的選項（name、sub 一行說明），兩種畫法共用
 *   - 長條圖：CRITERIA 是條件。每個條件有 values（跟 OPTIONS 同順序）、
 *     better（low 越少越好／high 越高越好，決定推薦誰）、unit 單位、reason 推薦理由
 *   - 對照表：FEATURES 是列，cells 跟 OPTIONS 同順序，每格 [狀態, 字]，
 *     狀態是 ok ✓、no ✕、partly △、ask ？。三格都一樣的列沒有比較價值，換掉或刪掉
 *
 * 要注意：
 *   - 兩種畫法比的是同一組選項。要比另一組東西（例如三種 AI 工具），複製一份元件另開一頁。
 *   - 數字一律標「示意」：比較的是相對大小，不是正式數據，也不要寫特定產品的價格、方案。
 *   - 長條是不透明的實心條（推薦的用 acid，其他用 faint），長度在後排也讀得出來；
 *     數字放在長條右端外側（軌道右邊留 NUMBER_W 的位置），不受填色對比限制。
 *     值差太多（例如 1 對 1000）就改用分數。
 *   - 選項用通用名稱（靜態網站託管、容器平台…），避免某個產品一改版內容就過期。
 */

/* ── 資料：長條圖 ─────────────────────────────────────── */

/** 上面那一行題目 */
const TITLE = '網站要放在哪裡？三種做法比一比';

const OPTIONS = [
  { name: '靜態網站託管', sub: '推上去就有網址' },
  { name: '容器平台', sub: '程式包成容器再部署' },
  { name: '自架主機', sub: '自己租一台機器來顧' },
] as const;

interface Criterion {
  id: string;
  label: string;
  unit: string;
  better: 'low' | 'high';
  /** 跟 OPTIONS 同順序 */
  values: readonly number[];
  reason: string;
}

const CRITERIA = [
  {
    id: 'setup',
    label: '上手時間',
    unit: '小時',
    better: 'low',
    values: [1, 6, 16],
    reason: '推上去就有網址，不用管伺服器；作品集、文件站最省事。',
  },
  {
    id: 'scale',
    label: '可擴充性',
    unit: '分',
    better: 'high',
    values: [3, 9, 6],
    reason: '流量變大就多開幾份，後端和資料庫也能一起放上去。',
  },
  {
    id: 'control',
    label: '掌控程度',
    unit: '分',
    better: 'high',
    values: [2, 6, 10],
    reason: '從作業系統到防火牆都自己決定；代價是什麼都要自己顧。',
  },
] as const satisfies readonly Criterion[];

type CriterionId = (typeof CRITERIA)[number]['id'];

/* ── 資料：對照表 ─────────────────────────────────────── */

const FEATURES: readonly { label: string; cells: readonly (readonly [StatusKind, string])[] }[] = [
  {
    label: '上手時間',
    cells: [
      ['ok', '約 1 小時'],
      ['partly', '約半天'],
      ['no', '要好幾天'],
    ],
  },
  {
    label: '跑後端與資料庫',
    cells: [
      ['no', '只能放靜態檔'],
      ['ok', '可以一起放'],
      ['ok', '什麼都能裝'],
    ],
  },
  {
    label: '流量變大時',
    cells: [
      ['ok', '平台自動擋'],
      ['ok', '多開幾份'],
      ['partly', '自己加機器'],
    ],
  },
  {
    label: '系統更新誰來顧',
    cells: [
      ['ok', '平台顧'],
      ['partly', '平台顧一半'],
      ['no', '全部自己顧'],
    ],
  },
];

/** 畫面上固定的字。帶參數的是小函式：只改反引號裡的字，${…} 照抄 */
const TEXT = {
  views: { bars: '長條圖', table: '對照表' },
  /** 長條圖：條件前面的問句、卡片標題、推薦標籤、推薦理由前面的字 */
  ask: '你最在意什麼？',
  better: { low: '越少越好', high: '越高越好' },
  cardTitle: (label: string, unit: string, better: string) => `${label}（${unit}，${better}）`,
  recommend: '推薦',
  because: (name: string) => `推薦 ${name}：`,
  /** 對照表左上角（兩行） */
  corner: ['你會選哪一個？', '點一下'],
  /** 最下面的示意註記（長條圖／對照表） */
  note: {
    bars: '數字是示意，只用來比較相對大小。',
    table: '示意：實際差異以你選的服務和方案為準。',
  },
};

/* ── 版面（舞台像素） ──────────────────────────────────────
 * 高 785：上排 44 + 間距 24 + 內容 flex-1（約 690）+ 間距 + 註記 28。
 * 長條圖：條件列 44 + 長條卡（標題 30 + 3 列 × 112）+ 推薦理由約 76。
 *   軌道寬 = 長條可用的長度 + NUMBER_W（數字放在長條右端外側）。
 * 對照表：標題列 116 + 4 列 × 118，欄寬 300 + 3 × 1fr（欄數、列數照 OPTIONS、FEATURES 的長度算）。
 */
/** 長條右端外側留給數字的寬度 */
const NUMBER_W = 150;

/** 對照表的格線：Tailwind 看不到拼接的 class，所以寫成 style */
const TABLE_GRID = {
  gridTemplateColumns: `300px repeat(${OPTIONS.length}, minmax(0, 1fr))`,
  gridTemplateRows: `116px repeat(${FEATURES.length}, 118px)`,
};

type View = 'bars' | 'table';
const VIEWS: readonly PillOption<View>[] = [
  { id: 'bars', label: TEXT.views.bars },
  { id: 'table', label: TEXT.views.table },
];

const CRITERION_OPTIONS: readonly PillOption<CriterionId>[] = CRITERIA.map((c) => ({
  id: c.id,
  label: c.label,
}));

/** 依條件找出推薦的那一個（越少越好取最小，越高越好取最大） */
function bestOf(c: Criterion) {
  const target = c.better === 'low' ? Math.min(...c.values) : Math.max(...c.values);
  return c.values.indexOf(target);
}

/* ── 長條圖 ───────────────────────────────────────────── */

function BarsView() {
  const [criterionId, setCriterionId] = useState<CriterionId>(CRITERIA[0].id);
  const criterion: Criterion = CRITERIA.find((c) => c.id === criterionId) ?? CRITERIA[0];
  const max = Math.max(...criterion.values);
  const best = bestOf(criterion);

  return (
    <div className="flex min-h-0 flex-1 flex-col justify-center gap-6">
      <div className="flex items-center gap-4">
        <span className="text-[24px] font-bold text-paper">{TEXT.ask}</span>
        <PillGroup
          label="比較的條件"
          options={CRITERION_OPTIONS}
          value={criterionId}
          onChange={setCriterionId}
        />
      </div>

      <section
        aria-label={`${criterion.label}的比較`}
        className="elevate-sm flex flex-col gap-3 rounded-2xl border-frame border-line bg-panel px-8 py-6"
      >
        <p className="text-[20px] text-muted">
          {TEXT.cardTitle(criterion.label, criterion.unit, TEXT.better[criterion.better])}
        </p>
        {OPTIONS.map((option, i) => {
          const value = criterion.values[i];
          const pick = i === best;
          return (
            <div
              key={option.name}
              className={`flex h-[112px] items-center gap-6 rounded-xl border-l-[6px] pr-4 pl-5 ${
                pick ? 'tint-acid border-l-acid' : 'border-l-transparent'
              }`}
            >
              <span className="w-[250px] shrink-0 text-[28px] font-bold text-paper">
                {option.name}
              </span>
              {/* 軌道：panel 底 + 2px 框；長條是不透明的實心條，右端一段 6px 的實色端點 */}
              <span className="flex h-[68px] min-w-0 flex-1 items-center rounded-xl border-2 border-line-soft bg-panel p-1.5">
                <span
                  className={`h-full min-w-6 shrink-0 rounded-lg border-r-[6px] transition-[width] duration-300 ease-out motion-reduce:transition-none ${
                    pick ? 'border-r-paper bg-acid' : 'border-r-paper bg-faint'
                  }`}
                  style={{ width: `calc((100% - ${NUMBER_W}px) * ${value / max})` }}
                  aria-hidden
                />
                <span className="ml-4 font-display text-[26px] font-bold whitespace-nowrap text-paper tabular-nums">
                  {value} {criterion.unit}
                </span>
              </span>
              <span className="flex w-[110px] shrink-0 justify-end">
                {pick && (
                  <span
                    className={`animate-bounce-in inline-flex h-11 items-center rounded-full bg-acid px-5 text-[22px] font-bold whitespace-nowrap text-on-accent ${solidFrame} border-line`}
                  >
                    {TEXT.recommend}
                  </span>
                )}
              </span>
            </div>
          );
        })}
      </section>

      <div aria-live="polite" className="min-h-[84px]">
        <p
          key={criterion.id}
          className={`slide-enter rounded-xl border-l-[6px] border-l-acid bg-panel px-6 py-4 text-[24px] leading-snug text-paper ${thinFrame} border-line`}
        >
          <span className="font-bold">{TEXT.because(OPTIONS[best].name)}</span>
          <TailText text={criterion.reason} />
        </p>
      </div>
    </div>
  );
}

/* ── 對照表 ───────────────────────────────────────────── */

function TableView() {
  const [pick, setPick] = useState<number | null>(null);
  // 每一格都明確指定 grid 位置：標出整欄的外框也放在同一個 grid 裡，疊在那一欄上
  const cell = (row: number, col: number) => ({ gridRow: row + 1, gridColumn: col + 1 });

  return (
    <div className="flex min-h-0 flex-1 flex-col justify-center">
      <div
        className="elevate-sm grid overflow-hidden rounded-2xl border-frame border-line bg-panel"
        style={TABLE_GRID}
        role="group"
        aria-label={TITLE}
      >
        <span
          className="flex items-center bg-ink-soft px-7 text-[22px] font-bold text-paper"
          style={cell(0, 0)}
        >
          {TEXT.corner[0]}
          <br />
          {TEXT.corner[1]}
        </span>
        {OPTIONS.map((tool, c) => {
          const on = pick === c;
          return (
            <button
              key={tool.name}
              type="button"
              aria-pressed={on}
              onClick={() => setPick(on ? null : c)}
              className={`flex flex-col justify-center gap-1 border-l-[length:var(--frame-width,1px)] border-line px-6 text-left transition-colors duration-150 ${
                on ? 'bg-acid text-on-accent' : 'bg-ink-soft text-paper hover:bg-panel-lift'
              }`}
              style={cell(0, c + 1)}
            >
              <span className="text-[28px] leading-tight font-bold">{tool.name}</span>
              <span className="text-[19px] leading-snug">{tool.sub}</span>
            </button>
          );
        })}

        {FEATURES.map((feature, r) => (
          <span key={feature.label} className="contents">
            <span
              className="flex items-center border-t-[length:var(--frame-width,1px)] border-line px-7 text-[24px] font-bold text-paper"
              style={cell(r + 1, 0)}
            >
              {feature.label}
            </span>
            {feature.cells.map(([kind, word], c) => (
              <span
                key={c}
                className={`flex items-center border-t-[length:var(--frame-width,1px)] border-l-[length:var(--frame-width,1px)] border-line px-6 ${
                  pick === c ? 'tint-acid' : ''
                }`}
                style={cell(r + 1, c + 1)}
              >
                <StatusMark kind={kind} size={40} word={word} wordSize={pick === c ? 23 : 22} />
              </span>
            ))}
          </span>
        ))}

        {/* 選中那一欄的外框：疊在整欄上，不吃點擊 */}
        {pick !== null && (
          <span
            aria-hidden
            className="pointer-events-none z-10 rounded-xl border-4 border-acid"
            style={{ gridRow: '1 / -1', gridColumn: pick + 2 }}
          />
        )}
      </div>
    </div>
  );
}

/* ── 元件 ─────────────────────────────────────────────── */

export function OptionCompare() {
  const [view, setView] = useState<View>('bars');
  return (
    <div className="flex size-full max-w-[1600px] flex-col gap-6 pb-2">
      <div className="flex h-11 shrink-0 items-center gap-5">
        <SegmentedSwitch label="比較的畫法" options={VIEWS} value={view} onChange={setView} />
        <p className="font-display text-[26px] font-bold text-paper">{TITLE}</p>
      </div>
      {view === 'bars' ? <BarsView /> : <TableView />}
      <p className="h-7 shrink-0 text-[19px] text-muted">
        {TEXT.note[view]}
      </p>
    </div>
  );
}
