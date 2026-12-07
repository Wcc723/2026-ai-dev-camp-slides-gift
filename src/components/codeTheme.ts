import type { PrismTheme } from 'prism-react-renderer';

/**
 * 語法高亮主題：每一個顏色都是 `var(--color-code-*)`。
 *
 * prism-react-renderer 產生的是 inline style（`style="color: …"`），而 inline style
 * 一樣讀得到 CSS 變數，所以語法色會跟著 `[data-theme]` 換，五套主題共用這一份，
 * 實際色值寫在 `src/styles/themes/<id>.css` 的 `--color-code-*`。
 *
 * 每一套主題的語法色都驗過：對程式碼井（code-bg）與高亮列（code-hl）都 ≥ 4.5:1
 * （`node scripts/check-themes.mjs`）。
 */
export const codeTheme: PrismTheme = {
  plain: {
    color: 'var(--color-code-text)',
    backgroundColor: 'transparent', // 實際落在 bg-code-bg 的程式碼井上
  },
  styles: [
    // 註解是教學時最常唸的內容，不要壓太淡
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
      types: ['string', 'attr-value', 'char', 'inserted', 'regex'],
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
      types: ['selector', 'builtin', 'atrule', 'macro', 'directive', 'annotation', 'attribute'],
      style: { color: 'var(--color-code-selector)' },
    },
    // Markdown（CLAUDE.md、README 這類檔案）：沿用上面的語法色，不另外加顏色
    {
      types: ['title'],
      style: { color: 'var(--color-code-keyword)', fontWeight: 'bold' },
    },
    { types: ['bold'], style: { fontWeight: 'bold' } },
    { types: ['italic'], style: { fontStyle: 'italic' } },
    {
      types: ['url', 'code-snippet', 'code'],
      style: { color: 'var(--color-code-string)' },
    },
    {
      types: ['list', 'hr', 'blockquote'],
      style: { color: 'var(--color-code-punct)' },
    },
  ],
};
