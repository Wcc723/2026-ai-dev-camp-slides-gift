import { useEffect, useState, type ReactNode } from 'react';
import {
  Badge,
  FakeLines,
  FileChip,
  MOVE_EASE,
  ReplayButton,
  SectionLabel,
  StatusMark,
  Tag,
  TailText,
  prefersReducedMotion,
  solidFrame,
  thinFrame,
  useStepper,
  type Tone,
} from '../../components/demo-kit';

/*
 * PipelineTrack：一張小卡沿著流程一站一站走，每到一站就變一個樣子。
 *
 * 用途：流程圖只畫方框和箭頭，學員看不出「東西」在每一站變成什麼。
 * 這個元件讓同一件工作（這裡是一個修 bug 的任務）沿著軌道移動：需求文件 → 計畫清單 →
 * 分支 → diff → 測試結果 → … → 上線網址，下面同步列出這一站在做什麼、要注意什麼。
 * 一掛上去就自動走一遍；點任何一站直接跳過去（並停止自動播放），↻ 從頭再走。
 * 小卡在軌道上移動的那 700ms 還是上一站的樣子，到站了才換成這一站的樣子（彈一下），
 * 看得出「走到這裡，才變成這樣」。下方說明多一行「拿到什麼 → 交出什麼」。
 *
 * 容量：5～9 站（欄寬照站數平分；目前 9 站就是上限，實測過五套主題），分段 2～4 段；
 *   站名 4 字內、狀態字約 6 字、說明 what 一行（約 22 字）、tips 2～3 條（每條 18 字內）。
 *
 * 要改的常數：EXAMPLE、WHO、SEGMENTS、STATIONS、CHECKPOINT、LOOP、START、HOLD、SAMPLE（小卡上的字），
 *   畫面上其他固定的字（圖例、「拿到／交出」、小標）在 TEXT。
 * 依賴：只 import demo-kit，不用同資料夾的其他檔案；整個檔案複製過去就能用。
 *
 * 給講者的操作（畫面上不寫）：點任何一站，小卡就走過去；↻ 從頭再走。
 *
 * 資料怎麼改：
 * - SEGMENTS：上方的分段，count 加起來要等於 STATIONS 的站數。
 * - STATIONS：每一站的名稱（4 個字以內）、誰做（WHO）、小卡長相（look）、小卡下的狀態字、
 *   一句話說明 what、要注意的 tips（2–3 條，每條 18 個字以內）。
 * - look 對到 TokenLook 裡的一種小圖；要新的長相就在 TokenLook 加一個 case。
 * - CHECKPOINT：「停」徽章放在第幾站前面（人一定要看過的那一站）。
 * - LOOP：迴圈的起訖（修正 → 跑測試）。
 * - HOLD：每一站停多久，人工審查那站可以停久一點。
 *
 * 要注意：
 * - 欄數照站數自動算（COLUMNS 的 gridTemplateColumns），站數改了不用動版面；HOLD 要跟著補到站數減一個。
 * - 小卡寬 330，放在第一站、最後一站底下會超出面板，所以中心點左右各夾在 175px 以內（clamp）。
 * - 下方說明區鎖死高度：換站只換字，版面不會跳。
 * - 減少動態效果時直接停在最後一站，點站名一樣可以看每一站（小卡不移動，直接換樣子）。
 */

/* ── 資料 ─────────────────────────────────────────────── */

type Who = 'you' | 'ai' | 'auto';

const WHO: Record<Who, { word: string; tone: Tone }> = {
  you: { word: '你來做', tone: 'coral' },
  ai: { word: 'AI 助理', tone: 'blue' },
  auto: { word: '自動', tone: 'teal' },
};

const SEGMENTS = [
  { name: '規劃', count: 2 },
  { name: '實作', count: 4 },
  { name: '交付', count: 4 },
];

type Look =
  | 'spec'
  | 'plan'
  | 'branch'
  | 'diff'
  | 'red'
  | 'green'
  | 'reviewed'
  | 'pr'
  | 'merged'
  | 'live';

interface Station {
  name: string;
  who: Who;
  look: Look;
  /** 小卡下面的狀態字 */
  state: string;
  what: string;
  tips: string[];
}

const STATIONS: Station[] = [
  {
    name: '需求',
    who: 'you',
    look: 'spec',
    state: '一份需求文件',
    what: '把要做的事寫成一份需求文件。',
    tips: ['寫清楚哪裡壞了、應該長怎樣', '貼上錯誤訊息的原文', '寫下怎樣才算做完'],
  },
  {
    name: '計畫',
    who: 'ai',
    look: 'plan',
    state: '變成勾選清單',
    what: 'AI 讀完需求，列出要改的地方。',
    tips: ['列出要動哪幾個檔案', '每一步都能打勾', '你看過計畫，再讓它動手'],
  },
  {
    name: '開分支',
    who: 'ai',
    look: 'branch',
    state: '一條新分支',
    what: '開一條新分支，不直接改主線。',
    tips: ['分支名稱看得出在做什麼', '改壞了，整條丟掉就好'],
  },
  {
    name: '寫程式',
    who: 'ai',
    look: 'diff',
    state: '改了 15 行',
    what: '照計畫改程式碼，留下 diff。',
    tips: ['只改計畫裡的範圍', '改完列出動了哪些檔案'],
  },
  {
    name: '跑測試',
    who: 'ai',
    look: 'red',
    state: '1 個沒過',
    what: '跑一次測試，看有沒有改壞。',
    tips: ['沒過的項目整理成清單', '不准為了通過去改測試'],
  },
  {
    name: '修正',
    who: 'ai',
    look: 'green',
    state: '修好、重跑全過',
    what: '照失敗訊息修正，再回去跑一次測試。',
    tips: ['修完一定重跑測試', '同一個錯修三次還不過，停下來問你'],
  },
  {
    name: '人工審查',
    who: 'you',
    look: 'reviewed',
    state: '審查通過',
    what: '這一步一定是人來看，AI 不能自己放行。',
    tips: ['讀過 diff，確認只改了該改的', '自己點一次登入頁試試看'],
  },
  {
    name: '開 PR',
    who: 'ai',
    look: 'pr',
    state: '一個 PR',
    what: '把改動整理成 PR，寫清楚改了什麼。',
    tips: ['說明附上測試結果', '標出要特別看的地方'],
  },
  {
    name: '合併',
    who: 'you',
    look: 'merged',
    state: '合併回主線',
    what: '審查通過，合併回主線。',
    tips: ['自動檢查全部通過才合併', '合併後刪掉分支'],
  },
  {
    name: '上線',
    who: 'auto',
    look: 'live',
    state: '上線了',
    what: '部署到正式網址，再看一眼。',
    tips: ['打開正式網址確認', '有問題就退回上一版'],
  },
];

/** 左上角的範例標籤：這一次走流程的是哪一件工作 */
const EXAMPLE = '範例：修好登入頁的錯誤訊息';

/** 「停」徽章放在這一站的前面 */
const CHECKPOINT = 6;
/** 迴圈：修正（from）做完回到跑測試（to） */
const LOOP = { from: 5, to: 4 };
/** 第 1 站之前「拿到」的東西（說明區「拿到 → 交出」那一行用） */
const START = '一個 bug 回報';
/** 每一站停多久（毫秒），放在模組層級；人工審查停久一點 */
const HOLD = [1500, 1500, 1300, 1400, 1500, 1800, 2400, 1400, 1400];
/** 小卡上的範例字 */
const SAMPLE = {
  spec: '需求.md',
  plan: ['找出錯誤的位置', '改錯誤提示文字', '補一個測試'],
  branch: 'fix/login-msg',
  file: 'LoginForm.tsx',
  pr: 'PR #42',
  prTitle: '修好登入頁的錯誤訊息',
  url: 'app.example.dev',
  /** 測試結果（look 是 red／green 的站） */
  testRed: '2 過、1 沒過',
  testGreen: '3 個全過',
  /** 人工審查的印章、合併之後的標籤、上線的狀態 */
  reviewed: '你看過了',
  merged: '已合併',
  live: '上線中',
};

/** 畫面上固定的字。帶參數的是小函式：只改反引號裡的字，${…} 照抄 */
const TEXT = {
  /** 右上的圖例：軌道上的「停」 */
  stop: '停',
  stopLegend: '人看過才往下走',
  /** 分段標頭上的站數、軌道上迴圈的字 */
  stationCount: (n: number) => `${n} 站`,
  loop: '不過就重跑',
  /** 下面的說明區 */
  input: '拿到',
  output: '交出',
  stopNote: '軌道上的「停」就是這裡：人看過才往下走',
  tipsTitle: '這一站要注意',
};

/* ── 版面 ─────────────────────────────────────────────── */

const N = STATIONS.length;
/** 每一欄佔幾 %（站名、軌道、小卡共用同一組欄） */
const SLOT = 100 / N;
const COLUMNS = { gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` };
/** 小卡寬 330：中心點離面板邊至少 175，才不會超出 */
const TOKEN_CLAMP = 175;
/** 小卡在軌道上移動的時間；到站之後才換樣子 */
const MOVE_MS = 700;

/* ── 小卡在每一站的樣子 ───────────────────────────────── */

function BranchGlyph() {
  return (
    <svg viewBox="0 0 40 48" width={34} height={40} aria-hidden>
      <path
        d="M10 6 V42 M10 30 C10 20 30 24 30 12"
        fill="none"
        stroke="var(--color-teal)"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <circle cx={10} cy={6} r={5} fill="var(--color-teal)" />
      <circle cx={10} cy={42} r={5} fill="var(--color-teal)" />
      <circle cx={30} cy={10} r={5} fill="var(--color-panel)" stroke="var(--color-teal)" strokeWidth={3} />
    </svg>
  );
}

function TokenLook({ look }: { look: Look }) {
  switch (look) {
    case 'spec':
      return (
        <div className="flex flex-col items-start gap-3">
          <FileChip name={SAMPLE.spec} size="sm" />
          <FakeLines widths={[190, 160, 110]} height={8} gap={7} />
        </div>
      );
    case 'plan':
      return (
        <ul className="flex flex-col gap-1.5">
          {SAMPLE.plan.map((item) => (
            <li key={item} className="flex items-center gap-2.5 text-[18px] font-semibold text-paper">
              <span className={`size-[18px] shrink-0 rounded-[5px] bg-panel ${thinFrame} border-line`} />
              {item}
            </li>
          ))}
        </ul>
      );
    case 'branch':
      return (
        <div className="flex items-center gap-3">
          <BranchGlyph />
          <span className="font-mono text-[20px] font-semibold text-paper">{SAMPLE.branch}</span>
        </div>
      );
    case 'diff':
      return (
        <div className="flex flex-col items-center gap-2.5">
          <FileChip name={SAMPLE.file} size="sm" />
          <span className="flex items-center gap-5 font-mono text-[28px] leading-none font-bold">
            <span className="text-teal">+12</span>
            <span className="text-coral">−3</span>
          </span>
        </div>
      );
    case 'red':
    case 'green':
      return (
        <div className="flex flex-col items-center gap-2.5">
          <span className="flex items-center gap-2">
            <StatusMark kind="ok" size={36} />
            <StatusMark kind="ok" size={36} />
            <StatusMark kind={look === 'red' ? 'no' : 'ok'} size={36} />
          </span>
          <span className="text-[19px] font-bold text-paper">
            {look === 'red' ? SAMPLE.testRed : SAMPLE.testGreen}
          </span>
        </div>
      );
    case 'reviewed':
      return (
        <span className="inline-block -rotate-6 rounded-xl border-[3px] border-coral px-4 py-1.5 text-[28px] leading-none font-bold whitespace-nowrap text-coral">
          {SAMPLE.reviewed}
        </span>
      );
    case 'pr':
    case 'merged':
      return (
        <div className="flex flex-col items-center gap-2.5">
          <span className="flex items-center gap-2">
            <Tag tone="violet" size="sm">
              {SAMPLE.pr}
            </Tag>
            {look === 'merged' && (
              <Tag tone="teal" size="sm">
                {SAMPLE.merged}
              </Tag>
            )}
          </span>
          <span className="text-[18px] font-semibold whitespace-nowrap text-paper">
            {look === 'pr' ? SAMPLE.prTitle : `main ← ${SAMPLE.branch}`}
          </span>
        </div>
      );
    case 'live':
      return (
        <div className="flex flex-col items-center gap-2.5">
          <span
            className={`inline-flex h-9 items-center gap-2 rounded-full bg-ink-soft px-3.5 font-mono text-[17px] text-paper ${thinFrame} border-line`}
          >
            <svg viewBox="0 0 16 16" width={14} height={14} aria-hidden>
              <rect x={2.5} y={7} width={11} height={8} rx={2} fill="var(--color-muted)" />
              <path d="M5 7 V5 a3 3 0 0 1 6 0 V7" fill="none" stroke="var(--color-muted)" strokeWidth={2} />
            </svg>
            {SAMPLE.url}
          </span>
          <StatusMark kind="ok" size={30} word={SAMPLE.live} wordSize={19} />
        </div>
      );
  }
}

/* ── 元件 ─────────────────────────────────────────────── */

export function PipelineTrack() {
  const s = useStepper(N - 1, HOLD);
  const step = s.frame;
  const station = STATIONS[step];
  const who = WHO[station.who];
  const reduced = prefersReducedMotion();
  const ease = reduced ? 'none' : `${MOVE_MS}ms ${MOVE_EASE}`;
  // 小卡到站了才換樣子：移動途中還是上一站的長相
  const [arrivedStep, setArrivedStep] = useState(step);
  useEffect(() => {
    if (reduced) return;
    const t = window.setTimeout(() => setArrivedStep(step), MOVE_MS);
    return () => window.clearTimeout(t);
  }, [step, reduced]);
  const lookStep = reduced ? step : arrivedStep;
  const lookStation = STATIONS[lookStep];
  const input = step === 0 ? START : STATIONS[step - 1].state;
  let segIndex = 0;
  for (let acc = 0, k = 0; k < SEGMENTS.length; k++) {
    acc += SEGMENTS[k].count;
    if (step < acc) {
      segIndex = k;
      break;
    }
  }
  const looping = step === LOOP.from;

  /*
   * 高度預算（可用 785）：上方一列 44 + 間距 16 + 軌道面板 446 + 間距 16 + 說明面板 263。
   * 軌道面板：上下內距 36 + 分段 52 + 10 + 站名 48 + 10 + 軌道區 ≈ 286
   *   軌道區：軌道線在 30，小卡從 52 開始（卡 180 + 間距 8 + 狀態字 36）＝ 276。
   * 說明面板：內距 48 + 左欄（標題 52 + 12 + 說明一行 39 + 12 + 拿到→交出 40 + 12 + 第 7 站的「停」32）＝ 247。
   */
  return (
    <div className="flex size-full flex-col gap-4">
      <div className="flex h-11 shrink-0 items-center gap-4">
        <Tag tone="highlight">{EXAMPLE}</Tag>
        {/* 圖例：軌道上的「停」是什麼 */}
        <span className="ml-auto flex items-center gap-2.5 text-[20px] text-muted">
          <Badge size={30} tone="coral" fontSize={16}>
            {TEXT.stop}
          </Badge>
          {TEXT.stopLegend}
        </span>
        <ReplayButton onClick={s.replay} />
      </div>

      <section
        aria-label="流程軌道"
        className="flex h-[446px] shrink-0 flex-col gap-2.5 rounded-2xl border-frame border-line bg-panel px-5 py-[18px]"
      >
        {/* 分段標頭：寬度照各段的站數 */}
        <div className="grid h-[52px] shrink-0 gap-2" style={COLUMNS}>
          {SEGMENTS.map((seg, i) => {
            const hot = i === segIndex;
            return (
              <div
                key={seg.name}
                className={`relative flex items-center gap-3 overflow-hidden rounded-xl px-4 transition-colors duration-300 ${thinFrame} border-line ${
                  hot ? 'tint-acid' : 'bg-ink-soft'
                }`}
                style={{ gridColumn: `span ${seg.count}` }}
              >
                <span className="text-[24px] font-bold text-paper">{seg.name}</span>
                <span className="text-[19px] text-muted">{TEXT.stationCount(seg.count)}</span>
                <span
                  className={`absolute inset-x-0 bottom-0 h-1.5 bg-acid transition-opacity duration-300 ${
                    hot ? 'opacity-100' : 'opacity-0'
                  }`}
                  aria-hidden
                />
              </div>
            );
          })}
        </div>

        {/* 站名：點了跳到那一站 */}
        <div role="group" aria-label="流程的每一站" className="grid h-12 shrink-0 gap-2" style={COLUMNS}>
          {STATIONS.map((item, i) => {
            const state = i === step ? 'now' : i < step ? 'done' : 'todo';
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => s.go(i)}
                aria-current={state === 'now' ? 'step' : undefined}
                className={`pressable inline-flex h-12 w-full items-center justify-center gap-1.5 rounded-full px-2 text-[20px] font-semibold whitespace-nowrap border-line ${
                  state === 'now'
                    ? `bg-acid text-on-accent ${solidFrame}`
                    : state === 'done'
                      ? `bg-highlight text-paper ${thinFrame}`
                      : `bg-panel text-paper hover:bg-panel-lift ${thinFrame}`
                }`}
              >
                <span className="font-display font-bold">{i + 1}</span>
                {item.name}
              </button>
            );
          })}
        </div>

        {/* 軌道：虛線是還沒走的，實線是走過的；小卡跟著目前這一站 */}
        <div className="relative min-h-0 flex-1">
          <span
            className="absolute top-[28px] border-t-[5px] border-dashed border-line-soft"
            style={{ left: `${SLOT / 2}%`, right: `${SLOT / 2}%` }}
            aria-hidden
          />
          <span
            className="absolute top-[28px] h-[5px] origin-left rounded-full bg-acid"
            style={{
              left: `${SLOT / 2}%`,
              width: `${(N - 1) * SLOT}%`,
              transform: `scaleX(${step / (N - 1)})`,
              transition: reduced ? 'none' : `transform ${ease}`,
            }}
            aria-hidden
          />
          {/* 每一站在軌道上的點 */}
          {STATIONS.map((item, i) => (
            <span
              key={`dot-${item.name}`}
              className={`absolute top-[24px] size-[13px] -translate-x-1/2 rounded-full transition-colors duration-300 ${
                i <= step ? 'bg-acid' : `bg-panel ${thinFrame} border-line`
              }`}
              style={{ left: `${(i + 0.5) * SLOT}%` }}
              aria-hidden
            />
          ))}

          {/* 迴圈：修正 → 跑測試。在修正這一站時變成實線 */}
          <span
            className={`absolute top-0 h-[24px] rounded-t-[28px] border-[3px] border-b-0 transition-colors duration-300 ${
              looping ? 'border-solid border-acid' : 'border-dashed border-line'
            }`}
            style={{ left: `${(LOOP.to + 0.5) * SLOT}%`, width: `${(LOOP.from - LOOP.to) * SLOT}%` }}
            aria-hidden
          >
            <svg
              viewBox="0 0 14 10"
              width={16}
              height={11}
              className={`absolute -bottom-[6px] -left-[9.5px] ${looping ? 'text-acid' : 'text-line'}`}
            >
              <path d="M0 0 H14 L7 10 Z" fill="currentColor" />
            </svg>
            <span
              className={`absolute -top-[2px] left-1/2 -translate-x-1/2 rounded-full bg-panel px-2 text-[16px] leading-tight font-bold whitespace-nowrap ${
                looping ? 'text-acid' : 'text-muted'
              }`}
            >
              {TEXT.loop}
            </span>
          </span>

          {/* 停：人一定要看過才往下走 */}
          <span
            className="absolute top-[10px] -translate-x-1/2"
            style={{ left: `${CHECKPOINT * SLOT}%` }}
          >
            <Badge
              key={step === CHECKPOINT ? 'on' : 'off'}
              size={40}
              tone="coral"
              label={`${TEXT.stop}：${TEXT.stopLegend}`}
              lift
              className={step === CHECKPOINT ? 'animate-stamp-pop' : ''}
            >
              {TEXT.stop}
            </Badge>
          </span>

          {/* 目前這一站的大圓點（不夾邊，跟著站走） */}
          <span
            className="absolute top-[18px] size-[25px] -translate-x-1/2 rounded-full border-[4px] border-panel bg-acid"
            style={{
              left: `${(step + 0.5) * SLOT}%`,
              transition: reduced ? 'none' : `left ${ease}`,
            }}
            aria-hidden
          />

          {/* 小卡 */}
          <div
            className="absolute top-[52px] flex -translate-x-1/2 flex-col items-center gap-2"
            style={{
              left: `clamp(${TOKEN_CLAMP}px, ${(step + 0.5) * SLOT}%, calc(100% - ${TOKEN_CLAMP}px))`,
              transition: reduced ? 'none' : `left ${ease}`,
            }}
            role="img"
            aria-label={`第 ${lookStep + 1} 站「${lookStation.name}」：${lookStation.state}`}
          >
            <div
              key={lookStep}
              className="animate-bounce-in elevate grid h-[180px] w-[330px] place-items-center rounded-2xl border-frame border-line bg-panel"
            >
              <div className="grid scale-[1.3] place-items-center">
                <TokenLook look={lookStation.look} />
              </div>
            </div>
            <span
              className={`inline-flex h-9 items-center rounded-full bg-highlight px-4 text-[20px] font-bold whitespace-nowrap text-paper ${thinFrame} border-line`}
            >
              {lookStation.state}
            </span>
          </div>
        </div>
      </section>

      {/* 這一站在做什麼：鎖高度，換站只換字 */}
      <section
        aria-live="polite"
        aria-label="這一站的說明"
        className="min-h-0 flex-1 rounded-2xl border-frame border-line bg-ink-soft px-9 py-6"
      >
        <div
          key={step}
          className="slide-enter grid h-full grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-12"
        >
          <div className="flex min-w-0 flex-col gap-3">
            <div className="flex items-center gap-4">
              <Badge size={52} tone="acid" fontSize={26}>
                {step + 1}
              </Badge>
              <h3 className="text-[36px] leading-none font-bold whitespace-nowrap text-paper">
                {station.name}
              </h3>
              <Tag tone="panel">{SEGMENTS[segIndex].name}</Tag>
              <Tag tone={who.tone}>{who.word}</Tag>
            </div>
            <p className="text-[28px] leading-snug font-semibold text-paper">
              <TailText text={station.what} />
            </p>
            {/* 這一站拿到什麼、交出什麼 */}
            <p className="flex h-10 items-center gap-3 text-[21px] whitespace-nowrap text-muted">
              {TEXT.input}
              <span
                className={`inline-flex h-10 items-center rounded-full bg-panel px-4 font-bold text-paper ${thinFrame} border-line`}
              >
                {input}
              </span>
              <svg viewBox="0 0 28 16" width={28} height={16} aria-hidden>
                <path
                  d="M2 8 H24 M17 2 L24 8 L17 14"
                  fill="none"
                  stroke="var(--color-muted)"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {TEXT.output}
              <span
                className={`inline-flex h-10 items-center rounded-full bg-highlight px-4 font-bold text-paper ${thinFrame} border-line`}
              >
                {station.state}
              </span>
            </p>
            {step === CHECKPOINT && (
              <p className="flex items-center gap-3 text-[22px] text-muted">
                <Badge size={32} tone="coral" fontSize={17}>
                  {TEXT.stop}
                </Badge>
                {TEXT.stopNote}
              </p>
            )}
          </div>
          <div className="flex min-w-0 flex-col gap-3">
            <SectionLabel>{TEXT.tipsTitle}</SectionLabel>
            <ul className="flex flex-col gap-2.5">
              {station.tips.map((tip) => (
                <TipRow key={tip}>{tip}</TipRow>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

function TipRow({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-start gap-3 text-[25px] leading-snug text-paper">
      <span className="mt-[13px] size-3 shrink-0 rounded-full bg-acid" aria-hidden />
      {children}
    </li>
  );
}
