import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import './styles/index.css'
import { router } from './router'
import { loadThemeFonts } from './themes/fonts'

loadThemeFonts()

// 開發模式自動載入稽核腳本，瀏覽器主控台可以直接執行
// await __slideAuditThemes('#/decks/<route>', <總頁數>)。build 時這段整個不存在。
if (import.meta.env.DEV) {
  import('../.claude/skills/interactive-slide-deck/scripts/audit-slides.js?raw')
    .then(({ default: code }) => new Function(code)())
    .catch(() => {
      // 腳本被刪掉或改壞時不影響簡報本身；稽核改用貼上的方式
    })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
