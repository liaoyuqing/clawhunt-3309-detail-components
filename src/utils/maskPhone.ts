/**
 * 手机号脱敏：11 位手机号保留前 3 后 4，中间固定 4 个星号。
 * maskPhone('13800001111') => '138****1111'
 */
export function maskPhone(phone: string | null | undefined): string {
  if (phone === null || phone === undefined) return '';
  const digits = String(phone).replace(/[^0-9]/g, '');
  if (digits.length === 0) return '';
  if (digits.length === 11) return digits.slice(0, 3) + '****' + digits.slice(7);
  if (digits.length <= 4) return '*'.repeat(digits.length);
  return digits.slice(0, 2) + '*'.repeat(Math.max(4, digits.length - 6)) + digits.slice(-4);
}

/** 判断是否形如 11 位手机号，用于决定是否渲染「查看」按钮 */
export function isMobilePhone(phone: string | null | undefined): boolean {
  if (!phone) return false;
  return /^[0-9]{11}$/.test(String(phone).replace(/[^0-9]/g, ''));
}
