/**
 * 零件盒兩頁展示的 demo-kit 零件名稱。
 *
 * 兩個地方讀同一份：零件盒頁面最上面的 import 列（kit-demos.tsx，可以一鍵複製），
 * 以及目錄頁「零件盒」那一欄每一項下面的小字（gallery-index.tsx）。
 * 零件盒多展示一個零件時，記得也加進這裡，學員複製的 import 才不會少。
 */

/** 第 3 頁「狀態與按鈕」：照卡片由左到右、由上到下 */
export const KIT_STATUS_NAMES = [
  'StatusMark',
  'Verdict',
  'PillGroup',
  'SegmentedSwitch',
  'Badge',
  'Tag',
  'CopyButton',
  'FileChip',
] as const;

/** 第 4 頁「畫面零件」：照欄由左到右 */
export const KIT_SCREEN_NAMES = [
  'AppWindow',
  'UserBubble',
  'AiBubble',
  'AskCard',
  'TermLine',
  'FileTile',
  'CorePromptCard',
  'PromptCard',
  'KeyResults',
] as const;

/** 目錄頁用：零件盒每一頁（step id）展示了哪些零件 */
export const KIT_NAMES_BY_STEP: Record<string, readonly string[]> = {
  'kit-status': KIT_STATUS_NAMES,
  'kit-screen': KIT_SCREEN_NAMES,
};

/** 自己的簡報在 src/<週>/<簡報>/，從那裡 import demo-kit 的路徑 */
export const KIT_PATH = '../../components/demo-kit';

/** 一行可以直接貼進 demos.tsx 的 import */
export function kitImport(names: readonly string[]) {
  return `import { ${names.join(', ')} } from '${KIT_PATH}';`;
}
