import { useCallback, useMemo, useState } from 'react';
import { Button, Switch, Tag } from 'tdesign-react';
import { PageHeader } from '../../components/PageHeader';
import { DetailDrawer } from '../../components/DetailDrawer';
import { DescriptionList } from '../../components/DescriptionList';
import { SectionCard } from '../../components/SectionCard';
import { useUrlState } from '../../hooks/useUrlState';
import { demoCompanies } from '../../mock/demoData';
import type { DemoCompany } from '../../mock/demoData';
import type { DescriptionField, PageAction, PageTab, PhoneAuditPayload, StatusBadge } from '../../types';

interface AuditEntry {
  key: string;
  fieldLabel: string;
  recordId: string;
  time: string;
}

const PAGE_BADGES: StatusBadge[] = [
  { key: 'verified', label: '已认证会员', theme: 'success' },
  { key: 'level', label: '金卡会员', theme: 'warning' },
  { key: 'contract', label: '合同生效中', theme: 'primary' },
];

function overviewFields(company: DemoCompany): DescriptionField[] {
  return [
    { key: 'name', label: '企业全称', value: company.name, span: 2 },
    { key: 'industry', label: '所属行业', type: 'tag', value: company.industry, tagTheme: 'primary' },
    { key: 'scale', label: '企业规模', value: company.scale },
    { key: 'level', label: '会员等级', type: 'tag', value: company.level, tagTheme: 'warning' },
    { key: 'cooperation', label: '年度合作金额', type: 'money', value: company.cooperationFen },
    { key: 'signedAt', label: '首次签约', type: 'date', value: company.signedAt },
    { key: 'phone', label: '联系电话', type: 'maskedPhone', value: company.phone },
    { key: 'creditCode', label: '信用代码', type: 'copyable', value: company.creditCode },
    { key: 'manager', label: '客户经理', value: company.manager },
    { key: 'seats', label: '席位数量', value: String(company.seats) },
    { key: 'website', label: '官方网站', type: 'link', value: '打开示例站点', href: company.website },
    { key: 'remark', label: '备注', value: company.remark, span: 3 },
  ];
}

function businessFields(company: DemoCompany): DescriptionField[] {
  return [
    { key: 'tags', label: '资源标签', type: 'tag', tags: company.tags.map((tag) => ({ label: tag, theme: 'primary' })) },
    { key: 'opportunities', label: '在谈商机金额', type: 'money', value: company.opportunitiesFen },
    { key: 'renewal', label: '续约金额', type: 'money', value: company.renewalFen },
    { key: 'lastFollowUp', label: '最近跟进', type: 'date', value: company.lastFollowUp },
    { key: 'contact', label: '对接人', value: company.contact },
    { key: 'status', label: '合作状态', type: 'tag', value: company.status, tagTheme: 'success' },
  ];
}

/** 七种值类型的一次性对照，含空值与负数金额 */
const TYPE_FIELDS: DescriptionField[] = [
  { key: 'text', label: '文本 text', value: '示例文本值' },
  { key: 'money', label: '金额 money', type: 'money', value: 123456 },
  { key: 'date', label: '日期 date', type: 'date', value: '2026-04-09T08:30:00+08:00' },
  { key: 'tag', label: '标签 tag', type: 'tag', value: '金卡会员', tagTheme: 'warning' },
  { key: 'link', label: '链接 link', type: 'link', value: '打开示例站点', href: 'https://example.com/docs' },
  { key: 'copyable', label: '可复制 copyable', type: 'copyable', value: 'DEMO-COPY-0099' },
  { key: 'phone', label: '脱敏手机号 maskedPhone', type: 'maskedPhone', value: '13800001111' },
  { key: 'emptyText', label: '空文本', value: null },
  { key: 'emptyMoney', label: '空金额', type: 'money', value: null },
  { key: 'negative', label: '负金额 money', type: 'money', value: -25800 },
  { key: 'tagList', label: '多标签 tag', type: 'tag', tags: [{ label: '资源池', theme: 'success' }, { label: '跨域合作', theme: 'default' }] },
  { key: 'zero', label: '零金额 money', type: 'money', value: 0 },
];

export function DetailDemo() {
  const { update } = useUrlState();
  const [canViewPhone, setCanViewPhone] = useState(false);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([]);
  const currentCompany = demoCompanies[0];

  const handleAudit = useCallback((payload: PhoneAuditPayload) => {
    const time = new Date().toLocaleString('zh-CN', { hour12: false });
    setAuditLog((prev) => [
      {
        key: payload.recordId + '-' + payload.field + '-' + prev.length,
        fieldLabel: '查看完整手机号（' + payload.field + '·' + payload.recordId + '）',
        recordId: payload.recordId,
        time,
      },
      ...prev,
    ]);
  }, []);

  const openDrawer = useCallback(
    (id: string) => {
      update({ drawer: 'company:' + id });
    },
    [update],
  );

  const handleCopyLink = useCallback(() => {
    const clipboard = navigator.clipboard;
    if (clipboard) clipboard.writeText(window.location.href).catch(() => undefined);
  }, []);

  const moreActions: PageAction[] = useMemo(
    () => [
      { key: 'copy-link', label: '复制当前链接', onClick: handleCopyLink },
      { key: 'history', label: '变更记录' },
      { key: 'archive', label: '归档（示例禁用）', disabled: true },
    ],
    [handleCopyLink],
  );

  const accessFields: DescriptionField[] = [
    { key: 'scope', label: '数据范围', type: 'tag', value: '本组织全部会员', tagTheme: 'primary' },
    { key: 'permission', label: '手机号权限', value: canViewPhone ? '已授予：可查看完整号码' : '未授予：仅脱敏展示' },
    { key: 'phone', label: '示例联系人手机号', type: 'maskedPhone', value: currentCompany.phone },
    { key: 'retention', label: '审计留存', value: '查看动作写入审计日志，保留 180 天' },
  ];

  const overviewTab = (
    <div className="demo-stack">
      <SectionCard title="企业概况" subtitle="虚构演示数据" actions={<Tag variant="light">只读</Tag>}>
        <DescriptionList
          columns={3}
          recordId={currentCompany.id}
          fields={overviewFields(currentCompany)}
          canViewPhone={canViewPhone}
          onAuditView={handleAudit}
        />
      </SectionCard>
      <SectionCard title="列表上下文" subtitle="打开抽屉后可用「上一条 / 下一条」在同列表内切换">
        <div className="demo-list">
          {demoCompanies.map((company) => (
            <div key={company.id} className="demo-list__item">
              <div className="demo-list__meta">
                <div className="demo-list__name">{company.name}</div>
                <div className="demo-list__sub">
                  {company.industry} · {company.level} · {company.manager}
                </div>
              </div>
              <Button size="small" variant="outline" onClick={() => openDrawer(company.id)}>
                查看详情
              </Button>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );

  const businessTab = (
    <div className="demo-stack">
      <SectionCard title="资源与商机" subtitle="虚构演示数据">
        <DescriptionList columns={2} recordId={currentCompany.id} fields={businessFields(currentCompany)} />
      </SectionCard>
      <SectionCard title="值类型对照" subtitle="七个渲染器与空值、负数金额" collapsible>
        <DescriptionList
          columns={4}
          recordId={currentCompany.id}
          fields={TYPE_FIELDS}
          canViewPhone={canViewPhone}
          onAuditView={handleAudit}
        />
      </SectionCard>
    </div>
  );

  const accessTab = (
    <div className="demo-stack">
      <SectionCard title="权限与审计" subtitle="权限码由 IAM 下发，演示页用开关模拟">
        <div className="demo-switch-row">
          <span className="demo-switch-row__text">当前账号具备「查看完整手机号」权限码</span>
          <Switch value={canViewPhone} onChange={(value) => setCanViewPhone(value === true)} />
        </div>
        <DescriptionList
          columns={2}
          recordId={currentCompany.id}
          fields={accessFields}
          canViewPhone={canViewPhone}
          onAuditView={handleAudit}
        />
      </SectionCard>
      <SectionCard title="审计记录" subtitle={'累计 ' + auditLog.length + ' 条'}>
        {auditLog.length === 0 ? (
          <p className="demo-audit__empty">暂无记录：在任意 maskedPhone 字段点击「查看」后写入。</p>
        ) : (
          <ul className="demo-audit" data-testid="audit-log">
            {auditLog.map((entry) => (
              <li key={entry.key} className="demo-audit__item">
                <span>{entry.fieldLabel}</span>
                <span className="demo-audit__time">{entry.time}</span>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  );

  const tabs: PageTab[] = [
    { key: 'overview', label: '基本资料', content: overviewTab },
    { key: 'business', label: '业务信息', content: businessTab },
    { key: 'access', label: '权限与审计', content: accessTab },
  ];

  return (
    <div className="demo-page">
      <PageHeader
        title="会员企业详情"
        subtitle="演示页：企业、联系人与金额均为虚构数据"
        fallbackPath="/demo/detail"
        statusBadges={PAGE_BADGES}
        primaryAction={{ key: 'edit', label: '编辑资料' }}
        secondaryAction={{ key: 'export', label: '导出档案' }}
        moreActions={moreActions}
        tabs={tabs}
        defaultTab="overview"
      />
      <p className="demo-hint">
        直接访问带 drawer=company:c-1001 的链接可直接打开抽屉；切换标签页后刷新页面仍停留在同一标签页。
      </p>
      <DetailDrawer<DemoCompany>
        objectType="company"
        records={demoCompanies}
        width={960}
        titleOf={(company) => company.name}
        subtitleOf={(company) => company.industry + ' · ' + company.level + ' · ' + company.scale}
        onNavigate={() => undefined}
        renderContent={(company) => (
          <div className="demo-drawer-body">
            <DescriptionList
              columns={2}
              recordId={company.id}
              fields={overviewFields(company)}
              canViewPhone={canViewPhone}
              onAuditView={handleAudit}
            />
            <SectionCard title="会员权益" subtitle="接口桩：会员权益服务（未接入）" collapsible>
              <DescriptionList
                columns={2}
                recordId={company.id}
                fields={[
                  { key: 'seats', label: '可用席位', value: String(company.seats) },
                  { key: 'opportunities', label: '在谈商机金额', type: 'money', value: company.opportunitiesFen },
                  { key: 'level', label: '会员等级', type: 'tag', value: company.level, tagTheme: 'warning' },
                  { key: 'renewal', label: '续约金额', type: 'money', value: company.renewalFen },
                ]}
              />
            </SectionCard>
          </div>
        )}
        renderFooter={(company) => (
          <>
            <Button variant="outline" onClick={() => update({ drawer: null })}>
              关闭
            </Button>
            <Button variant="outline">移交跟进</Button>
            <Button theme="primary">编辑资料</Button>
            <span className="demo-muted">{company.id}</span>
          </>
        )}
      />
    </div>
  );
}

export default DetailDemo;
