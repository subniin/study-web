// Figure text limits (docs/content-standard.md 6.2). One "picture" = one figure, or one step of a steps figure.
// Chunks: svg <text>, flow/layers items, array cells and row labels. Captions, legends, notes, step text and table cells are explanation, not counted.
export const LIMITS = { chunks: 16, perChunk: 14, total: 120, tableCell: 40 };

const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();

export function chunksOf(html) {
  const out = [];
  for (const m of html.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)) out.push(strip(m[1]));
  for (const ol of html.matchAll(/<ol class="viz-(?:flow|layers)">([\s\S]*?)<\/ol>/g)) {
    for (const m of ol[1].matchAll(/<(?:b|span)>([\s\S]*?)<\/(?:b|span)>/g)) out.push(strip(m[1]));
  }
  for (const m of html.matchAll(/<ul class="viz-cells">([\s\S]*?)<\/ul>/g)) {
    for (const li of m[1].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)) out.push(strip(li[1]));
  }
  for (const m of html.matchAll(/<div class="viz-cellrow"><span>([\s\S]*?)<\/span>/g)) if (strip(m[1])) out.push(strip(m[1]));
  return out.filter(Boolean);
}

export function pictures(block) {
  if (/data-viz="steps"/.test(block)) {
    return block.split(/<li>\s*<h4>/).slice(1).map((part) => {
      const [h, ...rest] = part.split('</h4>');
      return { name: strip(h), html: rest.join('</h4>').replace(/<p>[\s\S]*?<\/p>\s*(?:<\/li>\s*)?(?:<\/ol>[\s\S]*)?$/, '') };
    });
  }
  return [{ name: '', html: block.replace(/<figcaption[\s\S]*?<\/figcaption>/, '').replace(/<ul class="viz-legend">[\s\S]*?<\/ul>/, '').replace(/<ol class="viz-notes">[\s\S]*?<\/ol>/, '').replace(/<details>[\s\S]*?<\/details>/, '') }];
}

export function violations(block) {
  const bad = [];
  for (const m of block.matchAll(/<td>([\s\S]*?)<\/td>/g)) {
    if (/viz-compare/.test(block) && [...strip(m[1])].length > LIMITS.tableCell) bad.push(`comparison cell over ${LIMITS.tableCell} chars: ${strip(m[1])}`);
  }
  for (const pic of pictures(block)) {
    const c = chunksOf(pic.html);
    const total = c.reduce((a, t) => a + [...t].length, 0);
    const long = c.filter((t) => [...t].length > LIMITS.perChunk);
    if (c.length > LIMITS.chunks) bad.push(`${pic.name || 'figure'}: ${c.length} chunks`);
    if (long.length) bad.push(`${pic.name || 'figure'}: ${long.length} chunks over ${LIMITS.perChunk} chars (e.g. ${long[0]})`);
    if (total > LIMITS.total) bad.push(`${pic.name || 'figure'}: ${total} chars total`);
  }
  return bad;
}
