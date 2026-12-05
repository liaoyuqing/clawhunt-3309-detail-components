/**
 * 整数分转元，纯整数运算，不使用浮点除法。
 * formatMoney(123456) => '1,234.56'
 */
export const EMPTY_TEXT = '—';

const groupFormatter = new Intl.NumberFormat('zh-CN', { useGrouping: true, maximumFractionDigits: 0 });

export function formatMoney(fen: number | string | null | undefined): string {
  if (fen === null || fen === undefined || fen === '') return EMPTY_TEXT;
  const raw = typeof fen === 'string' ? Number(fen) : fen;
  if (!Number.isFinite(raw)) return EMPTY_TEXT;
  const rounded = Math.trunc(raw);
  const negative = rounded < 0;
  const abs = Math.abs(rounded);
  const yuan = Math.trunc(abs / 100);
  const cents = abs % 100;
  const grouped = groupFormatter.format(yuan);
  const decimals = String(cents).padStart(2, '0');
  return (negative ? '-' : '') + grouped + '.' + decimals;
}
