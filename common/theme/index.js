import { computed, ref, watch } from 'vue';
import { setTheme as setUvxTheme } from '@/uni_modules/uvx-ui';
import { DESIGN, DESIGNS } from '@/common/design/current.js';

/**
 * 三层模型：
 * - 设计系统（DESIGN）：项目级固定，决定字体、密度、圆角、布局和组件配方。
 * - 主题（THEMES）：同一设计系统下的色相变体，只换语义色。
 * - 明暗模式（MODE）：light / dark / auto，auto 跟随系统。
 */
export const theDesign = DESIGN;
export { DESIGNS };
export const THEMES = DESIGN.themes;
export const MODES = [
  { id: 'auto', name: '跟随系统' },
  { id: 'light', name: '浅色' },
  { id: 'dark', name: '深色' },
];

const DEFAULT_THEME = 'ink';
const THEME_KEY = `brand-theme:${DESIGN.id}`;
const MODE_KEY = 'brand-mode';
let modeListenerReady = false;

function normalizeTheme(id) {
  if (THEMES.some((item) => item.id === id)) return id;
  return THEMES.some((item) => item.id === DEFAULT_THEME) ? DEFAULT_THEME : THEMES[0].id;
}

function normalizeMode(id) {
  return MODES.some((item) => item.id === id) ? id : 'auto';
}

function readStorage(key, fallback) {
  try {
    return uni.getStorageSync(key) || fallback;
  } catch (e) {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    uni.setStorageSync(key, value);
  } catch (e) {
    // 隐私模式或存储不可用时，本次会话仍然生效。
  }
}

function detectSystemDark() {
  // #ifdef WEB
  try {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
  } catch (e) {}
  // #endif
  try {
    const info = uni.getAppBaseInfo ? uni.getAppBaseInfo() : {};
    if (info.appTheme === 'dark' || info.appTheme === 'light') return info.appTheme === 'dark';
    const systemTheme = info.osTheme || info.hostTheme;
    return systemTheme === 'dark';
  } catch (e) {
    return false;
  }
}

export const designId = DESIGN.id;
export const designName = DESIGN.name;
export const designClass = [`ds-${designId}`];
export const themeId = ref(normalizeTheme(readStorage(THEME_KEY, DEFAULT_THEME)));
export const mode = ref(normalizeMode(readStorage(MODE_KEY, 'auto')));
const systemDark = ref(detectSystemDark());
export const resolvedMode = computed(() => (mode.value === 'auto' ? (systemDark.value ? 'dark' : 'light') : mode.value));
export const isDark = computed(() => resolvedMode.value === 'dark');
export const themeClass = computed(() => [
  ...designClass,
  `theme-${themeId.value}`,
  `mode-${resolvedMode.value}`,
  `uvx-${resolvedMode.value}`,
]);

export function setBrandTheme(id) {
  const next = normalizeTheme(id);
  themeId.value = next;
  writeStorage(THEME_KEY, next);
}

export function setMode(id) {
  const next = normalizeMode(id);
  mode.value = next;
  writeStorage(MODE_KEY, next);
}

export function toggleMode() {
  setMode(isDark.value ? 'light' : 'dark');
}

function syncUvxMode() {
  try {
    setUvxTheme(resolvedMode.value);
  } catch (e) {
    // uvx 未初始化时忽略；页面根节点的 mode/uvx 类仍然生效。
  }
}

export function initThemeMode() {
  if (modeListenerReady) return;
  modeListenerReady = true;
  systemDark.value = detectSystemDark();

  // #ifdef WEB
  try {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event) => {
      systemDark.value = event.matches;
    };
    if (media.addEventListener) media.addEventListener('change', onChange);
    else if (media.addListener) media.addListener(onChange);
  } catch (e) {}
  // #endif

  // #ifdef APP
  try {
    if (uni.onOsThemeChange) {
      uni.onOsThemeChange((event) => {
        if (mode.value === 'auto') systemDark.value = event.osTheme === 'dark';
      });
    }
  } catch (e) {}
  // #endif

  // #ifdef MP
  try {
    if (uni.onHostThemeChange) {
      uni.onHostThemeChange((event) => {
        if (mode.value === 'auto') systemDark.value = event.hostTheme === 'dark';
      });
    }
  } catch (e) {}
  // #endif

  syncUvxMode();
}

watch(resolvedMode, syncUvxMode, { immediate: true });

export function useTheme() {
  return {
    design: theDesign,
    designs: DESIGNS,
    designId,
    designName,
    designClass,
    themes: THEMES,
    themeId,
    themeClass,
    modes: MODES,
    mode,
    resolvedMode,
    isDark,
    setBrandTheme,
    setMode,
    toggleMode,
  };
}
