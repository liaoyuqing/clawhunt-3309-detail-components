/**
 * 日期展示：接受 YYYY-MM-DD / ISO8601 / 时间戳（毫秒），统一输出 YYYY-MM-DD。
 * 按字符串取值而非本地时区换算，避免跨时区偏移一天。
 */
export function formatDate(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === '') return '';
  if (typeof value === 'number') {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + month + '-' + day;
  }
  const text = String(value).trim();
  const matched = /^(\d{4})-(\d{2})-(\d{2})/.exec(text);
  if (matched) return matched[1] + '-' + matched[2] + '-' + matched[3];
  const d = new Date(text);
  if (Number.isNaN(d.getTime())) return '';
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + month + '-' + day;
}
