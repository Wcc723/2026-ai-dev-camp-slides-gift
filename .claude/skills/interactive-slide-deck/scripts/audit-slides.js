/**
 * 簡報稽核腳本：逐頁檢查「內容溢出」與「文字對比度」。
 *
 * 用法（瀏覽器 console，或瀏覽器 MCP 的執行 JavaScript 工具）：
 *   1. `pnpm dev`（開發模式）會自動載入這支腳本（src/main.tsx），可以直接跳到第 2 步。
 *      其他情況（pnpm preview、部署後的網址）把整份檔案內容貼上執行一次，註冊 window.__slideAudit
 *   2. await __slideAudit('#/showcase/layouts', 11)
 *      第一個參數是路由 hash，第二個是總步驟數
 *      要稽核別套主題就把參數帶在路由上：__slideAudit('#/showcase/layouts?theme=dev', 11)
 *   3. 五套主題一次跑完：await __slideAuditThemes('#/showcase/layouts', 11)
 *      只跑其中幾套：__slideAuditThemes('#/decks/my-talk', 9, ['evolve', 'dev'])
 *      主題清單見 src/themes/index.ts；新增第六套主題時，把它加進下面的 THEMES
 *
 * 也可以只跑目前這一頁：
 *   __slideAuditOnce()
 *
 * 為什麼用瀏覽器內量測而不是截圖：在高 DPR 螢幕上截圖會被裁切與非等比縮放，
 * 看起來像溢出但其實沒有；而且截圖可能是上一幀的快取。量測不會騙人。
 */
(function () {
  /**
   * 舞台底色：往上找不到不透明背景時的合成基準。
   *
   * 一定要從執行期讀 --color-ink，不能寫死。寫死深色值的話，
   * 換成亮色主題之後「沒有不透明祖先」的元素會被拿近黑去比對，
   * 淺色文字反而被判成通過：量尺歪了，後面所有「通過」都不算數。
   * 字面值只當讀不到變數時的最後備援。
   */
  /*
   * 每次量測都重讀：?theme= 可以在兩頁之間換主題，深色主題的底跟亮色差很多。
   */
  const stageBg = () => {
    const raw = getComputedStyle(document.documentElement)
      .getPropertyValue('--color-ink')
      .trim();
    const m = raw.match(/^#?([\da-f]{6})$/i);
    if (m) {
      const n = parseInt(m[1], 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
    }
    const parts = raw.match(/[\d.]+/g);
    if (parts && parts.length >= 3) {
      return [+parts[0], +parts[1], +parts[2], 1];
    }
    console.warn('[audit] 讀不到 --color-ink，改用備援值');
    return [245, 246, 251, 1]; // 備援：預設主題「進化」的 --color-ink
  };

  /*
   * 任何 CSS 顏色 → [r, g, b, a]。
   *
   * 不能用正規表示式抓數字：tint-*、bg-x/14 這類 color-mix() 的 computed 值是
   * `color(srgb 0.91 0.9 0.98)` 或 `oklab(0.93 0.01 -0.03 / 0.14)`，數字是 0–1 或 oklab 座標，
   * 照 rgb 解讀會把淺色底當成近黑，整頁誤報對比不足。
   * 交給 canvas 畫一個像素再讀回來，瀏覽器認得的顏色語法都能正確換算成 sRGB。
   */
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = colorCanvas.height = 1;
  const colorCtx = colorCanvas.getContext('2d', { willReadFrequently: true });
  const colorCache = new Map();

  const parseColor = (value) => {
    const key = String(value).trim();
    if (!key || key === 'none') return null;
    if (colorCache.has(key)) return colorCache.get(key);
    let result = null;
    if (key === 'transparent' || key === 'rgba(0, 0, 0, 0)') {
      result = [0, 0, 0, 0];
    } else {
      colorCtx.clearRect(0, 0, 1, 1);
      colorCtx.fillStyle = '#000';
      colorCtx.fillStyle = key;
      colorCtx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = colorCtx.getImageData(0, 0, 1, 1).data;
      result = a === 0 ? [0, 0, 0, 0] : [r, g, b, a / 255];
    }
    colorCache.set(key, result);
    return result;
  };

  const composite = (fg, bg) => [
    fg[0] * fg[3] + bg[0] * (1 - fg[3]),
    fg[1] * fg[3] + bg[1] * (1 - fg[3]),
    fg[2] * fg[3] + bg[2] * (1 - fg[3]),
    1,
  ];

  /** 往上找第一個不透明背景，沿路把半透明背景疊回去 */
  const backgroundOf = (el) => {
    const stack = [];
    let node = el;
    while (node && node !== document.documentElement) {
      const color = parseColor(getComputedStyle(node).backgroundColor);
      if (color && color[3] > 0) {
        stack.push(color);
        if (color[3] === 1) break;
      }
      node = node.parentElement;
    }
    let base = stageBg();
    for (let i = stack.length - 1; i >= 0; i--) base = composite(stack[i], base);
    return base;
  };

  const luminance = (color) => {
    const channel = (v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return (
      0.2126 * channel(color[0]) +
      0.7152 * channel(color[1]) +
      0.0722 * channel(color[2])
    );
  };

  const contrast = (a, b) => {
    const l1 = luminance(a);
    const l2 = luminance(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };

  /** 只有 overflow 不是 visible 的容器才真的會裁切內容 */
  const findOverflow = () =>
    [...document.querySelectorAll('main *')]
      .filter((el) => {
        const style = getComputedStyle(el);
        if (style.overflowY === 'visible' && style.overflowX === 'visible') {
          return false;
        }
        return (
          el.scrollHeight > el.clientHeight + 2 ||
          el.scrollWidth > el.clientWidth + 2
        );
      })
      .map(
        (el) =>
          `${String(el.className).split(' ').slice(0, 3).join(' ')} → 超出 ${
            el.scrollWidth - el.clientWidth
          }w / ${el.scrollHeight - el.clientHeight}h`,
      );

  /** DOM 文字：color vs 疊算後的背景 */
  const findLowContrastText = () => {
    const issues = [];
    document.querySelectorAll('#root *').forEach((el) => {
      const text = [...el.childNodes]
        .filter((n) => n.nodeType === Node.TEXT_NODE)
        .map((n) => n.textContent.trim())
        .join('')
        .trim();
      if (!text) return;

      const style = getComputedStyle(el);
      if (style.visibility === 'hidden' || style.opacity === '0') return;

      const fg = parseColor(style.color);
      if (!fg) return;

      const bg = backgroundOf(el);
      const ratio = contrast(composite(fg, bg), bg);
      const size = parseFloat(style.fontSize);
      const isLarge = size >= 24 || (size >= 18.66 && +style.fontWeight >= 700);
      const required = isLarge ? 3 : 4.5;

      if (ratio < required) {
        issues.push(
          `${ratio.toFixed(2)} < ${required}　${Math.round(size)}px ${style.color}　「${text.slice(0, 24)}」`,
        );
      }
    });
    return issues;
  };

  /** 元素的實際縮放：舞台是用 transform: scale() 放進視窗的，要換算回舞台像素 */
  const stageScale = (htmlEl) => {
    if (!htmlEl || !htmlEl.offsetWidth) return 1;
    return htmlEl.getBoundingClientRect().width / htmlEl.offsetWidth || 1;
  };

  const SHAPES = 'rect, circle, ellipse, polygon, path';

  /**
   * SVG 文字底下真正的底色。
   *
   * 只看 svg 外層的背景會漏掉「字壓在 SVG 色塊上」的情況（節點卡片、實心圓點上的號碼）：
   * 那種字對外層背景可能很清楚，對它自己底下的色塊卻幾乎看不見。
   * 這裡找同一個 svg 裡、畫在這段文字之前、範圍蓋住文字中心點、有填色的圖形，
   * 取最後一個（最上層）疊回外層背景。路徑用外框矩形近似，填色是 none 的線條不算。
   */
  const svgUnderlay = (textEl, svg, outerBg) => {
    const box = textEl.getBoundingClientRect();
    const cx = box.left + box.width / 2;
    const cy = box.top + box.height / 2;
    let bg = outerBg;
    for (const shape of svg.querySelectorAll(SHAPES)) {
      // 只算文字之前畫的（之後畫的會蓋在字上面，不是底色）
      if (!(shape.compareDocumentPosition(textEl) & Node.DOCUMENT_POSITION_FOLLOWING)) break;
      if (shape.closest('defs, marker, clipPath, mask, pattern')) continue;
      const style = getComputedStyle(shape);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      const fill = parseColor(style.fill);
      if (!fill || fill[3] === 0) continue;
      const alpha = fill[3] * (parseFloat(style.fillOpacity) || 0) * (parseFloat(style.opacity) || 0);
      if (alpha <= 0) continue;
      const r = shape.getBoundingClientRect();
      if (cx < r.left || cx > r.right || cy < r.top || cy > r.bottom) continue;
      bg = composite([fill[0], fill[1], fill[2], Math.min(1, alpha)], bg);
    }
    return bg;
  };

  /** SVG 文字用的是 fill，不是 color，要另外驗（含字底下的 SVG 色塊） */
  const findLowContrastSvgText = () => {
    const issues = [];
    document.querySelectorAll('main svg text').forEach((el) => {
      const text = el.textContent.trim();
      if (!text) return;

      const style = getComputedStyle(el);
      if (style.visibility === 'hidden' || style.display === 'none') return;
      const fg = parseColor(style.fill);
      if (!fg || fg[3] === 0) return;
      const fgAlpha = fg[3] * (parseFloat(style.fillOpacity) || 0);
      if (fgAlpha <= 0) return;

      const svg = el.closest('svg');
      const bg = svgUnderlay(el, svg, backgroundOf(svg.parentElement));
      const ratio = contrast(composite([fg[0], fg[1], fg[2], fgAlpha], bg), bg);

      // 換算成舞台像素的字級：viewBox 會把字放大或縮小
      const viewBox = svg.viewBox && svg.viewBox.baseVal;
      const scale = stageScale(svg.parentElement);
      const svgStageWidth = svg.getBoundingClientRect().width / scale;
      const factor = viewBox && viewBox.width ? svgStageWidth / viewBox.width : 1;
      const size = parseFloat(style.fontSize) * factor;
      const weight = parseInt(style.fontWeight, 10) || 400;
      const isLarge = size >= 24 || (size >= 18.66 && weight >= 700);
      const required = isLarge ? 3 : 4.5;

      if (ratio < required) {
        issues.push(
          `${ratio.toFixed(2)} < ${required}　${Math.round(size)}px fill ${style.fill}　「${text.slice(0, 24)}」`,
        );
      }
    });
    return issues;
  };

  /**
   * 白屏偵測：任何一個模組壞掉時整頁可能是空的，而空白頁沒有溢出、也沒有對比問題，
   * 不檢查的話稽核會回報「全部通過」。
   */
  const findBlank = () => {
    const main = document.querySelector('main');
    if (!main) return ['找不到 <main>：簡報沒有渲染出來（看 console 或 pnpm dev 的終端機）'];
    const hasText = main.innerText.trim().length > 0;
    const hasMedia = main.querySelector('svg, img, canvas, iframe, video');
    if (!hasText && !hasMedia) return ['內容區是空的：這一頁沒有渲染出任何東西'];
    // 按 H 收起頁首頁尾時本來就沒有頁首，不算錯
    const chromeHidden = document.querySelector('[data-chrome="hidden"]');
    if (!chromeHidden && !document.querySelector('header h1')) {
      return ['找不到頁首標題：簡報可能沒有正常載入'];
    }
    return [];
  };

  const stepTitle = () =>
    document.querySelector('header h1')?.textContent ??
    (document.querySelector('[data-chrome="hidden"]') ? '(頁首已收起)' : '(無頁首)');

  window.__slideAuditOnce = function () {
    return {
      title: stepTitle(),
      blank: findBlank(),
      overflow: findOverflow(),
      contrast: findLowContrastText(),
      svgContrast: findLowContrastSvgText(),
    };
  };

  window.__slideAudit = async function (base, total, waitMs = 350) {
    const lines = [];
    let failed = 0;

    const joiner = base.includes('?') ? '&' : '?';
    for (let i = 1; i <= total; i++) {
      location.hash = `${base}${joiner}s=${i}`;
      await new Promise((resolve) => setTimeout(resolve, waitMs));

      const result = window.__slideAuditOnce();
      const problems = [
        ...result.blank.map((m) => `白屏：${m}`),
        ...result.overflow.map((m) => `溢出：${m}`),
        ...result.contrast.map((m) => `對比：${m}`),
        ...result.svgContrast.map((m) => `SVG 對比：${m}`),
      ];

      if (problems.length) {
        failed++;
        lines.push(`✗ ${i} 「${result.title}」\n    ` + problems.join('\n    '));
      } else {
        lines.push(`✓ ${i} 「${result.title}」`);
      }
    }

    const summary =
      failed === 0
        ? `\n全部 ${total} 頁通過。`
        : `\n${failed} / ${total} 頁有問題，必須修到全部通過。`;

    return lines.join('\n') + summary;
  };

  /** 內建的五套主題，跟 src/themes/index.ts 的 ThemeId 一致。 */
  const THEMES = ['evolve', 'pro', 'casual', 'dev', 'paper'];

  /**
   * 同一份簡報逐套主題稽核。路由上已經有 ?theme= 的話會被換掉。
   * 回傳每一套的逐頁結果，最後一行是總結。
   */
  window.__slideAuditThemes = async function (base, total, themes = THEMES, waitMs = 350) {
    const clean = base
      .replace(/([?&])theme=[^&]*&?/, '$1')
      .replace(/[?&]$/, '');
    const joiner = clean.includes('?') ? '&' : '?';
    const blocks = [];
    const failedThemes = [];
    for (const theme of themes) {
      const report = await window.__slideAudit(`${clean}${joiner}theme=${theme}`, total, waitMs);
      if (!report.includes('頁通過。')) failedThemes.push(theme);
      blocks.push(`【${theme}】\n${report}`);
    }
    const summary =
      failedThemes.length === 0
        ? `\n${themes.length} 套主題全部通過。`
        : `\n有問題的主題：${failedThemes.join('、')}，必須修到全部通過。`;
    return blocks.join('\n\n') + summary;
  };

  return 'ready：執行 await __slideAudit("#/路由", 頁數)，或 await __slideAuditThemes("#/路由", 頁數) 一次跑五套主題';
})();
