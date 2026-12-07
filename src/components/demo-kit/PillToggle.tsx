import type { ReactNode } from 'react';
import { pillClass, type PillSize } from './pill';
import { solidFrame, thinFrame } from './tones';

/**
 * PillGroup：一排膠囊，只能選一個（例如切換「三種做法」「兩個平台」）。
 * SegmentedSwitch：同樣的功能，但選項裝在一條凹下去的軌道裡，像 App 的分段控制。
 *
 * 何時用：
 * - PillGroup：選項是「內容」（三個情境、四個步驟），每顆都要很顯眼
 * - SegmentedSwitch：選項是「檢視方式」（提示詞／規格、前／後），2–4 個短詞
 * 何時不要用：
 * - 可以複選 → 自己用 pillClass 做，aria-pressed 各自獨立
 * - 選項超過 6 個 → 改成清單或卡片
 *
 * 兩個都是受控元件：value 由你保管，onChange 拿到新的 id。
 * aria-label 必填，螢幕閱讀器會念「這一組在切換什麼」。
 */

export interface PillOption<T extends string> {
  id: T;
  label: ReactNode;
  /** 膠囊裡小一號的補充字（例如數量、英文名） */
  note?: ReactNode;
}

export interface PillGroupProps<T extends string> {
  options: readonly PillOption<T>[];
  value: T;
  onChange: (id: T) => void;
  /** 這一組在切換什麼（念給螢幕閱讀器聽） */
  label: string;
  size?: PillSize;
  className?: string;
}

export function PillGroup<T extends string>({
  options,
  value,
  onChange,
  label,
  size = 'md',
  className = '',
}: PillGroupProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`flex shrink-0 flex-wrap items-center gap-2.5 ${className}`}
    >
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={option.id === value}
          onClick={() => onChange(option.id)}
          className={pillClass(option.id === value, size)}
        >
          {option.label}
          {option.note && (
            <span
              className={`font-normal ${size === 'sm' ? 'text-[16px]' : 'text-[17px]'}`}
            >
              {option.note}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

const segmentSize: Record<PillSize, string> = {
  lg: 'h-12 px-6 text-[22px]',
  md: 'h-10 px-5 text-[20px]',
  sm: 'h-8 px-4 text-[17px]',
};

export function SegmentedSwitch<T extends string>({
  options,
  value,
  onChange,
  label,
  size = 'md',
  className = '',
}: PillGroupProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`inline-flex shrink-0 items-center gap-1 rounded-full bg-ink-soft p-1 ${thinFrame} border-line ${className}`}
    >
      {options.map((option) => {
        const active = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.id)}
            className={`inline-flex items-center gap-1.5 rounded-full font-semibold whitespace-nowrap transition-colors duration-150 ${
              segmentSize[size]
            } ${
              active
                ? `bg-acid text-on-accent ${solidFrame} border-line`
                : 'border-0 text-paper hover:bg-panel'
            }`}
          >
            {option.label}
            {option.note && (
              <span
              className={`font-normal ${size === 'sm' ? 'text-[16px]' : 'text-[17px]'}`}
            >
              {option.note}
            </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
