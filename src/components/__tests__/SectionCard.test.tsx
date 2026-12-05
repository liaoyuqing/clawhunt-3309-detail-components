import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SectionCard } from '../SectionCard';

describe('SectionCard', () => {
  it('渲染标题、操作区与内容', () => {
    render(
      <SectionCard title="企业概况" actions={<button type="button">导出</button>}>
        <span>卡片内容</span>
      </SectionCard>,
    );
    expect(screen.getByText('企业概况')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '导出' })).toBeInTheDocument();
    expect(screen.getByText('卡片内容')).toBeVisible();
  });

  it('可折叠卡片点击后隐藏内容并切换 aria-expanded', async () => {
    const onToggle = vi.fn();
    const user = userEvent.setup();
    render(
      <SectionCard title="值类型对照" collapsible onToggle={onToggle}>
        <span>卡片内容</span>
      </SectionCard>,
    );

    const toggle = screen.getByRole('button', { name: '收起' });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    await user.click(toggle);

    expect(onToggle).toHaveBeenCalledWith(true);
    expect(screen.getByRole('button', { name: '展开' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('卡片内容')).not.toBeVisible();
  });

  it('defaultCollapsed 为 true 时初始折叠', () => {
    render(
      <SectionCard title="会员权益" collapsible defaultCollapsed>
        <span>卡片内容</span>
      </SectionCard>,
    );
    expect(screen.getByRole('button', { name: '展开' })).toBeInTheDocument();
    expect(screen.getByText('卡片内容')).not.toBeVisible();
  });
});
