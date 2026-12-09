import { DOC_CATALOG } from '@/common/docs/catalog.js';

export const DEMO_TYPES = [
  { id: 'component', labelKey: 'demo.type.component' },
  { id: 'block', labelKey: 'demo.type.block' },
  { id: 'template', labelKey: 'demo.type.template' },
];

const BLOCKS = [
  {
    type: 'block',
    slug: 'request-form',
    category: 'form',
    title: {
      'zh-Hans': '请求调用',
      'zh-Hant': '請求呼叫',
      en: 'Request flow',
    },
    description: {
      'zh-Hans': '点一次按钮，查看真实云函数返回。',
      'zh-Hant': '點一次按鈕，查看真實雲函數返回。',
      en: 'Trigger a real cloud function and inspect the response.',
    },
    demo: 'pages-template/vk/demo/request/request',
  },
  {
    type: 'block',
    slug: 'feedback-form',
    category: 'form',
    title: {
      'zh-Hans': '意见反馈',
      'zh-Hant': '意見反饋',
      en: 'Feedback form',
    },
    description: {
      'zh-Hans': '提交反馈并立即刷新列表。',
      'zh-Hant': '提交反饋並立即刷新列表。',
      en: 'Submit feedback and refresh the list immediately.',
    },
    demo: 'pages-template/vk/demo/feedback/feedback',
  },
  {
    type: 'block',
    slug: 'star-rating',
    category: 'data',
    title: {
      'zh-Hans': '星级评分',
      'zh-Hant': '星級評分',
      en: 'Star rating',
    },
    description: {
      'zh-Hans': '支持 v-model 的评分组件示例。',
      'zh-Hant': '支持 v-model 的評分組件示例。',
      en: 'A reusable rating component with v-model.',
    },
    demo: 'pages-template/vk/demo/component/component',
  },
  {
    type: 'block',
    slug: 'design-system',
    category: 'layout',
    title: {
      'zh-Hans': '设计系统',
      'zh-Hant': '設計系統',
      en: 'Design system',
    },
    description: {
      'zh-Hans': '主题、明暗模式和 uvx 组件的组合演示。',
      'zh-Hant': '主題、明暗模式和 uvx 組件的組合演示。',
      en: 'Theme, light/dark mode and uvx components together.',
    },
    demo: 'pages-template/vk/demo/design/design',
  },
];

const TEMPLATES = [
  {
    type: 'template',
    slug: 'login',
    category: 'auth',
    title: {
      'zh-Hans': '登录',
      'zh-Hant': '登錄',
      en: 'Sign in',
    },
    description: {
      'zh-Hans': '账号密码登录、第三方登录和协议确认。',
      'zh-Hant': '帳號密碼登錄、第三方登錄和協議確認。',
      en: 'Password, social login and agreement consent.',
    },
    demo: 'pages-template/vk/login/index/index',
  },
  {
    type: 'template',
    slug: 'register',
    category: 'auth',
    title: {
      'zh-Hans': '注册',
      'zh-Hant': '註冊',
      en: 'Sign up',
    },
    description: {
      'zh-Hans': '手机号注册、验证码和密码强度。',
      'zh-Hant': '手機號註冊、驗證碼和密碼強度。',
      en: 'Phone registration, verification code and password strength.',
    },
    demo: 'pages-template/vk/login/register/register',
  },
  {
    type: 'template',
    slug: 'forget',
    category: 'auth',
    title: {
      'zh-Hans': '找回密码',
      'zh-Hant': '找回密碼',
      en: 'Reset password',
    },
    description: {
      'zh-Hans': '验证码校验后重置账号密码。',
      'zh-Hant': '驗證碼校驗後重置帳號密碼。',
      en: 'Verify the code and reset the account password.',
    },
    demo: 'pages-template/vk/login/forget/forget',
  },
  {
    type: 'template',
    slug: 'close-account',
    category: 'account',
    title: {
      'zh-Hans': '账号注销',
      'zh-Hant': '帳號註銷',
      en: 'Close account',
    },
    description: {
      'zh-Hans': '申请注销，并在确认期结束前恢复账号。',
      'zh-Hant': '申請註銷，並在確認期結束前恢復帳號。',
      en: 'Request deletion and restore the account before the deadline.',
    },
    demo: 'pages-template/vk/closeAccount/closeAccount',
  },
];

const COMPONENTS = DOC_CATALOG.components.map((item) => ({
  ...item,
  type: 'component',
}));

export const DEMO_ITEMS = [...COMPONENTS, ...BLOCKS, ...TEMPLATES];

export const DEMO_CATEGORIES = {
  component: DOC_CATALOG.categories || [],
  block: [
    { id: 'form', count: 2 },
    { id: 'data', count: 1 },
    { id: 'layout', count: 1 },
  ],
  template: [
    { id: 'auth', count: 3 },
    { id: 'account', count: 1 },
  ],
};

export function getDemoItems(type) {
  return DEMO_ITEMS.filter((item) => item.type === type);
}

export function getDemoItem(type, slug) {
  return DEMO_ITEMS.find((item) => item.type === type && item.slug === slug) || null;
}

export function localizeDemo(record, locale) {
  if (!record) return '';
  return record[locale] || record['zh-Hans'] || '';
}
