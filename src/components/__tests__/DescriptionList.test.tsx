import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DescriptionList } from '../DescriptionList';
import type { DescriptionField } from '../../types';

const moneyFields: DescriptionField[] = [
  { key: 'amount', label: '合作金额', type: 'money', value: 123456 },
  { key: 'emptyAmount', label: '续约金额', type: 'money', value: null },
  { key: 'emptyText', label: '备注', value: '' },
];

const phoneField: DescriptionField = { key: 'phone', label: '联系电话', type: 'maskedPhone', value: '13800001111' };

describe('DescriptionList', () => {
  it('AC3 money 类型传入 123456 渲染 1,234.56，空值渲染破折号', () => {
    render(<DescriptionList fields={moneyFields} columns={3} />);
    expect(screen.getByText('1,234.56')).toBeInTheDocument();
    expect(screen.getByText('1,234.56')).toHaveClass('desc-list__money');
    expect(screen.getAllByText('—')).toHaveLength(2);
  });

  it('AC4 无权限时 maskedPhone 只显示脱敏号码，不渲染「查看」按钮', () => {
    const onAuditView = vi.fn();
    render(<DescriptionList fields={[phoneField]} recordId="c-1001" canViewPhone={false} onAuditView={onAuditView} />);
    expect(screen.getByText('138****1111')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '查看' })).toBeNull();
    expect(onAuditView).not.toHaveBeenCalled();
  });

  it('AC4 有权限点击「查看」时审计回调被调用 1 次，并展示完整号码', async () => {
    const onAuditView = vi.fn();
    const user = userEvent.setup();
    render(<DescriptionList fields={[phoneField]} recordId="c-1001" canViewPhone onAuditView={onAuditView} />);

    await user.click(screen.getByRole('button', { name: '查看' }));

    expect(onAuditView).toHaveBeenCalledTimes(1);
    expect(onAuditView).toHaveBeenCalledWith({ field: 'phone', recordId: 'c-1001', action: 'view_phone' });
    expect(screen.getByText('13800001111')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '收起' })).toBeInTheDocument();
  });

  it('AC4 有权限时重复展开不重复审计（auditOnce 默认开启）', async () => {
    const onAuditView = vi.fn();
    const user = userEvent.setup();
    render(<DescriptionList fields={[phoneField]} recordId="c-1001" canViewPhone onAuditView={onAuditView} />);

    await user.click(screen.getByRole('button', { name: '查看' }));
    await user.click(screen.getByRole('button', { name: '收起' }));
    await user.click(screen.getByRole('button', { name: '查看' }));

    expect(onAuditView).toHaveBeenCalledTimes(1);
  });

  it('maskedPhone 空值渲染破折号且不渲染「查看」按钮', () => {
    render(<DescriptionList fields={[{ ...phoneField, value: '' }]} canViewPhone recordId="c-1003" />);
    expect(screen.getByText('—')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '查看' })).toBeNull();
  });

  it('列数 1 至 4 通过 data-columns 暴露给网格样式', () => {
    const { rerender } = render(<DescriptionList fields={moneyFields} columns={4} />);
    expect(screen.getByTestId('description-list')).toHaveAttribute('data-columns', '4');
    rerender(<DescriptionList fields={moneyFields} columns={1} />);
    expect(screen.getByTestId('description-list')).toHaveAttribute('data-columns', '1');
  });

  it('tag / date / link / copyable 四种类型按类型渲染', async () => {
    const user = userEvent.setup();
    const fields: DescriptionField[] = [
      { key: 'tag', label: '等级', type: 'tag', value: '金卡会员', tagTheme: 'warning' },
      { key: 'date', label: '签约日期', type: 'date', value: '2026-04-09T08:30:00+08:00' },
      { key: 'link', label: '官网', type: 'link', value: '打开示例站点', href: 'https://example.com/docs' },
      { key: 'code', label: '信用代码', type: 'copyable', value: 'DEMO-COPY-0099' },
    ];
    render(<DescriptionList fields={fields} columns={2} />);

    expect(screen.getByText('金卡会员')).toBeInTheDocument();
    expect(screen.getByText('2026-04-09')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '打开示例站点' })).toHaveAttribute('href', 'https://example.com/docs');

    await user.click(screen.getByRole('button', { name: '复制信用代码' }));
    expect(await screen.findByText('已复制')).toBeInTheDocument();
  });
});
