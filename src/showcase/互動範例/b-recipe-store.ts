import { useSyncExternalStore } from 'react';

/**
 * PromptRecipeCard 的「你用哪一種 AI 工具」：整份簡報共用一個狀態。
 *
 * 為什麼不用 useState：同一份簡報裡常常有好幾頁照著貼的提示詞，學員在第一頁切成「網頁聊天」，
 * 翻到下一頁應該還是網頁聊天，不用每一頁再切一次。所以狀態放在模組層級，
 * 用 useSyncExternalStore 讓每一頁都讀同一個值。重新整理頁面會回到預設（不存 localStorage）。
 *
 * 複製 PromptRecipeCard 時這個檔案要一起帶走（它是 .ts：react-refresh 規定 .tsx 只匯出元件）。
 * 想換工具清單，改 RECIPE_TOOLS 與 RecipeTool 這兩處。
 */

export type RecipeTool = 'cli' | 'ide' | 'web';

/** 切換鈕上的字，順序就是畫面上的順序 */
export const RECIPE_TOOLS: readonly { id: RecipeTool; label: string }[] = [
  { id: 'cli', label: '終端機 CLI' },
  { id: 'ide', label: '編輯器外掛' },
  { id: 'web', label: '網頁聊天' },
];

let current: RecipeTool = 'cli';
const listeners = new Set<() => void>();

export function setRecipeTool(next: RecipeTool) {
  if (next === current) return;
  current = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = () => current;

/** 目前選的工具；任何一頁切換，所有用到它的頁面一起換 */
export function useRecipeTool(): RecipeTool {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
