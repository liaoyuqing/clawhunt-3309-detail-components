import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import DetailDemo from './DetailDemo';

function LocationProbe() {
  const location = useLocation();
  return <span data-testid="location">{location.pathname + location.search}</span>;
}

function renderPage(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <LocationProbe />
      <Routes>
        <Route path="/demo/detail" element={<DetailDemo />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('演示页 /demo/detail', () => {
  it('AC1 直接访问 drawer=company:c-1002 的链接，抽屉自动打开并加载该企业', () => {
    renderPage('/demo/detail?drawer=company:c-1002&tab=business');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(document.getElementById('detail-drawer-title')).toHaveTextContent('青壤数据服务（虚构）有限公司');
    expect(screen.getByRole('tab', { name: '业务信息' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getAllByText('DEMO-CREDIT-0002').length).toBeGreaterThan(0);
  });

  it('AC2 切换标签页后地址携带 tab，重新挂载仍停留在该标签页', async () => {
    const user = userEvent.setup();
    const first = renderPage('/demo/detail');

    await user.click(screen.getByRole('tab', { name: '权限与审计' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/demo/detail?tab=access');

    first.unmount();
    renderPage('/demo/detail?tab=access');
    expect(screen.getByRole('tab', { name: '权限与审计' })).toHaveAttribute('aria-selected', 'true');
  });

  it('AC3 演示页展示 1,234.56 与空值破折号', () => {
    renderPage('/demo/detail?tab=business');
    expect(screen.getAllByText('1,234.56').length).toBeGreaterThan(0);
    expect(screen.getAllByText('—').length).toBeGreaterThan(0);
  });

  it('AC4 关闭权限码时不出现「查看」按钮，打开后点击写入一条审计记录', async () => {
    const user = userEvent.setup();
    renderPage('/demo/detail?tab=access');

    expect(screen.queryByRole('button', { name: '查看' })).toBeNull();
    expect(screen.getByText('暂无记录：在任意 maskedPhone 字段点击「查看」后写入。')).toBeInTheDocument();

    await user.click(screen.getByRole('switch'));

    const viewButtons = screen.getAllByRole('button', { name: '查看' });
    expect(viewButtons.length).toBeGreaterThan(0);
    await user.click(viewButtons[0]);

    const auditList = screen.getByTestId('audit-log');
    expect(within(auditList).getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByText('13800001111')).toBeInTheDocument();
  });

  it('列表「查看详情」按钮把 drawer 参数写入地址并打开抽屉', async () => {
    const user = userEvent.setup();
    renderPage('/demo/detail');

    const detailButtons = screen.getAllByRole('button', { name: '查看详情' });
    await user.click(detailButtons[2]);

    expect(screen.getByTestId('location')).toHaveTextContent('drawer=company%3Ac-1003');
    expect(document.getElementById('detail-drawer-title')).toHaveTextContent('澜图精密制造（虚构）有限公司');
  });
});
