/**
 * 寫進剪貼簿：先用 Clipboard API，瀏覽器不給權限（沒有 https、iframe、舊瀏覽器）時
 * 退回「放一個看不見的 textarea、選取、execCommand('copy')」。回傳有沒有成功。
 *
 * 何時用：自己做的複製鈕。一般情況直接用 CopyButton 就好，它已經包好提示與計時。
 */
export async function writeClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '0';
    area.style.left = '0';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}
