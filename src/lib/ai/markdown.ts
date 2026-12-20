import { escapeHtml, renderInline } from '../math.ts';

/**
 * Model output to safe HTML. Every piece of text is escaped by `renderInline`/`escapeHtml` before
 * any tag is added, so model output can never inject markup. Handles headings, lists, tables,
 * code fences, paragraphs, `code`, **bold** and KaTeX math. Unclosed fences are fine mid-stream.
 */
export function renderMarkdown(src: string): string {
  const text = src
    .replace(/\r\n?/g, '\n')
    .replace(/\\\[([\s\S]+?)\\\]/g, (_, t) => `$$${t}$$`)
    .replace(/\\\(([\s\S]+?)\\\)/g, (_, t) => `$${t}$`);
  const out: string[] = [];
  const parts = text.split(/^```.*\n?/m);
  parts.forEach((part, i) => {
    if (i % 2 === 1) out.push(`<pre tabindex="0"><code>${escapeHtml(part.replace(/\n$/, ''))}</code></pre>`);
    else for (const b of part.split(/\n{2,}/)) if (b.trim()) out.push(block(b.replace(/^\n+|\n+$/g, '')));
  });
  return out.join('');
}

const LI = /^\s*(?:[-*+]|\d+[.)])\s+/;
const ROW = /^\s*\|.*\|\s*$/;

function block(b: string): string {
  const lines = b.split('\n');
  const h = /^(#{1,6})\s+(.*)$/.exec(lines[0]);
  if (h && lines.length === 1) return `<h4>${renderInline(h[2])}</h4>`;
  if (lines.every((l) => LI.test(l))) {
    const tag = /^\s*\d/.test(lines[0]) ? 'ol' : 'ul';
    return `<${tag}>${lines.map((l) => `<li>${renderInline(l.replace(LI, ''))}</li>`).join('')}</${tag}>`;
  }
  if (lines.length > 1 && lines.every((l) => ROW.test(l)) && /^[\s|:-]+$/.test(lines[1])) {
    const cells = (l: string) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => renderInline(c.trim()));
    const head = cells(lines[0]).map((c) => `<th>${c}</th>`).join('');
    const rows = lines.slice(2).map((l) => `<tr>${cells(l).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('');
    return `<div class="ai-table" tabindex="0" role="region" aria-label="표"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  return `<p>${lines.map((l) => renderInline(l)).join('<br>')}</p>`;
}
