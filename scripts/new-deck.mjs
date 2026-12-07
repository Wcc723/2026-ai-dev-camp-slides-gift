#!/usr/bin/env node
/**
 * 從主題範本建立一份新簡報，並自動註冊路由與首頁清單。
 *
 *   pnpm new-deck --from pro --name 期末報告 --route final-report --title "期末報告：AI 客服知識庫"
 *   pnpm new-deck --from casual --name 學習心得 --route my-notes --title "我的 30 天" --theme paper
 *   pnpm new-deck --list                 # 列出可以複製的範本
 *   pnpm new-deck ... --dry-run          # 只印出會做什麼，不動任何檔案
 *
 * 它做四件事：
 *   1. 把 src/showcase/主題範本/<範本>/ 整個複製到 src/decks/<name>/，修正 import 的相對路徑
 *   2. 改掉 slides.ts 的標題（給 --theme 的話連主題一起改）與 index.tsx 的元件名稱
 *   3. 在 src/router.tsx 加 /decks/<route> 路由（用到才載入）
 *   4. 在 src/data/courses.ts 加一筆，歸在首頁最上面的「我的簡報」
 *
 * 第 3、4 步靠檔案裡的 `deck-guide:` 標記找位置，那幾行註解請不要刪。
 * 它只會新增，不會覆蓋：目標資料夾、路由或元件名稱已經存在就直接停下來。
 */
import { cpSync, existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/** 可以複製的範本。key 同時是主題 id；data 是放畫面上文字的資料檔 */
const STARTERS = {
  evolve: { dir: 'src/showcase/主題範本/進化-我的AI開發工作流', name: '進化', fit: '課程教學、工具介紹、成果發表', data: 'demo-data.ts' },
  pro: { dir: 'src/showcase/主題範本/專業-專題提案', name: '專業', fit: '專題提案、期末報告、對外簡報', data: 'proposal-data.ts' },
  casual: { dir: 'src/showcase/主題範本/輕鬆-學習心得', name: '輕鬆', fit: '學習心得、讀書會、社群分享', data: 'content.ts' },
  dev: { dir: 'src/showcase/主題範本/開發者-技術分享', name: '開發者', fit: '技術分享、Lightning Talk、程式碼導覽', data: 'talk-data.ts' },
  paper: { dir: 'src/showcase/主題範本/紙本-讀書會導讀', name: '紙本', fit: '讀書會、知識整理、長篇講解', data: 'book.ts' },
};
const THEME_IDS = Object.keys(STARTERS);

const ROUTER = 'src/router.tsx';
const COURSES = 'src/data/courses.ts';
const MARK_ROUTES = '/* deck-guide:routes */';
const MARK_COURSES = '/* deck-guide:courses';

/* ── 參數 ──────────────────────────────────────────────── */

/** 接受的帶值參數。打錯字（--dryrun、--titel）直接報錯，不要默默忽略後真的寫檔 */
const VALUE_FLAGS = ['from', 'name', 'route', 'title', 'theme', 'description'];

function parseArgs(argv) {
  const out = { dryRun: false, list: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--dry-run' || arg.startsWith('--dry-run=')) out.dryRun = true;
    else if (arg === '--list') out.list = true;
    else if (arg === '--help' || arg === '-h') out.help = true;
    else if (arg.startsWith('--')) {
      /* --title=期末=報告：只切第一個等號 */
      const eq = arg.indexOf('=');
      const key = eq === -1 ? arg.slice(2) : arg.slice(2, eq);
      if (!VALUE_FLAGS.includes(key)) fail(`不認得 --${key}。\n\n${USAGE}`);
      if (eq !== -1) {
        out[key] = arg.slice(eq + 1);
        continue;
      }
      /* 漏給值時不要把下一個旗標（例如 --dry-run）吃成值，否則 dry-run 會失效、真的寫檔 */
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) fail(`--${key} 後面要接一個值`);
      out[key] = next;
      i++;
    }
  }
  return out;
}

function fail(message) {
  console.error(`\n✗ ${message}\n`);
  process.exit(1);
}

const USAGE = `用法：
  pnpm new-deck --from <範本> --name <資料夾名稱> --route <網址> --title <簡報標題> [--theme <主題>] [--description <一句話>] [--dry-run]
  pnpm new-deck --list

  --from    要複製的範本：${THEME_IDS.join(' / ')}
  --name    src/decks/ 底下的資料夾名稱，可以用中文，例如「期末報告」
  --route   網址的最後一段，小寫英文、數字與連字號，例如 final-report → #/decks/final-report
  --title   簡報標題（頁首與首頁卡片顯示的名稱）
  --theme   換成別套主題（預設跟範本同一套）
  --description  首頁卡片上的一句話說明（可省略）`;

function listStarters() {
  console.log('可以複製的範本（--from）：\n');
  for (const [id, s] of Object.entries(STARTERS)) {
    const exists = existsSync(join(root, s.dir));
    console.log(`  ${id.padEnd(7)} ${s.name}　適合：${s.fit}${exists ? '' : '　（找不到資料夾）'}`);
    console.log(`          ${s.dir}`);
  }
  console.log('\n先開 pnpm dev，到首頁的「五套主題」或 #/themes/<範本> 看長相再決定。');
}

/* ── 小工具 ────────────────────────────────────────────── */

const quote = (text) => `'${String(text).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

function pascal(route) {
  const name = route
    .split('-')
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join('');
  return /^\d/.test(name) ? `Deck${name}` : name;
}

function walk(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

/* ── 主流程 ────────────────────────────────────────────── */

const args = parseArgs(process.argv.slice(2));

if (args.help) {
  console.log(USAGE);
  process.exit(0);
}
if (args.list) {
  listStarters();
  process.exit(0);
}

const { from, name, route, title } = args;
const theme = args.theme ?? from;
const description = args.description ?? '';

if (!from || !name || !route || !title) fail(`缺少參數。\n\n${USAGE}`);
if (!STARTERS[from]) fail(`沒有「${from}」這個範本。可以用：${THEME_IDS.join(' / ')}`);
if (!THEME_IDS.includes(theme)) fail(`沒有「${theme}」這套主題。可以用：${THEME_IDS.join(' / ')}`);
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(route)) {
  fail(`--route 只能用小寫英文、數字與連字號（例如 final-report），收到「${route}」`);
}
/* 資料夾名稱會出現在 import 路徑與學員要打的指令裡：只收中英文、數字、- 與 _，
   不收空白與 shell 特殊字元（$ ( ) ; & | 引號），也不能用 - 開頭（會被當成參數） */
if (!/^[\p{L}\p{N}_][\p{L}\p{M}\p{N}_-]*$/u.test(name)) {
  fail(`--name 只能用中英文、數字、- 與 _（不能有空白、斜線、引號或其他符號，也不能用 - 開頭），收到「${name}」`);
}
if (/[\r\n]/.test(title) || /[\r\n]/.test(description)) fail('--title、--description 不能換行');

const sourceDir = join(root, STARTERS[from].dir);
const targetRel = `src/decks/${name}`;
const targetDir = join(root, targetRel);
const component = `${pascal(route)}Slide`;
const path = `/decks/${route}`;

if (!existsSync(sourceDir)) fail(`找不到範本資料夾 ${STARTERS[from].dir}`);
if (existsSync(targetDir)) fail(`${targetRel} 已經存在。換一個 --name，或先把舊的資料夾移走`);

const routerPath = join(root, ROUTER);
const coursesPath = join(root, COURSES);
let router = readFileSync(routerPath, 'utf8');
let courses = readFileSync(coursesPath, 'utf8');

for (const [file, text, mark] of [
  [ROUTER, router, MARK_ROUTES],
  [COURSES, courses, MARK_COURSES],
]) {
  if (!text.includes(mark)) fail(`${file} 裡找不到標記「${mark}」。這幾行註解是腳本找位置用的，請先補回去`);
}
if (router.includes(`'${path}'`)) fail(`路由 ${path} 已經存在，換一個 --route`);
if (new RegExp(`\\b${component}\\b`).test(router)) fail(`元件名稱 ${component} 已經被用掉了，換一個 --route`);

console.log(`\n從「${STARTERS[from].name}」範本建立 ${targetRel}`);
console.log(`  標題　${title}`);
console.log(`  主題　${theme}${theme !== from ? `（範本原本是 ${from}）` : ''}`);
console.log(`  網址　#${path}`);
console.log(`  元件　${component}`);
if (description) console.log(`  說明　${description}`);

if (args.dryRun) {
  console.log(`\n會建立 ${targetRel}/，並修改 ${ROUTER} 與 ${COURSES}。`);
  console.log('--dry-run：沒有改任何檔案。');
  process.exit(0);
}

/* 1. 複製，修正相對路徑：範本在 src/showcase/主題範本/X/（三層），新簡報在 src/decks/X/（兩層） */
cpSync(sourceDir, targetDir, { recursive: true });
for (const file of walk(targetDir)) {
  if (!/\.(tsx?|css)$/.test(file)) continue;
  const text = readFileSync(file, 'utf8');
  const fixed = text.replace(/(['"])\.\.\/\.\.\/\.\.\//g, '$1../../');
  if (fixed !== text) writeFileSync(file, fixed);
}

/* 2. 標題、主題、元件名稱 */
const slidesPath = join(targetDir, 'slides.ts');
let slides = readFileSync(slidesPath, 'utf8');
const warnings = [];
const swap = (pattern, replacement, what) => {
  /* 用函式回傳替換字串：標題裡的 $1、$& 才不會被當成捕捉群組 */
  if (pattern.test(slides)) slides = slides.replace(pattern, () => replacement);
  else warnings.push(`slides.ts 裡找不到 ${what}，請手動修改`);
};
/* 只認行首的那一行（m 旗標 + ^）：註解裡如果引用了同樣的寫法，不會改到註解。值必須寫在同一行 */
const oneLineString = String.raw`(['"\x60])(?:\\.|(?!\1)[^\\\n])*\1`;
swap(new RegExp(String.raw`^export const slideTitle\s*=\s*${oneLineString};`, 'm'), `export const slideTitle = ${quote(title)};`, 'slideTitle');
swap(new RegExp(String.raw`^export const slideSubtitle\s*=\s*${oneLineString};`, 'm'), `export const slideSubtitle = '';`, 'slideSubtitle');
swap(/^export const slideTheme: ThemeId\s*=\s*(['"])\w+\1;/m, `export const slideTheme: ThemeId = '${theme}';`, 'slideTheme');
writeFileSync(slidesPath, slides);

const indexPath = join(targetDir, 'index.tsx');
let index = readFileSync(indexPath, 'utf8');
const oldComponent = index.match(/export function (\w+)/)?.[1];
if (!oldComponent) fail(`${relative(root, indexPath)} 裡找不到 export function，沒辦法改元件名稱`);
index = index.replace(new RegExp(`\\b${oldComponent}\\b`, 'g'), component);
writeFileSync(indexPath, index);

/* 3. 路由（router.tsx 的 deck()：用到才載入，一份壞掉不會拖垮其他簡報） */
const markLine = /^([ \t]*)\/\* deck-guide:routes \*\//m;
const routeLine = `deck(${quote(path)}, () => import(${quote(`./decks/${name}`)}).then((m) => m.${component})),`;
const routed = router.replace(markLine, (line, indent) => `${indent}${routeLine}\n${line}`);
if (routed === router) fail(`${ROUTER} 的標記「${MARK_ROUTES}」要自己單獨一行`);
writeFileSync(routerPath, routed);

/* 4. 首頁清單（插在標記下一行，最新的排最前面） */
if (!courses.includes('MY_DECKS_SERIES')) fail(`${COURSES} 裡找不到 MY_DECKS_SERIES`);
const lines = courses.split('\n');
const at = lines.findIndex((line) => line.includes(MARK_COURSES));
lines.splice(
  at + 1,
  0,
  '  {',
  `    id: ${quote(`deck-${route}`)},`,
  `    title: ${quote(title)},`,
  `    path: ${quote(path)},`,
  ...(description ? [`    description: ${quote(description)},`] : []),
  '    series: MY_DECKS_SERIES,',
  `    theme: '${theme}',`,
  '  },',
);
writeFileSync(coursesPath, lines.join('\n'));

for (const warning of warnings) console.warn(`⚠ ${warning}`);

console.log(`
✓ 複製到 ${targetRel}/
✓ 路由 ${path}（${ROUTER}）
✓ 首頁「我的簡報」（${COURSES}）

下一步：
  1. pnpm dev，打開它印出的網址，後面接 #${path}（例如 http://localhost:5173/#${path}）
  2. 內容還是範本的示範內容。畫面上的字都在 ${targetRel}/slides.ts 與 ${STARTERS[from].data}，
     demos.tsx、diagrams.tsx 只管怎麼畫，換題材通常不用動。
     不需要的頁面從 steps 陣列刪掉，slides.ts 裡那一頁用到的 import 也要一起刪（不然 lint 會擋）；
     slides.ts 最上面的註解寫著每一頁可不可以刪、要一起刪什麼。
  3. slideSubtitle 已經清空：它是每一頁頁首的第二段（簡報名稱 · 這一行），填場合或日期。
  4. 想換主題：改 slides.ts 的 slideTheme，或先在網址加 ?theme=dev 預覽。
  5. 改完跑 pnpm lint && pnpm build，再用 interactive-slide-deck 的稽核腳本逐頁檢查。
`);
