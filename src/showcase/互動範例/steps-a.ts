import type { Step } from '../../types/slide';
import {
  AgentRunSimulator,
  ChatPlayground,
  ComposerWalkthrough,
  PermissionFlow,
  StepScreenPlayer,
} from './demos-a';

/**
 * 第 A 組互動元件的頁面：對話與 Agent 模擬。
 * 導言的格式是「元件名（檔名）：什麼時候用」，目錄頁從冒號前面取元件名，括號裡的檔名讓學員知道要複製哪個檔。
 */
export const groupASteps: Step[] = [
  {
    id: 'a-cover',
    title: 'A 組：對話與 Agent',
    body: {
      kind: 'title',
      kicker: 'A 組',
      heading: '對話與 Agent 模擬',
      lead: 'AI 怎麼回話、Agent 怎麼讀檔跑指令、改檔前怎麼停下來問你，都在這一組。',
      assetId: 'chat-mode',
    },
  },
  {
    id: 'a-chat-playground',
    title: '對話模擬',
    description:
      'ChatPlayground（a-chat-playground.tsx）：想示範「問 AI 一句、它怎麼回」時，用它換題目、看回覆一段一段串流出來。',
    body: { kind: 'demo', render: ChatPlayground, bare: true },
  },
  {
    id: 'a-composer-walkthrough',
    title: '@ 檔案與 / 指令',
    description:
      'ComposerWalkthrough（a-composer-walkthrough.tsx）：教學員在輸入框用 @ 指定檔案、用 / 叫出指令時，用它一步一步演出來。',
    body: { kind: 'demo', render: ComposerWalkthrough, bare: true },
  },
  {
    id: 'a-agent-run',
    title: 'Agent 卡在哪一站',
    description:
      'AgentRunSimulator（a-agent-run.tsx）：想說明「Agent 少了一個權限，就得一直停下來等你」時，讓它沿著站點跑一遍。',
    body: { kind: 'demo', render: AgentRunSimulator, bare: true },
  },
  {
    id: 'a-permission-flow',
    title: '改檔前先問你',
    description:
      'PermissionFlow（a-permission-flow.tsx）：想讓學員看見 Agent 讀了哪些檔、改檔前怎麼停下來問你，就從選資料夾演到允許。',
    body: { kind: 'demo', render: PermissionFlow, bare: true },
  },
  {
    id: 'a-step-player',
    title: '一步一步帶操作',
    description:
      'StepScreenPlayer（a-step-player.tsx）：要帶學員照順序操作（安裝、第一次啟動）時，左邊步驟、右邊畫面，一格一格走。',
    body: { kind: 'demo', render: StepScreenPlayer, bare: true },
  },
];
