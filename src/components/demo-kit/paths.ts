/**
 * 箭頭的路徑產生器：給起點、終點，回傳 SVG path 的 d 字串，交給 ArrowLayer 畫。
 *
 * 何時用：圖解或概念動畫裡要連線，而且兩端的座標是你自己定的常數。
 * 何時不要用：不要去量 DOM 拿座標再算線（舞台是縮放過的，量到的數字會錯）；
 * 座標一律從版面常數算出來。
 *
 * 四種線：
 * - straight(from, to)：直線
 * - bezier(from, to, bend)：往一側彎的弧線，bend 是彎的量（正負決定往哪邊彎）
 * - leader(from, to)：引線，水平出發 → 斜過去 → 水平進入（標註、說明卡連到原文）
 * - elbow(from, to, 'hv' | 'vh', radius)：直角折線，轉角帶圓角（流程圖、樹狀圖）
 * - sCurve(from, to)：上下兩層節點之間的 S 形曲線（決策樹）
 */

export type Pt = readonly [number, number];

export function straight([x1, y1]: Pt, [x2, y2]: Pt) {
  return `M ${x1} ${y1} L ${x2} ${y2}`;
}

/** 二次貝茲曲線：控制點在中點往法線方向推 bend 像素 */
export function bezier([x1, y1]: Pt, [x2, y2]: Pt, bend = 0) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const cx = (x1 + x2) / 2 - ((y2 - y1) / len) * bend;
  const cy = (y1 + y2) / 2 + ((x2 - x1) / len) * bend;
  return `M ${x1} ${y1} Q ${round(cx)} ${round(cy)} ${x2} ${y2}`;
}

/** 引線：兩端各留 stub 像素的水平段，中間斜線 */
export function leader([x1, y1]: Pt, [x2, y2]: Pt, stub = 18) {
  const dir = x2 >= x1 ? 1 : -1;
  return `M ${x1} ${y1} H ${x1 + stub * dir} L ${x2 - stub * dir} ${y2} H ${x2}`;
}

/**
 * 直角折線。hv：先水平再垂直；vh：先垂直再水平。radius 是轉角的圓角（0 就是尖角）。
 */
export function elbow(
  [x1, y1]: Pt,
  [x2, y2]: Pt,
  mode: 'hv' | 'vh' = 'hv',
  radius = 12,
) {
  const dx = Math.sign(x2 - x1) || 1;
  const dy = Math.sign(y2 - y1) || 1;
  const r = Math.min(radius, Math.abs(x2 - x1), Math.abs(y2 - y1));
  if (mode === 'hv') {
    return `M ${x1} ${y1} H ${x2 - r * dx} Q ${x2} ${y1} ${x2} ${y1 + r * dy} V ${y2}`;
  }
  return `M ${x1} ${y1} V ${y2 - r * dy} Q ${x1} ${y2} ${x1 + r * dx} ${y2} H ${x2}`;
}

/** 上下兩層之間的 S 形曲線（起點在上層底邊、終點在下層頂邊） */
export function sCurve([x1, y1]: Pt, [x2, y2]: Pt) {
  const mid = round((y1 + y2) / 2);
  return `M ${x1} ${y1} C ${x1} ${mid}, ${x2} ${mid}, ${x2} ${y2}`;
}

/** 兩點的中點，擺 ArrowLabel 用 */
export function midpoint([x1, y1]: Pt, [x2, y2]: Pt): Pt {
  return [round((x1 + x2) / 2), round((y1 + y2) / 2)];
}

function round(n: number) {
  return Math.round(n * 10) / 10;
}
