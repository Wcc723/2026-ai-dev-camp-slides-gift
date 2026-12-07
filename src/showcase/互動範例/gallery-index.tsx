import { useSearchParams } from 'react-router-dom';
import { Badge } from '../../components/demo-kit';
import { galleryGroups, LEAD_PAGES } from './gallery-order';
import { KIT_NAMES_BY_STEP } from './kit-names';

/**
 * 範例集的目錄：每一組一欄，點元件名稱直接跳到那一頁。
 *
 * - 欄標題：組別字母（跟檔名開頭 a-、b-… 對得上）+ 組名 + 頁碼範圍，下面一行小字是程式碼在哪裡
 * - 每一項：元件名稱（等寬字）+ 頁名，右邊是頁碼，講師說「翻到第 14 頁」學員對得上
 * - 零件盒那一欄比較窄，每一項下面列出那一頁展示的零件名稱
 *
 * 跳頁用一般的瀏覽紀錄（不是 replace），看完一個元件按瀏覽器的「上一頁」就回到目錄。
 *
 * 元件名稱取自每一頁導言（description）全形冒號前面的英文名稱，括號裡的檔名不算，
 * 例如「IssueSpotter（b-issue-spotter.tsx）：AI 的產出…」→ IssueSpotter。
 */
function componentName(description?: string) {
  const head = description?.split('：')[0]?.trim() ?? '';
  const match = /^([A-Za-z][\w.]*)(?:（[^）]*）)?$/.exec(head);
  return match ? match[1] : null;
}

/** 欄標題已經寫了組名，頁名開頭重複的「零件盒：」拿掉，窄欄才不會換行 */
function shortTitle(title: string, groupLabel: string) {
  const prefix = `${groupLabel}：`;
  return title.startsWith(prefix) ? title.slice(prefix.length) : title;
}

/** 每一組第一頁的頁碼（1 起算） */
function groupStarts() {
  let page = LEAD_PAGES + 1;
  return galleryGroups.map((group) => {
    const start = page;
    page += group.steps.length;
    return start;
  });
}

export function PatternIndexDemo() {
  const [, setSearchParams] = useSearchParams();
  const starts = groupStarts();

  const jump = (page: number) =>
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev);
      params.set('s', String(page));
      return params;
    });

  return (
    <div className="grid size-full grid-cols-[0.7fr_repeat(4,minmax(0,1fr))] gap-5">
      {galleryGroups.map((group, groupIndex) => {
        const start = starts[groupIndex];
        const end = start + group.steps.length - 1;
        return (
          <section
            key={group.key}
            aria-label={group.letter ? `${group.letter} 組：${group.label}` : group.label}
            className="flex min-h-0 flex-col rounded-2xl border-frame border-line bg-panel p-4"
          >
            <button
              type="button"
              onClick={() => jump(start)}
              disabled={group.steps.length === 0}
              className="pressable rounded-xl border-l-[6px] border-l-acid bg-panel-lift px-4 py-3 text-left"
            >
              <span className="flex items-center gap-2.5">
                {group.letter && (
                  <Badge size={34} fontSize={20} label={`${group.letter} 組`}>
                    {group.letter}
                  </Badge>
                )}
                <span className="min-w-0 font-display text-[28px] leading-tight font-bold text-paper">
                  {group.label}
                </span>
              </span>
              <span className="mt-1.5 block text-[19px] leading-snug text-muted">{group.note}</span>
              <span className="mt-1 flex items-baseline justify-between gap-3 font-mono text-[18px]">
                <span className="text-faint">{group.files}</span>
                {group.steps.length > 0 && (
                  <span className="shrink-0 text-muted">
                    p.{start}–{end}
                  </span>
                )}
              </span>
            </button>

            <ol className="mt-3 flex min-h-0 flex-1 flex-col justify-start gap-1.5">
              {group.steps.map((step, stepIndex) => {
                if (step.body.kind === 'title') return null;
                const name = componentName(step.description);
                const parts = KIT_NAMES_BY_STEP[step.id];
                const page = start + stepIndex;
                return (
                  <li key={step.id}>
                    <button
                      type="button"
                      onClick={() => jump(page)}
                      aria-label={`第 ${page} 頁：${step.title}`}
                      className="flex w-full items-start gap-3 rounded-lg border-l-[3px] border-transparent px-3 py-2.5 text-left hover:border-l-acid hover:bg-panel-lift"
                    >
                      <span className="min-w-0 flex-1">
                        {name && (
                          <span className="block font-mono text-[18px] text-acid">{name}</span>
                        )}
                        <span className="block text-[24px] leading-snug text-paper">
                          {shortTitle(step.title, group.label)}
                        </span>
                        {parts && (
                          <span className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-[17px] leading-normal text-muted">
                            {parts.map((part) => (
                              <span key={part}>{part}</span>
                            ))}
                          </span>
                        )}
                      </span>
                      <span className="shrink-0 pt-0.5 font-mono text-[18px] text-muted">
                        p.{page}
                      </span>
                    </button>
                  </li>
                );
              })}
              {group.steps.length === 0 && (
                <li className="px-3 py-2 text-[19px] text-faint">製作中</li>
              )}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
