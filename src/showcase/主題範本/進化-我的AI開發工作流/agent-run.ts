import { useCallback, useEffect, useState } from 'react';
import { prefersReducedMotion, type AskChoice } from '../../../components/demo-kit';
import { RUN_GATE, RUN_HOLD, RUN_STEPS } from './demo-data';

const LAST = RUN_STEPS.length - 1;

/**
 * 第 5 頁的播放器：自動往下播，但到了「等我確認」那一格會停住，
 * 一定要有人按「允許」才會繼續（按「先不要」就停在那裡）。
 *
 * 跟 demo-kit 的 useStepper 差在這一道關卡；其他規則一樣：
 * - 減少動態效果時一開始就停在關卡那一格（完整可讀的畫面），按了允許直接跳到最後
 * - 計時都是 useEffect 裡的 setTimeout，會清掉
 * - run 拿來當 key，重播時整串重新掛載
 */
export function useAgentRun() {
  const [frame, setFrame] = useState(() =>
    prefersReducedMotion() ? RUN_GATE : 0,
  );
  const [choice, setChoice] = useState<AskChoice | null>(null);
  const [auto, setAuto] = useState(() => !prefersReducedMotion());
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (!auto || frame >= LAST) return;
    // 關卡：還沒按「允許」就停著
    if (frame >= RUN_GATE && choice !== 'yes') return;
    const timer = window.setTimeout(
      () => setFrame((f) => Math.min(f + 1, LAST)),
      RUN_HOLD[frame] ?? 1500,
    );
    return () => window.clearTimeout(timer);
  }, [auto, frame, choice, run]);

  /** 關卡卡片上的兩顆按鈕 */
  const choose = useCallback((next: AskChoice) => {
    setChoice(next);
    if (next !== 'yes') return;
    if (prefersReducedMotion()) setFrame(LAST);
    else setAuto(true);
  }, []);

  /** 點上方的階段膠囊：直接跳過去、停止自動播。跳過關卡就當作已經按了允許 */
  const go = useCallback((n: number) => {
    const target = Math.min(Math.max(n, 0), LAST);
    setAuto(false);
    setChoice(target > RUN_GATE ? 'yes' : null);
    if (target === 0) setRun((r) => r + 1);
    setFrame(target);
  }, []);

  const replay = useCallback(() => {
    const reduced = prefersReducedMotion();
    setRun((r) => r + 1);
    setChoice(null);
    setFrame(reduced ? RUN_GATE : 0);
    setAuto(!reduced);
  }, []);

  return { frame, choice, run, choose, go, replay };
}
