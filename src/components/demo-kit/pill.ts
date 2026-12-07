import { solidFrame, thinFrame } from './tones';

/**
 * pillClass：膠囊按鈕的 class，給「只有一兩顆、不成組」的按鈕用。
 *
 * 何時用：一顆「揭曉答案」、兩顆「上一步／下一步」這種散裝的按鈕。
 * 何時不要用：一組互斥的選項（只能選一個）→ 用 PillGroup 或 SegmentedSwitch，
 * 它們幫你處理 role=group、aria-pressed。
 *
 *   <button type="button" className={pillClass(open)} aria-pressed={open} onClick={…}>揭曉</button>
 *
 * 選中：實心 acid 配挖空字；沒選：白底描邊、hover 變 panel-lift。都有 pressable 的按壓感。
 * 高度固定（lg 52、md 44、sm 36），換主題字體時按鈕不會忽高忽低。
 * lg 給「整頁唯一、一定要先按的那一顆」（開始、選資料夾），講師從遠處也點得到。
 */
export type PillSize = 'lg' | 'md' | 'sm';

const sizeClass: Record<PillSize, string> = {
  lg: 'h-[52px] px-7 text-[22px] gap-2.5',
  md: 'h-11 px-5 text-[20px] gap-2',
  sm: 'h-9 px-4 text-[17px] gap-1.5',
};

export function pillClass(active: boolean, size: PillSize = 'md') {
  return `pressable inline-flex shrink-0 items-center justify-center rounded-full font-semibold whitespace-nowrap border-line disabled:cursor-default ${
    sizeClass[size]
  } ${
    active
      ? `bg-acid text-on-accent ${solidFrame}`
      : `bg-panel text-paper hover:bg-panel-lift ${thinFrame}`
  }`;
}
