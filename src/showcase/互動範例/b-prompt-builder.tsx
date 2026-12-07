import { useState, type ReactNode } from 'react';
import {
  Badge,
  CopyButton,
  CORE_ORDER,
  PillGroup,
  SectionLabel,
  StatusMark,
  TailText,
  coreLook,
  pillClass,
  solidBg,
  solidFrame,
  thinFrame,
  toneBorder,
  type Core,
  type PillOption,
} from '../../components/demo-kit';

/*
 * PromptBuilder：組一個好提示詞（目標、上下文、驗收）。
 *
 * 用途：學員常常只寫「目標」就送出。這一頁讓講師現場一段一段加上去，
 * 右邊的提示詞跟著長出來，底下的檢查列即時說出「少了這一段，AI 會怎樣」。
 * 預設只有目標：上課時從「只有目標」開始，邊講邊點左邊把上下文、驗收加進去（這句操作說明不投在畫面上）。
 *
 * 容量：情境 1～3 個（上面的膠囊）；每個情境 goals 2 個、contexts 最多 5 個、results 最多 3 個
 *   （目前的資料就是上限，實測過五套主題）。按鈕字約 8 字，放進提示詞的 text 約 36 字（一行）。
 *
 * 要改的常數：SCENARIOS、STOP_LINE、PART、MISSING_SAY、ALL_DONE，畫面上其他固定的字在 TEXT。
 * 依賴：只 import demo-kit，不用同資料夾的其他檔案；整個檔案複製過去就能用。
 *
 * 資料怎麼改：
 * - 每個情境的 goals 是單選（第一個是預設）、contexts 可以複選、results 單選（再點一次取消）
 * - results 只放「做到怎樣算完成」的條件（測試過、lint 過、照步驟驗證）；
 *   「先列計畫」這種做事流程屬於目標（先規劃、先找原因），不要放進驗收
 * - STOP_LINE 是驗收卡下面獨立的一列「再加一條」，可以跟 results 一起選
 * - label 是左邊按鈕上的字，text 是放進提示詞的那一句（右邊看到、複製出去的都是 text）
 * - 右欄文字寬約 36 個中文字，text 超過會換成兩行，上下文最多 5 行時仍放得下
 *
 * 要注意：
 * - 複製鈕複製的就是右邊看到的提示詞（還沒加的段落是虛線提示，不會被複製）
 * - 三個核心的顏色固定（目標 blue、上下文 amber、驗收 violet），跟 CorePromptCard 一致
 * - 高度預算（一行導言後 1824 × 785）：情境列 44 + 間距 20 + 主區 721。
 *   右欄：提示詞卡 flex-1（約 590）+ 間距 16 + 檢查列 92；左欄三張選項卡平均分配
 */

/* ── 資料 ─────────────────────────────────────────────── */

interface Choice {
  /** 左邊按鈕上的字 */
  label: string;
  /** 放進提示詞的那一句 */
  text: string;
  /** 按鈕字用等寬字（檔名、路徑） */
  mono?: boolean;
}

interface Scenario {
  id: string;
  name: string;
  /** 單選，第一個是預設 */
  goals: Choice[];
  /** 複選，預設都不選 */
  contexts: Choice[];
  /** 單選，預設不選，再點一次取消 */
  results: Choice[];
}

const SCENARIOS: Scenario[] = [
  {
    id: 'bug',
    name: '修 bug',
    goals: [
      { label: '直接修好', text: '修好「登入後被導回首頁」的錯誤。' },
      { label: '先找原因', text: '找出「登入後被導回首頁」的原因，先不要改程式。' },
    ],
    contexts: [
      { label: '@src/auth/session.ts', text: '相關檔案：@src/auth/session.ts', mono: true },
      { label: '錯誤訊息', text: '錯誤訊息：console 沒有錯誤，網址直接變回 /' },
      { label: '重現步驟', text: '重現步驟：輸入正確帳密，按登入，畫面閃一下回到首頁' },
      { label: '不要改 API 介面', text: '限制：不要改 login() 的參數和回傳格式' },
      { label: '專案慣例', text: '照 CLAUDE.md 寫的專案慣例' },
    ],
    results: [
      { label: '照步驟驗證', text: '照重現步驟再試一次，確認不會再被導回首頁' },
      { label: '測試全過', text: '既有測試全部通過，並新增一個回歸測試' },
      { label: '附上原因', text: '每一個改動都附一句原因' },
    ],
  },
  {
    id: 'feature',
    name: '加功能',
    goals: [
      { label: '加上記住我', text: '在登入頁加上「記住我」勾選框。' },
      { label: '先規劃', text: '規劃「記住我」要改哪些檔案，先不要寫程式。' },
    ],
    contexts: [
      { label: '@src/pages/Login.tsx', text: '相關檔案：@src/pages/Login.tsx', mono: true },
      { label: '需求細節', text: '需求：勾選後 30 天內不用重新登入' },
      { label: '畫面位置', text: '畫面：勾選框放在密碼欄下面，文字用「記住我」' },
      { label: '不加新套件', text: '限制：不要安裝新的套件' },
      { label: '專案慣例', text: '照 CLAUDE.md 寫的專案慣例' },
    ],
    results: [
      { label: 'lint 也要過', text: 'npm run lint 和型別檢查都沒有錯誤' },
      { label: '附上測試', text: '補上「有勾」與「沒勾」兩種情況的測試' },
      { label: '教我怎麼試', text: '最後告訴我怎麼在瀏覽器裡手動試一次' },
    ],
  },
  {
    id: 'test',
    name: '寫測試',
    goals: [
      { label: '補單元測試', text: '幫 formatPrice() 補上單元測試。' },
      { label: '找沒測到的', text: '找出 formatPrice() 還沒被測到的情況。' },
    ],
    contexts: [
      { label: '@src/utils/price.ts', text: '相關檔案：@src/utils/price.ts', mono: true },
      { label: '測試框架', text: '測試框架：Vitest，測試檔放在同一個資料夾' },
      { label: '邊界情況', text: '要測的情況：0、負數、小數、超過一百萬' },
      { label: '不改原函式', text: '限制：不要修改 formatPrice() 本身' },
      { label: '專案慣例', text: '照 CLAUDE.md 寫的專案慣例' },
    ],
    results: [
      { label: '每個分支', text: 'formatPrice() 的每一個分支都有測到' },
      { label: '貼執行結果', text: '跑一次測試，貼上全部通過的結果' },
      { label: '一句說明', text: '每個測試案例寫一句它在測什麼' },
    ],
  },
];

/** 驗收卡最下面獨立一列的開關（「再加一條」）：打開就在驗收段多一行，可以跟上面的單選一起選 */
const STOP_LINE: Choice = {
  label: '改完先停，等我確認',
  text: '改完先停下來，等我確認再 commit',
};

/** 三段的名稱與左邊卡片的問句 */
const PART: Record<Core, { name: string; ask: string }> = {
  goal: { name: '目標', ask: '這次要 AI 做什麼？' },
  context: { name: '上下文', ask: 'AI 可以參考什麼？（可複選）' },
  result: { name: '驗收', ask: '做到怎樣算完成？（擇一）' },
};

/** 少了這一段，AI 會怎樣（檢查列上的那一句） */
const MISSING_SAY: Record<Core, string> = {
  goal: 'AI 不知道要做什麼，只能先問你，或自己猜一件事來做。',
  context: 'AI 只能用一般常識猜你的專案。',
  result: 'AI 不知道做到哪裡算完成，改完就直接交差。',
};

const ALL_DONE = '三段都有了：AI 知道要做什麼、看什麼、怎樣算完成。';

/** 畫面上固定的字。帶參數的是小函式：只改反引號裡的字，${…} 照抄 */
const TEXT = {
  /** 最上面一排：膠囊前的小標、右邊一句（空字串就不顯示） */
  scenarioLabel: '換個情境',
  topNote: '一個好提示詞有三段：目標、上下文、驗收',
  /** 驗收卡最下面那一列的開頭 */
  extraLabel: '再加一條：',
  /** 左邊每張卡最下面一行的開頭 */
  withoutIt: '少了它：',
  /** 右邊提示詞卡的標題列 */
  promptTitle: '送出的提示詞',
  promptNote: '照「目標／上下文／驗收」排好',
  /** 還沒加的那一段（虛線格） */
  emptyRow: (name: string) => `還沒加${name}`,
  /** 檢查列：幾段到齊、缺哪一段 */
  progress: (count: number, total: number) => `${count} / ${total}`,
  missing: (name: string) => `缺${name}：`,
};

/* ── 元件 ─────────────────────────────────────────────── */

const SCENARIO_OPTIONS: readonly PillOption<string>[] = SCENARIOS.map((s) => ({
  id: s.id,
  label: s.name,
}));

interface Picks {
  goal: number;
  contexts: number[];
  result: number | null;
  stop: boolean;
}

const START: Picks = { goal: 0, contexts: [], result: null, stop: false };

/** 每一段放進提示詞的行（沒有就是空陣列） */
function linesOf(scenario: Scenario, picks: Picks): Record<Core, string[]> {
  const result: string[] = [];
  if (picks.result !== null) result.push(scenario.results[picks.result].text);
  if (picks.stop) result.push(STOP_LINE.text);
  return {
    goal: [scenario.goals[picks.goal].text],
    // 照左邊的順序排，不照點的順序
    context: scenario.contexts
      .filter((_, i) => picks.contexts.includes(i))
      .map((c) => c.text),
    result,
  };
}

/** 複製出去的原文：跟右邊卡片一字不差（上下文一律條列） */
function copyTextOf(lines: Record<Core, string[]>) {
  return CORE_ORDER.filter((core) => lines[core].length > 0)
    .map((core) => {
      const name = PART[core].name;
      const rows = lines[core];
      return core === 'context' || rows.length > 1
        ? `${name}：\n${rows.map((row) => `・${row}`).join('\n')}`
        : `${name}：${rows[0]}`;
    })
    .join('\n');
}

export function PromptBuilder() {
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0].id);
  const [picks, setPicks] = useState<Picks>(START);
  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];
  const lines = linesOf(scenario, picks);
  const has = (core: Core) => lines[core].length > 0;
  const count = CORE_ORDER.filter(has).length;
  const missing = CORE_ORDER.find((core) => !has(core));

  const switchScenario = (id: string) => {
    setScenarioId(id);
    setPicks(START);
  };
  const toggleContext = (i: number) =>
    setPicks((p) => ({
      ...p,
      contexts: p.contexts.includes(i)
        ? p.contexts.filter((n) => n !== i)
        : [...p.contexts, i],
    }));

  return (
    <div className="flex size-full flex-col gap-5">
      <div className="flex h-11 shrink-0 items-center gap-4">
        <SectionLabel>{TEXT.scenarioLabel}</SectionLabel>
        <PillGroup
          label="情境"
          options={SCENARIO_OPTIONS}
          value={scenarioId}
          onChange={switchScenario}
        />
        {TEXT.topNote && <p className="ml-auto text-[20px] text-muted">{TEXT.topNote}</p>}
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[720px_1fr] gap-8">
        {/* 左：三張選項卡 */}
        <div className="flex min-h-0 flex-col gap-4">
          <OptionCard core="goal" no={1} done={has('goal')}>
            <div role="group" aria-label="目標" className="flex flex-wrap gap-2.5">
              {scenario.goals.map((goal, i) => (
                <button
                  key={goal.label}
                  type="button"
                  aria-pressed={picks.goal === i}
                  onClick={() => setPicks((p) => ({ ...p, goal: i }))}
                  className={pillClass(picks.goal === i)}
                >
                  {goal.label}
                </button>
              ))}
            </div>
          </OptionCard>

          <OptionCard core="context" no={2} done={has('context')} grow>
            <div role="group" aria-label="上下文" className="flex flex-wrap gap-2.5">
              {scenario.contexts.map((item, i) => {
                const on = picks.contexts.includes(i);
                return (
                  <button
                    key={item.label}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleContext(i)}
                    className={pillClass(on)}
                  >
                    <span aria-hidden className="w-4 text-center">
                      {on ? '✓' : '＋'}
                    </span>
                    <span className={item.mono ? 'font-mono text-[19px]' : ''}>
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </OptionCard>

          <OptionCard core="result" no={3} done={has('result')} grow>
            <div role="group" aria-label="驗收" className="flex flex-wrap gap-2.5">
              {scenario.results.map((item, i) => (
                <button
                  key={item.label}
                  type="button"
                  aria-pressed={picks.result === i}
                  onClick={() =>
                    setPicks((p) => ({ ...p, result: p.result === i ? null : i }))
                  }
                  className={pillClass(picks.result === i)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            {/* 獨立一列：不是上面三選一的一個，是可以另外加上去的一條 */}
            <div className="flex items-center gap-3 border-t border-dashed border-line pt-3">
              <span className="shrink-0 text-[18px] font-semibold text-muted">{TEXT.extraLabel}</span>
              <button
                type="button"
                aria-pressed={picks.stop}
                onClick={() => setPicks((p) => ({ ...p, stop: !p.stop }))}
                className={pillClass(picks.stop)}
              >
                <span aria-hidden className="w-4 text-center">
                  {picks.stop ? '✓' : '＋'}
                </span>
                {STOP_LINE.label}
              </button>
            </div>
          </OptionCard>
        </div>

        {/* 右：組好的提示詞 + 檢查列 */}
        <div className="flex min-h-0 flex-col gap-4">
          <section
            aria-label="組好的提示詞"
            className="elevate-sm flex min-h-0 flex-1 flex-col gap-6 rounded-2xl border-frame border-line bg-panel px-7 py-6"
          >
            <header className="flex shrink-0 items-center gap-3">
              <span
                className={`inline-flex h-9 items-center rounded-full bg-highlight px-4 text-[19px] font-bold whitespace-nowrap text-paper ${thinFrame} border-line`}
              >
                {TEXT.promptTitle}
              </span>
              <span className="text-[18px] text-muted">{TEXT.promptNote}</span>
              <CopyButton text={copyTextOf(lines)} className="ml-auto" />
            </header>
            <div className="flex min-h-0 flex-col gap-6">
              {CORE_ORDER.map((core) => (
                <PromptRow
                  key={core}
                  core={core}
                  lines={lines[core]}
                  bullets={core === 'context' || lines[core].length > 1}
                  enterKey={`${scenario.id}-${lines[core].join('|')}`}
                />
              ))}
            </div>
          </section>

          <div
            role="status"
            className={`elevate-sm flex h-[92px] shrink-0 items-center gap-5 rounded-2xl border-frame border-line px-6 ${
              missing ? 'bg-panel' : 'bg-highlight'
            }`}
          >
            <span className="flex shrink-0 gap-4">
              {CORE_ORDER.map((core) => (
                <StatusMark
                  key={core}
                  kind={has(core) ? 'ok' : 'no'}
                  word={PART[core].name}
                  size={34}
                />
              ))}
            </span>
            <span className="shrink-0 font-display text-[30px] font-bold whitespace-nowrap text-paper">
              {TEXT.progress(count, CORE_ORDER.length)}
            </span>
            <p
              key={missing ?? 'done'}
              className="slide-enter min-w-0 flex-1 text-[22px] leading-snug font-semibold text-paper"
            >
              {missing ? (
                <>
                  <span className="font-bold whitespace-nowrap">
                    {TEXT.missing(PART[missing].name)}
                  </span>
                  <TailText text={MISSING_SAY[missing]} />
                </>
              ) : (
                ALL_DONE
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── 小零件（只在這一頁用） ─────────────────────────────── */

/** 左邊的一張選項卡：號碼 + 名稱 + 問句，下面放選項 */
function OptionCard({
  core,
  no,
  done,
  grow = false,
  children,
}: {
  core: Core;
  no: number;
  done: boolean;
  /** 撐滿剩下的高度（選項比較多的卡） */
  grow?: boolean;
  children: ReactNode;
}) {
  const tone = coreLook[core].tone;
  return (
    <section
      aria-label={PART[core].name}
      className={`elevate-sm flex flex-col gap-4 rounded-2xl border-frame border-line bg-panel px-6 py-5 ${
        grow ? 'min-h-0 flex-1' : 'shrink-0'
      }`}
    >
      <header className="flex shrink-0 items-center gap-3">
        <Badge size={40} tone={tone} fontSize={20}>
          {no}
        </Badge>
        <span className="text-[26px] font-bold text-paper">{PART[core].name}</span>
        <span className="text-[20px] text-muted">{PART[core].ask}</span>
        {done && (
          <span className="ml-auto">
            <StatusMark kind="ok" size={30} />
          </span>
        )}
      </header>
      {children}
      <p className="mt-auto shrink-0 text-[19px] leading-snug text-muted">
        <TailText text={`${TEXT.withoutIt}${MISSING_SAY[core]}`} />
      </p>
    </section>
  );
}

/** 右邊提示詞的一段：有內容是實心色膠囊 + 文字；還沒加是虛線提示 */
function PromptRow({
  core,
  lines,
  bullets,
  enterKey,
}: {
  core: Core;
  lines: string[];
  bullets: boolean;
  enterKey: string;
}) {
  const tone = coreLook[core].tone;
  const name = PART[core].name;

  if (lines.length === 0) {
    return (
      <div className="flex items-start gap-4">
        <span
          className={`mt-0.5 inline-flex h-9 w-[96px] shrink-0 items-center justify-center rounded-full border-2 border-dashed bg-panel text-[19px] font-bold text-paper ${toneBorder[tone]}`}
        >
          {name}
        </span>
        <p className="flex h-10 min-w-0 flex-1 items-center rounded-xl border-2 border-dashed border-line px-4 text-[20px] text-muted">
          {TEXT.emptyRow(name)}
        </p>
      </div>
    );
  }

  return (
    <div key={enterKey} className="slide-enter flex items-start gap-4">
      <span
        className={`mt-0.5 inline-flex h-9 w-[96px] shrink-0 items-center justify-center rounded-full text-[19px] font-bold text-on-accent ${solidBg[tone]} ${solidFrame} border-line`}
      >
        {name}
      </span>
      {bullets ? (
        <ul className="min-w-0 flex-1 text-[26px] leading-normal text-paper">
          {lines.map((line) => (
            <li key={line} className="flex gap-1">
              <span className="text-muted" aria-hidden>
                ・
              </span>
              <span className="min-w-0 flex-1">{line}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="min-w-0 flex-1 text-[26px] leading-normal text-paper">
          {lines[0]}
        </p>
      )}
    </div>
  );
}
