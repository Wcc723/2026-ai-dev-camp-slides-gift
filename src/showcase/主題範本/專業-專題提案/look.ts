import type { Tone } from '../../../components/demo-kit';

/**
 * demo-kit 沒有的色調對照（Tailwind 不吃拼接的 class，要完整寫出來）。
 * 結論卡片上緣那條 6px 實心色線用。
 */
export const toneTop: Record<Tone, string> = {
  acid: 'border-t-acid',
  coral: 'border-t-coral',
  teal: 'border-t-teal',
  blue: 'border-t-blue',
  lime: 'border-t-lime',
  sky: 'border-t-sky',
  violet: 'border-t-violet',
  amber: 'border-t-amber',
  danger: 'border-t-danger',
};

/** 第 n 週（1 起算）在甘特圖軌道上的左緣與寬度（百分比） */
export function weekSpan(start: number, end: number, weeks: number) {
  return {
    left: `${((start - 1) / weeks) * 100}%`,
    width: `${((end - start + 1) / weeks) * 100}%`,
  };
}

/**
 * 圓環圖的每一段：長度與起點（沿著圓周的距離）。
 * values 是各段的數值，circumference 是圓周長。
 */
export function ringSegments(values: readonly number[], circumference: number) {
  const total = values.reduce((sum, value) => sum + value, 0);
  return values.map((value, index) => ({
    length: (value / total) * circumference,
    start:
      (values.slice(0, index).reduce((sum, v) => sum + v, 0) / total) *
      circumference,
  }));
}
