import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Button, Drawer, Space } from 'tdesign-react';
import type { DrawerTarget, DetailDrawerProps } from '../../types';
import { useUrlState } from '../../hooks/useUrlState';
import './DetailDrawer.css';

const TYPE_PATTERN = /^[a-zA-Z][a-zA-Z0-9_-]{0,31}$/;

/** 上一条 / 下一条保持真实 button 元素（可被辅助技术识别），不可用时用 aria-disabled 表达 */
function navButtonClass(enabled: boolean): string {
  return enabled ? 'detail-drawer__nav-btn' : 'detail-drawer__nav-btn detail-drawer__nav-btn--disabled';
}

/** 解析 drawer=对象类型:id；缺冒号、空类型或空 id 一律视为非法并忽略 */
export function parseDrawerParam(raw: string | null | undefined): DrawerTarget | null {
  if (!raw) return null;
  const index = raw.indexOf(':');
  if (index <= 0 || index === raw.length - 1) return null;
  const objectType = raw.slice(0, index).trim();
  const id = raw.slice(index + 1).trim();
  if (!TYPE_PATTERN.test(objectType)) return null;
  if (id.length === 0 || id.length > 128) return null;
  return { objectType, id };
}

export function formatDrawerParam(target: DrawerTarget): string {
  return target.objectType + ':' + target.id;
}

/**
 * 详情抽屉：打开状态由 URL 查询参数（默认 drawer=对象类型:id）驱动，
 * 因此链接可直接打开、刷新不丢、Esc 关闭时同步清参数。
 */
export function DetailDrawer<T extends { id: string }>(props: DetailDrawerProps<T>) {
  const {
    objectType,
    records,
    titleOf,
    subtitleOf,
    renderContent,
    renderFooter,
    width = 640,
    paramName = 'drawer',
    allowedTypes,
    notFoundText = '记录不存在',
    closeOnEsc = true,
    onClose,
    onNavigate,
  } = props;

  const { searchParams, update } = useUrlState();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const target = parseDrawerParam(searchParams.get(paramName));
  const allowed = allowedTypes && allowedTypes.length > 0 ? allowedTypes : [objectType];
  const visible = Boolean(target && allowed.includes(target.objectType));
  const targetId = target?.id ?? null;

  const record = useMemo< T | null >(
    () => (targetId ? records.find((item) => item.id === targetId) ?? null : null),
    [records, targetId],
  );

  const close = useCallback(() => {
    update({ [paramName]: null });
    if (target) onClose?.(target);
  }, [onClose, paramName, target, update]);

  const goTo = useCallback(
    (next: T) => {
      const nextTarget: DrawerTarget = { objectType, id: next.id };
      update({ [paramName]: formatDrawerParam(nextTarget) });
      onNavigate?.(nextTarget, next);
    },
    [objectType, onNavigate, paramName, update],
  );

  useEffect(() => {
    if (!visible || !closeOnEsc) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      close();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [close, closeOnEsc, visible]);

  useEffect(() => {
    if (visible) panelRef.current?.focus();
  }, [visible, targetId]);

  const index = record ? records.findIndex((item) => item.id === record.id) : -1;
  const prevRecord = index > 0 ? records[index - 1] : null;
  const nextRecord = index >= 0 && index < records.length - 1 ? records[index + 1] : null;

  const headerNode = (
    <div className="detail-drawer__header">
      <div className="detail-drawer__heading">
        <div className="detail-drawer__title" id="detail-drawer-title">
          {record ? titleOf(record) : notFoundText}
        </div>
        {record && subtitleOf ? <div className="detail-drawer__subtitle">{subtitleOf(record)}</div> : null}
      </div>
      <Space size={2} breakLine={false} className="detail-drawer__navigator">
        <Button
          variant="text"
          size="small"
          aria-disabled={!prevRecord}
          className={navButtonClass(Boolean(prevRecord))}
          onClick={() => prevRecord && goTo(prevRecord)}
        >
          上一条
        </Button>
        <span className="detail-drawer__counter">{index >= 0 ? index + 1 : 0} / {records.length}</span>
        <Button
          variant="text"
          size="small"
          aria-disabled={!nextRecord}
          className={navButtonClass(Boolean(nextRecord))}
          onClick={() => nextRecord && goTo(nextRecord)}
        >
          下一条
        </Button>
      </Space>
    </div>
  );

  const footerNode =
    record && renderFooter ? <div className="detail-drawer__footer">{renderFooter(record)}</div> : undefined;

  return (
    <Drawer
      visible={visible}
      placement="right"
      size={width + 'px'}
      header={headerNode}
      footer={footerNode}
      closeOnEscKeydown={false}
      closeOnOverlayClick={false}
      destroyOnClose
      onClose={close}
      className={'detail-drawer detail-drawer--w' + width}
    >
      {visible ? (
        <div
          className="detail-drawer__panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-drawer-title"
          ref={panelRef}
          tabIndex={-1}
        >
          {record ? (
            renderContent(record)
          ) : (
            <div className="detail-drawer__empty">
              <p>{notFoundText}</p>
              <p className="detail-drawer__empty-key">{target ? formatDrawerParam(target) : ''}</p>
            </div>
          )}
        </div>
      ) : null}
    </Drawer>
  );
}

export default DetailDrawer;
