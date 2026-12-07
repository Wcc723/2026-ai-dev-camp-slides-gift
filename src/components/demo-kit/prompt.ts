import type { Tone } from './tones';

/**
 * 提示詞的資料型別與「複製出去的原文」怎麼排。PromptCard 一族共用。
 *
 * 三個核心（課程裡一直用的寫法）：目標（要做什麼）、上下文（AI 可以參考什麼）、成果（做完長什麼樣）。
 * 每個核心有固定的角色色：目標 blue、上下文 amber、成果 violet。整份簡報都用同一組，學員一看就認得。
 */

export type Core = 'goal' | 'context' | 'result';

export const CORE_ORDER: readonly Core[] = ['goal', 'context', 'result'];

export const coreLook: Record<Core, { name: string; tone: Tone }> = {
  goal: { name: '目標', tone: 'blue' },
  context: { name: '上下文', tone: 'amber' },
  result: { name: '成果', tone: 'violet' },
};

/** 照三個核心寫的提示詞。每一段可以是一句，或好幾行（陣列） */
export interface CorePrompt {
  goal: string | readonly string[];
  context: string | readonly string[];
  result: string | readonly string[];
}

/** 一段行內提示詞：一般文字，或 [核心, 文字]（PromptParts 會把後者標上顏色） */
export type PromptPart = string | readonly [Core, string];

/** 核心的名稱可以換（例如成果改叫「驗收」） */
export type CoreNames = Partial<Record<Core, string>>;

export function toLines(part: string | readonly string[]): readonly string[] {
  return typeof part === 'string' ? [part] : part;
}

/**
 * 複製出去的原文。
 * - CorePrompt：一句的接在冒號後面，好幾行的每行前面一個「・」
 *     目標：幫登入頁加上表單驗證
 *     上下文：
 *     ・用 React Hook Form
 *     ・錯誤訊息用繁體中文
 * - PromptPart[]：把每一段的文字照順序接起來（標色不影響原文）
 */
export function promptText(
  input: CorePrompt | readonly PromptPart[],
  names: CoreNames = {},
): string {
  if (isParts(input)) {
    return input
      .map((part) => (typeof part === 'string' ? part : part[1]))
      .join('');
  }
  return CORE_ORDER.map((core) => {
    const name = names[core] ?? coreLook[core].name;
    const lines = toLines(input[core]);
    return lines.length === 1
      ? `${name}：${lines[0]}`
      : `${name}：\n${lines.map((line) => `・${line}`).join('\n')}`;
  }).join('\n');
}

function isParts(
  input: CorePrompt | readonly PromptPart[],
): input is readonly PromptPart[] {
  return Array.isArray(input);
}
