import { useLayoutEffect, useRef, useState } from 'react';
import { Highlight } from 'prism-react-renderer';
import type { CodeBlock as CodeBlockType } from '../types/slide';
import { codeTheme } from './codeTheme';

interface CodeBlockProps {
  codeBlock: CodeBlockType;
  /** 隱藏檔名列（多分頁時分頁標籤已經顯示檔名） */
  hideFilename?: boolean;
}

/** 行數多的時候自動縮字，讓整段程式碼不用捲動就看得完 */
function density(lineCount: number) {
  if (lineCount > 22) return 'text-[17px] leading-[1.6]';
  if (lineCount > 16) return 'text-[18px] leading-[1.65]';
  return 'text-[20px] leading-[1.75]';
}

/** 14 行以內的短程式碼放大到 22px，投影時後排也看得清楚 */
const ROOMY_MAX_LINES = 14;
const ROOMY_CLASS = 'text-[22px] leading-[1.8]';

/**
 * 短程式碼先用 22px 排一次，有任何一行塞不下（放在 split 的窄欄裡）就退回 20px。
 * 量的是舞台像素的版面寬度，不受縮放影響；字型載入完再量一次，免得拿備用字型的寬度判斷。
 * 回傳 true 表示可以用大字。
 */
function useRoomyFit(code: string, enabled: boolean) {
  const preRef = useRef<HTMLPreElement>(null);
  // 記住「哪一段程式碼」塞不下；換分頁換成別段時會重新量
  const [tooWide, setTooWide] = useState<string | null>(null);
  const roomy = enabled && tooWide !== code;

  useLayoutEffect(() => {
    if (!roomy) return;
    let active = true;
    const check = () => {
      const pre = preRef.current;
      if (active && pre && pre.scrollWidth > pre.clientWidth + 1) {
        setTooWide(code);
      }
    };
    check();
    void document.fonts?.ready.then(check);
    return () => {
      active = false;
    };
  }, [code, roomy]);

  return { preRef, roomy };
}

export function CodeBlock({ codeBlock, hideFilename = false }: CodeBlockProps) {
  const { language, code, filename, highlightLines = [] } = codeBlock;
  const lineCount = code.trim().split('\n').length;
  const { preRef, roomy } = useRoomyFit(code, lineCount <= ROOMY_MAX_LINES);
  const sizeClass = roomy ? ROOMY_CLASS : density(lineCount);

  return (
    <div className="elevate flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border-frame border-line bg-code-bg">
      {filename && !hideFilename && (
        <div className="flex shrink-0 items-center gap-3 border-b border-line-soft bg-panel px-6 py-3.5">
          {/* 視窗的三顆燈：純裝飾 */}
          <span aria-hidden className="flex gap-1.5">
            <span className="size-3 rounded-full bg-coral/75" />
            <span className="size-3 rounded-full bg-amber/75" />
            <span className="size-3 rounded-full bg-teal/75" />
          </span>
          <span className="font-mono text-[18px] text-muted">{filename}</span>
        </div>
      )}

      <Highlight theme={codeTheme} code={code.trim()} language={language}>
        {({ className, style, tokens, getLineProps, getTokenProps }) => (
          /*
           * 連字關掉：index.css 已經對 pre 關了，這裡再寫一次是保險，
           * 免得之後有人換掉 pre 或改了全域樣式，`=>` 又被畫成 ⇒（學員照投影抄會抄錯）
           */
          <pre
            ref={preRef}
            className={`${className} min-h-0 flex-1 overflow-auto py-5 [font-feature-settings:'liga'_0,'calt'_0] [font-variant-ligatures:none] ${sizeClass}`}
            style={style}
          >
            {tokens.map((line, i) => {
              const lineNumber = i + 1;
              const isHighlighted = highlightLines.includes(lineNumber);
              const lineProps = getLineProps({ line });

              return (
                <div
                  key={i}
                  {...lineProps}
                  /*
                   * 高亮列的底色是主題的 code-hl（不透明），每一套都驗過語法色壓在上面 ≥ 4.5:1，
                   * 不能為了顯眼再加深。存在感靠 6px 的實心 acid 左框：
                   * 投影機會吃掉淡色的色帶，但吃不掉一條實線。
                   */
                  className={`${lineProps.className ?? ''} border-l-[6px] px-6 ${
                    isHighlighted
                      ? 'border-acid bg-code-hl'
                      : 'border-transparent'
                  }`}
                >
                  <span className="mr-5 inline-block w-8 shrink-0 select-none text-right text-[16px] text-faint">
                    {lineNumber}
                  </span>
                  {line.map((token, key) => (
                    <span key={key} {...getTokenProps({ token })} />
                  ))}
                </div>
              );
            })}
          </pre>
        )}
      </Highlight>
    </div>
  );
}
