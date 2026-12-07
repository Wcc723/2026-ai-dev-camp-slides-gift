import { Link, isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { DEFAULT_THEME, useDocumentTheme } from '../themes';

/**
 * 錯誤訊息裡的網址把中文資料夾編成 %E6%9C%9F…，學員看不出是哪一份簡報。
 * 只解開連續的 %XX 片段，每一段各自 try：訊息裡有一個不成對的「%」也不會讓整段解不開。
 */
function decodeEscapes(message: string): string {
  return message.replace(/(?:%[0-9A-Fa-f]{2})+/g, (escaped) => {
    try {
      return decodeURIComponent(escaped);
    } catch {
      return escaped;
    }
  });
}

/**
 * 一份簡報載入失敗（或執行時丟錯）時顯示的頁面。
 *
 * 路由是「用到才載入」（見 router.tsx 的 deck()），所以錯誤只會擋住這一份簡報；
 * 這裡把錯誤訊息印出來，學員不必打開 DevTools 也知道從哪裡查起。
 */
export function DeckError() {
  useDocumentTheme(DEFAULT_THEME);
  const error = useRouteError();

  const message = decodeEscapes(
    isRouteErrorResponse(error)
      ? `${error.status} ${error.statusText}`
      : error instanceof Error
        ? error.message
        : String(error),
  );

  return (
    <div
      data-theme={DEFAULT_THEME}
      className="bg-stage grid min-h-full place-items-center px-8 py-16 text-paper"
    >
      <div className="elevate w-full max-w-3xl rounded-2xl border-frame border-l-[6px] border-line border-l-danger bg-panel px-10 py-9">
        <p className="font-display text-sm font-semibold tracking-[0.2em] text-danger">
          載入失敗
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold">這份簡報打不開</h1>
        {/* 長網址沒有空格可以斷：wrap-anywhere 讓它在框內換行，不會在右緣被切掉 */}
        <pre className="mt-5 max-h-60 overflow-auto rounded-xl bg-code-bg px-5 py-4 font-mono text-[15px] leading-relaxed whitespace-pre-wrap wrap-anywhere text-code-text">
          {message}
        </pre>
        <ul className="mt-5 list-disc space-y-1.5 pl-6 text-base text-muted">
          <li>開發中最常見：import 的名稱打錯、檔案存到一半、少了 export</li>
          <li>看執行 pnpm dev 的終端機，或瀏覽器 DevTools 的 Console，會有完整的錯誤位置</li>
          <li>改好存檔之後重新整理這一頁；其他簡報不受影響</li>
        </ul>
        <Link
          to="/"
          className="mt-7 inline-flex rounded-lg bg-acid px-5 py-2.5 font-semibold text-on-accent hover:brightness-110"
        >
          回首頁
        </Link>
      </div>
    </div>
  );
}

/** 第一次打開某一份簡報、程式碼還在下載時的畫面（通常一閃而過） */
export function DeckLoading() {
  return <div data-theme={DEFAULT_THEME} className="bg-stage min-h-full" />;
}
