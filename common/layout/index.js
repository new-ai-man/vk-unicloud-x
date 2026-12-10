import { computed, ref } from 'vue';
import { onResize } from '@dcloudio/uni-app';

/**
 * 断点唯一来源。页面和组件不要自己写 @media 宽度查询：
 * CSS 里不能用 var() 写媒体查询，各端对 @media 的支持版本也不一致。
 * 统一在根节点挂 windowClass，再用 .is-wide / .is-content / .is-content-wide /
 * .is-header-compact 后代选择器切布局。
 *
 * - compact：手机竖屏、窄窗口（< 600）
 * - medium：大屏手机、平板竖屏（>= 600）
 * - wide：平板横屏、桌面浏览器（>= 900）
 * - content：内容双栏（>= 1000）
 * - contentWide：宽内容双栏（>= 1200）
 * - headerCompact：头部紧凑档（< 640）
 *
 * 布局只看窗口宽度，不看设备名或 UA；平台能力差异用 #ifdef 处理。
 */
export const BREAKPOINTS = {
  medium: 600,
  header: 640,
  wide: 900,
  content: 1000,
  contentWide: 1200,
};

const windowWidth = ref(0);
const windowHeight = ref(0);
let listenerReady = false;

function readWindowWidth() {
  try {
    const info = typeof uni.getWindowInfo === 'function' ? uni.getWindowInfo() : uni.getSystemInfoSync();
    return Number(info.windowWidth || 0);
  } catch (e) {
    return 0;
  }
}

function readWindowHeight() {
  try {
    const info = typeof uni.getWindowInfo === 'function' ? uni.getWindowInfo() : uni.getSystemInfoSync();
    return Number(info.windowHeight || 0);
  } catch (e) {
    return 0;
  }
}

export function setWindowWidth(width) {
  const next = Number(width || 0);
  if (next > 0) windowWidth.value = next;
}

export function setWindowHeight(height) {
  const next = Number(height || 0);
  if (next > 0) windowHeight.value = next;
}

export function syncWindowSize() {
  setWindowWidth(readWindowWidth());
  setWindowHeight(readWindowHeight());
}

export function initWindowSize() {
  syncWindowSize();
  if (listenerReady) return;
  listenerReady = true;
  // App 端没有全局监听，由页面调用 usePageWindowSize 在 onResize 中同步。
  if (typeof uni.onWindowResize === 'function') {
    uni.onWindowResize((res) => {
      const size = res && res.size ? res.size : res;
      setWindowWidth(size && size.windowWidth);
      setWindowHeight(size && size.windowHeight);
    });
  }
}

export const currentWindowWidth = computed(() => windowWidth.value);
export const currentWindowHeight = computed(() => windowHeight.value);
export const viewportSize = computed(() => ({ width: windowWidth.value, height: windowHeight.value }));
export const windowClass = computed(() => {
  const width = windowWidth.value;
  const classes = [];
  if (width >= BREAKPOINTS.wide) classes.push('is-wide');
  else if (width >= BREAKPOINTS.medium) classes.push('is-medium');
  else classes.push('is-compact');

  if (width >= BREAKPOINTS.content) classes.push('is-content');
  if (width >= BREAKPOINTS.contentWide) classes.push('is-content-wide');
  if (width < BREAKPOINTS.header) classes.push('is-header-compact');
  return classes.join(' ');
});
export const isWideScreen = computed(() => windowWidth.value >= BREAKPOINTS.wide);
export const isContent = computed(() => windowWidth.value >= BREAKPOINTS.content);
export const isContentWide = computed(() => windowWidth.value >= BREAKPOINTS.contentWide);
export const isHeaderCompact = computed(() => windowWidth.value < BREAKPOINTS.header);

export function useWindowSize() {
  initWindowSize();
  return {
    windowWidth: currentWindowWidth,
    windowHeight: currentWindowHeight,
    viewportSize,
    windowClass,
    isWideScreen,
    isContent,
    isContentWide,
    isHeaderCompact,
  };
}

export function usePageWindowSize() {
  onResize((options) => {
    if (options && options.size) {
      setWindowWidth(options.size.windowWidth);
      setWindowHeight(options.size.windowHeight);
    }
  });
}
