/**
 * demo-kit：互動投影片的共用零件盒。
 *
 *   import { Badge, StatusMark, AppWindow, TermLine } from '../../components/demo-kit';
 *
 * 全部零件只用主題 token（換主題自動換長相），沒有任何圖片，五套主題都驗過對比。
 * 實際長相看〈互動元件範例集〉的「零件盒」兩頁（#/showcase/patterns?s=3、?s=4）。
 * 零件內建的通用字（複製、重播、思考中、狀態字…）都有預設值，要換說法就給 prop，
 * 對照表在 docs/demo-kit.md 的「零件內建的字」。
 *
 * ── 一句話索引 ────────────────────────────────────────────
 * 狀態與按鈕
 *   Badge            圓形小貼紙：號碼、✓、✕
 *   StatusMark       四種狀態圓章（✓ 符合 ✕ 不符合 ？ 待確認 △ 部分），可以帶字、可以蓋章彈出
 *   Verdict          狀態圓章 + 一句結論的膠囊
 *   pillClass        散裝膠囊按鈕的 class（一兩顆、不成組）
 *   PillGroup        一排互斥的膠囊選項
 *   SegmentedSwitch  裝在軌道裡的分段切換（2–4 個短選項）
 *   CopyButton       一鍵複製畫面上的那段字
 *   Tag              一個詞的小膠囊（實心或淡色）
 *   SectionLabel     區塊上方的小標
 *   KeepNames        把檔名、指令包成不斷行的字（中英混排不會被拆開）
 *   TailText         標點後面的地方才換行，不留單一個字在最後一行（窄框給 limit={16}）
 * 畫面
 *   AppWindow        假視窗：window / browser（網址列）/ terminal（程式碼井底色）
 *   WindowDots       標題列的三顆圓點
 *   TermLine         終端機的一行：cmd（自動加 $）/ out / ok / err / dim
 *   UserBubble       你說的話（右、實心 acid）
 *   AiBubble         AI 的回答（左、帶頭像，可以顯示「思考中」）
 *   AiAvatar         AI 頭像（SVG 小機器人或「AI」字樣）
 *   MiniBubble       小螢幕裡的一句話（17px）
 *   TypingDots       「思考中…」三個跳動的點
 *   AskCard          Agent 停下來問你：允許／先不要
 *   PromptCard       一則照原文的提示詞，保留換行、可複製、可以替某幾行做記號（底色 + 底線）
 *   CorePromptCard   照「目標／上下文／成果」三段寫的提示詞
 *   PromptParts      一段話裡把三個核心各自標色 + 圖例
 *   KeyResults       「關鍵成果」打勾清單
 *   SourceTag        行內的「出處」小膠囊
 * 文件與檔案
 *   FakeLines        假文字線條（裝飾）
 *   Marked           螢光筆
 *   FileChip         檔名 + 彩色副檔名方塊
 *   FileTile         檔案總管的檔案圖示（讀取中／新增／已修改；長檔名給 width）
 *   TreeRow          資料夾樹的一列（. 開頭不想標點就給 plainName）
 *   TreeChildren     資料夾樹的子層（L 形連線）
 *   DotName          .env 這種開頭有點的名字
 *   FolderGlyph      資料夾圖示
 *   MiniDoc / MiniTable / MiniDiff  沿著流程移動的小圖示
 * 動畫
 *   useStepper       分格自動播放（frame、go、replay、playFrom、run）
 *   useFramePlayer   預設停在終點、按了才播一段
 *   useTyping        打字機
 *   useEntered       掛上去兩幀後才變 true（讓 transition 有起點）
 *   useBeat          同一格裡照時間一步一步走
 *   poseStyle / fadeStyle  位置、淡入淡出換算成 style
 *   prefersReducedMotion   系統是否要求減少動態效果
 *   SceneFrame       概念動畫的整個框（階段列 + 固定座標畫布 + 字幕）
 *   PhaseBar         階段膠囊 1 → 2 → 3 + 重播
 *   ReplayButton     ↻ 重播
 *   Mover / EnterMover / Place / Stamp  畫布上的東西：會移動的、進場就動的、不動的、蓋章
 *   ArrowLayer       疊在畫布上的一層 SVG 箭頭
 *   ArrowLabel       箭頭旁的小膠囊
 *   straight / bezier / leader / elbow / sCurve / midpoint  箭頭路徑產生器
 *   Cursor           假滑鼠游標
 *   TargetRing       把要點的按鈕框起來 + 游標 + 「點這裡」
 * 其他
 *   useJumpTo        跳到同一份簡報的第幾頁（保留 ?theme=；頁序一變就會跳錯，新寫的用 useJumpToStep）
 *   useJumpToStep    跳到某一頁（寫 step 的 id，刪頁、調頁序之後還是對的）
 *   usePageOf        某一頁（step 的 id）現在是第幾頁，被刪掉了回傳 0
 *   writeClipboard   寫進剪貼簿（有退路）
 *   solidBg / toneText / tintBg / toneBorder / toneEdge / toneVar  依 tone 查 class
 *   thinFrame / solidFrame  小東西的描邊寬度（跟著主題變）
 *   statusLook / coreLook / extTone / fileStateLook  狀態、核心、副檔名的長相表
 */

// 色調與描邊
export {
  TONES,
  solidBg,
  toneText,
  tintBg,
  toneBorder,
  toneEdge,
  toneVar,
  thinFrame,
  solidFrame,
  type Tone,
} from './tones';

// 狀態與按鈕
export { Badge, type BadgeProps, type BadgeTone } from './Badge';
export { statusLook, type StatusKind, type StatusLook } from './status';
export {
  StatusMark,
  Verdict,
  type StatusMarkProps,
  type VerdictProps,
} from './StatusMark';
export { pillClass, type PillSize } from './pill';
export {
  PillGroup,
  SegmentedSwitch,
  type PillOption,
  type PillGroupProps,
} from './PillToggle';
export { CopyButton, type CopyLabels } from './CopyButton';
export { writeClipboard } from './clipboard';
export { SectionLabel, Tag, KeepNames, TailText, type TagTone } from './labels';

// 畫面
export { AppWindow, WindowDots, type AppWindowVariant } from './AppWindow';
export { TermLine, type TermKind } from './Terminal';
export {
  AiAvatar,
  UserBubble,
  AiBubble,
  MiniBubble,
  TypingDots,
  AskCard,
  type AskChoice,
} from './Chat';
export {
  PromptCard,
  CorePromptCard,
  PromptParts,
  KeyResults,
  SourceTag,
  type CorePromptMarks,
  type KeyResult,
} from './PromptCard';
export {
  promptText,
  coreLook,
  CORE_ORDER,
  type Core,
  type CoreNames,
  type CorePrompt,
  type PromptPart,
} from './prompt';

// 文件與檔案
export {
  FakeLines,
  Marked,
  FileChip,
  FileTile,
  TreeRow,
  TreeChildren,
  DotName,
  FolderGlyph,
  MiniDoc,
  MiniTable,
  MiniDiff,
} from './doc';
export {
  extTone,
  extOf,
  toneOfExt,
  fileStateLook,
  type FileState,
} from './files';

// 動畫
export {
  prefersReducedMotion,
  useStepper,
  useEntered,
  useTyping,
  useFramePlayer,
  useBeat,
  poseStyle,
  fadeStyle,
  MOVE_EASE,
  SPRING_EASE,
  type Stepper,
  type Holds,
  type Pose,
  type Fade,
  type PoseOptions,
} from './motion';
export {
  Mover,
  Place,
  Stamp,
  EnterMover,
  PhaseBar,
  ReplayButton,
  SceneFrame,
  type Phase,
  type MoverProps,
} from './scene';
export {
  ArrowLayer,
  ArrowLabel,
  type ArrowSpec,
  type ArrowTone,
  type SvgLabel,
} from './arrows';
export {
  straight,
  bezier,
  leader,
  elbow,
  sCurve,
  midpoint,
  type Pt,
} from './paths';
export { Cursor, TargetRing } from './Cursor';

// 導覽
export { DeckStepsContext, useJumpTo, useJumpToStep, usePageOf } from './nav';
