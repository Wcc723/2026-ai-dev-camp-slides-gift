import { useState } from 'react';
import {
  Badge,
  SegmentedSwitch,
  StatusMark,
  Tag,
  pillClass,
  prefersReducedMotion,
  thinFrame,
  tintBg,
  toneBorder,
  toneEdge,
  toneVar,
  useEntered,
  type PillOption,
  type Tone,
} from '../../components/demo-kit';

/*
 * ConnectMatchQuiz：連連看（症狀 → 原因）
 *
 * 用途：一堆「看得到的症狀」其實來自少數幾個「原因」時，與其直接講答案，
 * 不如讓台下先連。點左邊一個症狀、再點右邊一個原因：
 *   - 主要原因：畫一條實線，症狀右邊多一顆實心號碼
 *   - 也說得通的次要原因：畫一條虛線，號碼是虛線圈
 *   - 連錯：那個原因變成 ✕，下面的回饋條說「再想想」
 * 每個原因有自己的顏色（號碼徽章、連過去的線、症狀上的號碼同一色），線交叉時也追得到；
 * 顏色不是唯一的訊號：號碼對得上、主要／次要靠實線／虛線分。
 * 回饋條每一種狀態都有符號（？ ✓ ≈ ✕ ★），不只靠底色。
 *
 * 右上角「看答案」是一條一條講：先亮第 1 個症狀的線（其他線淡掉），回饋條同步講理由；
 * 按「下一條」換下一個症狀，也可以直接點左邊的症狀；最後「全部一起看」。「重來」清掉重新連。
 *
 * 容量：症狀 6 個、原因 5 個剛好塞滿 785 高（目前的資料就是上限，實測過五套主題）；症狀更多就把 ROW_H 調小（最小約 64）。
 *   症狀名稱約 10 字、原因名稱約 8 字、why 25 字內（回饋條最多兩行）。
 *
 * 要改的常數：CAUSES、SYMPTOMS，畫面上其他固定的字（上面那一句、按鈕、回饋條的句型）在 TEXT。
 * 依賴：只 import demo-kit，不用同資料夾的其他檔案；整個檔案複製過去就能用。
 *
 * 資料怎麼改：
 *   - CAUSES：右邊的原因，畫面上依序編號 1、2、3…；tone 是那個原因的顏色（demo-kit 的強調色）
 *   - SYMPTOMS：左邊的症狀。primary 是主要原因（實線），also 是次要原因（虛線，可以不給），
 *     why 是連對時回饋條要講的理由，控制在 25 字內（回饋條最多兩行、高度固定）
 *
 * 要注意：
 *   - 症狀的順序不要跟原因排成一樣（主要原因的線全是水平），台下會直接照著連，就不用想了。
 *   - 連線端點由列高與索引算出來，不量 DOM（舞台有縮放，量到的座標不能直接用）。
 *   - 方向鍵、空白鍵留給翻頁，這裡只吃滑鼠點擊。
 */

/* ── 資料 ─────────────────────────────────────────────── */

interface Cause {
  id: string;
  name: string;
  /** 原因下面的一行補充 */
  line: string;
  /** 這個原因的顏色：號碼徽章、連線、症狀上的號碼都用它 */
  tone: Tone;
}

const CAUSES = [
  { id: 'noisy', name: '上下文太長、太雜', line: '一個對話做到底，前面的重點被擠掉', tone: 'acid' },
  { id: 'docs', name: '沒提供文件與版本', line: '它只能憑印象猜 API 怎麼用', tone: 'coral' },
  { id: 'memory', name: '沒寫專案記憶檔', line: '專案的約定每次都要重講一遍', tone: 'teal' },
  { id: 'criteria', name: '沒有驗收標準', line: '它不知道怎樣才算做完', tone: 'violet' },
  { id: 'big', name: '任務太大沒拆', line: '一次要它改的東西太多', tone: 'amber' },
] as const satisfies readonly Cause[];

type CauseId = (typeof CAUSES)[number]['id'];

interface Symptom {
  name: string;
  /** 主要原因：連出來是實線 */
  primary: CauseId;
  /** 連對主要原因時回饋條講的理由 */
  why: string;
  /** 也說得通的次要原因：連出來是虛線 */
  also?: readonly { id: CauseId; why: string }[];
}

const SYMPTOMS: readonly Symptom[] = [
  {
    name: '改到不相關的檔案',
    primary: 'big',
    why: '一次要它改一整塊，它就順手動了旁邊的檔案',
    also: [{ id: 'criteria', why: '沒說哪些檔案不能動，它只好自己判斷' }],
  },
  {
    name: '用了不存在的 API',
    primary: 'docs',
    why: '沒給文件和版本，它只能照印象寫',
  },
  {
    name: '忘了專案慣例',
    primary: 'memory',
    why: '約定沒寫下來，每開一次新對話就忘一次',
    also: [{ id: 'noisy', why: '對話太長，一開始講好的約定被擠掉了' }],
  },
  {
    name: '把測試改成永遠通過',
    primary: 'criteria',
    why: '只說「讓測試通過」，沒說不能改測試本身',
  },
  {
    name: '一直卡在同一個錯誤',
    primary: 'noisy',
    why: '失敗的嘗試越堆越多，它一直在舊路上繞',
    also: [{ id: 'big', why: '一步太大，分不出到底錯在哪裡' }],
  },
  {
    name: '說完成了但沒跑測試',
    primary: 'criteria',
    why: '沒寫「跑完測試、貼上結果」才算完成',
  },
];

/** 畫面上固定的字。帶參數的是小函式：只改反引號裡的字，${…} 照抄 */
const TEXT = {
  /** 最上面一排：標籤、一句說明、進度、切換鈕、按鈕 */
  tag: '連連看',
  intro: '左邊是症狀，右邊是原因；一個症狀可以連好幾個原因。',
  progress: (done: number, total: number) => `主要原因 ${done}／${total}`,
  views: { play: '自己連', answer: '看答案' },
  restart: '重來',
  explainStart: '一條一條看',
  explainNext: (n: number, total: number) => `下一條（${n}／${total}）`,
  explainAll: '全部一起看',
  /** 回饋條：還沒選、選了症狀、連過了、連錯、連對、次要原因、主要原因全部連完 */
  idle: '先點左邊的一個症狀，再點右邊你覺得的原因。',
  picked: (symptom: string) => `「${symptom}」是哪個原因造成的？點右邊。`,
  already: (cause: string) => `「${cause}」已經連過了，可以再點別的原因，或換下一個症狀。`,
  wrong: (symptom: string, cause: string) => `再想想：「${symptom}」不太像是「${cause}」造成的。`,
  right: (why: string, more: boolean) => `對！${why}。${more ? '還有一個次要原因，可以再點一個。' : ''}`,
  also: (why: string, askPrimary: boolean) =>
    `也說得通，算次要原因（虛線）：${why}。${askPrimary ? '最主要的是哪一個？' : ''}`,
  allDone: '主要原因都連完了！虛線是也說得通的次要原因：同一個症狀，常常不只一個原因。',
  /** 回饋條（看答案）：一條一條講、全部一起看 */
  answerOne: (n: number, total: number, symptom: string, no: number, why: string) =>
    `${n}／${total}「${symptom}」主要是 ${no}：${why}。`,
  answerAlso: (no: number, why: string) => `虛線 ${no}：${why}。`,
  answerAll: '實線是最主要的原因，虛線是也說得通的次要原因。',
};

/* ── 版面（舞台像素） ──────────────────────────────────────
 * 高度預算 785：標頭 48 + 間距 20 + 連線區 AREA_H（6 × 82 + 5 × 16 = 572）+ 間距 20 + 回饋條 96 = 756。
 * 寬度 1760：左欄 600 + 連線 360 + 右欄 800。
 * 右邊每一格的高度從 AREA_H 反推，左右兩欄一樣高，連線的端點才對得上。
 */
const ROW_H = 82;
const GAP = 16;
const AREA_H = SYMPTOMS.length * ROW_H + (SYMPTOMS.length - 1) * GAP;
const CAUSE_H = (AREA_H - (CAUSES.length - 1) * GAP) / CAUSES.length;
const LINE_W = 360;
/** 線頭圓點的中心離欄邊 14：圓點半徑 8，留 6 的縫 */
const DOT_X = 14;

const leftY = (i: number) => i * (ROW_H + GAP) + ROW_H / 2;
const rightY = (j: number) => j * (CAUSE_H + GAP) + CAUSE_H / 2;
const causeNo = (id: CauseId) => CAUSES.findIndex((c) => c.id === id) + 1;
const causeName = (id: CauseId) => CAUSES.find((c) => c.id === id)?.name ?? '';
const causeTone = (id: CauseId): Tone => CAUSES.find((c) => c.id === id)?.tone ?? 'acid';

/** 這一題所有算對的原因，主要的排第一個 */
function answersOf(symptom: Symptom): CauseId[] {
  return [symptom.primary, ...(symptom.also ?? []).map((a) => a.id)];
}

/* ── 回饋條 ───────────────────────────────────────────── */

type FeedbackKind = 'idle' | 'ok' | 'also' | 'no' | 'done';
interface Feedback {
  kind: FeedbackKind;
  text: string;
}

const IDLE: Feedback = {
  kind: 'idle',
  text: TEXT.idle,
};

const FEEDBACK_TONE: Record<Exclude<FeedbackKind, 'idle'>, Tone> = {
  ok: 'teal',
  also: 'blue',
  no: 'coral',
  done: 'acid',
};

function FeedbackIcon({ kind }: { kind: FeedbackKind }) {
  if (kind === 'ok') return <StatusMark kind="ok" size={52} pop />;
  if (kind === 'no') return <StatusMark kind="no" size={52} pop />;
  if (kind === 'also') {
    return (
      <Badge tone="blue" size={52} label="次要原因" className="animate-stamp-pop">
        ≈
      </Badge>
    );
  }
  if (kind === 'done') {
    return (
      <Badge tone="highlight" size={52} label="完成" className="animate-stamp-pop">
        ★
      </Badge>
    );
  }
  return (
    <Badge tone="panel" size={52} label="提示">
      ?
    </Badge>
  );
}

/* ── 連線 ─────────────────────────────────────────────── */

/**
 * 一條連線：主要原因是實線（從症狀那頭畫過去），次要原因是虛線（淡入）。
 * 線型本身就是訊號：投影機把顏色吃掉，實線、虛線還是分得出來。
 */
function LinkLine({
  y1,
  y2,
  primary,
  tone,
  dim,
}: {
  y1: number;
  y2: number;
  primary: boolean;
  tone: Tone;
  /** 看答案時，不是目前在講的那一條：淡掉 */
  dim: boolean;
}) {
  const entered = useEntered();
  const still = prefersReducedMotion();
  const color = toneVar(tone);
  const d = `M ${DOT_X} ${y1} C ${LINE_W * 0.45} ${y1}, ${LINE_W * 0.55} ${y2}, ${LINE_W - DOT_X} ${y2}`;
  return (
    <g
      style={{
        opacity: dim ? 0.2 : 1,
        transition: still ? 'none' : 'opacity 300ms ease',
      }}
    >
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={primary ? (dim ? 4 : 6) : 4}
        strokeLinecap="round"
        pathLength={primary ? 1 : undefined}
        strokeDasharray={primary ? '1 1' : '14 10'}
        style={{
          strokeDashoffset: primary && !entered ? 1 : 0,
          opacity: !primary && !entered ? 0 : 1,
          transition: still ? 'none' : 'stroke-dashoffset 560ms ease-out, opacity 360ms ease',
        }}
      />
      <circle cx={DOT_X} cy={y1} r={8} fill={color} stroke="var(--color-line)" strokeWidth={2} />
      <circle
        cx={LINE_W - DOT_X}
        cy={y2}
        r={8}
        fill={primary ? color : 'var(--color-panel)'}
        stroke={primary ? 'var(--color-line)' : color}
        strokeWidth={primary ? 2 : 3}
      />
    </g>
  );
}

/* ── 元件 ─────────────────────────────────────────────── */

type View = 'play' | 'answer';
const VIEWS: readonly PillOption<View>[] = [
  { id: 'play', label: TEXT.views.play },
  { id: 'answer', label: TEXT.views.answer },
];

export function ConnectMatchQuiz() {
  const [links, setLinks] = useState<Record<number, CauseId[]>>({});
  const [picked, setPicked] = useState<number | null>(null);
  const [wrong, setWrong] = useState<CauseId | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(IDLE);
  const [view, setView] = useState<View>('play');
  // 看答案時正在講哪一個症狀；null＝全部一起看
  const [focus, setFocus] = useState<number | null>(null);
  const answer = view === 'answer';

  const shown = SYMPTOMS.map((s, i) => (answer ? answersOf(s) : (links[i] ?? [])));
  const primaryDone = SYMPTOMS.filter((s, i) => links[i]?.includes(s.primary)).length;

  /** 看答案：講第 i 個症狀（null＝全部一起看） */
  function explain(i: number | null) {
    setFocus(i);
    if (i === null) {
      setFeedback({ kind: 'done', text: TEXT.answerAll });
      return;
    }
    const s = SYMPTOMS[i];
    const also = s.also?.[0];
    setFeedback({
      kind: 'ok',
      text:
        TEXT.answerOne(i + 1, SYMPTOMS.length, s.name, causeNo(s.primary), s.why) +
        (also ? TEXT.answerAlso(causeNo(also.id), also.why) : ''),
    });
  }

  function nextExplain() {
    if (focus === null) explain(0);
    else explain(focus + 1 < SYMPTOMS.length ? focus + 1 : null);
  }

  function pickSymptom(i: number) {
    if (answer) {
      explain(i);
      return;
    }
    setPicked(i);
    setWrong(null);
    setFeedback({ kind: 'idle', text: TEXT.picked(SYMPTOMS[i].name) });
  }

  function pickCause(id: CauseId) {
    if (picked === null) {
      setFeedback(IDLE);
      return;
    }
    const symptom = SYMPTOMS[picked];
    const answers = answersOf(symptom);
    const before = links[picked] ?? [];

    if (before.includes(id)) {
      setWrong(null);
      setFeedback({
        kind: 'idle',
        text: TEXT.already(causeName(id)),
      });
      return;
    }

    if (!answers.includes(id)) {
      setWrong(id);
      setFeedback({
        kind: 'no',
        text: TEXT.wrong(symptom.name, causeName(id)),
      });
      return;
    }

    // 照「主要、次要」的順序存，號碼徽章的順序才固定
    const after = answers.filter((a) => a === id || before.includes(a));
    const next = { ...links, [picked]: after };
    const left = answers.length - after.length;
    setLinks(next);
    setWrong(null);
    if (left === 0) setPicked(null);

    const allPrimary = SYMPTOMS.every((s, i) => next[i]?.includes(s.primary));
    if (id === symptom.primary && allPrimary) {
      setFeedback({
        kind: 'done',
        text: TEXT.allDone,
      });
    } else if (id === symptom.primary) {
      setFeedback({
        kind: 'ok',
        text: TEXT.right(symptom.why, left > 0),
      });
    } else {
      const also = symptom.also?.find((a) => a.id === id);
      setFeedback({
        kind: 'also',
        text: TEXT.also(also?.why ?? '', !after.includes(symptom.primary)),
      });
    }
  }

  function changeView(next: View) {
    setView(next);
    setPicked(null);
    setWrong(null);
    if (next === 'answer') explain(0);
    else {
      setFocus(null);
      setFeedback(IDLE);
    }
  }

  function reset() {
    setView('play');
    setFocus(null);
    setLinks({});
    setPicked(null);
    setWrong(null);
    setFeedback(IDLE);
  }

  // 次要原因的虛線先畫，主要原因的實線疊在上面
  const lines = SYMPTOMS.flatMap((s, i) =>
    shown[i].map((id) => ({
      key: `${view}-${i}-${id}`,
      y1: leftY(i),
      y2: rightY(causeNo(id) - 1),
      primary: id === s.primary,
      tone: causeTone(id),
      dim: answer && focus !== null && focus !== i,
    })),
  )
    // 淡掉的線先畫；同一層裡次要的虛線先畫，主要的實線疊在上面
    .sort((a, b) => Number(b.dim) - Number(a.dim) || Number(a.primary) - Number(b.primary));

  const nextLabel =
    focus === null
      ? TEXT.explainStart
      : focus + 1 < SYMPTOMS.length
        ? TEXT.explainNext(focus + 2, SYMPTOMS.length)
        : TEXT.explainAll;

  const tone = feedback.kind === 'idle' ? null : FEEDBACK_TONE[feedback.kind];

  return (
    <div className="flex size-full max-w-[1760px] flex-col gap-5">
      <div className="flex h-12 shrink-0 items-center gap-4">
        <Tag tone="highlight">{TEXT.tag}</Tag>
        <p className="text-[22px] text-paper">{TEXT.intro}</p>
        <div className="ml-auto flex items-center gap-4">
          <span className="font-display text-[20px] font-bold whitespace-nowrap text-paper tabular-nums">
            {TEXT.progress(primaryDone, SYMPTOMS.length)}
          </span>
          <SegmentedSwitch
            label="連連看的模式"
            options={VIEWS}
            value={view}
            onChange={changeView}
          />
          {answer && (
            <button
              type="button"
              className={`${pillClass(true)} min-w-[200px]`}
              onClick={nextExplain}
            >
              {nextLabel}
            </button>
          )}
          <button type="button" className={pillClass(false)} onClick={reset}>
            {TEXT.restart}
          </button>
        </div>
      </div>

      <div
        className="grid shrink-0 grid-cols-[600px_360px_minmax(0,1fr)]"
        style={{ height: AREA_H }}
      >
        <div className="flex flex-col" style={{ gap: GAP }} role="group" aria-label="症狀">
          {SYMPTOMS.map((symptom, i) => {
            // 自己連：選中的那一個；看答案：正在講的那一個
            const selected = answer ? focus === i : picked === i;
            return (
              <button
                key={symptom.name}
                type="button"
                aria-pressed={selected}
                onClick={() => pickSymptom(i)}
                className={`pressable flex shrink-0 items-center gap-3 rounded-2xl border-frame border-line px-5 text-left ${
                  selected
                    ? 'tint-acid outline-4 outline-offset-2 outline-acid'
                    : 'bg-panel hover:bg-panel-lift'
                }`}
                style={{ height: ROW_H }}
              >
                <span className="min-w-0 flex-1 text-[26px] leading-tight font-bold text-paper">
                  {symptom.name}
                </span>
                {shown[i].map((id) =>
                  id === symptom.primary ? (
                    <Badge
                      key={id}
                      size={38}
                      tone={causeTone(id)}
                      label={`主要原因 ${causeNo(id)}`}
                    >
                      {causeNo(id)}
                    </Badge>
                  ) : (
                    // 次要原因：虛線圈，跟虛線的連線對得上
                    <span
                      key={id}
                      role="img"
                      aria-label={`次要原因 ${causeNo(id)}`}
                      className={`grid size-[38px] shrink-0 place-items-center rounded-full border-[3px] border-dashed bg-panel font-display text-[18px] leading-none font-bold text-paper ${toneBorder[causeTone(id)]}`}
                    >
                      <span aria-hidden>{causeNo(id)}</span>
                    </span>
                  ),
                )}
              </button>
            );
          })}
        </div>

        <svg viewBox={`0 0 ${LINE_W} ${AREA_H}`} width={LINE_W} height={AREA_H} aria-hidden>
          {lines.map((line) => (
            <LinkLine
              key={line.key}
              y1={line.y1}
              y2={line.y2}
              primary={line.primary}
              tone={line.tone}
              dim={line.dim}
            />
          ))}
        </svg>

        <div className="flex flex-col" style={{ gap: GAP }} role="group" aria-label="原因">
          {CAUSES.map((cause, j) => {
            const isWrong = wrong === cause.id;
            return (
              <button
                key={cause.id}
                type="button"
                disabled={answer}
                onClick={() => pickCause(cause.id)}
                // 連錯時左框變 6px；平常把差的寬度補在左內距，內容才不會左右跳
                className={`pressable flex shrink-0 items-center gap-4 rounded-2xl border-frame border-line pr-5 text-left disabled:cursor-default ${
                  isWrong
                    ? 'tint-coral border-l-[6px] border-l-coral pl-5'
                    : 'bg-panel pl-[calc(26px_-_var(--frame-width,1px))] enabled:hover:bg-panel-lift'
                }`}
                style={{ height: CAUSE_H }}
              >
                <Badge size={48} tone={cause.tone}>
                  {j + 1}
                </Badge>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="text-[26px] leading-tight font-bold text-paper">
                    {cause.name}
                  </span>
                  <span className="text-[19px] leading-snug text-muted">{cause.line}</span>
                </span>
                {isWrong && <StatusMark kind="no" size={40} pop />}
              </button>
            );
          })}
        </div>
      </div>

      <div aria-live="polite" className="h-[96px] shrink-0">
        <div
          key={feedback.text}
          className={`slide-enter flex size-full items-center gap-5 rounded-2xl px-6 ${thinFrame} border-line ${
            tone ? `border-l-[6px] ${toneEdge[tone]} ${tintBg[tone]}` : 'bg-panel'
          }`}
        >
          <FeedbackIcon kind={feedback.kind} />
          <p
            className={`min-w-0 flex-1 text-[23px] leading-snug font-bold ${
              tone ? 'text-paper' : 'text-muted'
            }`}
          >
            {feedback.text}
          </p>
        </div>
      </div>
    </div>
  );
}
