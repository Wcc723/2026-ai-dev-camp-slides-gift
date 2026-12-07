/** 一個點：[x, y]（SVG 座標） */
export type Point = readonly [number, number];

/**
 * 穿過每一個點的平滑曲線（Catmull-Rom 換成三次貝茲），回傳 SVG path 的 d。
 * 時間軸的信心曲線與路線圖的路都用它。
 */
export function smoothPath(points: readonly Point[]) {
  let d = `M${points[0][0]},${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return d;
}
