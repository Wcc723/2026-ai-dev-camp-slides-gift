# 互動式簡報版型｜AI 開發進化營

🎁 **送給 AI 開發進化營學員的小禮物**：一套拿了就能用的互動簡報版型。期末報告、技術分享、學習心得，挑一套主題、跟 Claude Code 聊幾句，就能做出一份可以上台的簡報。

固定 1920×1080 的 16:9 舞台、五套主題、九種版型，內容以可以操作的互動範例為主，支援鍵盤翻頁、簡報筆、全螢幕、黑幕，網址會記住目前頁數。

- **五套主題**：進化（預設）、專業、輕鬆、開發者（深色）、紙本，每一套都有一份範本簡報可以直接複製
- **互動元件範例集**：對話模擬、終端機、提示詞卡、流程動畫、測驗、前後對照……每一頁一個可以複製的互動元件
- **跟 Claude Code 一起做**：在 Claude Code 裡說「我想做一份簡報」，`deck-guide` 會從訪談、選主題、定大綱一路帶你做到上台
- 頁首頁尾滿版貼齊視窗、跟著視窗等比縮放，16:9 的視窗看起來就是一張等比縮放的 1920×1080；投影、直播、錄影看到的排版完全一樣

---

## ⛔ 先讀這個：本儲存庫不發佈簡報

**這裡只有產生器的原始碼，不是任何一份簡報的發佈位置。**

> **這一節只適用於原始儲存庫 `hexschool/2026_course_presentation_builder`。**
> 只要你已經把 `origin` 換成自己的位置，下面的限制全部不適用：
> 上傳、更新、部署、要怎麼改都是自由的，防呆腳本也會自動放行，不需要移除它。
>
> ```bash
> git remote get-url origin   # 確認自己在哪
> ```

### 不要把 GitHub Pages 開在這個儲存庫

Pages 開在這裡，「產生器」與「產出的簡報」會綁在同一個網址上，之後每一份新簡報都會互相覆蓋。

`pnpm deploy:pages` 有防呆會直接中止。**不要繞過它**，部署相關的決定請先聯絡**卡斯伯（@wcc723）**。

### 要做自己的簡報？請重建一份儲存庫

不要直接 commit 或 push 到這個 repo。把這份專案複製成自己的儲存庫再開發：

```bash
# 1. 取得一份乾淨的副本
git clone https://github.com/Wcc723/2026-ai-dev-camp-slides-gift.git my-course-slides
cd my-course-slides

# 2. 重建 git 歷史，換成自己的 remote
rm -rf .git
git init && git add -A && git commit -m "init: 從簡報產生器起始"
git remote add origin git@github.com:<你的帳號>/my-course-slides.git
git push -u origin main
```

用 `rm -rf .git` 重建而不是 fork：歷史乾淨、不會誤推回來，而且發佈用的儲存庫本來就跟產生器的開發歷史無關。

### 在你自己的儲存庫部署

`VITE_BASE` 要設成該儲存庫的名稱（前後斜線都要有），然後在 Settings → Pages 開啟：

```bash
VITE_BASE=/my-course-slides/ pnpm deploy:pages
```

用自訂網域或部署到網站根目錄就不用設，預設是 `/`。

| | 本儲存庫（產生器） | 你自己開的儲存庫 |
| --- | --- | --- |
| 放什麼 | 版型系統、主題、參考範本 | 實際要發表的簡報 |
| GitHub Pages | 不開 | 開在這裡 |
| `VITE_BASE` | 不用設 | 設成 repo 名稱 |

---

## 快速開始

```bash
pnpm install
pnpm dev
```

1. 打開終端機印出的網址（Vite 預設是 <http://localhost:5173/>）。
2. 首頁的「五套主題」挑一張卡，點下去就是那套主題的範本簡報（範本簡報都放在主題卡上，首頁不另外列一次）。任何一份簡報都可以從左上角的課程選單「切換主題（預覽）」換一套看看。
3. 開始做自己的簡報，兩種方式擇一：
   - **在 Claude Code 說「我想做一份簡報」**。`deck-guide` 會先問你場合、聽眾、長度與想讓台下記得的一句話，推薦主題、跟你確認大綱，再建立簡報、一頁一頁填內容、驗證、排練。
   - **自己用指令建立**：

     ```bash
     pnpm new-deck --list   # 列出可以複製的範本
     pnpm new-deck --from evolve --name 我的工作流 --route my-workflow --title "我的 AI 開發工作流"
     ```

     簡報會建在 `src/decks/我的工作流/`，網址是 `#/decks/my-workflow`，首頁最上面的「我的簡報」也會多一張卡。
     加上 `--dry-run` 可以先看它會做什麼；`--theme dev` 可以換成別套主題。

建好之後從 `slides.ts` 開始改，`index.tsx` 不用動。**畫面上的字只在兩個地方**：

- `slides.ts`：簡報名稱、每一頁的頁名與導言、一般版型頁（條列、表格、程式碼）的內容。開頭的註解寫了哪些字在哪裡、哪幾頁可以刪。
- 範本的資料檔：進化 `demo-data.ts`、專業 `proposal-data.ts`、輕鬆 `content.ts`、開發者 `talk-data.ts`、紙本 `book.ts`。互動頁與圖解上的每一個字（連按鈕、單位、圖例）都在這裡，照頁分段，每一段上面寫了最多放幾項、每項幾個字。

`demos.tsx`、`diagrams.tsx` 只管怎麼畫，換題材不用動。刪掉一頁時，`slides.ts` 裡那一頁 import 的元件名稱也要一起刪，不然型別檢查與 lint 會失敗（每份範本的開頭都列了每一頁要刪哪些）。

## 五套主題

| 主題 | id | 長相 | 適合 | 範本簡報 |
| --- | --- | --- | --- | --- |
| 進化（預設） | `evolve` | 冷白底、深靛字、電光靛紫，淡方格底紋與漸層細線 | 課程教學、工具介紹、成果發表 | `#/themes/evolve`〈我的 AI 開發工作流〉 |
| 專業 | `pro` | 白底、海軍藍與金色細條，襯線標題、最小圓角 | 專題提案、期末報告、對外簡報 | `#/themes/pro`〈專題提案：AI 客服知識庫〉 |
| 輕鬆 | `casual` | 奶油點陣紙、粗描邊、硬邊陰影，葡萄紫 × 陽光黃、圓體字 | 學習心得、讀書會、社群分享 | `#/themes/casual`〈30 天 AI 學習心得〉 |
| 開發者 | `dev` | 深色編輯器、終端機綠、等寬標題與 GitHub Dark 語法色 | 技術分享、Lightning Talk、程式碼導覽 | `#/themes/dev`〈Lightning Talk：用 Claude Code 寫一個 CLI〉 |
| 紙本 | `paper` | 淨白米紙面、墨色文字、印刷油墨強調色，沒有陰影 | 讀書會、知識整理、長篇講解 | `#/themes/paper`〈讀書會導讀：寫給工程師的提示工程〉 |

- **正式換主題**：改簡報 `slides.ts` 裡的 `export const slideTheme: ThemeId = 'pro';` 這一行。
- **臨時預覽**：網址加 `?theme=dev`，或課程選單 →「切換主題（預覽）」。翻頁時會保留，不會改到程式碼。
- 想要自己的配色：照 `src/themes/index.ts` 開頭的步驟新增第六套主題，改完跑 `pnpm check:themes`。不要在元件裡寫色碼。

另外兩份參考範本：

| 網址 | 內容 |
| --- | --- |
| `#/showcase/layouts` | 〈簡報版型示範〉11 頁：九種版型各一頁、五套主題、即時讀值的色票 |
| `#/showcase/patterns` | 〈互動元件範例集〉30 頁：零件盒，以及對話與 Agent、提示詞與檢查、流程與動畫、測驗與比較四組互動元件 |

## 指令

| 指令 | 用途 |
| --- | --- |
| `pnpm dev` | 開發伺服器（內部模式，看不到浮水印） |
| `pnpm dev:public` | 開發伺服器（對外模式，會顯示六角學院浮水印） |
| `pnpm new-deck` | 從主題範本建立一份新簡報，並自動加路由與首頁卡片（`--list`、`--dry-run`、`--help`） |
| `pnpm check:themes` | 檢查五套主題的 token 是否齊全、關鍵配色的對比是否達標（可以只給一套：`pnpm check:themes dev`） |
| `pnpm lint` | ESLint |
| `pnpm build` | TypeScript 編譯 + Vite 建置（對外模式） |
| `pnpm preview` | 預覽建置產物 |
| `pnpm deploy:pages` | 建置並發佈到 GitHub Pages（原始儲存庫會被防呆擋下，見上方政策） |

浮水印只在對外模式渲染，所以 `pnpm dev` 永遠看不到它，這是設計，不是壞掉。它在內容區的右上角；要確認有沒有壓到內容，用 `pnpm dev:public`。

## 技術

React 19 · Vite 7 · TypeScript · Tailwind CSS v4 · React Router 7 · prism-react-renderer

## 文件

| 檔案 | 內容 |
| --- | --- |
| [docs/readme-presentation.md](docs/readme-presentation.md) | 撰寫指南：專案結構、型別、主題與配色、SVG 素材、舞台尺寸、新增簡報 |
| [docs/demo-kit.md](docs/demo-kit.md) | 互動頁的共用零件（`src/components/demo-kit`）：用途、主要 props、範例 |
| [CLAUDE.md](CLAUDE.md) | 專案慣例摘要（給 Claude Code 讀的） |
| `.claude/skills/deck-guide/` | 陪你從零做一份簡報：訪談、選主題、定大綱、建立、填內容、驗證、排練與發表 |
| `.claude/skills/interactive-slide-deck/` | 版型規格、尺寸預算、視覺硬規則、生圖流程、溢出與對比稽核腳本 |

`.agents/skills/` 是指向同兩份 skill 的連結，給其他代理工具讀。

## 鍵盤操作

| 按鍵 | 動作 |
| --- | --- |
| `→` `↓` `Space` `PageDown` | 下一步 |
| `←` `↑` `PageUp` | 上一步 |
| `Home` / `End` | 第一步 / 最後一步 |
| `F` | 全螢幕 |
| `B` | 黑幕（任意鍵離開） |
| `H` | 隱藏頁首頁尾（內容佔滿整個舞台，右下角改顯示頁碼） |
| `Esc` | 關閉課程選單 |

- 簡報筆送出的就是 `PageUp` / `PageDown`。
- 左上角的課程選單：「課程首頁」下面就是「本份簡報目錄」（列出每一頁，點了直接跳過去），再來是「切換主題（預覽）」與所有簡報。選單開著時，按翻頁鍵（包括簡報筆）第一下只會關掉選單，不會翻頁。
- 目前步驟記在網址 `?s=3`，可以直接跳頁或分享單頁連結；`?theme=dev` 可以臨時換主題。
- 頁尾的進度條每一段都可以點擊跳頁。
- 游標在範例的輸入框裡時，方向鍵與空白鍵交給範例，不會翻頁。
