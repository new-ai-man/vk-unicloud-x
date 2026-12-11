#!/usr/bin/env node
// uvx-markdown 运行时解析器回归测试
import { parseMarkdown, texToUnicode } from '../../../uni_modules/uvx-ui/components/uvx-markdown/lib/markdown-parser.js';

let failed = 0;
function check(name, condition, detail) {
  if (condition) {
    console.log(`  PASS  ${name}`);
  } else {
    failed += 1;
    console.error(`  FAIL  ${name}${detail ? `：${detail}` : ''}`);
  }
}

const source = `# 标题

段落 **加粗**、*斜体*、~~删除~~、\`代码\` 和 [链接](https://example.com)。

## 列表

- 第一项
  - 嵌套项
- [x] 已完成
- [ ] 未完成

1. 有序一
2. 有序二

> 引用

::: warning 注意
提示内容

\`\`\`ts
const value: string = "hi";
// 注释
\`\`\`
:::

| 名称 | 值 |
| :--- | ---: |
| A | 1 |

![图片](/static/logo.png)
`;

const result = parseMarkdown(source);
const types = result.blocks.map((block) => block.type);

check('标题进入目录', result.toc.length === 2);
check('标题 id 稳定', result.toc[0].id === '标题' && result.toc[1].id === '列表');
check('块类型完整', types.join(',') === 'heading,paragraph,heading,list,list,quote,callout,table,image', types.join(','));

const paragraph = result.blocks.find((block) => block.type === 'paragraph');
check('行内加粗/斜体/删除线/代码', paragraph.spans.some((span) => span.bold) && paragraph.spans.some((span) => span.italic) && paragraph.spans.some((span) => span.strike) && paragraph.spans.some((span) => span.code));
check('链接 href', paragraph.spans.some((span) => span.href === 'https://example.com'));

const list = result.blocks.find((block) => block.type === 'list');
check('嵌套列表', list.items[0].blocks.length === 1 && list.items[0].blocks[0].type === 'list');
check('任务列表', list.items[1].checked === true && list.items[2].checked === false);

const ordered = result.blocks.filter((block) => block.type === 'list')[1];
check('有序列表', ordered.ordered === true && ordered.items.length === 2);

const callout = result.blocks.find((block) => block.type === 'callout');
check('提示块', callout.kind === 'warning' && callout.blocks.some((block) => block.type === 'code'));
const code = callout.blocks.find((block) => block.type === 'code');
check('代码块高亮 token', code.tokens && code.tokens[0].some((token) => token.t === 'keyword'));

const table = result.blocks.find((block) => block.type === 'table');
check('表格对齐', table.aligns.join(',') === 'left,right' && table.rows.length === 1);

const shortTable = parseMarkdown('A | B\n--- | :-:\n1 | 2');
check('短分隔符表格', shortTable.blocks[0].type === 'table' && shortTable.blocks[0].aligns.join(',') === ',center');

const unsafe = parseMarkdown('[x](javascript:alert(1)) ![y](data:image/png;base64,abc)');
check('危险链接被拦截', unsafe.blocks[0].spans.every((span) => !span.href && !span.image));

const setext = parseMarkdown('标题\n===\n\n小标题\n---');
check('Setext 标题', setext.blocks.length === 2 && setext.blocks[0].level === 1 && setext.blocks[1].level === 2);

const indented = parseMarkdown('    const a = 1;\n    const b = 2;');
check('缩进代码块', indented.blocks[0].type === 'code' && indented.blocks[0].code.indexOf('const a') > -1);

const reference = parseMarkdown('[链接][id]\n\n[id]: https://example.com "title"');
check('引用式链接', reference.blocks[0].spans[0].href === 'https://example.com');

const refImage = parseMarkdown('![图][id]\n\n[id]: /a.png');
check('引用式图片', refImage.blocks[0].type === 'image' && refImage.blocks[0].src === '/a.png');

const autolink = parseMarkdown('访问 https://example.com，或 www.example.com。邮箱 test@example.com');
const autoSpans = autolink.blocks[0].spans;
check('裸链接与邮箱', autoSpans.some((span) => span.href === 'https://example.com') && autoSpans.some((span) => span.href === 'http://www.example.com') && autoSpans.some((span) => span.href === 'mailto:test@example.com'));

const nested = parseMarkdown('***粗斜体*** 和 **粗 *斜* 体**');
const nestedSpans = nested.blocks[0].spans;
check('嵌套强调', nestedSpans.some((span) => span.bold && span.italic && span.text === '粗斜体') && nestedSpans.some((span) => span.bold && span.italic && span.text === '斜'));

const lazyQuote = parseMarkdown('> 引用\n继续引用');
check('引用 lazy continuation', lazyQuote.blocks.length === 1 && lazyQuote.blocks[0].blocks[0].spans[0].text.indexOf('继续引用') > -1);

const entity = parseMarkdown('&copy; &hellip; &#65;');
check('HTML 实体', entity.blocks[0].spans[0].text === '\u00A9 \u2026 A');

const footnote = parseMarkdown('文本[^1]\n\n[^1]: 脚注');
check('脚注不被误判为引用链接', footnote.blocks[0].spans.every((span) => !span.href));

const footnoteDoc = parseMarkdown('文本[^a] 再引用[^a] 和[^b]\n\n[^a]: 脚注 **加粗**\n[^b]: 第二条');
const footnoteBlock = footnoteDoc.blocks.find((block) => block.type === 'footnotes');
check('脚注区按引用顺序生成', footnoteBlock && footnoteBlock.items.length === 2 && footnoteBlock.items[0].id === 'a' && footnoteBlock.items[1].index === 2);
const footnoteSpans = footnoteDoc.blocks[0].spans.filter((span) => span.footnote);
check('脚注引用编号与锚点', footnoteSpans.length === 3 && footnoteSpans[0].text === '1' && footnoteSpans[1].text === '1' && footnoteSpans[2].text === '2' && footnoteSpans[0].anchor === 'fn-a');
check('脚注内容行内解析', footnoteBlock.items[0].spans.some((span) => span.bold));
check('未引用脚注不输出', parseMarkdown('正文\n\n[^x]: 未引用').blocks.every((block) => block.type !== 'footnotes'));

const inlineMath = parseMarkdown('质能方程 $E=mc^2$，求和 $\\sum_{i=1}^{n} x_i$，价格 $5-$10');
const mathSpans = inlineMath.blocks[0].spans.filter((span) => span.math);
check('行内公式转 Unicode', mathSpans.length === 2 && mathSpans[0].text === 'E=mc²' && mathSpans[1].text.indexOf('∑') > -1);
check('货币不误判为公式', inlineMath.blocks[0].spans.every((span) => !(span.math && span.text.indexOf('5-') > -1)));

const blockMath = parseMarkdown('$$\n\\frac{a}{b}\n$$\n\n$$E=mc^2$$\n\n```math\nx^2\n```');
check('块级公式', blockMath.blocks[0].type === 'math' && blockMath.blocks[0].tex === '\\frac{a}{b}');
check('单行块级公式', blockMath.blocks[1].type === 'math' && blockMath.blocks[1].tex === 'E=mc^2');
check('math 围栏', blockMath.blocks[2].type === 'math' && blockMath.blocks[2].tex === 'x^2');

const mermaid = parseMarkdown('```mermaid\ngraph TD\n  A-->B\n```');
check('Mermaid 围栏', mermaid.blocks.length === 1 && mermaid.blocks[0].type === 'mermaid' && mermaid.blocks[0].code.indexOf('graph TD') === 0);
check('TeX → Unicode', texToUnicode('\\frac{a+b}{c} = \\sqrt{x} \\times \\alpha_1^2') === '(a+b)/c = √x × α₁²');
check('TeX 黑板体与定界符', texToUnicode('\\mathbb{R}^n') === 'ℝⁿ' && texToUnicode('\\left(\\frac{a}{b}\\right)') === '(a/b)');
check('TeX 颜色命令剥离', texToUnicode('\\textcolor{red}{x}') === 'x');

const complexInline = parseMarkdown('前 $\\begin{matrix}a & b\\\\c & d\\end{matrix}$ 后');
check(
  '复杂行内公式自动升级块级',
  complexInline.blocks.length === 3
    && complexInline.blocks[0].type === 'paragraph'
    && complexInline.blocks[1].type === 'math'
    && complexInline.blocks[2].type === 'paragraph',
  complexInline.blocks.map((block) => block.type).join(','),
);
const simpleInline = parseMarkdown('前 $\\frac{a}{b}$ 后');
check('简单行内公式保留', simpleInline.blocks.length === 1 && simpleInline.blocks[0].type === 'paragraph' && simpleInline.blocks[0].spans.some((span) => span.math));

if (failed > 0) {
  console.error(`MARKDOWN PARSER: FAIL（${failed} 项）`);
  process.exit(1);
}
console.log('MARKDOWN PARSER: PASS');
