import { describe, expect, it } from 'vitest';
import { formatMoney } from '../formatMoney';
import { maskPhone } from '../maskPhone';
import { formatDate } from '../formatDate';

describe('formatMoney（整数分转元）', () => {
  it('AC3 money 类型传入 123456 显示 1,234.56', () => {
    expect(formatMoney(123456)).toBe('1,234.56');
  });

  it('AC3 千分位与两位小数：100 分显示 1.00、0 分显示 0.00', () => {
    expect(formatMoney(100)).toBe('1.00');
    expect(formatMoney(0)).toBe('0.00');
  });

  it('AC3 负数保留符号并且不丢分位：-1 分显示 -0.01', () => {
    expect(formatMoney(-1)).toBe('-0.01');
    expect(formatMoney(-25800)).toBe('-258.00');
  });

  it('AC3 大额金额不因浮点除法丢精度', () => {
    expect(formatMoney(9007199254740991)).toBe('90,071,992,547,409.91');
  });

  it('AC3 空值显示破折号而不是 NaN', () => {
    expect(formatMoney(null)).toBe('—');
    expect(formatMoney(undefined)).toBe('—');
    expect(formatMoney('')).toBe('—');
  });
});

describe('maskPhone / formatDate 辅助函数', () => {
  it('11 位手机号保留前 3 后 4，中间 4 个星号', () => {
    expect(maskPhone('13800001111')).toBe('138****1111');
  });

  it('日期按字符串取值，不受时区影响', () => {
    expect(formatDate('2026-04-09T23:30:00+08:00')).toBe('2026-04-09');
    expect(formatDate('')).toBe('');
  });
});
