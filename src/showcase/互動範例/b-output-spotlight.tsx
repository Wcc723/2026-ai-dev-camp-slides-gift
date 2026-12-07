import { useState, type ReactNode } from 'react';
import {
  AppWindow,
  Badge,
  PillGroup,
  SectionLabel,
  SegmentedSwitch,
  StatusMark,
  TailText,
  thinFrame,
  type PillOption,
  type StatusKind,
} from '../../components/demo-kit';

/*
 * OutputSpotlight：點一下，看成果的關鍵在哪裡。
 *
 * 用途：AI 交回一份「好的」成果時，學員只看到一整張表或一整份文件，不知道好在哪裡。
 * 這一頁把成果的關鍵處（spot）編號：一開始是「全部」，完整的成果 + 每一處都框起來；
 * 點上面的膠囊，那一處加框、其他變淡，右邊說明「來源寫的 → 成品寫的 → 為什麼這樣算對」。
 * 兩種成果版型：表格（每一格附出處）與文件（一段一段）。
 *
 * 容量：表格 2～3 欄 × 2～4 列（每格內容約 12 字、出處約 10 字）、文件 2～3 段（每段 3 行內）；關鍵處固定 3 處。
 *   目前的資料就是上限（3 欄 × 4 列、3 段），實測過五套主題。
 *
 * 要改的常數：TABLE、DOC（各自的分頁名稱、視窗底部的說明也在裡面），畫面上其他固定的字在 TEXT。
 * 依賴：只 import demo-kit，不用同資料夾的其他檔案；整個檔案複製過去就能用。
 *
 * 給講者的操作（畫面上不寫）：點上面的膠囊看某一處，點「全部」回到完整的成果。
 *
 * 資料怎麼改：
 * - TABLE.rows 的每一格：main 是內容、source 是出處；要變成關鍵處就加 spot: 1 / 2 / 3
 *   格子裡要放「查無」「兩處數字不同」這種標記，給 mark（ok / no / ask / partly）與 markWord
 * - DOC.blocks 是文件的一段一段；要變成關鍵處一樣加 spot
 * - spots：每一處的按鈕字（短）、標題、來源寫的、成品寫的、為什麼
 * - 編號照閱讀順序排（由上到下、由左到右），講師一處一處點時視線不會來回跳
 * - headline 是「全部」時右邊的大標：一定要跟內容對得上（成品寫的每一件事都要找得到來源）
 *
 * 要注意：
 * - 每一格平常就有 3px 透明框與內距，選中只換框的顏色，版面不會跳
 * - 表格 4 列、文件 3 段剛好塞滿；再多就拆成兩頁
 * - 高度預算（一行導言後 1824 × 785）：控制列 44 + 間距 20 + 主區 721（視窗 1180 寬、說明欄 616 寬）
 */

/* ── 資料 ─────────────────────────────────────────────── */

type SpotNo = 1 | 2 | 3;

interface Spot {
  /** 上面膠囊的字（短） */
  button: string;
  title: string;
  /** 來源寫的（可以好幾則） */
  source: string[];
  /** 成品寫的 */
  result: string;
  why: string;
}

interface Cell {
  main: string;
  source: string;
  spot?: SpotNo;
  /** 格子裡的狀態圓章（查無、兩處數字不同） */
  mark?: StatusKind;
  markWord?: string;
}

const TABLE = {
  /** 左上切換鈕上的字 */
  tab: '表格',
  /** 視窗：標題、右上、底部說明 */
  file: '產出/部署方式比較.md',
  note: '每一格都附出處',
  footer: 'AI 整理的三種部署方式比較（示意）：內容是虛構的，練習看「每一格有沒有出處」。',
  headline: '每一格都對得回出處，查不到的沒有自己補',
  columns: [
    { name: '靜態網站託管', note: '純前端' },
    { name: '容器平台', note: '前後端都可以' },
    { name: '自架主機', note: '全部自己管' },
  ],
  rows: [
    {
      item: '月費',
      cells: [
        { main: '個人免費，團隊按人數', source: '定價頁｜方案比較' },
        { main: '依用量計費', source: '定價頁｜計費方式' },
        {
          main: '',
          source: '查過 3 份文件，都沒寫',
          spot: 1,
          mark: 'no',
          markWord: '查無',
        },
      ],
    },
    {
      item: '免費額度',
      cells: [
        { main: '每月 100 GB 流量', source: '定價頁（今年版）｜免費方案', spot: 2 },
        {
          main: '每月 500 或 750 小時',
          source: '定價頁；常見問題第 4 題',
          spot: 3,
          mark: 'ask',
          markWord: '兩處數字不同',
        },
        { main: '沒有免費方案', source: '主機規格.md｜第 2 節' },
      ],
    },
    {
      item: '自訂網域',
      cells: [
        { main: '可以，附 HTTPS', source: '文件｜自訂網域' },
        { main: '可以，要自己設 DNS', source: '文件｜網域設定' },
        { main: '可以，憑證自己裝', source: '主機規格.md｜第 5 節' },
      ],
    },
    {
      item: '怎麼部署',
      cells: [
        { main: 'git push 就自動部署', source: '文件｜快速開始' },
        { main: '推送容器映像檔', source: '文件｜部署' },
        { main: '自己寫部署腳本', source: '主機規格.md｜第 6 節' },
      ],
    },
  ] as { item: string; cells: Cell[] }[],
  spots: {
    1: {
      button: '自架主機月費',
      title: '找不到的寫「查無」，沒有亂填',
      source: ['主機規格.md：只寫了 CPU 與記憶體，沒有價格'],
      result: '查無（查過 3 份文件）',
      why: '價格要看你選哪一台機器。AI 寫出查過哪裡，而不是自己估一個數字。',
    },
    2: {
      button: '靜態託管額度',
      title: '免費額度用的是今年的頁面',
      source: ['定價頁（今年 3 月更新）：每月 100 GB', '搜尋到的舊教學文：每月 50 GB'],
      result: '每月 100 GB 流量',
      why: '提示詞要求「只用官方最新的文件」，所以 AI 沒採用舊教學文的數字，還附上出處。',
    },
    3: {
      button: '容器平台額度',
      title: '兩份文件數字不同，兩個都列',
      source: ['定價頁：每月 500 小時', '常見問題第 4 題：每月 750 小時'],
      result: '500 或 750 小時，標「兩處數字不同」',
      why: '官方文件自己不一致，AI 不幫你挑，兩個都列出來，讓你去確認。',
    },
  } as Record<SpotNo, Spot>,
};

interface DocBlock {
  heading: string;
  lines: string[];
  spot?: SpotNo;
  /** 這一段最後加一個「待確認」之類的圓章 */
  mark?: StatusKind;
  markWord?: string;
}

const DOC = {
  tab: '文件',
  file: '產出/issue-登入導回首頁.md',
  note: '整理自使用者的一段抱怨',
  footer: 'AI 把使用者的抱怨整理成 issue（示意）：看它補了什麼、沒補什麼。',
  headline: '拆成可以驗證的步驟，沒說的標待確認',
  title: '登入後被導回首頁',
  blocks: [
    {
      heading: '重現步驟',
      lines: ['1. 打開 /login', '2. 輸入正確的帳號密碼，按「登入」', '3. 畫面閃一下，回到首頁'],
      spot: 1,
    },
    {
      heading: '預期與實際',
      lines: ['預期：登入後進到 /dashboard', '實際：被導回 /，畫面沒有任何錯誤訊息'],
      spot: 2,
    },
    {
      heading: '環境資訊',
      lines: ['裝置：電腦與手機都會發生', '瀏覽器版本：'],
      spot: 3,
      mark: 'ask',
      markWord: '待確認',
    },
  ] as DocBlock[],
  spots: {
    1: {
      button: '重現步驟',
      title: '一段抱怨，拆成三個步驟',
      source: ['「我打開 /login，帳密沒打錯，按登入之後畫面閃一下又回到首頁」'],
      result: '打開 /login → 輸入帳密按登入 → 回到首頁',
      why: '拆成步驟，工程師照著做一次，就能看到同一個錯誤。',
    },
    2: {
      button: '預期與實際',
      title: '「踢回首頁」寫成可以驗證的網址',
      source: ['「本來應該進 /dashboard，結果被踢回首頁，也沒跳任何錯誤」'],
      result: '預期 /dashboard，實際 /',
      why: '寫成網址之後，修好了沒有，一看就知道。',
    },
    3: {
      button: '環境資訊',
      title: '使用者沒說的，沒有亂補',
      source: ['「手機跟電腦都一樣」（沒提到瀏覽器版本）'],
      result: '瀏覽器版本：待確認',
      why: '使用者沒講版本，AI 標成待確認，等你去問，不自己補一個。',
    },
  } as Record<SpotNo, Spot>,
};

/** 畫面上固定的字。帶參數的是小函式：只改反引號裡的字，${…} 照抄 */
const TEXT = {
  /** 上面那一排：膠囊前的小標、第一顆膠囊 */
  spotsLabel: (count: number) => `看這 ${count} 處`,
  all: '全部',
  /** 右欄（全部）：小標、每一處下面那一行的開頭、最下面一句 */
  allTitle: '這份成果好在哪裡',
  resultPrefix: '成品寫：',
  allFootnote: '每一處都看三件事：來源寫的、成品寫的、為什麼算對。',
  /** 右欄（某一處）：三個小標 */
  sourceLabel: '來源寫的',
  resultLabel: '成品寫的',
  whyLabel: '為什麼這樣算對',
};

/* ── 元件 ─────────────────────────────────────────────── */

type View = 'table' | 'doc';
type Focus = 'all' | SpotNo;

const VIEWS: readonly PillOption<View>[] = [
  { id: 'table', label: TABLE.tab },
  { id: 'doc', label: DOC.tab },
];

/** 表格的欄與列：左邊項目欄 150 + 每一欄平分；表頭 72 + 每一列平分 */
const TABLE_GRID = {
  gridTemplateColumns: `150px repeat(${TABLE.columns.length}, minmax(0, 1fr))`,
  gridTemplateRows: `72px repeat(${TABLE.rows.length}, minmax(0, 1fr))`,
};

const SPOT_NOS: readonly SpotNo[] = [1, 2, 3];

export function OutputSpotlight() {
  const [view, setView] = useState<View>('table');
  // 一開始看「全部」：完整的成果，每一處都框起來，不先調暗任何東西
  const [pick, setPick] = useState<Focus>('all');
  const output = view === 'table' ? TABLE : DOC;
  const spots = output.spots;

  const options: PillOption<string>[] = [
    { id: 'all', label: TEXT.all },
    ...SPOT_NOS.map((no) => ({ id: String(no), label: `${no} ${spots[no].button}` })),
  ];

  const switchView = (next: View) => {
    setView(next);
    setPick('all');
  };

  return (
    <div className="flex size-full flex-col gap-5">
      <div className="flex h-11 shrink-0 items-center gap-4">
        <SegmentedSwitch label="成果類型" options={VIEWS} value={view} onChange={switchView} />
        <SectionLabel className="ml-4">{TEXT.spotsLabel(SPOT_NOS.length)}</SectionLabel>
        <PillGroup
          label="關鍵處"
          options={options}
          value={String(pick)}
          onChange={(id) => setPick(id === 'all' ? 'all' : (Number(id) as SpotNo))}
        />
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[1180px_1fr] gap-7">
        {view === 'table' ? <TableOutput pick={pick} /> : <DocOutput pick={pick} />}
        <SidePanel key={`${view}-${pick}`} pick={pick} spots={spots} headline={output.headline} />
      </div>
    </div>
  );
}

/* ── 成果：表格 ───────────────────────────────────────── */

function TableOutput({ pick }: { pick: Focus }) {
  return (
    <AppWindow
      title={TABLE.file}
      right={TABLE.note}
      label={TABLE.file}
      className="min-h-0"
      bodyClassName="p-0"
      footer={TABLE.footer}
    >
      <div className="grid min-h-0 flex-1" style={TABLE_GRID}>
        <div className="bg-ink-soft" />
        {TABLE.columns.map((col) => (
          <div
            key={col.name}
            className="flex flex-col justify-center border-l border-line-soft bg-ink-soft px-5"
          >
            <span className="text-[22px] leading-tight font-bold text-paper">{col.name}</span>
            <span className="text-[17px] text-muted">{col.note}</span>
          </div>
        ))}
        {TABLE.rows.map((row) => (
          <TableRow key={row.item} item={row.item} cells={row.cells} pick={pick} />
        ))}
      </div>
    </AppWindow>
  );
}

function TableRow({ item, cells, pick }: { item: string; cells: Cell[]; pick: Focus }) {
  return (
    <>
      <div className="flex items-center border-t border-line-soft bg-ink-soft px-5 text-[21px] font-bold text-paper">
        {item}
      </div>
      {cells.map((cell, i) => {
        const on = cell.spot !== undefined && (pick === 'all' || pick === cell.spot);
        return (
          <div key={i} className="border-t border-l border-line-soft p-2.5">
            <Framed spot={cell.spot} pick={pick} className="flex size-full flex-col justify-center gap-1 px-3">
              {cell.mark ? (
                <StatusMark kind={cell.mark} word={cell.markWord} size={30} wordSize={20} />
              ) : null}
              {cell.main && (
                <span className="text-[21px] leading-snug font-semibold text-paper">{cell.main}</span>
              )}
              {/* 出處是這一頁的重點：19px，被框起來的那一格用 paper 加深 */}
              <span className={`text-[19px] leading-snug ${on ? 'text-paper' : 'text-muted'}`}>
                <span aria-hidden>↳ </span>
                {cell.source}
              </span>
            </Framed>
          </div>
        );
      })}
    </>
  );
}

/* ── 成果：文件 ───────────────────────────────────────── */

function DocOutput({ pick }: { pick: Focus }) {
  return (
    <AppWindow
      title={DOC.file}
      right={DOC.note}
      label={DOC.file}
      className="min-h-0"
      bodyClassName="flex flex-col justify-center gap-4 px-8 py-6"
      footer={DOC.footer}
    >
      <Framed pick={pick} className="px-3">
        <p className="font-display text-[30px] font-bold text-paper"># {DOC.title}</p>
      </Framed>
      {DOC.blocks.map((block) => (
        <Framed key={block.heading} spot={block.spot} pick={pick} className="flex flex-col gap-1 px-4 py-2.5">
          <p className="text-[24px] font-bold text-paper">## {block.heading}</p>
          {block.lines.map((line, i) => (
            <p key={line} className="flex items-center gap-3 text-[23px] leading-normal text-paper">
              {line}
              {block.mark && i === block.lines.length - 1 && (
                <StatusMark kind={block.mark} word={block.markWord} size={28} wordSize={19} />
              )}
            </p>
          ))}
        </Framed>
      ))}
    </AppWindow>
  );
}

/* ── 關鍵處的外框 ─────────────────────────────────────── */

/**
 * 每一格、每一段都包一層：平常是 3px 透明框（版面不跳），
 * 是關鍵處而且被選到（或選「全部」）就換成 acid 實線框 + 左上角編號；
 * 選了別處時其他東西變淡。
 */
function Framed({
  spot,
  pick,
  className = '',
  children,
}: {
  spot?: SpotNo;
  pick: Focus;
  className?: string;
  children: ReactNode;
}) {
  const on = spot !== undefined && (pick === 'all' || pick === spot);
  const dim = pick !== 'all' && !on;
  return (
    <div
      className={`relative rounded-xl border-[3px] transition-[opacity,border-color] duration-300 ${
        on ? 'border-acid' : 'border-transparent'
      } ${dim ? 'opacity-40' : ''} ${className}`}
    >
      {on && (
        <Badge size={30} tone="acid" fontSize={17} className="absolute -top-3.5 -left-3.5">
          {spot}
        </Badge>
      )}
      {children}
    </div>
  );
}

/* ── 右邊的說明 ───────────────────────────────────────── */

function SidePanel({
  pick,
  spots,
  headline,
}: {
  pick: Focus;
  spots: Record<SpotNo, Spot>;
  /** 「全部」時的大標（表格、文件各一句） */
  headline: string;
}) {
  const shell =
    'slide-enter elevate flex min-h-0 flex-col gap-5 rounded-2xl border-frame border-line bg-panel p-7';

  if (pick === 'all') {
    return (
      <section aria-live="polite" aria-label="三處重點" className={shell}>
        <SectionLabel>{TEXT.allTitle}</SectionLabel>
        <p className="text-[28px] leading-snug font-bold text-paper">
          <TailText text={headline} />
        </p>
        <ol className="mt-2 flex flex-col gap-5">
          {SPOT_NOS.map((no) => (
            <li key={no} className="flex items-start gap-4">
              <Badge size={36} tone="acid" fontSize={19}>
                {no}
              </Badge>
              <span className="flex min-w-0 flex-col gap-1 pt-0.5">
                <span className="text-[23px] leading-snug font-semibold text-paper">
                  {spots[no].title}
                </span>
                <span className="text-[19px] leading-snug text-muted">
                  {TEXT.resultPrefix}
                  {spots[no].result}
                </span>
              </span>
            </li>
          ))}
        </ol>
        {TEXT.allFootnote && (
          <p className="mt-auto text-[20px] leading-snug text-muted">
            <TailText text={TEXT.allFootnote} />
          </p>
        )}
      </section>
    );
  }

  const spot = spots[pick];
  return (
    <section aria-live="polite" aria-label={`第 ${pick} 處`} className={shell}>
      <p className="flex items-start gap-3">
        <Badge size={40} tone="acid" fontSize={21}>
          {pick}
        </Badge>
        <span className="pt-0.5 text-[28px] leading-snug font-bold text-paper">{spot.title}</span>
      </p>

      <div className="flex flex-col gap-2">
        <SectionLabel>{TEXT.sourceLabel}</SectionLabel>
        {spot.source.map((line) => (
          <span
            key={line}
            className={`rounded-lg bg-ink-soft px-4 py-2 font-mono text-[20px] leading-snug text-paper ${thinFrame} border-line`}
          >
            {line}
          </span>
        ))}
      </div>

      <svg viewBox="0 0 40 36" className="h-9 w-10 self-center" aria-hidden>
        <path
          d="M20 2 V28 M9 18 L20 30 L31 18"
          fill="none"
          stroke="var(--color-acid)"
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="flex flex-col gap-2">
        <SectionLabel>{TEXT.resultLabel}</SectionLabel>
        <p className="rounded-lg border-l-[6px] border-l-acid bg-panel-lift px-4 py-3 text-[24px] leading-snug font-bold text-paper">
          {spot.result}
        </p>
      </div>

      <div
        className={`mt-auto flex flex-col gap-1.5 rounded-xl bg-highlight px-5 py-4 ${thinFrame} border-line`}
      >
        <p className="text-[19px] font-bold text-paper">{TEXT.whyLabel}</p>
        <p className="text-[22px] leading-relaxed text-paper">
          <TailText text={spot.why} />
        </p>
      </div>
    </section>
  );
}
