import type { Tone } from './tones';

/**
 * 四種狀態的長相：符號、念出來的字、顏色。StatusMark 與 Verdict 共用，
 * 自己的元件要畫同一種狀態（例如表格的一格）時也從這裡拿，全簡報才會一致。
 *
 * 狀態永遠是「形狀 + 字 + 顏色」三個訊號一起出現，不會只靠顏色。
 */
export type StatusKind = 'ok' | 'no' | 'ask' | 'partly';

export interface StatusLook {
  /** 圓裡的符號 */
  glyph: string;
  /** 念出來、也可以印在旁邊的字 */
  word: string;
  /** 實心填色 */
  tone: Tone;
}

export const statusLook: Record<StatusKind, StatusLook> = {
  ok: { glyph: '✓', word: '符合', tone: 'teal' },
  no: { glyph: '✕', word: '不符合', tone: 'coral' },
  ask: { glyph: '？', word: '待確認', tone: 'amber' },
  partly: { glyph: '△', word: '部分', tone: 'blue' },
};
