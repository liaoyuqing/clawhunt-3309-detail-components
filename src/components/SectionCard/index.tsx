import { useCallback, useState } from 'react';
import type { ReactNode } from 'react';
import { Button, Card } from 'tdesign-react';
import { ChevronDownIcon } from 'tdesign-icons-react';
import type { SectionCardProps } from '../../types';
import './SectionCard.css';

/**
 * 分区卡片：标题 + 操作区 + 可折叠内容区。
 * 折叠按钮带 aria-expanded / aria-controls，内容区用 hidden 属性而非卸载，保证无障碍状态可读。
 */
export function SectionCard(props: SectionCardProps) {
  const { title, subtitle, actions, collapsible = false, defaultCollapsed = false, onToggle, bordered = true, className, children } = props;

  const [collapsed, setCollapsed] = useState<boolean>(defaultCollapsed);
  const bodyId = 'section-card-body-' + title.replace(/\s+/g, '-');

  const handleToggle = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      onToggle?.(next);
      return next;
    });
  }, [onToggle]);

  const titleNode: ReactNode = (
    <span className="section-card__title-wrap">
      <span className="section-card__title">{title}</span>
      {subtitle ? <span className="section-card__subtitle">{subtitle}</span> : null}
    </span>
  );

  const actionsNode: ReactNode =
    actions || collapsible ? (
      <span className="section-card__actions">
        {actions}
        {collapsible ? (
          <Button
            variant="text"
            size="small"
            theme="default"
            aria-expanded={!collapsed}
            aria-controls={bodyId}
            onClick={handleToggle}
            icon={<ChevronDownIcon className={collapsed ? 'section-card__chevron section-card__chevron--collapsed' : 'section-card__chevron'} />}
          >
            {collapsed ? '展开' : '收起'}
          </Button>
        ) : null}
      </span>
    ) : undefined;

  return (
    <Card
      className={className ? 'section-card ' + className : 'section-card'}
      bordered={bordered}
      title={titleNode}
      actions={actionsNode}
    >
      <div id={bodyId} className="section-card__body" hidden={collapsible && collapsed}>
        {children}
      </div>
    </Card>
  );
}

export default SectionCard;
