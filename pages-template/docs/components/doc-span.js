// 文档行内 span 的样式映射，正文与表格共用。
export function spanClass(span) {
  return {
    'doc-strong': !!span.bold,
    'doc-em': !!span.italic,
    'doc-strike': !!span.strike,
    'doc-inline-code': !!span.code,
    'doc-link': !!span.href,
  };
}
