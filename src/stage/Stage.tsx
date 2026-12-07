import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

/** 舞台基準尺寸：所有版面都以這組座標撰寫 */
export const STAGE_WIDTH = 1920;
export const STAGE_HEIGHT = 1080;

/**
 * 頁首、頁尾在 1920×1080 時的高度。實際高度會乘上 SlideTemplate 的 chromeScale
 * （跟著視窗等比縮放），但內容區永遠以 1920×920 的舞台像素排版。
 */
export const HEADER_HEIGHT = 84;
export const FOOTER_HEIGHT = 76;

/** 內容區：舞台扣掉頁首頁尾。按 H 隱藏頁首頁尾時換成整個 1080 */
export const CONTENT_HEIGHT = STAGE_HEIGHT - HEADER_HEIGHT - FOOTER_HEIGHT;

/**
 * 等比縮放的舞台：把 width×height（預設 1920×1080）的內容等比縮放，置中放進父層的空間。
 * 父層要有確定的大小（例如 flex 欄裡 `min-h-0 flex-1` 的那一格），縮放倍率跟著父層變。
 *
 * 投影、直播、錄影、不同解析度的螢幕看到的排版完全一致，
 * 所有子元件都可以直接用舞台像素寫死尺寸，不需要寫 RWD。
 *
 * 頁首、頁尾不放在舞台裡：它們貼齊視窗、撐滿寬度，高度跟著視窗等比縮放（見 SlideTemplate），
 * 視窗比 16:9 寬或窄時，導覽列還是滿版，只有中間的內容區置中縮放。
 */
export function Stage({
  width = STAGE_WIDTH,
  height = STAGE_HEIGHT,
  children,
}: {
  width?: number;
  height?: number;
  children: ReactNode;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;

    const update = () =>
      setScale(Math.min(box.clientWidth / width, box.clientHeight / height));

    update();
    const observer = new ResizeObserver(update);
    observer.observe(box);
    return () => observer.disconnect();
  }, [width, height]);

  return (
    <div
      ref={boxRef}
      className="grid size-full place-items-center overflow-hidden"
    >
      {/* 外層是「縮放後」的尺寸，讓置中照常運作；內層才是實際的舞台 */}
      <div
        className="relative"
        style={{ width: width * scale, height: height * scale }}
      >
        <div
          className="absolute top-0 left-0"
          style={{
            width,
            height,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
