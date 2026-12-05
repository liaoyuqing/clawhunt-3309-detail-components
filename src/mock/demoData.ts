/**
 * 演示用虚构数据：企业、联系人、金额均为虚构，不与任何真实主体对应。
 * 对接真实后端时，替换本文件的数据源即可，字段含义见 README「mock 对接点」。
 */
export interface DemoCompany {
  id: string;
  name: string;
  industry: string;
  scale: string;
  level: string;
  status: string;
  signedAt: string;
  cooperationFen: number;
  renewalFen: number | null;
  phone: string;
  contact: string;
  website: string;
  creditCode: string;
  manager: string;
  remark: string;
  seats: number;
  opportunitiesFen: number;
  lastFollowUp: string;
  tags: string[];
}

export const demoCompanies: DemoCompany[] = [
  {
    id: 'c-1001',
    name: '北辰示例科技有限公司',
    industry: '智能制造',
    scale: '51-200 人',
    level: '金卡会员',
    status: '合作中',
    signedAt: '2025-03-18',
    cooperationFen: 123456,
    renewalFen: null,
    phone: '13800001111',
    contact: '林示例',
    website: 'https://example.com/beichen',
    creditCode: 'DEMO-CREDIT-0001',
    manager: '周示例',
    remark: '示例备注：该企业由演示数据生成，用于展示描述列表的文本类型与跨列布局。',
    seats: 24,
    opportunitiesFen: 8600000,
    lastFollowUp: '2026-04-09',
    tags: ['优先对接', '年度续约'],
  },
  {
    id: 'c-1002',
    name: '青壤数据服务（虚构）有限公司',
    industry: '数据服务',
    scale: '201-500 人',
    level: '银卡会员',
    status: '合作中',
    signedAt: '2024-11-02',
    cooperationFen: 98765400,
    renewalFen: 1200000,
    phone: '13900002222',
    contact: '沈示例',
    website: 'https://example.com/qingrang',
    creditCode: 'DEMO-CREDIT-0002',
    manager: '周示例',
    remark: '示例备注：演示一个较大的合作金额，验证千分位与两位小数。',
    seats: 80,
    opportunitiesFen: 15600000,
    lastFollowUp: '2026-05-20',
    tags: ['资源池', '跨域合作'],
  },
  {
    id: 'c-1003',
    name: '澜图精密制造（虚构）有限公司',
    industry: '精密制造',
    scale: '51-200 人',
    level: '观察期',
    status: '待补充资料',
    signedAt: '2026-01-09',
    cooperationFen: 0,
    renewalFen: null,
    phone: '',
    contact: '许示例',
    website: 'https://example.com/lantu',
    creditCode: 'DEMO-CREDIT-0003',
    manager: '钱示例',
    remark: '示例备注：手机号为空，用于验证空值统一展示「—」。',
    seats: 12,
    opportunitiesFen: 0,
    lastFollowUp: '2026-02-11',
    tags: ['待跟进'],
  },
  {
    id: 'c-1004',
    name: '云栖供应链（虚构）有限公司',
    industry: '供应链',
    scale: '1-50 人',
    level: '金卡会员',
    status: '合作中',
    signedAt: '2023-07-21',
    cooperationFen: 4520000,
    renewalFen: 380000,
    phone: '13700003333',
    contact: '程示例',
    website: 'https://example.com/yunqi',
    creditCode: 'DEMO-CREDIT-0004',
    manager: '钱示例',
    remark: '示例备注：用于演示列表上下文中的上一条 / 下一条切换。',
    seats: 9,
    opportunitiesFen: 2400000,
    lastFollowUp: '2026-06-30',
    tags: ['新签', '物流'],
  },
];

export const demoAuditOperator = '当前登录人（示例）';

export function findCompany(id: string): DemoCompany | undefined {
  return demoCompanies.find((item) => item.id === id);
}
