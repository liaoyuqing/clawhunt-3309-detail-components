import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { PageHeader } from '../PageHeader';
interface HarnessProps {
  canGoBack?: boolean;
  fallbackPath?: string;
}

function LocationProbe() {
  const location = useLocation();
  return <span data-testid="location">{location.pathname + location.search}</span>;
}

function Harness(props: HarnessProps) {
  return (
    <PageHeader
      title="会员企业详情"
      subtitle="演示页：企业信息均为虚构数据"
      fallbackPath={props.fallbackPath ?? '/demo/list'}
      canGoBack={props.canGoBack}
      statusBadges={[{ label: '已认证会员', theme: 'success' }]}
      primaryAction={{ key: 'edit', label: '编辑资料' }}
      secondaryAction={{ key: 'export', label: '导出档案' }}
      moreActions={[{ key: 'history', label: '变更记录' }]}
      defaultTab="overview"
      tabs={[
        { key: 'overview', label: '基本资料', content: <span>基本资料内容</span> },
        { key: 'business', label: '业务信息', content: <span>业务信息内容</span> },
        { key: 'access', label: '权限与审计', content: <span>权限与审计内容</span> },
      ]}
    />
  );
}

function renderAt(path: string, props: HarnessProps = {}) {
  return render(
    <MemoryRouter initialEntries={['/demo/list', path]} initialIndex={1}>
      <LocationProbe />
      <Routes>
        <Route path="/demo/detail" element={<Harness {...props} />} />
        <Route path="/demo/list" element={<div>会员列表页</div>} />
        <Route path="/demo/other" element={<div>其他回退页</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('PageHeader', () => {
  it('AC2 切换标签页后地址栏写入 tab 参数，刷新（重新挂载）仍停留在同一标签页', async () => {
    const user = userEvent.setup();
    const first = renderAt('/demo/detail');

    expect(screen.getByRole('tab', { name: '基本资料' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('基本资料内容')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: '业务信息' }));

    expect(screen.getByTestId('location')).toHaveTextContent('/demo/detail?tab=business');
    expect(screen.getByRole('tab', { name: '业务信息' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('业务信息内容')).toBeInTheDocument();

    // 模拟刷新：丢弃组件内状态，直接用当前地址重新挂载整页
    first.unmount();
    renderAt('/demo/detail?tab=business');

    expect(screen.getByRole('tab', { name: '业务信息' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: '基本资料' })).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByText('业务信息内容')).toBeInTheDocument();
  });

  it('AC2 默认标签不写入 URL，保持地址干净', async () => {
    const user = userEvent.setup();
    renderAt('/demo/detail?tab=business');
    await user.click(screen.getByRole('tab', { name: '基本资料' }));
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/demo\/detail$/);
  });

  it('AC2 切换标签页时保留其余查询参数', async () => {
    const user = userEvent.setup();
    renderAt('/demo/detail?drawer=company:c-1001');
    await user.click(screen.getByRole('tab', { name: '权限与审计' }));
    const location = screen.getByTestId('location').textContent ?? '';
    expect(location).toContain('tab=access');
    expect(location).toContain('drawer=company%3Ac-1001');
  });

  it('AC2 非法 tab 值回落到第一个标签且不报错', () => {
    renderAt('/demo/detail?tab=unknown-key');
    expect(screen.getByRole('tab', { name: '基本资料' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('基本资料内容')).toBeInTheDocument();
  });

  it('无历史记录时返回按钮回到 fallbackPath', async () => {
    const user = userEvent.setup();
    renderAt('/demo/detail', { canGoBack: false, fallbackPath: '/demo/other' });
    await user.click(screen.getByRole('button', { name: '返回' }));
    expect(screen.getByText('其他回退页')).toBeInTheDocument();
  });

  it('有历史记录时返回按钮执行后退而不是跳 fallbackPath', async () => {
    const user = userEvent.setup();
    renderAt('/demo/detail', { canGoBack: true, fallbackPath: '/demo/other' });
    await user.click(screen.getByRole('button', { name: '返回' }));
    expect(screen.getByText('会员列表页')).toBeInTheDocument();
  });

  it('渲染状态标签区与操作区', () => {
    renderAt('/demo/detail');
    expect(screen.getByText('已认证会员')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '编辑资料' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '导出档案' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /更多/ })).toBeInTheDocument();
  });
});
