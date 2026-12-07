import type { PrismTheme } from 'prism-react-renderer';

/**
 * 第 5 頁「規格 ↔ 程式」、第 7 頁「程式碼導覽」、第 8 頁右下角要自己畫程式碼
 * （高亮列會跟著點選換、要 24px 大字），所以抄一份語法色。
 * 跟 src/components/codeTheme.ts 一樣：每個顏色都是 var(--color-code-*)，換主題自動跟著換。
 * （刻意抄一份而不是 import：範本只從 demo-kit 拿共用零件，複製出去的簡報才不會牽連別的檔案。）
 */
export const codeTheme: PrismTheme = {
  plain: {
    color: 'var(--color-code-text)',
    backgroundColor: 'transparent',
  },
  styles: [
    {
      types: ['comment', 'prolog', 'cdata', 'doctype'],
      style: { color: 'var(--color-code-comment)', fontStyle: 'italic' },
    },
    {
      types: ['punctuation', 'operator'],
      style: { color: 'var(--color-code-punct)' },
    },
    {
      types: ['tag', 'keyword', 'deleted', 'important'],
      style: { color: 'var(--color-code-keyword)' },
    },
    {
      types: ['string', 'attr-value', 'char', 'inserted', 'regex', 'template-string'],
      style: { color: 'var(--color-code-string)' },
    },
    {
      types: ['function', 'function-variable'],
      style: { color: 'var(--color-code-function)' },
    },
    {
      types: ['number', 'boolean', 'constant', 'symbol'],
      style: { color: 'var(--color-code-number)' },
    },
    {
      types: ['attr-name', 'property', 'variable'],
      style: { color: 'var(--color-code-attr)' },
    },
    {
      types: ['class-name', 'maybe-class-name'],
      style: { color: 'var(--color-code-class)' },
    },
    {
      types: ['selector', 'builtin', 'atrule'],
      style: { color: 'var(--color-code-selector)' },
    },
  ],
};
