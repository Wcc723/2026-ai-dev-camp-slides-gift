import type { ReactNode } from 'react';

/**
 * TermLine：終端機裡的一行。放在 `<AppWindow variant="terminal">` 裡面。
 *
 * kind：
 * - cmd：你打的指令，前面自動加主題色的「$ 」（只是顯示，複製時不要把 $ 算進去）
 * - out：一般輸出
 * - ok：成功（前面 ✓，綠／ok 色）
 * - err：錯誤（前面 ✕，error 色）
 * - dim：次要的輸出、註解（code-comment 色）
 *
 * 何時用：示範 CLI 工具、Agent 在終端機裡跑了什麼、測試結果。
 * 何時不要用：要讀懂的程式碼 → CodeBlock（有語法色、行號、高亮列）。
 *
 * 要逐字打出指令，搭配 useTyping：
 *   const { shown, done } = useTyping('npm test', 60);
 *   <TermLine kind="cmd" caret={!done}>{shown}</TermLine>
 *
 * 所有顏色都驗過壓在 code-bg 上 ≥ 4.5:1（五套主題）。
 */

export type TermKind = 'cmd' | 'out' | 'ok' | 'err' | 'dim';

const kindClass: Record<TermKind, string> = {
  cmd: 'text-code-text font-semibold',
  out: 'text-code-text',
  ok: 'text-ok',
  err: 'text-error',
  dim: 'text-code-comment',
};

const prefix: Partial<Record<TermKind, string>> = {
  ok: '✓ ',
  err: '✕ ',
};

export function TermLine({
  kind = 'out',
  children,
  caret = false,
  prompt = '$',
  className = '',
}: {
  kind?: TermKind;
  children?: ReactNode;
  /** 行尾一個閃爍的游標（打字中、等輸入） */
  caret?: boolean;
  /** cmd 前面的提示字元，預設 $ */
  prompt?: string;
  className?: string;
}) {
  return (
    <p
      className={`min-h-[1lh] break-words whitespace-pre-wrap ${kindClass[kind]} ${className}`}
    >
      {kind === 'cmd' && (
        <span className="text-acid select-none" aria-hidden>
          {prompt}{' '}
        </span>
      )}
      {prefix[kind] && <span aria-hidden>{prefix[kind]}</span>}
      {children}
      {caret && (
        <span
          className="caret-blink ml-0.5 inline-block h-[1.05em] w-[0.55em] translate-y-[0.16em] bg-acid"
          aria-hidden
        />
      )}
    </p>
  );
}
