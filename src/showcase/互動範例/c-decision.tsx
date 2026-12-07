import { useState } from 'react';
import {
  AiAvatar,
  ArrowLabel,
  ArrowLayer,
  Badge,
  Mover,
  StatusMark,
  Tag,
  TailText,
  TypingDots,
  elbow,
  pillClass,
  straight,
  thinFrame,
  useJumpToStep,
  usePageOf,
  useStepper,
  type ArrowSpec,
} from '../../components/demo-kit';

/*
 * DecisionTreeWalker：選一個情境，看它沿著「是／否」一路走到該用的那一招。
 *
 * 用途：「什麼時候用 A、什麼時候用 B」講成條列，學員記不住判斷的順序。
 * 把判斷畫成一棵決策樹，再讓一個個真實情境走一次：小頭像一格一格跳、走過的線變實線、
 * 停下來的那一招亮起來，左下角說明這個情境具體要怎麼做。
 *
 * 容量：判斷題 2～4 題、招式比判斷題多一個（最多 5 招，樹高 740 剛好放滿）；情境最多 5 個（左欄）。
 *   題目約 16 字（一行）、招式名稱約 9 字、情境約 14 字。目前的資料就是上限，實測過五套主題。
 *
 * 要改的常數：QUESTIONS、RESULTS、SCENARIOS，畫面上其他固定的字（標題、按鈕、「是／否」）在 TEXT。
 * 依賴：只 import demo-kit，不用同資料夾的其他檔案；整個檔案複製過去就能用。
 *
 * 資料怎麼改：
 * - QUESTIONS：判斷題，由上往下問；每一題答「是」就走到右邊同一列的 RESULTS。
 * - RESULTS：每一招的名稱與一句說明；最後一個是「全部都答否」時的去處。
 * - SCENARIOS：情境（20 個字以內）、它會走到哪一招（answer），以及具體怎麼做（how）。
 *   路線由 answer 自動算：前面的題目都答「否」，走到 answer 那一題答「是」。
 * - RESULTS 的 step：寫這份簡報某一頁的 id（slides.ts 裡 step 的 id），走到這一招時左下角會多一顆
 *   「看第 N 頁」的按鈕（useJumpToStep 跳頁，頁碼用 usePageOf 換算）。刪頁、調頁序之後還是對的；
 *   那一頁被刪掉了，按鈕自己消失。沒給 step 就只有「下一個情境」。
 *   ⚠ 範例裡的 step: 'c-context-budget-grid' 是〈互動元件範例集〉自己的頁 id，複製到你的簡報後
 *   這一頁不存在，按鈕會直接藏起來（不會報錯，所以很容易沒發現）。
 *   改成你簡報裡的 step id；不需要就刪掉這個欄位。
 *
 * 要注意：
 * - 節點座標全部是常數（LAYOUT），線也是從座標算出來的，不量 DOM。
 * - 換情境就換 key 重新掛載，整條路從頭走；減少動態效果時直接顯示走完的路線。
 * - 這是「階梯型」的樹（每題答是就停）。真的需要分岔很多層的樹，要自己改 nodePos 的座標。
 */

/* ── 資料 ─────────────────────────────────────────────── */

const QUESTIONS = [
  '每次對話都要遵守嗎？',
  '要在某個事件發生時自動執行嗎？',
  '要接外部服務嗎？',
  '是一整套會重複用的做法嗎？',
];

/** 前四招對應四個問題答「是」；最後一招是全部答「否」。step：可以跳過去看細節的那一頁的 id */
const RESULTS: { name: string; sub: string; step?: string }[] = [
  // step 是範例集自己的頁 id，複製過去之後不存在：改成你簡報裡的 step id；不需要就刪掉這個欄位
  { name: '寫進專案記憶檔', sub: '每次對話開始都會先讀', step: 'c-context-budget-grid' },
  { name: 'Hook', sub: '事件發生時自動執行' },
  { name: 'MCP', sub: '讓 AI 連上外部服務' },
  { name: 'Skill', sub: '整套做法，需要時叫出來' },
  { name: '寫在這次的提示詞', sub: '只有這一次要用' },
];

const SCENARIOS: { text: string; answer: number; how: string }[] = [
  { text: '每次 commit 前自動跑 lint', answer: 1, how: '設一個 commit 前觸發的 Hook，自動跑 lint。' },
  { text: '團隊統一用 pnpm', answer: 0, how: '在記憶檔寫一行：套件一律用 pnpm 安裝。' },
  { text: '查專案管理工具裡的 issue', answer: 2, how: '接上專案管理工具的 MCP，AI 就能直接查。' },
  { text: '每週整理一次更新日誌', answer: 3, how: '把整理步驟寫成 Skill，每週叫出來用。' },
  { text: '這次先把按鈕改成藍色', answer: 4, how: '一次性的事，直接寫在這次的提示詞裡。' },
];

/** 畫面上固定的字。帶參數的是小函式：只改反引號裡的字，${…} 照抄 */
const TEXT = {
  /** 左上的標題 */
  heading: '這個需求該用哪一招？',
  /** 樹上線旁的字 */
  yes: '是',
  no: '否',
  /** 左下：判斷中 */
  judging: '正在判斷',
  questionNo: (n: number) => `第 ${n} 題`,
  /** 左下：走到了 */
  arrived: '走到這一招',
  jump: (page: number) => `看第 ${page} 頁`,
  next: '下一個情境 →',
};

/** 頭像每一格停多久（毫秒），放在模組層級 */
const HOLD = 900;

/* ── 版面（決策樹的座標，舞台像素） ─────────────────────── */

const LAYOUT = {
  width: 1300,
  height: 740,
  /** 問題在左欄、招式在右欄；每一列 152 高 */
  q: { x: 30, w: 640, h: 92 },
  r: { x: 850, w: 420, h: 92 },
  y0: 30,
  dy: 152,
  /** 小頭像蓋在節點右上角 */
  pin: { size: 54, dx: -32, dy: -24 },
} as const;

/* ── 路線 ─────────────────────────────────────────────── */

type NodeRef = { kind: 'q' | 'r'; index: number };

function nodeBox({ kind, index }: NodeRef) {
  const { q, r, y0, dy } = LAYOUT;
  const col = kind === 'q' ? q : r;
  return { x: col.x, y: y0 + index * dy, w: col.w, h: col.h };
}

/** 情境走過的節點：Q1 → Q2 → … → 停在第 answer 招 */
function pathOf(answer: number): NodeRef[] {
  const last = Math.min(answer, QUESTIONS.length - 1);
  const asked: NodeRef[] = Array.from({ length: last + 1 }, (_, i) => ({ kind: 'q', index: i }));
  return [...asked, { kind: 'r', index: answer }];
}

interface Edge {
  from: NodeRef;
  to: NodeRef;
  label: string;
  d: string;
  lx: number;
  ly: number;
}

/** 每一題：是 → 右邊的招；否 → 下一題（最後一題的否 → 最後一招） */
const EDGES: Edge[] = QUESTIONS.flatMap((_, i) => {
  const a = nodeBox({ kind: 'q', index: i });
  const midY = a.y + a.h / 2;
  const cx = a.x + a.w / 2;
  const yes: Edge = {
    from: { kind: 'q', index: i },
    to: { kind: 'r', index: i },
    label: TEXT.yes,
    d: straight([a.x + a.w, midY], [LAYOUT.r.x - 8, midY]),
    lx: (a.x + a.w + LAYOUT.r.x) / 2,
    ly: midY,
  };
  const lastQ = i === QUESTIONS.length - 1;
  const next = nodeBox(lastQ ? { kind: 'r', index: i + 1 } : { kind: 'q', index: i + 1 });
  const no: Edge = lastQ
    ? {
        from: { kind: 'q', index: i },
        to: { kind: 'r', index: i + 1 },
        label: TEXT.no,
        d: elbow([cx, a.y + a.h], [next.x - 8, next.y + next.h / 2], 'vh', 18),
        lx: cx,
        ly: a.y + a.h + 34,
      }
    : {
        from: { kind: 'q', index: i },
        to: { kind: 'q', index: i + 1 },
        label: TEXT.no,
        d: straight([cx, a.y + a.h], [cx, next.y - 8]),
        lx: cx,
        ly: (a.y + a.h + next.y) / 2,
      };
  return [yes, no];
});

const same = (a: NodeRef, b: NodeRef) => a.kind === b.kind && a.index === b.index;

/* ── 元件 ─────────────────────────────────────────────── */

/** 一個情境走一次：右邊的樹 + 左下角的結果卡。換情境整組重新掛載 */
function TreeWalk({ scenario, onNext }: { scenario: number; onNext: () => void }) {
  const item = SCENARIOS[scenario];
  const path = pathOf(item.answer);
  const s = useStepper(path.length - 1, HOLD);
  const jumpTo = useJumpToStep();
  const pageOf = usePageOf();
  const reached = path.slice(0, s.frame + 1);
  const here = path[Math.min(s.frame, path.length - 1)];
  const arrived = s.frame >= path.length - 1;
  const end = RESULTS[item.answer];
  /** 細節頁現在是第幾頁（沒給 step、或那一頁被刪了是 0，不顯示按鈕） */
  const endPage = end.step ? pageOf(end.step) : 0;
  const box = nodeBox(here);
  const { pin, width, height } = LAYOUT;

  const lit = (edge: Edge) =>
    reached.some((n, k) => k > 0 && same(n, edge.to) && same(reached[k - 1], edge.from));
  const arrows: ArrowSpec[] = EDGES.map((edge) =>
    lit(edge)
      ? { d: edge.d, tone: 'acid', width: 6 }
      : { d: edge.d, tone: 'line', style: 'dotted', width: 3 },
  );

  return (
    <>
      {/* 左下：走到哪裡（鎖高度） */}
      <div
        aria-live="polite"
        className={`col-start-1 row-start-2 flex h-[272px] flex-col justify-center gap-3 self-end rounded-2xl border-frame border-line px-6 py-5 transition-colors duration-300 ${
          arrived ? 'elevate bg-highlight' : 'bg-ink-soft'
        }`}
      >
        {arrived ? (
          <div key="end" className="slide-enter flex flex-col gap-2.5">
            <p className="flex items-center gap-3">
              <StatusMark kind="ok" size={36} />
              <span className="text-[19px] font-semibold text-muted">{TEXT.arrived}</span>
            </p>
            <p className="text-[32px] leading-tight font-bold text-paper">{end.name}</p>
            <p className="text-[22px] leading-snug text-paper">
              <TailText text={item.how} />
            </p>
            <div className="mt-1 flex items-center gap-3">
              {end.step && endPage > 0 && (
                <button
                  type="button"
                  className={pillClass(false)}
                  onClick={() => end.step && jumpTo(end.step)}
                >
                  {TEXT.jump(endPage)}
                </button>
              )}
              <button type="button" className={`${pillClass(true)} ml-auto`} onClick={onNext}>
                {TEXT.next}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <TypingDots label={TEXT.judging} />
            <p className="text-[19px] font-semibold text-muted">{TEXT.questionNo(here.index + 1)}</p>
            <p className="text-[26px] leading-snug font-bold text-paper">
              <TailText text={QUESTIONS[here.index]} />
            </p>
          </div>
        )}
      </div>

      {/* 右：決策樹 */}
      <div
        className="relative col-start-2 row-span-2 row-start-1 self-center"
        style={{ width, height }}
        role="img"
        aria-label={`決策樹：「${item.text}」${arrived ? `走到「${end.name}」` : `正在判斷第 ${here.index + 1} 題`}`}
      >
        <ArrowLayer width={width} height={height} arrows={arrows} layer={1}>
          {EDGES.map((edge) => (
            <ArrowLabel key={`${edge.lx}-${edge.ly}`} x={edge.lx} y={edge.ly} tone={lit(edge) ? 'acid' : undefined}>
              {edge.label}
            </ArrowLabel>
          ))}
        </ArrowLayer>

        {QUESTIONS.map((text, i) => {
          const ref: NodeRef = { kind: 'q', index: i };
          const b = nodeBox(ref);
          const visited = reached.some((n) => same(n, ref));
          return (
            <div
              key={text}
              className={`absolute z-[2] flex items-center gap-4 rounded-2xl border-l-[6px] px-5 transition-colors duration-300 ${thinFrame} border-line ${
                visited ? 'tint-acid border-l-acid' : 'bg-panel'
              }`}
              style={{ left: b.x, top: b.y, width: b.w, height: b.h }}
            >
              <Tag tone={visited ? 'acid' : 'panel'} size="sm">
                Q{i + 1}
              </Tag>
              <span className="text-[24px] leading-snug font-bold text-paper">{text}</span>
            </div>
          );
        })}

        {RESULTS.map((result, i) => {
          const ref: NodeRef = { kind: 'r', index: i };
          const b = nodeBox(ref);
          const isEnd = arrived && i === item.answer;
          return (
            <div
              key={result.name}
              className={`absolute z-[2] flex flex-col justify-center gap-1 rounded-2xl px-5 transition-colors duration-300 ${
                isEnd
                  ? `elevate-lg bg-highlight border-frame border-line`
                  : `bg-panel ${thinFrame} border-dashed border-line`
              }`}
              style={{ left: b.x, top: b.y, width: b.w, height: b.h }}
            >
              <span className="text-[26px] leading-tight font-bold text-paper">{result.name}</span>
              <span className="text-[19px] leading-tight text-muted">{result.sub}</span>
            </div>
          );
        })}

        {/* 走到哪裡的小頭像 */}
        <Mover pose={{ x: box.x + box.w + pin.dx, y: box.y + pin.dy }} w={pin.size} h={pin.size} layer={6} ms={600}>
          <AiAvatar size={pin.size} className="elevate-sm" />
        </Mover>
      </div>
    </>
  );
}

export function DecisionTreeWalker() {
  const [scenario, setScenario] = useState(0);
  const [round, setRound] = useState(0);

  function pick(i: number) {
    setScenario(i);
    setRound((r) => r + 1);
  }

  /*
   * 高度預算（可用 785）：左欄上半 標題 40 + 16 + 五個情境 5 × 72 + 4 × 12 = 464，
   * 下半結果卡 272（鎖高度，下面那一排按鈕是 md 尺寸，「下一個情境」靠右是主要動作）；
   * 右欄決策樹 1300 × 740（座標寫在 LAYOUT）。
   */
  return (
    <div className="grid size-full grid-cols-[470px_1fr] grid-rows-[auto_1fr] gap-x-10 gap-y-6">
      <div className="col-start-1 row-start-1 flex flex-col gap-4">
        <h3 className="text-[30px] leading-tight font-bold text-paper">{TEXT.heading}</h3>
        <div role="group" aria-label="情境" className="flex flex-col gap-3">
          {SCENARIOS.map((item, i) => {
            const active = i === scenario;
            return (
              <button
                key={item.text}
                type="button"
                aria-pressed={active}
                onClick={() => pick(i)}
                className={`pressable flex h-[72px] items-center gap-3.5 rounded-2xl border-l-[6px] px-4 text-left ${thinFrame} border-line ${
                  active ? 'tint-acid border-l-acid' : 'bg-panel hover:bg-panel-lift'
                }`}
              >
                <Badge size={36} tone={active ? 'acid' : 'panel'} fontSize={18}>
                  {i + 1}
                </Badge>
                <span className="text-[23px] leading-snug font-bold text-paper">「{item.text}」</span>
              </button>
            );
          })}
        </div>
      </div>
      <TreeWalk
        key={`${scenario}-${round}`}
        scenario={scenario}
        onNext={() => pick((scenario + 1) % SCENARIOS.length)}
      />
    </div>
  );
}
