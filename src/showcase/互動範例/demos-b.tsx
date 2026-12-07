/*
 * B 組「提示詞與 AI 產出檢查」的六個互動元件。
 *
 * 每個元件一個檔案，資料常數都在那個檔案最上面；要用哪一個，就把那個檔案整個複製到
 * 自己簡報的資料夾（或貼進自己的 demos.tsx），只改最上面的資料。共用零件從
 * src/components/demo-kit import，不要從這個資料夾 import。
 *
 *   PromptBuilder        b-prompt-builder.tsx     組一個好提示詞：目標、上下文、驗收
 *   PromptRecipeCard     b-prompt-recipe.tsx      照著貼的提示詞 + 預期成果（另需 b-recipe-store.ts）
 *   IssueSpotter         b-issue-spotter.tsx      看起來很完整的產出，把問題一個一個點出來
 *   OutputSpotlight      b-output-spotlight.tsx   一處一處指出成果的關鍵
 *   ClarifyingQuestions  b-clarifying.tsx         AI 先列出要你決定的事，答完才動手
 *   RepeatRunCompare     b-repeat-run.tsx         同一題問幾次：直接問 AI vs 讓 AI 寫程式算
 */
export { PromptBuilder } from './b-prompt-builder';
export { PromptRecipeCard } from './b-prompt-recipe';
export { IssueSpotter } from './b-issue-spotter';
export { OutputSpotlight } from './b-output-spotlight';
export { ClarifyingQuestions } from './b-clarifying';
export { RepeatRunCompare } from './b-repeat-run';
