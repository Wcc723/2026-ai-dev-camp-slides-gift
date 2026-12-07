import type { Tone } from './tones';

/**
 * 副檔名對應的顏色與標籤，FileChip、FileTile、TreeRow 共用。
 * 自己畫檔案相關的圖解時也從這裡拿，整份簡報的「TS 是什麼顏色」才會一致。
 */
export const extTone: Record<string, Tone> = {
  ts: 'sky',
  tsx: 'violet',
  js: 'amber',
  jsx: 'amber',
  json: 'lime',
  md: 'teal',
  mdx: 'teal',
  css: 'blue',
  html: 'coral',
  env: 'danger',
  yml: 'violet',
  yaml: 'violet',
  py: 'blue',
  sh: 'lime',
  txt: 'teal',
  pdf: 'coral',
};

/** 從檔名推副檔名：App.tsx → TSX、.env.local → ENV、README → 空字串 */
export function extOf(name: string): string {
  const base = name.split('/').pop() ?? name;
  if (base.startsWith('.env')) return 'ENV';
  const dot = base.lastIndexOf('.');
  if (dot <= 0) return '';
  return base.slice(dot + 1).toUpperCase();
}

export function toneOfExt(ext: string): Tone {
  return extTone[ext.toLowerCase()] ?? 'acid';
}

/** FileTile 的狀態：idle 沒事、reading AI 正在讀、new 新增、modified 改過 */
export type FileState = 'idle' | 'reading' | 'new' | 'modified';

export const fileStateLook: Record<
  Exclude<FileState, 'idle'>,
  { word: string; tone: Tone }
> = {
  reading: { word: '讀取中', tone: 'blue' },
  new: { word: '新增', tone: 'teal' },
  modified: { word: '已修改', tone: 'amber' },
};
