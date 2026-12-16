import katex from 'katex';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function tex(src: string, displayMode: boolean, label = '수식'): string {
  const html = katex.renderToString(src, { displayMode, throwOnError: false, trust: false });
  if (!displayMode) return html;
  return html.replace(
    '<span class="katex-display">',
    `<span class="katex-display" tabindex="0" role="region" aria-label="${escapeHtml(label)}">`,
  );
}

/**
 * Build-time renderer for authored plain text: escapes HTML first, then turns
 * $$..$$, $..$, `code` and **bold** into markup. Never passes raw input as HTML.
 */
export function renderInline(text: string, displayLabel?: string): string {
  const out: string[] = [];
  const re = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$|`([^`\n]+)`|\*\*([^*\n]+)\*\*/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    out.push(escapeHtml(text.slice(last, m.index)));
    if (m[1] !== undefined) out.push(tex(m[1], true, displayLabel));
    else if (m[2] !== undefined) out.push(tex(m[2], false));
    else if (m[3] !== undefined) out.push(`<code>${escapeHtml(m[3])}</code>`);
    else out.push(`<strong>${renderInline(m[4])}</strong>`);
    last = m.index + m[0].length;
  }
  out.push(escapeHtml(text.slice(last)));
  return out.join('');
}

export { escapeHtml };
