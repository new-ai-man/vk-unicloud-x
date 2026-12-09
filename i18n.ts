import { computed } from 'vue';
import { createI18n } from 'vue-i18n';
import { setLocale as setUvxLocale } from '@/uni_modules/uvx-ui';
import zhHans from './locale/zh-Hans.json';
import zhHant from './locale/zh-Hant.json';
import en from './locale/en.json';

export const APP_LOCALES = [
  { id: 'zh-Hans', label: '简体中文', short: '简中' },
  { id: 'zh-Hant', label: '繁體中文', short: '繁中' },
  { id: 'en', label: 'English', short: 'EN' },
];

const STORAGE_KEY = 'app-locale';

const UVX_LOCALE_MAP: Record<string, string> = {
  'zh-Hans': 'zh-cn',
  'zh-Hant': 'zh-tw',
  en: 'en',
};

function normalizeLocale(value: string): string {
  const text = String(value || '').toLowerCase();
  if (text.indexOf('zh') === 0) {
    if (text.indexOf('hant') > -1 || text.indexOf('tw') > -1 || text.indexOf('hk') > -1) return 'zh-Hant';
    return 'zh-Hans';
  }
  if (text.indexOf('en') === 0) return 'en';
  return 'zh-Hans';
}

export function detectLocale(): string {
  try {
    const saved = uni.getStorageSync(STORAGE_KEY);
    if (saved) return normalizeLocale(saved);
  } catch (e) {
    // 隐私模式或存储不可用时，继续按系统语言判断。
  }

  let systemLocale = '';
  // #ifdef APP
  // App 端不支持 uni.getLocale（官方兼容性仅 Web / 小程序），
  // 优先取应用语言，其次取系统语言。
  try {
    const appInfo = uni.getAppBaseInfo();
    systemLocale = appInfo.appLanguage || appInfo.hostLanguage || '';
  } catch (e) {}
  if (!systemLocale) {
    try {
      const deviceInfo = uni.getDeviceInfo();
      systemLocale = deviceInfo.osLanguage || '';
    } catch (e) {}
  }
  // #endif
  // #ifndef APP
  try {
    systemLocale = uni.getLocale();
  } catch (e) {}
  // #endif
  return normalizeLocale(systemLocale);
}

export const i18n = createI18n({
  legacy: false,
  locale: detectLocale(),
  fallbackLocale: 'zh-Hans',
  messages: {
    'zh-Hans': zhHans,
    'zh-Hant': zhHant,
    en,
  },
});

export const appLocale = computed(() => i18n.global.locale.value);

export function setAppLocale(id: string) {
  if (!APP_LOCALES.some((item) => item.id === id)) return;
  i18n.global.locale.value = id;
  try {
    uni.setStorageSync(STORAGE_KEY, id);
  } catch (e) {
    // 隐私模式或存储不可用时，本次会话仍然生效。
  }
  try {
    setUvxLocale(UVX_LOCALE_MAP[id]);
  } catch (e) {
    // uvx 未安装时忽略。
  }
  // 不调用 uni.setLocale：uvx-ui 在非 App 平台监听 onLocaleChange，
  // 会把组件 locale 改成 zh-Hans / zh-Hant，而它的语言包 key 是 zh-cn / zh-tw。
}

export function initAppLocale() {
  const id = detectLocale();
  i18n.global.locale.value = id;
  try {
    setUvxLocale(UVX_LOCALE_MAP[id] || 'zh-cn');
  } catch (e) {
    // uvx 未安装时忽略。
  }
}

export function useLocale() {
  return {
    locale: appLocale,
    locales: APP_LOCALES,
    setAppLocale,
  };
}
