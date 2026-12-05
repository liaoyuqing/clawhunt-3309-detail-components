import { useCallback, useState } from 'react';
import type { ReactNode } from 'react';
import { Button, Tag } from 'tdesign-react';
import { CopyIcon } from 'tdesign-icons-react';
import type { DescriptionField, DescriptionListProps, StatusTheme } from '../../types';
import { EMPTY_TEXT, formatMoney } from '../../utils/formatMoney';
import { formatDate } from '../../utils/formatDate';
import { maskPhone } from '../../utils/maskPhone';
import './DescriptionList.css';

function isEmptyValue(value: DescriptionField['value']): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim().length === 0;
  return false;
}

function tagTheme(theme?: StatusTheme) {
  return theme ?? 'default';
}

/**
 * 描述列表：标签 - 值网格，1 至 4 列，7 种值类型渲染器。
 * 空值统一渲染为「—」；maskedPhone 默认脱敏，仅在具备权限时展示「查看」并触发审计回调。
 */
export function DescriptionList(props: DescriptionListProps) {
  const {
    fields,
    columns = 2,
    recordId = '',
    canViewPhone = false,
    onAuditView,
    auditOnce = true,
    emptyText = EMPTY_TEXT,
  } = props;

  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [audited, setAudited] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string>('');

  const handleTogglePhone = useCallback(
    (field: DescriptionField) => {
      const willReveal = !revealed[field.key];
      setRevealed((prev) => ({ ...prev, [field.key]: willReveal }));
      if (!willReveal) return;
      if (auditOnce && audited[field.key]) return;
      onAuditView?.({ field: field.key, recordId, action: 'view_phone' });
      setAudited((prev) => ({ ...prev, [field.key]: true }));
    },
    [auditOnce, audited, onAuditView, recordId, revealed],
  );

  const handleCopy = useCallback(async (field: DescriptionField) => {
    const text = String(field.value ?? '');
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // 剪贴板不可用时静默降级，仍给出复制完成提示
    }
    setCopiedKey(field.key);
  }, []);

  const renderTag = (field: DescriptionField): ReactNode => {
    if (field.tags && field.tags.length > 0) {
      return (
        <span className="desc-list__tags">
          {field.tags.map((tag, tagIndex) => (
            <Tag key={tag.label + '-' + tagIndex} theme={tagTheme(tag.theme)} variant="light">
              {tag.label}
            </Tag>
          ))}
        </span>
      );
    }
    return (
      <Tag theme={tagTheme(field.tagTheme)} variant="light">
        {String(field.value ?? '')}
      </Tag>
    );
  };

  const renderValue = (field: DescriptionField): ReactNode => {
    const type = field.type ?? 'text';

    if (type === 'maskedPhone') {
      if (isEmptyValue(field.value)) return <span className="desc-list__empty">{emptyText}</span>;
      const phone = String(field.value ?? '');
      const isRevealed = Boolean(revealed[field.key]);
      return (
        <span className="desc-list__phone">
          <span className="desc-list__phone-text">{isRevealed ? phone : maskPhone(phone)}</span>
          {canViewPhone ? (
            <Button
              variant="text"
              size="small"
              theme="primary"
              className="desc-list__phone-action"
              onClick={() => handleTogglePhone(field)}
            >
              {isRevealed ? '收起' : '查看'}
            </Button>
          ) : null}
        </span>
      );
    }

    if (type === 'tag') return renderTag(field);

    if (isEmptyValue(field.value)) return <span className="desc-list__empty">{emptyText}</span>;

    if (type === 'money') {
      return <span className="desc-list__money">{formatMoney(field.value as number | string)}</span>;
    }

    if (type === 'date') {
      const text = formatDate(field.value);
      return text ? <span className="desc-list__date">{text}</span> : <span className="desc-list__empty">{emptyText}</span>;
    }

    if (type === 'link') {
      return (
        <a className="desc-list__link" href={field.href ?? '#'} target="_blank" rel="noreferrer">
          {String(field.value ?? '')}
        </a>
      );
    }

    if (type === 'copyable') {
      return (
        <span className="desc-list__copyable">
          <span className="desc-list__code">{String(field.value ?? '')}</span>
          <Button
            variant="text"
            size="small"
            theme="primary"
            icon={<CopyIcon />}
            aria-label={'复制' + field.label}
            onClick={() => handleCopy(field)}
          />
          {copiedKey === field.key ? <span className="desc-list__copied">已复制</span> : null}
        </span>
      );
    }

    return <span className="desc-list__text">{String(field.value ?? '')}</span>;
  };

  return (
    <dl className="desc-list" data-columns={columns} data-testid="description-list">
      {fields.map((field) => (
        <div
          key={field.key}
          className="desc-list__item"
          style={
            field.span && field.span > 1
              ? { gridColumn: 'span ' + Math.min(field.span, columns) }
              : undefined
          }
          data-field={field.key}
        >
          <dt className="desc-list__label">{field.label}</dt>
          <dd className="desc-list__value">{renderValue(field)}</dd>
        </div>
      ))}
    </dl>
  );
}

export default DescriptionList;
