/**
 * demo-kit 的色調對照表與描邊寬度。
 *
 * 做什麼：把 `tone="teal"` 這種 prop 換成真正的 Tailwind class。
 * Tailwind 只認得「原始碼裡完整寫出來」的 class 名稱，`bg-${tone}` 這種拼接
 * 不會產生任何 CSS，畫面上就是沒有顏色、也不會報錯。所以要依 tone 換色，一律從這裡查表。
 *
 * 何時用：你的元件收一個 tone prop，要換成實心底、文字色、淡色底或 6px 左框。
 * 何時不要用：顏色固定的地方直接寫 class（`bg-acid`）就好，不必查表。
 *
 * 對比規則（五套主題都驗過，見 scripts/check-themes.mjs）：
 * - `solidBg[tone]` 上面只放 `text-on-accent`
 * - `tintBg[tone]` 上面只放 `text-paper` / `text-muted`（faint 與強調色文字會不夠）
 * - `toneText[tone]` 可以壓在 ink、ink-soft、panel、panel-lift、code-bg 上
 * - 淡色底不能單獨表達狀態：配 `border-l-[6px]` + `toneEdge[tone]`，或一個實心徽章、一個字
 */

/** 九支強調色。名字是「角色」不是色相：acid 是每一套主題的主強調 */
export type Tone =
  | 'acid'
  | 'coral'
  | 'teal'
  | 'blue'
  | 'lime'
  | 'sky'
  | 'violet'
  | 'amber'
  | 'danger';

export const TONES: readonly Tone[] = [
  'acid',
  'coral',
  'teal',
  'blue',
  'lime',
  'sky',
  'violet',
  'amber',
  'danger',
];

/** 實心底，上面配 text-on-accent */
export const solidBg: Record<Tone, string> = {
  acid: 'bg-acid',
  coral: 'bg-coral',
  teal: 'bg-teal',
  blue: 'bg-blue',
  lime: 'bg-lime',
  sky: 'bg-sky',
  violet: 'bg-violet',
  amber: 'bg-amber',
  danger: 'bg-danger',
};

/** 強調色當文字色 */
export const toneText: Record<Tone, string> = {
  acid: 'text-acid',
  coral: 'text-coral',
  teal: 'text-teal',
  blue: 'text-blue',
  lime: 'text-lime',
  sky: 'text-sky',
  violet: 'text-violet',
  amber: 'text-amber',
  danger: 'text-danger',
};

/** 不透明的淡色底（強調色 14% 混進 panel），上面只放 paper / muted */
export const tintBg: Record<Tone, string> = {
  acid: 'tint-acid',
  coral: 'tint-coral',
  teal: 'tint-teal',
  blue: 'tint-blue',
  lime: 'tint-lime',
  sky: 'tint-sky',
  violet: 'tint-violet',
  amber: 'tint-amber',
  danger: 'tint-danger',
};

/** 實心邊框色（四邊） */
export const toneBorder: Record<Tone, string> = {
  acid: 'border-acid',
  coral: 'border-coral',
  teal: 'border-teal',
  blue: 'border-blue',
  lime: 'border-lime',
  sky: 'border-sky',
  violet: 'border-violet',
  amber: 'border-amber',
  danger: 'border-danger',
};

/** 左框色，配 `border-l-[6px]` 一起用：淡色底的「實心訊號」 */
export const toneEdge: Record<Tone, string> = {
  acid: 'border-l-acid',
  coral: 'border-l-coral',
  teal: 'border-l-teal',
  blue: 'border-l-blue',
  lime: 'border-l-lime',
  sky: 'border-l-sky',
  violet: 'border-l-violet',
  amber: 'border-l-amber',
  danger: 'border-l-danger',
};

/** SVG 用：`stroke={toneVar('teal')}` */
export function toneVar(tone: Tone | 'paper' | 'muted' | 'faint' | 'line') {
  return `var(--color-${tone})`;
}

/*
 * ── 描邊寬度 ───────────────────────────────────────────────
 * border-frame 是卡片、面板的邊（多數主題 1px、「輕鬆」3px）。小東西用下面兩個：
 */

/**
 * 小膠囊、小徽章的描邊：「輕鬆」2px，其他主題 1px。
 * 用法：`${thinFrame} border-line`。白底的小東西用它，邊才看得出來。
 */
export const thinFrame =
  'border-[length:max(1px,calc(var(--frame-width,1px)_-_1px))]';

/**
 * 實心色塊的描邊：只有「輕鬆」有（2px 深墨色），其他主題是 0。
 * 用法：`${solidFrame} border-line`。實心的強調色本身就是形狀，不需要灰邊；
 * 只有粗描邊的「輕鬆」主題要讓每個色塊都描一圈墨線，看起來才是同一家。
 */
export const solidFrame =
  'border-[length:max(0px,calc(var(--frame-width,1px)_-_1px))]';
