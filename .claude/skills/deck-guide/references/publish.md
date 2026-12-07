# 排練與發表

## 操作

| 按鍵 | 動作 |
| --- | --- |
| `→` `↓` `Space` `PageDown` | 下一步（簡報筆的「下一頁」就是 PageDown） |
| `←` `↑` `PageUp` | 上一步 |
| `Home` / `End` | 第一步 / 最後一步 |
| `F` | 全螢幕 |
| `H` | 收起頁首頁尾，內容放大到整個畫面；右下角會留一個小小的頁碼（例如 `05 / 12`），講者還知道講到第幾頁 |
| `B` | 黑幕（按任何鍵或點一下畫面回來）；想讓台下看你而不是看螢幕時用 |
| 課程選單（頁首左邊的 ☰） | 「本份簡報目錄」點標題直接跳到那一頁；也能跳到別份簡報、臨時切換主題（「切換主題（預覽）」只改網址的 `?theme=`，不改程式碼）。`Esc` 關閉；選單開著時按翻頁鍵只會先關選單、不翻頁 |

- 目前在第幾步會記在網址（`?s=5`），可以直接貼某一頁的連結給別人，或重新整理也不會跳回第一頁。
- 頁首頁尾的高度與字級會跟著視窗大小等比縮放，投影機解析度不同也不用另外調。
- 游標在輸入框裡打字不會翻頁。demo 頁裡的按鈕請用滑鼠點：Space 與方向鍵是翻頁鍵，焦點停在按鈕上時按 Space 一樣會翻頁。

## 排練

1. 開全螢幕（`F`），從頭講一次並計時。每頁大約 1 分鐘，互動頁 2 分鐘。
2. 講超過 2 分鐘的頁：內容太多，刪字或拆頁。
3. 整份超時：先砍「有也不錯」的頁（通常是背景介紹的第二頁、細節表格），不要每頁都講快一點。
4. 互動頁先自己操作一次，決定**現場要點哪幾下**，寫在 `caption` 或記在講稿裡。
5. 會場沒有網路時：字體從 Google Fonts 載入，斷線會退回系統字體（版面不會壞，只是字形不同）。
   出發前先在同一台電腦開過一次，字體會被快取。
6. 投影前用 `?theme=` 試一下：投影機很暗或燈很亮時，深色的 `dev` 主題可能不夠清楚。

## 建立自己的儲存庫

部署會把 `dist/` 推到這個儲存庫的 `gh-pages` 分支，所以一定要有一個學員自己的 GitHub 儲存庫。先看 `git remote get-url origin`：

- **是 `hexschool/2026_course_presentation_builder`**：這是簡報產生器的原始儲存庫，不能發佈在這裡，也不要 commit 回去
  （見 `CLAUDE.md` 的儲存庫政策）。請學員重建成自己的儲存庫：

  ```bash
  rm -rf .git
  git init && git add -A && git commit -m "init: 從簡報產生器起始"
  git remote add origin <學員自己的 remote>
  git push -u origin main
  ```

  `rm -rf .git` 會刪掉整個 git 歷史，**一定要學員明確同意、而且確認目錄是對的**再執行，最好請學員自己跑。
  有 `gh` 的話，可以請學員用 `gh repo create <名稱> --public --source . --push` 一次建好 remote 並推上去。
- **不是 git 儲存庫**（`fatal: not a git repository`）**或沒有 origin**：部署前先建立。少了這一步，`deploy:pages` 的防呆會放行、
  build 也會跑完，最後才在推送時失敗，學員只會看到一段看不懂的 git 錯誤。

  ```bash
  git init                                  # 已經是 git 儲存庫就跳過
  git add -A && git commit -m "init: 我的簡報"
  gh repo create <名稱> --public --source . --push
  # 沒有 gh：先在 GitHub 網站建一個空的儲存庫，再
  # git remote add origin <網址> && git push -u origin main
  ```

  一樣每一步都先問過學員；`--public` 代表任何人都看得到原始碼，學員不想公開就改 `--private`
  （GitHub Pages 對私有儲存庫的支援依帳號方案而定）。
- **已經是學員自己的**：直接往下。

**第一次提交前，先把要提交的檔案列給學員看**（`git add -A` 之後跑 `git status --short`，或之前跑 `git add -A --dry-run`）。
逐項確認沒有不該公開的東西：素材原檔、還沒遮個資的截圖、匯出的對話紀錄、`.env` 多出來的變數。
三個 `.env` 檔是刻意提交的，只放 `VITE_DECK_MODE`；`VITE_*` 的值會被打包進網站，**前端專案不能放任何金鑰**。
本機私人設定寫在 `.env.local`（已被 `.gitignore` 排除）。

## 部署到 GitHub Pages

```bash
VITE_BASE=/<儲存庫名稱>/ pnpm deploy:pages
```

- `VITE_BASE` 是網站在網域底下的路徑，GitHub Pages 的專案網站是 `https://<帳號>.github.io/<儲存庫名稱>/`，
  所以要設成 `/<儲存庫名稱>/`（前後都有斜線）。用自訂網域或 `<帳號>.github.io` 這個儲存庫就設 `/`。
- `deploy:pages` 會先跑防呆（原始儲存庫會被擋下）、再 build、再把 `dist/` 推到 `gh-pages` 分支。
- 第一次部署後到 GitHub 儲存庫的 Settings → Pages，來源選「從分支部署」、分支選 `gh-pages`。幾分鐘後網址就會生效。
- 簡報網址是 `https://<帳號>.github.io/<儲存庫名稱>/#/decks/<route>`。
- 推送與部署是對外的動作，**每一次都先問過學員**。

部署前先看對外版長什麼樣：

```bash
pnpm build && pnpm preview
```

`pnpm dev` 是內部模式，看不到浮水印；`pnpm dev:public` 或 `pnpm preview` 才是部署出去的樣子。

## 字型與隱私

簡報從 Google Fonts 載入字型，觀眾打開網站時瀏覽器會連到 Google（會送出 IP 與瀏覽器資訊）。
大部分場合沒有問題；如果活動或單位要求不能連外部服務，告訴學員這一點，可以改成自行託管字型
（五套主題都有系統字型備援，拿掉 `src/themes/fonts.ts` 的載入也不會壞版，只是字形不同）。

## 浮水印

對外版每一頁的右上角有六角學院的標誌。要不要保留依課程的規定；
要關掉就把 `src/components/Watermark.tsx` 的 `SHOW_WATERMARK` 改成 `false`。
保留的話，記得用 `pnpm dev:public` 確認右上角沒有壓到內容。

## 只留自己的簡報（可選）

首頁預設還有版型示範、互動元件範例集與五份主題範本。想讓部署出去的網站只有自己的簡報：

1. 從 `src/data/courses.ts` 的 `publicCourses` 刪掉那幾筆
2. 從 `src/router.tsx` 刪掉對應的 `deck('/showcase/…', …)`、`deck('/themes/…', …)` 那幾行

兩個檔裡的 `/* deck-guide:routes */`、`/* deck-guide:courses … */` 註解要留著，`pnpm new-deck` 靠它們找位置。

路由是「用到才載入」的動態 import，刪掉那一行，那份簡報的程式碼就不會被打包。
**自己的簡報如果有 import `src/showcase/` 底下的東西**，之後只要有人刪掉 `src/showcase/` 的資料夾就會壞掉，
所以互動元件一律複製到自己的資料夾（`src/components/demo-kit` 是共用的，不受影響）。

首頁的「五套主題」卡片會連到該主題的範本；範本從 `publicCourses` 刪掉之後，卡片改連到版型示範（`#/showcase/layouts?theme=<主題>`）。
版型示範也刪掉的話，點卡片會回到首頁。

對外版首頁的「我的簡報」不顯示 deck-guide／`pnpm new-deck` 的副標與空狀態說明，還沒有簡報時整區不顯示。
首頁最上面那段介紹（「先挑一套主題…deck-guide 會一步一步帶你完成」）兩種模式都會顯示；
網站要給觀眾看的話，改 `src/pages/Home.tsx` 最上面的 `header`，或直接把簡報網址（`#/decks/<route>`）給台下。
