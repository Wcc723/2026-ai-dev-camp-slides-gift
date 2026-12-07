#!/usr/bin/env node
/**
 * 主題檢查：每一套主題都要宣告完整的 token，而且關鍵配對的對比度要達標。
 *
 *   node scripts/check-themes.mjs          # 全部主題
 *   node scripts/check-themes.mjs dev      # 只看一套
 *   node scripts/check-themes.mjs --table  # 另外印出每一組配對的實際數值
 *
 * 為什麼需要它：主題是五個 CSS 檔各寫一份值，Tailwind 與 TypeScript 都不會發現
 * 「某一套漏了一個 token」或「某一套的 faint 壓在 chrome 上只有 3.9:1」：
 * 漏掉的 token 會靜靜繼承到別套主題的值，對比不足則要到投影時才看得出來。
 *
 * 規則來源：CLAUDE.md 的對比硬規則（文字 ≥ 4.5:1，大字 ≥ 3:1），
 * 以及「低透明度填色上的字」這條：淡色底是用 color-mix 疊在 panel 上算的。
 */
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const showTable = args.includes('--table');
const only = args.find((a) => !a.startsWith('--'));

/* ── 每一套主題都必須宣告的 token ───────────────────────── */

const COLOR_TOKENS = [
  // 表面
  'ink', 'ink-soft', 'panel', 'panel-lift', 'line', 'line-soft', 'letterbox', 'chrome',
  // 前景
  'paper', 'muted', 'faint', 'on-accent',
  // 強調與延伸
  'acid', 'coral', 'teal', 'blue', 'lime', 'sky', 'violet', 'amber', 'danger',
  // 第二強調（只當填色）與素材底板
  'highlight', 'asset-plate',
  // 程式碼
  'code-bg', 'code-hl', 'code-text', 'code-comment', 'code-punct', 'code-keyword',
  'code-string', 'code-function', 'code-number', 'code-attr', 'code-class', 'code-selector',
];

const OTHER_TOKENS = [
  '--font-sans', '--font-display', '--font-mono',
  '--radius-sm', '--radius-md', '--radius-lg', '--radius-xl', '--radius-2xl', '--radius-3xl',
  '--frame-width', '--elevate-sm', '--elevate', '--elevate-lg', '--elevate-menu',
  '--stage-pattern', '--stage-pattern-size',
  '--chrome-stripe', '--chrome-stripe-height', '--kicker-prefix', '--label-prefix',
  // 可以按的按鈕（index.css 的 pressable）：平常、hover、按下的陰影與位移
  '--press-shadow', '--press-shadow-hover', '--press-shadow-active', '--press-lift', '--press-sink',
];

const ACCENTS = ['acid', 'coral', 'teal', 'blue', 'lime', 'sky', 'violet', 'amber', 'danger'];
const SURFACES = ['ink', 'ink-soft', 'panel', 'panel-lift', 'chrome'];
const CODE_TOKENS = [
  'code-text', 'code-comment', 'code-punct', 'code-keyword', 'code-string',
  'code-function', 'code-number', 'code-attr', 'code-class', 'code-selector',
];

/* ── 讀檔與解析 ─────────────────────────────────────────── */

function declarations(block) {
  const out = {};
  // 拿掉註解再逐條讀；值可能跨行（字體清單、漸層）
  const clean = block.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const match of clean.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    out[match[1]] = match[2].replace(/\s+/g, ' ').trim();
  }
  const scheme = clean.match(/color-scheme\s*:\s*([^;]+);/);
  if (scheme) out['color-scheme'] = scheme[1].trim();
  return out;
}

function themeBlock(css, id) {
  const re = new RegExp(`\\[data-theme=['"]${id}['"]\\][^{]*\\{([\\s\\S]*?)\\n\\s*\\}`, 'm');
  const match = css.match(re);
  return match ? declarations(match[1]) : null;
}

const baseCss = readFileSync(join(root, 'src/styles/theme.css'), 'utf8');
const baseTheme = declarations(baseCss.match(/@theme static \{([\s\S]*?)\n\}/)[1]);

const themeDir = join(root, 'src/styles/themes');
const themes = readdirSync(themeDir)
  .filter((f) => f.endsWith('.css'))
  .map((file) => {
    const id = file.replace(/\.css$/, '');
    return { id, file, tokens: themeBlock(readFileSync(join(themeDir, file), 'utf8'), id) };
  })
  .filter((t) => !only || t.id === only);

/* ── 顏色運算 ───────────────────────────────────────────── */

function hex(value) {
  const m = String(value).trim().match(/^#([\da-f]{6})$/i);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function luminance([r, g, b]) {
  const ch = (v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
}

function ratio(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

/** 近似 Tailwind 的 bg-x/14：在 sRGB 疊算（oklab 的結果非常接近，誤差 < 0.05:1） */
function mix(fg, bg, alpha) {
  return fg.map((v, i) => Math.round(v * alpha + bg[i] * (1 - alpha)));
}

function hue([r, g, b]) {
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const max = Math.max(R, G, B);
  const min = Math.min(R, G, B);
  if (max === min) return 0;
  const d = max - min;
  let h;
  if (max === R) h = ((G - B) / d) % 6;
  else if (max === G) h = (B - R) / d + 2;
  else h = (R - G) / d + 4;
  return (h * 60 + 360) % 360;
}

/* ── 檢查 ───────────────────────────────────────────────── */

let failures = 0;
const fail = (theme, msg) => {
  failures++;
  console.log(`  ✗ ${msg}`);
};

for (const theme of themes) {
  console.log(`\n■ ${theme.id}  (src/styles/themes/${theme.file})`);
  if (!theme.tokens) {
    fail(theme, `找不到 [data-theme='${theme.id}'] 區塊`);
    continue;
  }
  const t = theme.tokens;

  // 1. 完整性
  const missing = [
    ...COLOR_TOKENS.map((n) => `--color-${n}`),
    ...OTHER_TOKENS,
  ].filter((name) => !(name in t));
  if (!('color-scheme' in t)) missing.push('color-scheme');
  if (missing.length) fail(theme, `缺少 token：${missing.join(' ')}`);

  // 2. 預設主題要跟 theme.css 的 @theme 一字不差（Tailwind 只認那一份）
  if (theme.id === 'evolve') {
    for (const [name, value] of Object.entries(baseTheme)) {
      if (name in t && t[name] !== value) {
        fail(theme, `${name} 跟 theme.css 的 @theme 不一致：${t[name]} ≠ ${value}`);
      }
    }
  }

  const c = (name) => {
    const v = hex(t[`--color-${name}`]);
    if (!v) throw new Error(`${theme.id}: --color-${name} 必須是 #rrggbb（${t[`--color-${name}`]}）`);
    return v;
  };

  let colors;
  try {
    colors = Object.fromEntries(COLOR_TOKENS.map((n) => [n, c(n)]));
  } catch (error) {
    fail(theme, error.message);
    continue;
  }

  const rows = [];
  const check = (label, fg, bg, min) => {
    const r = ratio(fg, bg);
    rows.push([label, r, min]);
    if (r < min) fail(theme, `${label}  ${r.toFixed(2)} < ${min}`);
  };

  // 3. 文字三層對每一種表面
  for (const text of ['paper', 'muted', 'faint']) {
    for (const surface of SURFACES) {
      check(`${text} / ${surface}`, colors[text], colors[surface], 4.5);
    }
  }

  // 4. 強調色當文字色（points 號碼、連結、kicker）
  for (const accent of ACCENTS) {
    for (const surface of ['ink', 'ink-soft', 'panel', 'panel-lift']) {
      check(`${accent} / ${surface}`, colors[accent], colors[surface], 4.5);
    }
    // 實心強調色塊上的挖空字（下一步按鈕、選取中的膠囊）
    check(`on-accent / ${accent}`, colors['on-accent'], colors[accent], 4.5);
    // 淡色卡片（bg-x/14 疊在 panel 上）裡的主文與說明
    const tint = mix(colors[accent], colors.panel, 0.14);
    check(`paper / ${accent}/14`, colors.paper, tint, 4.5);
    check(`muted / ${accent}/14`, colors.muted, tint, 4.5);
    // 號碼是 26–30px 的大字
    check(`${accent} / ${accent}/14（大字）`, colors[accent], tint, 3);
  }

  // 5. 頁首的頁碼與選取中的分頁
  check('acid / chrome（頁碼 30px）', colors.acid, colors.chrome, 3);
  check('paper / acid/14（分頁標籤）', colors.paper, mix(colors.acid, colors.panel, 0.14), 4.5);

  // 6. 第二強調只當填色：上面壓的字
  check('paper / highlight', colors.paper, colors.highlight, 4.5);
  check('muted / highlight', colors.muted, colors.highlight, 4.5);

  // 7. 程式碼：語法色對程式碼井與高亮列
  for (const token of CODE_TOKENS) {
    check(`${token} / code-bg`, colors[token], colors['code-bg'], 4.5);
    check(`${token} / code-hl`, colors[token], colors['code-hl'], 4.5);
  }
  check('faint / code-bg（行號）', colors.faint, colors['code-bg'], 4.5);
  check('faint / code-hl（行號）', colors.faint, colors['code-hl'], 4.5);

  // 8. 不是硬規則、但要知道的：邊框可見度與 acid / blue 色相差
  const info = [];
  info.push(`line / panel ${ratio(colors.line, colors.panel).toFixed(2)}:1`);
  info.push(`line-soft / panel ${ratio(colors['line-soft'], colors.panel).toFixed(2)}:1`);
  const hueGap = Math.abs(hue(colors.acid) - hue(colors.blue));
  info.push(`acid↔blue 色相差 ${Math.round(Math.min(hueGap, 360 - hueGap))}°`);
  console.log(`  · ${info.join('　')}`);

  if (showTable) {
    for (const [label, r, min] of rows) {
      console.log(`    ${r >= min ? ' ' : '!'} ${r.toFixed(2).padStart(5)}  ≥${min}  ${label}`);
    }
  }

  if (!rows.some(([, r, min]) => r < min) && !missing.length) {
    console.log(`  ✓ ${rows.length} 組對比全部達標`);
  }
}

console.log(failures ? `\n${failures} 項不合格。` : '\n全部主題通過。');
process.exit(failures ? 1 : 0);
