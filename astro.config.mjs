import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import remarkCjkFriendly from 'remark-cjk-friendly';
import rehypeKatex from 'rehype-katex';

const site = process.env.ASTRO_SITE || undefined;
const base = process.env.ASTRO_BASE || '/';

function rehypeAccessibleScrollables() {
  return (tree) => {
    let formulaIndex = 0;
    const visit = (node) => {
      if (!node || typeof node !== 'object') return;
      if (node.type === 'element') {
        const kids = (node.children ?? []).filter((c) => !(c.type === 'text' && !c.value.trim()));
        if (node.tagName === 'p' && kids.length === 1 && kids[0].tagName === 'img') {
          node.tagName = 'figure';
          node.properties = { tabIndex: 0, role: 'region', ariaLabel: '도해, 가로로 움직여 볼 수 있음' };
          node.children = [
            ...kids,
            {
              type: 'element',
              tagName: 'button',
              properties: { type: 'button', className: ['btn', 'figure-zoom'] },
              children: [{ type: 'text', value: '도해 크게 보기' }],
            },
          ];
          return;
        }
        const cls = node.properties?.className;
        const classes = Array.isArray(cls)
          ? cls
          : typeof cls === 'string'
            ? cls.split(/\s+/)
            : [];
        if (classes.includes('katex-display')) {
          formulaIndex += 1;
          node.properties = {
            ...node.properties,
            tabIndex: 0,
            role: 'region',
            ariaLabel: `수식 ${formulaIndex}`,
          };
        } else if (node.tagName === 'table' && !classes.includes('viz-table')) {
          node.properties = {
            ...node.properties,
            tabIndex: 0,
          };
        }
      }
      if (Array.isArray(node.children)) {
        for (const child of node.children) visit(child);
      }
    };
    visit(tree);
  };
}

export default defineConfig({
  output: 'static',
  site,
  base,
  markdown: {
    processor: unified({
      remarkPlugins: [[remarkGfm, { singleTilde: false }], remarkMath, remarkCjkFriendly],
      rehypePlugins: [rehypeKatex, rehypeAccessibleScrollables],
      gfm: false,
      smartypants: false,
    }),
    syntaxHighlight: {
      type: 'shiki',
      excludeLangs: ['math'],
    },
    shikiConfig: {
      themes: {
        light: 'github-light-high-contrast',
        dark: 'github-dark-high-contrast',
      },
      defaultColor: false,
    },
  },
});
