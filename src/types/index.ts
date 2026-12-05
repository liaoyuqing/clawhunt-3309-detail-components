/**
 * 详情类页面通用组件的公共类型定义。
 * 约定：所有金额字段一律以「分」存整数，仅展示层转元。
 */
import type { ReactNode } from 'react';

/** 标签 / 按钮的语义色，与 TDesign 主题名保持一致 */
export type StatusTheme = 'default' | 'primary' | 'success' | 'warning' | 'danger';

/** 页头状态标签 */
export interface StatusBadge {
  key?: string;
  label: string;
  theme?: StatusTheme;
}

/** 页头操作项（主按钮 / 次按钮 / 更多下拉共用） */
export interface PageAction {
  key: string;
  label: string;
  theme?: StatusTheme;
  variant?: 'base' | 'outline' | 'text' | 'dashed';
  disabled?: boolean;
  onClick?: () => void;
}

/** 页头标签页；content 为该标签页的内容，由 PageHeader 渲染 */
export interface PageTab {
  key: string;
  label: string;
  content?: ReactNode;
}

export interface PageHeaderProps {
  /** 页面标题 */
  title: string;
  /** 副标题 */
  subtitle?: string;
  /** 返回按钮在无浏览器历史时的回退路径 */
  fallbackPath: string;
  /** 强制指定「能否后退」，用于历史栈不可判读的场景（如 MemoryRouter 测试） */
  canGoBack?: boolean;
  /** 自定义返回事件，传入时不执行默认的后退 / 回退逻辑 */
  onBack?: () => void;
  /** 状态标签区 */
  statusBadges?: StatusBadge[];
  /** 主按钮 */
  primaryAction?: PageAction;
  /** 次按钮 */
  secondaryAction?: PageAction;
  /** 「更多」下拉项 */
  moreActions?: PageAction[];
  /** 页头下方标签页 */
  tabs?: PageTab[];
  /** 默认标签页 key，选中默认标签时不写入 URL，保持地址干净 */
  defaultTab?: string;
  /** 与标签页同步的 URL 查询参数名 */
  tabParamName?: string;
  /** 返回按钮文案 */
  backLabel?: string;
}

/** 抽屉指向的业务对象：URL 参数 drawer=对象类型:id */
export interface DrawerTarget {
  objectType: string;
  id: string;
}

export interface DetailDrawerProps<T extends { id: string }> {
  /** 本抽屉负责的对象类型，如 company / member / lead */
  objectType: string;
  /** 列表上下文，决定「上一条 / 下一条」的可用性 */
  records: T[];
  /** 由记录推导抽屉标题 */
  titleOf: (record: T) => ReactNode;
  /** 由记录推导抽屉副标题 */
  subtitleOf?: (record: T) => ReactNode;
  /** 抽屉主体渲染函数 */
  renderContent: (record: T) => ReactNode;
  /** 底部操作区渲染函数 */
  renderFooter?: (record: T) => ReactNode;
  /** 抽屉宽度，仅允许 640 / 960 两档 */
  width?: 640 | 960;
  /** URL 查询参数名，默认 drawer */
  paramName?: string;
  /** 允许打开的对象类型白名单，默认仅 objectType 本身 */
  allowedTypes?: string[];
  /** 记录不存在时的提示文案 */
  notFoundText?: string;
  /** 是否响应 Esc 关闭，默认 true */
  closeOnEsc?: boolean;
  /** 抽屉关闭回调 */
  onClose?: (target: DrawerTarget) => void;
  /** 上一条 / 下一条切换回调 */
  onNavigate?: (target: DrawerTarget, record: T) => void;
}

/** 描述列表的值类型 */
export type DescriptionValueType =
  | 'text'
  | 'money'
  | 'date'
  | 'tag'
  | 'link'
  | 'copyable'
  | 'maskedPhone';

/** 描述列表的单个字段 */
export interface DescriptionField {
  key: string;
  label: string;
  /** 值类型，默认 text */
  type?: DescriptionValueType;
  /** 字段值：money 传入整数分，其他类型传入字符串 */
  value?: string | number | null;
  /** link 类型的跳转地址 */
  href?: string;
  /** tag 类型的语义色 */
  tagTheme?: StatusTheme;
  /** tag 类型传入多个标签 */
  tags?: Array<{ label: string; theme?: StatusTheme }>;
  /** 跨列数，默认 1 */
  span?: number;
}

/** 手机号查看的审计载荷 */
export interface PhoneAuditPayload {
  field: string;
  recordId: string;
  action: 'view_phone';
}

export interface DescriptionListProps {
  fields: DescriptionField[];
  /** 列数，1 至 4 */
  columns?: 1 | 2 | 3 | 4;
  /** 当前记录 id，会随审计载荷上报 */
  recordId?: string;
  /** 是否具备查看完整手机号的权限码 */
  canViewPhone?: boolean;
  /** 查看完整手机号时的审计回调 */
  onAuditView?: (payload: PhoneAuditPayload) => void;
  /** 同一字段是否只审计一次，默认 true */
  auditOnce?: boolean;
  /** 空值展示文案，默认「—」 */
  emptyText?: string;
}

export interface SectionCardProps {
  title: string;
  subtitle?: string;
  /** 标题右侧操作区 */
  actions?: ReactNode;
  /** 是否可折叠 */
  collapsible?: boolean;
  /** 初始是否折叠 */
  defaultCollapsed?: boolean;
  /** 折叠状态变化回调 */
  onToggle?: (collapsed: boolean) => void;
  /** 是否显示卡片边框 */
  bordered?: boolean;
  className?: string;
  children: ReactNode;
}
