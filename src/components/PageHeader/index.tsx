import { useCallback } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Dropdown, Space, Tag } from 'tdesign-react';
import { ChevronDownIcon, ChevronLeftIcon } from 'tdesign-icons-react';
import type { PageHeaderProps, PageTab, StatusBadge } from '../../types';
import { useUrlState } from '../../hooks/useUrlState';
import './PageHeader.css';

function historyHasBack(): boolean {
  const state = window.history.state as { idx?: number } | null;
  return typeof state?.idx === 'number' && state.idx > 0;
}

function renderBadge(badge: StatusBadge, index: number) {
  return (
    <Tag key={badge.key ?? 'badge-' + index} theme={badge.theme ?? 'default'} variant="light">
      {badge.label}
    </Tag>
  );
}

/**
 * 页头：标题 / 副标题 / 返回 / 状态标签 / 操作区 / URL 同步标签页。
 * 标签页选中项唯一来源是 URL 查询参数 tab，切换即改地址，刷新或复制链接都能保持。
 */
export function PageHeader(props: PageHeaderProps) {
  const {
    title,
    subtitle,
    fallbackPath,
    canGoBack,
    onBack,
    statusBadges,
    primaryAction,
    secondaryAction,
    moreActions,
    tabs,
    defaultTab,
    tabParamName,
    backLabel = '返回',
  } = props;

  const navigate = useNavigate();
  const { searchParams, update } = useUrlState();
  const paramName = tabParamName ?? 'tab';
  const pageTabs: PageTab[] = tabs ?? [];
  const tabKeys = pageTabs.map((tab) => tab.key);
  const fallbackTab = defaultTab && tabKeys.includes(defaultTab) ? defaultTab : tabKeys[0];
  const rawTab = searchParams.get(paramName);
  const activeTab = rawTab && tabKeys.includes(rawTab) ? rawTab : fallbackTab;
  const activeContent = pageTabs.find((tab) => tab.key === activeTab)?.content;

  const handleBack = useCallback(() => {
    if (onBack) {
      onBack();
      return;
    }
    const canLeave = typeof canGoBack === 'boolean' ? canGoBack : historyHasBack();
    if (canLeave) navigate(-1);
    else navigate(fallbackPath, { replace: true });
  }, [canGoBack, fallbackPath, navigate, onBack]);

  const handleTabChange = useCallback(
    (key: string) => {
      update({ [paramName]: key === fallbackTab ? null : key }, { replace: false });
    },
    [fallbackTab, paramName, update],
  );

  const handleTabKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLButtonElement>, key: string) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const current = tabKeys.indexOf(key);
      const step = event.key === 'ArrowRight' ? 1 : -1;
      const nextIndex = (current + step + tabKeys.length) % tabKeys.length;
      const nextKey = tabKeys[nextIndex];
      handleTabChange(nextKey);
      const nextNode = document.getElementById('page-header-tab-' + nextKey);
      nextNode?.focus();
    },
    [handleTabChange, tabKeys],
  );

  const handleMoreClick = useCallback(
    (data: unknown) => {
      const value = (data as { value?: string | number }).value;
      const action = (moreActions ?? []).find((item) => item.key === value);
      if (action?.onClick && !action.disabled) action.onClick();
    },
    [moreActions],
  );

  const moreOptions = (moreActions ?? []).map((action) => ({
    content: action.label,
    value: action.key,
    disabled: action.disabled,
  }));

  return (
    <header className="page-header" data-testid="page-header">
      <div className="page-header__top">
        <div className="page-header__nav">
          <Button
            variant="text"
            shape="square"
            icon={<ChevronLeftIcon />}
            onClick={handleBack}
            aria-label={backLabel}
            title={backLabel}
          />
          <div className="page-header__heading">
            <h1 className="page-header__title">{title}</h1>
            {subtitle ? <p className="page-header__subtitle">{subtitle}</p> : null}
          </div>
        </div>
        <div className="page-header__actions">
          {secondaryAction ? (
            <Button
              variant={secondaryAction.variant ?? 'outline'}
              theme={secondaryAction.theme ?? 'default'}
              disabled={secondaryAction.disabled}
              onClick={secondaryAction.onClick}
            >
              {secondaryAction.label}
            </Button>
          ) : null}
          {primaryAction ? (
            <Button
              variant={primaryAction.variant ?? 'base'}
              theme={primaryAction.theme ?? 'primary'}
              disabled={primaryAction.disabled}
              onClick={primaryAction.onClick}
            >
              {primaryAction.label}
            </Button>
          ) : null}
          {moreOptions.length > 0 ? (
            <Dropdown options={moreOptions} onClick={handleMoreClick} trigger="click">
              <Button variant="outline">
                <Space size={4} breakLine={false}>
                  <span>更多</span>
                  <ChevronDownIcon />
                </Space>
              </Button>
            </Dropdown>
          ) : null}
        </div>
      </div>

      {statusBadges && statusBadges.length > 0 ? (
        <div className="page-header__badges" data-testid="page-header-badges">
          {statusBadges.map(renderBadge)}
        </div>
      ) : null}

      {pageTabs.length > 0 ? (
        <div className="page-header__tabs" role="tablist" aria-label={title + '标签页'}>
          {pageTabs.map((tab) => {
            const selected = tab.key === activeTab;
            return (
              <button
                key={tab.key}
                id={'page-header-tab-' + tab.key}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={'page-header-panel-' + tab.key}
                tabIndex={selected ? 0 : -1}
                className={'page-header__tab' + (selected ? ' page-header__tab--active' : '')}
                onClick={() => handleTabChange(tab.key)}
                onKeyDown={(event) => handleTabKeyDown(event, tab.key)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      ) : null}

      {activeTab && activeContent !== undefined ? (
        <div
          className="page-header__panel"
          role="tabpanel"
          id={'page-header-panel-' + activeTab}
          aria-labelledby={'page-header-tab-' + activeTab}
          data-testid={'page-header-panel-' + activeTab}
        >
          {activeContent}
        </div>
      ) : null}
    </header>
  );
}

export default PageHeader;
