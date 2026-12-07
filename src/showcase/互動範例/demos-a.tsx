/*
 * A 組「對話與 Agent 模擬」的元件總表。
 *
 * 每一個元件都是一個獨立的檔案（a-*.tsx），只 import React 與 src/components 底下的共用零件：
 * 要用哪一個，就把那一個檔案整個複製到自己簡報的資料夾，改檔案最上面的資料常數就好。
 * 不要從這個資料夾 import：範例集之後可能被刪掉，自己的簡報會跟著壞。
 */
export { ChatPlayground } from './a-chat-playground';
export { ComposerWalkthrough } from './a-composer-walkthrough';
export { AgentRunSimulator } from './a-agent-run';
export { PermissionFlow } from './a-permission-flow';
export { StepScreenPlayer } from './a-step-player';
