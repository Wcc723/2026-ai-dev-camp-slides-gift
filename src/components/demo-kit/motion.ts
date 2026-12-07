import { useCallback, useEffect, useState, type CSSProperties } from 'react';

/**
 * 動畫的小工具：分格播放、打字機、掛上去才動、位置換算成 style。
 *
 * 何時用：概念動畫（東西從 A 移到 B）、一步一步演出的流程、逐字打出來的指令。
 * 何時不要用：只是「出現時彈一下」→ 直接掛 CSS class（animate-bounce-in、animate-stamp-pop），
 * 不需要 hook。
 *
 * 共同規則（每一支 hook 都遵守）：
 * - 系統設定「減少動態效果」時，一開始就停在最後一格、不自動播；畫面要是完整可讀的終點。
 * - 計時一律是 useEffect 裡的 setTimeout，而且會清掉；沒有自己跑的 setInterval。
 * - 停多久（holdMs）可以是一個數字，或「第 n 格停幾毫秒」的陣列。陣列每次 render 換新也沒關係，
 *   hook 只讀「現在這一格」的那個數字，不會因此重設計時。
 * - 要從頭再播：用回傳的 run 當 key 重新掛載畫布（`<Fragment key={run}>`），不要手動重設一堆 state。
 */

/** 系統設定了「減少動態效果」 */
export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** 每一格停多久：一個數字（每格都一樣），或第 n 格停 holdMs[n] 毫秒 */
export type Holds = number | readonly number[];

function holdAt(holdMs: Holds, frame: number, fallback: number) {
  return typeof holdMs === 'number' ? holdMs : (holdMs[frame] ?? fallback);
}

export interface Stepper {
  /** 目前在第幾格（0 起算，最大 = total） */
  frame: number;
  /** 重播次數：拿來當 key 重新掛載畫布 */
  run: number;
  /** 正在自動播放 */
  playing: boolean;
  /** 跳到第 n 格並停止自動播放（講師點了就照講師的節奏）。跳回 0 時 run + 1 */
  go: (n: number) => void;
  /** 從第 0 格重新自動播放（run + 1） */
  replay: () => void;
  /** 跳到第 n 格，從那裡接著自動播 */
  playFrom: (n: number) => void;
}

/**
 * 分格自動播放：frame 從 0 走到 total，第 n 格停 holdMs[n] 毫秒，到 total 停住。
 *
 *   const HOLD = [1200, 1600, 1600];             // 放在模組層級
 *   const s = useStepper(3, HOLD);
 *   <PhaseBar phases={…} phase={s.frame} onGo={s.go} onReplay={s.replay} />
 *
 * 減少動態效果時：一開始就是 total，不自動播（go 還是可以一格一格看）。
 */
export function useStepper(total: number, holdMs: Holds = 1500): Stepper {
  const [frame, setFrame] = useState(() =>
    prefersReducedMotion() ? total : 0,
  );
  const [auto, setAuto] = useState(() => !prefersReducedMotion());
  const [run, setRun] = useState(0);
  // 只看這一格要停多久：呼叫端每次 render 傳新的陣列也不會重設計時
  const hold = holdAt(holdMs, frame, 1500);

  // run 也放進來：在第 0 格自動播放中按重播，frame、auto 都沒變，要靠 run 重新起算
  useEffect(() => {
    if (!auto || frame >= total) return;
    const timer = window.setTimeout(
      () => setFrame((f) => Math.min(f + 1, total)),
      hold,
    );
    return () => window.clearTimeout(timer);
  }, [auto, frame, total, hold, run]);

  const clamp = useCallback(
    (n: number) => Math.min(Math.max(n, 0), total),
    [total],
  );

  const go = useCallback(
    (n: number) => {
      setAuto(false);
      if (n <= 0) setRun((r) => r + 1);
      setFrame(clamp(n));
    },
    [clamp],
  );

  const replay = useCallback(() => {
    const reduced = prefersReducedMotion();
    setRun((r) => r + 1);
    setFrame(reduced ? total : 0);
    setAuto(!reduced);
  }, [total]);

  const playFrom = useCallback(
    (n: number) => {
      setFrame(clamp(n));
      setAuto(!prefersReducedMotion());
    },
    [clamp],
  );

  return {
    frame,
    run,
    playing: auto && frame < total,
    go,
    replay,
    playFrom,
  };
}

/**
 * 掛上去的第一幀是 false，兩幀之後才變 true：
 * 讓「一掛上去就要在終點」的東西先停在起點，CSS transition 才有得動。
 * 減少動態效果時一開始就是 true。要重來就換 key 重新掛載。
 */
export function useEntered() {
  const [entered, setEntered] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (entered) return;
    let inner = 0;
    const outer = window.requestAnimationFrame(() => {
      inner = window.requestAnimationFrame(() => setEntered(true));
    });
    return () => {
      window.cancelAnimationFrame(outer);
      window.cancelAnimationFrame(inner);
    };
  }, [entered]);

  return entered;
}

/**
 * 打字機：一個字一個字打出 text。
 *
 *   const { shown, done } = useTyping('claude "幫我寫測試"', 55, frame >= 1);
 *   <TermLine kind="cmd" caret={!done}>{shown}</TermLine>
 *
 * enabled 為 false 時還沒開始（shown 是空字串），變成 true 才開始打。
 * text 換掉會從頭打。減少動態效果時一開始就是整句。要重打就換 key 重新掛載。
 */
export function useTyping(text: string, msPerChar = 55, enabled = true) {
  const reduced = prefersReducedMotion();
  const [state, setState] = useState(() => ({
    text,
    count: reduced ? text.length : 0,
  }));
  // text 換了：不必在 effect 裡重設，直接當成從 0 開始
  const count = state.text === text ? state.count : reduced ? text.length : 0;

  useEffect(() => {
    if (!enabled || count >= text.length) return;
    const timer = window.setTimeout(
      () => setState({ text, count: count + 1 }),
      msPerChar,
    );
    return () => window.clearTimeout(timer);
  }, [enabled, count, text, msPerChar]);

  const visible = enabled ? count : 0;
  return {
    shown: text.slice(0, visible),
    done: visible >= text.length,
    typing: enabled && visible < text.length,
  };
}

/**
 * 「預設停在終點、按了才播一段」的播放器。
 *
 *   const HOLD = [600, 900, 900, 1200];
 *   const p = useFramePlayer(4, HOLD);           // 一開始就在第 4 格（完整畫面）
 *   <button onClick={() => p.play(0)}>看過程</button>   // 從 0 播到 4
 *   <button onClick={() => p.play(2, 3)}>只看第 3 段</button>
 *
 * 跟 useStepper 的差別：useStepper 一掛上去就自動播；這個一掛上去是靜止的完整畫面，
 * 適合「先讓大家看結果，再按播放看過程」。減少動態效果時 play 直接跳到終點。
 */
export function useFramePlayer(last: number, holdMs: Holds = 1000) {
  const [frame, setFrame] = useState(last);
  const [stopAt, setStopAt] = useState(last);
  const [run, setRun] = useState(0);
  const hold = holdAt(holdMs, frame, 1000);

  useEffect(() => {
    if (frame >= stopAt) return;
    const timer = window.setTimeout(() => setFrame((f) => f + 1), hold);
    return () => window.clearTimeout(timer);
  }, [frame, stopAt, hold, run]);

  const play = useCallback(
    (from = 0, to = last) => {
      setStopAt(to);
      setRun((r) => r + 1);
      setFrame(prefersReducedMotion() ? to : from);
    },
    [last],
  );

  return { frame, run, playing: frame < stopAt, play };
}

/**
 * 同一格裡照時間一步一步走：掛上去之後過了 times[i] 毫秒，回傳已經走到第幾步（0 是還沒開始）。
 *
 *   const BEATS = [300, 900, 1500];               // 放在模組層級
 *   const beat = useBeat(BEATS);                   // 0 → 1 → 2 → 3
 *
 * times 要是模組層級的常數（每次 render 換新陣列，計時會一直重來）。
 * 要從頭再走就換 key 重新掛載。減少動態效果時一開始就走完。
 */
export function useBeat(times: readonly number[]) {
  const [count, setCount] = useState(() =>
    prefersReducedMotion() ? times.length : 0,
  );

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const timers = times.map((t, i) =>
      window.setTimeout(() => setCount(i + 1), t),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [times]);

  return count;
}

/* ── 位置 ───────────────────────────────────────────────── */

/**
 * 畫布上一樣東西的位置：x、y 是它（沒縮放時）左上角在畫布上的座標；
 * r 旋轉（度）、s 縮放、o 透明度。旋轉、縮放都以中心為原點。
 */
export type Pose = { x: number; y: number; r?: number; s?: number; o?: number };

/**
 * 消失的方式：
 * - late（預設）：要變成 o 0 的東西，前 60% 的路程保持看得到，最後 40% 才淡掉
 *   讓人看得到「走到哪裡」才消失，不會半路就變成影子。
 * - even：原地淡掉，跟位移同時開始（兩個標籤交換時用，免得疊在一起太久）。
 */
export type Fade = 'late' | 'even';

export interface PoseOptions {
  /** 延遲幾毫秒才開始動 */
  delay?: number;
  /** 移動花幾毫秒，預設 950 */
  ms?: number;
  fade?: Fade;
  /** 移動的曲線，預設全套共用的 cubic-bezier(0.65, 0, 0.35, 1) */
  ease?: string;
}

/** 全套共用的移動曲線：慢進慢出 */
export const MOVE_EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';
/** 彈簧曲線：蓋章、彈出來 */
export const SPRING_EASE = 'cubic-bezier(0.34, 1.56, 0.64, 1)';

/**
 * 把 Pose 換成 style：位置只用 transform、opacity，換階段時由 CSS transition 負責動。
 * 減少動態效果時 transition 是 none，直接到位。
 */
export function poseStyle(
  pose: Pose,
  { delay = 0, ms = 950, fade = 'late', ease = MOVE_EASE }: PoseOptions = {},
): CSSProperties {
  const leaving = fade === 'late' && (pose.o ?? 1) === 0;
  const opacity = leaving
    ? `opacity ${Math.round(ms * 0.4)}ms ease ${delay + Math.round(ms * 0.6)}ms`
    : `opacity ${Math.round(ms / 2)}ms ease ${delay}ms`;
  return {
    opacity: pose.o ?? 1,
    transform: `translate(${pose.x}px, ${pose.y}px) rotate(${pose.r ?? 0}deg) scale(${pose.s ?? 1})`,
    transition: prefersReducedMotion()
      ? 'none'
      : `transform ${ms}ms ${ease} ${delay}ms, ${opacity}`,
  };
}

/** 原地淡入淡出（不動位置的小東西）：`style={fadeStyle(frame >= 2, 200)}` */
export function fadeStyle(show: boolean, delay = 0, ms = 400): CSSProperties {
  return {
    opacity: show ? 1 : 0,
    transition: prefersReducedMotion()
      ? 'none'
      : `opacity ${ms}ms ease ${show ? delay : 0}ms`,
  };
}
