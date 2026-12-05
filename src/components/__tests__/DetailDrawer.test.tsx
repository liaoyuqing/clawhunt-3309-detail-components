import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { DetailDrawer, parseDrawerParam } from '../DetailDrawer';

interface DemoRecord {
  id: string;
  name: string;
}

const records: DemoRecord[] = [
  { id: 'c-1001', name: '北辰示例科技有限公司' },
  { id: 'c-1002', name: '青壤数据服务（虚构）有限公司' },
  { id: 'c-1003', name: '澜图精密制造（虚构）有限公司' },
];

function LocationProbe() {
  const location = useLocation();
  return <span data-testid="location">{location.pathname + location.search}</span>;
}

function DrawerPage() {
  return (
    <DetailDrawer<DemoRecord>
      objectType="company"
      records={records}
      width={960}
      titleOf={(record) => record.name}
      subtitleOf={(record) => '示例副标题 ' + record.id}
      renderContent={(record) => <div data-testid="drawer-body">{'已加载记录：' + record.name}</div>}
      renderFooter={(record) => <button type="button">{'底部操作 ' + record.id}</button>}
    />
  );
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <LocationProbe />
      <Routes>
        <Route path="/demo/detail" element={<DrawerPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('DetailDrawer', () => {
  it('AC1 带 drawer=company:示例 id 的链接打开页面时抽屉自动打开并加载该记录', () => {
    renderAt('/demo/detail?drawer=company:c-1002');

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(document.getElementById('detail-drawer-title')).toHaveTextContent('青壤数据服务（虚构）有限公司');
    expect(screen.getByTestId('drawer-body')).toHaveTextContent('已加载记录：青壤数据服务（虚构）有限公司');
    expect(document.querySelector('.detail-drawer__counter')).toHaveTextContent('2 / 3');
  });

  it('AC1 没有 drawer 参数时不渲染抽屉', () => {
    renderAt('/demo/detail');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('AC1 非法 drawer 参数被忽略，抽屉保持关闭', () => {
    renderAt('/demo/detail?drawer=company');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('AC1 对象类型不在白名单时不打开抽屉', () => {
    renderAt('/demo/detail?drawer=member:c-1001');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('AC1 记录不存在时抽屉打开并给出提示', () => {
    renderAt('/demo/detail?drawer=company:c-9999');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(document.getElementById('detail-drawer-title')).toHaveTextContent('记录不存在');
  });

  it('AC1 Esc 关闭抽屉并从地址移除 drawer 参数', async () => {
    const user = userEvent.setup();
    renderAt('/demo/detail?drawer=company:c-1001&tab=overview');
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByTestId('location')).toHaveTextContent('/demo/detail?tab=overview');
  });

  it('AC1 列表上下文中「下一条」切换到下一条记录并同步地址', async () => {
    const user = userEvent.setup();
    renderAt('/demo/detail?drawer=company:c-1001');

    await user.click(screen.getByRole('button', { name: '下一条' }));

    expect(document.getElementById('detail-drawer-title')).toHaveTextContent('青壤数据服务（虚构）有限公司');
    expect(screen.getByTestId('location')).toHaveTextContent('drawer=company%3Ac-1002');
    expect(screen.getByRole('button', { name: '上一条' })).toHaveAttribute('aria-disabled', 'false');
  });

  it('AC1 首条记录时「上一条」禁用', () => {
    renderAt('/demo/detail?drawer=company:c-1001');
    expect(screen.getByRole('button', { name: '上一条' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('抽屉宽度按 640 / 960 两档写入面板宽度', () => {
    renderAt('/demo/detail?drawer=company:c-1001');
    const wrapper = document.querySelector('.t-drawer__content-wrapper');
    expect(wrapper).not.toBeNull();
    expect((wrapper as HTMLElement).style.width).toBe('960px');
  });

  it('parseDrawerParam 解析规则', () => {
    expect(parseDrawerParam('company:c-1001')).toEqual({ objectType: 'company', id: 'c-1001' });
    expect(parseDrawerParam('company:')).toBeNull();
    expect(parseDrawerParam(':c-1001')).toBeNull();
    expect(parseDrawerParam('company')).toBeNull();
    expect(parseDrawerParam(null)).toBeNull();
    expect(parseDrawerParam('company:c-1001:extra')).toEqual({ objectType: 'company', id: 'c-1001:extra' });
  });
});
