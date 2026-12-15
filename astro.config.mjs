import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

const site = process.env.ASTRO_SITE || undefined;
const base = process.env.ASTRO_BASE || '/';

function rehypeAccessibleScrollables() {
  return (tree) => {
    let formulaIndex = 0;
    const visit = (node) => {
      if (!node || typeof node !== 'object') return;
      if (node.type === 'element') {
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
        } else if (node.tagName === 'table') {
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
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex, rehypeAccessibleScrollables],
      gfm: true,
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
