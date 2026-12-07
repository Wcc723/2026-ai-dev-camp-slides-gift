import { Fragment, type ReactNode } from 'react';
import {
  poseStyle,
  SPRING_EASE,
  useEntered,
  type Fade,
  type Pose,
} from './motion';
import { solidFrame, thinFrame } from './tones';

/**
 * 概念動畫的舞台：一張固定座標的畫布，東西用 transform 從 A 移到 B。
 *
 * 何時用：要演出「東西怎麼變」：資料流進 Agent、檔案被讀走、卡片換位置。
 * 何時不要用：只是一張表、一段文字一段一段出現 → 用一般排版加 animate-* class 就好。
 *
 * 寫法（一頁的骨架）：
 *   const PHASES = [{ name: '讀檔' }, { name: '改寫' }, { name: '回報', caption: '…' }];
 *   const HOLD = [1400, 1600, 1600];
 *   const s = useStepper(PHASES.length - 1, HOLD);
 *   <SceneFrame phases={PHASES} phase={s.frame} run={s.run} onGo={s.go} onReplay={s.replay}
 *               width={1600} height={560}>
 *     <Mover pose={s.frame >= 1 ? { x: 900, y: 120 } : { x: 80, y: 120 }} w={220} h={120}>…</Mover>
 *   </SceneFrame>
 *
 * 規則：
 * - 畫布裡每一樣東西都一直掛著，只換 pose；不要用 && 讓它出現消失（會跳動、量不到）。
 * - 起點、終點都要在畫布裡；要藏起來就 o: 0。移出畫布外會被溢出稽核抓到。
 * - 不要量 DOM（舞台是縮放過的），座標全部寫成常數。
 * - 旋轉、縮放一律以中心為原點（origin-center），整套只有這一種慣例。
 */

export interface Phase {
  /** 階段膠囊上的字（2–6 個字） */
  name: string;
  /** 這一階段在演什麼：一句話（約 40 字以內，字幕列只有一行）。都不給就不畫字幕列 */
  caption?: string;
}

/* ── 畫布上的東西 ───────────────────────────────────────── */

export interface MoverProps {
  pose: Pose;
  /** 寬高（舞台像素）。旋轉、縮放以這個框的中心為原點 */
  w: number;
  h: number;
  delay?: number;
  /** 移動花幾毫秒，預設 950 */
  ms?: number;
  /** 疊放順序，預設 1 */
  layer?: number;
  /** 變成 o 0 時怎麼消失，預設 late（走到最後才淡掉） */
  fade?: Fade;
  ease?: string;
  className?: string;
  children: ReactNode;
}

/** 會動的外框：只負責位置，內容自己畫。o 為 0 時不吃點擊、螢幕閱讀器也略過 */
export function Mover({
  pose,
  w,
  h,
  delay = 0,
  ms,
  layer = 1,
  fade,
  ease,
  className = '',
  children,
}: MoverProps) {
  const hidden = (pose.o ?? 1) === 0;
  return (
    <div
      className={`absolute top-0 left-0 origin-center ${hidden ? 'pointer-events-none' : ''} ${className}`}
      style={{
        width: w,
        height: h,
        zIndex: layer,
        ...poseStyle(pose, { delay, ms, fade, ease }),
      }}
      aria-hidden={hidden || undefined}
    >
      {children}
    </div>
  );
}

/** 不會動的東西：直接擺在畫布座標上 */
export function Place({
  x,
  y,
  w,
  h,
  layer = 0,
  className = '',
  children,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  layer?: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`absolute ${className}`}
      style={{ left: x, top: y, width: w, height: h, zIndex: layer }}
    >
      {children}
    </div>
  );
}

/**
 * 蓋章：on 變成 true 時從 0 彈到原尺寸（✓、✕、小標籤）。
 * 掛上去那一刻就 on 的，也會等兩幀才彈，所以第 1 階段一樣看得到蓋章。
 */
export function Stamp({
  on,
  x,
  y,
  w,
  h,
  r = 0,
  delay = 0,
  layer = 6,
  children,
}: {
  on: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
  /** 蓋歪一點比較像章，例如 -8 */
  r?: number;
  delay?: number;
  layer?: number;
  children: ReactNode;
}) {
  const entered = useEntered();
  const shown = on && entered;
  return (
    <Mover
      pose={{ x, y, r, s: shown ? 1 : 0.2, o: shown ? 1 : 0 }}
      w={w}
      h={h}
      ms={420}
      delay={shown ? delay : 0}
      layer={layer}
      fade="even"
      ease={SPRING_EASE}
    >
      <div className="flex size-full items-center justify-center">{children}</div>
    </Mover>
  );
}

/**
 * 掛上去時先在 from，兩幀之後移到 pose：第 1 階段一開始就要動的東西用它。
 * 之後換階段時照常換 pose，跟 Mover 一樣。重播時靠 SceneFrame 的 run 重新掛載。
 */
export function EnterMover({
  from,
  pose,
  ...rest
}: Omit<MoverProps, 'pose'> & { from: Pose; pose: Pose }) {
  const entered = useEntered();
  return <Mover pose={entered ? pose : from} {...rest} />;
}

/* ── 控制列 ─────────────────────────────────────────────── */

/** ↻ 重播 */
export function ReplayButton({
  onClick,
  label = '重播',
  size = 'md',
  className = '',
}: {
  onClick: () => void;
  label?: string;
  /** md：高 44、字 19；sm：高 40、字 18（放在視窗標題列，md 視窗的標題列 52 放得下；遠處用簡報筆也點得準） */
  size?: 'md' | 'sm';
  className?: string;
}) {
  const sm = size === 'sm';
  return (
    <button
      type="button"
      onClick={onClick}
      className={`pressable inline-flex shrink-0 items-center rounded-full bg-panel font-bold whitespace-nowrap text-paper hover:bg-panel-lift ${thinFrame} border-line ${
        sm ? 'h-10 gap-1.5 px-3.5 text-[18px]' : 'h-11 gap-2 px-5 text-[19px]'
      } ${className}`}
    >
      <span aria-hidden className={sm ? 'text-[20px] leading-none' : 'text-[22px] leading-none'}>
        ↻
      </span>
      {label}
    </button>
  );
}

/**
 * 階段膠囊：1 讀檔 → 2 改寫 → 3 回報，點了跳到那一段（並停止自動播放）。
 * 現在這一段：實心 acid；走過的：highlight；還沒到的：白底。最右邊是重播。
 * lead 放在最左邊（例如「以登入頁為例」的 Tag）。高 48。
 */
export function PhaseBar({
  phases,
  phase,
  onGo,
  onReplay,
  replayLabel,
  lead,
  label = '動畫階段',
  className = '',
}: {
  phases: readonly (Phase | string)[];
  phase: number;
  onGo: (n: number) => void;
  /** 不給就不放重播鈕 */
  onReplay?: () => void;
  /** 重播鈕上的字，預設「重播」 */
  replayLabel?: string;
  lead?: ReactNode;
  /** 這一排膠囊念給螢幕閱讀器的組名，預設「動畫階段」 */
  label?: string;
  className?: string;
}) {
  return (
    <div className={`flex h-12 shrink-0 items-center gap-2.5 ${className}`}>
      {lead}
      <div role="group" aria-label={label} className="flex items-center gap-2.5">
        {phases.map((item, i) => {
          const name = typeof item === 'string' ? item : item.name;
          const state = i === phase ? 'now' : i < phase ? 'done' : 'todo';
          return (
            <Fragment key={name}>
              {i > 0 && (
                <span
                  className="text-[20px] font-bold text-faint"
                  aria-hidden
                >
                  →
                </span>
              )}
              <button
                type="button"
                onClick={() => onGo(i)}
                aria-current={state === 'now' ? 'step' : undefined}
                className={`pressable inline-flex h-11 items-center gap-2 rounded-full px-4 text-[20px] font-semibold whitespace-nowrap border-line ${
                  state === 'now'
                    ? `bg-acid text-on-accent ${solidFrame}`
                    : state === 'done'
                      ? `bg-highlight text-paper ${thinFrame}`
                      : `bg-panel text-paper hover:bg-panel-lift ${thinFrame}`
                }`}
              >
                <span className="font-display font-bold">{i + 1}</span>
                {name}
              </button>
            </Fragment>
          );
        })}
      </div>
      {onReplay && (
        <ReplayButton onClick={onReplay} label={replayLabel} className="ml-auto" />
      )}
    </div>
  );
}

/**
 * 一段概念動畫的整個框：上面 PhaseBar、中間固定座標的畫布、下面（有寫 caption 才有）一行字幕。
 *
 * width × height 是畫布的座標框，放在剩下的空間正中間；畫布外框撐滿剩下的寬高。
 * 所以座標框要比可用空間小：一頁有導言時可用約 1824 × 785，扣掉 PhaseBar 60、字幕 76，
 * 畫布外框約 1824 × 650，座標框建議 ≤ 1780 × 630。
 * 最後一階段是結論，字幕換成 highlight 底。
 */
export function SceneFrame({
  phases,
  phase,
  run,
  onGo,
  onReplay,
  replayLabel,
  phasesLabel,
  width,
  height,
  lead,
  label,
  children,
}: {
  phases: readonly Phase[];
  phase: number;
  /** useStepper 的 run：畫布內容用它當 key，重播時重新掛載 */
  run: number;
  onGo: (n: number) => void;
  onReplay: () => void;
  /** 重播鈕上的字，預設「重播」（轉給 PhaseBar） */
  replayLabel?: string;
  /** 階段膠囊那一排念給螢幕閱讀器的組名，預設「動畫階段」（轉給 PhaseBar 的 label） */
  phasesLabel?: string;
  /** 座標框的寬高（舞台像素） */
  width: number;
  height: number;
  lead?: ReactNode;
  /** 畫布整體在演什麼（念給螢幕閱讀器聽），會接上目前階段的名稱 */
  label?: string;
  children: ReactNode;
}) {
  const current = phases[Math.min(Math.max(phase, 0), phases.length - 1)];
  const hasCaption = phases.some((p) => p.caption);
  const last = phase >= phases.length - 1;
  const aria = [label, current?.name, current?.caption]
    .filter(Boolean)
    .join('：');

  return (
    <div className="flex size-full min-h-0 flex-col gap-3">
      <PhaseBar
        phases={phases}
        phase={phase}
        onGo={onGo}
        onReplay={onReplay}
        replayLabel={replayLabel}
        label={phasesLabel}
        lead={lead}
      />
      <div
        className="relative min-h-0 w-full flex-1 rounded-2xl border-frame border-line bg-panel [contain:paint]"
        role="img"
        aria-label={aria}
      >
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{ width, height }}
        >
          <Fragment key={run}>{children}</Fragment>
        </div>
      </div>
      {hasCaption && (
        <p
          aria-live="polite"
          className={`flex h-16 shrink-0 items-center rounded-2xl border-frame border-line px-6 text-[24px] leading-snug font-bold text-paper transition-colors duration-300 ${
            last ? 'bg-highlight' : 'bg-panel'
          }`}
        >
          {current?.caption ?? ''}
        </p>
      )}
    </div>
  );
}
