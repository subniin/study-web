// Readability audit: node scripts/audit-content.mjs [subject] [--json]
// Prints per-subject averages of the metrics that docs/content-standard.md sets limits for.
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const subjects = JSON.parse(await readFile(path.join(root, 'src/data/subjects.json'), 'utf8')).subjects;
const only = process.argv.find((a, i) => i > 1 && !a.startsWith('--'));
const asJson = process.argv.includes('--json');

const noCode = (s) => s.replace(/^```[^\n]*\n[\s\S]*?^```\s*$/gm, '');
const textOf = (s) => s.replace(/<[^>]+>/g, '').replace(/[*_`]/g, '');

export function measure(md, svg) {
  const body = noCode(md.replace(/^---[\s\S]*?\n---\n/, ''));
  const paras = body
    .replace(/\n(?=\s*([-*]|\d+\.)\s)/g, '\n\n')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p && !/^(#|\||```|<|!\[|\$\$)/.test(p) && !/^\s*([-*]|\d+\.)\s/.test(p))
    .map((p) => textOf(p).length);
  const bullets = [...body.matchAll(/^(\s*)([-*]|\d+\.)\s+(.+)$/gm)];
  const svgText = [...svg.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)].map((m) => textOf(m[1]).length);
  return {
    chars: body.length,
    h2: (body.match(/^## /gm) ?? []).length,
    h3: (body.match(/^### /gm) ?? []).length,
    paraMax: Math.max(0, ...paras),
    paraOver300: paras.filter((n) => n > 300).length,
    paraOver220: paras.filter((n) => n > 220).length,
    keyBoxes: (body.match(/callout--key/g) ?? []).length,
    exBoxes: (body.match(/callout--ex/g) ?? []).length,
    textChars: textOf(body.replace(/<svg[\s\S]*?<\/svg>/g, '')).length,
    bold: (body.match(/\*\*[^*\n]+\*\*/g) ?? []).length,
    marks: (body.match(/<mark>/g) ?? []).length,
    bullets: bullets.length,
    nested: bullets.filter((m) => m[1].length >= 2).length,
    bang: (body.match(/[!]/g) ?? []).length,
    arrows: (body.match(/->/g) ?? []).length,
    figs: (body.match(/!\[/g) ?? []).length,
    svgTexts: svgText.length,
    svgChars: svgText.reduce((a, b) => a + b, 0),
    svgTextMax: Math.max(0, ...svgText),
  };
}

const avg = (rows, k) => Math.round((rows.reduce((a, r) => a + r[k], 0) / rows.length) * 10) / 10;
const out = [];
for (const s of subjects) {
  if (only && s.slug !== only) continue;
  const rows = [];
  for (const f of await readdir(path.join(root, 'src/content/chapters', s.slug))) {
    if (!f.endsWith('.md')) continue;
    const md = await readFile(path.join(root, 'src/content/chapters', s.slug, f), 'utf8');
    let svg = '';
    try {
      svg = await readFile(path.join(root, 'src/assets/chapters', s.slug, f.replace(/\.md$/, '.svg')), 'utf8');
    } catch {}
    rows.push({ file: f, ...measure(md, svg) });
  }
  out.push({ subject: s.slug, n: rows.length, rows });
}
if (asJson) console.log(JSON.stringify(out, null, 1));
else {
  const keys = ['chars', 'textChars', 'paraMax', 'paraOver220', 'paraOver300', 'keyBoxes', 'exBoxes', 'bold', 'marks', 'bullets', 'nested', 'bang', 'arrows', 'svgTexts', 'svgChars'];
  console.log(['subject', 'n', ...keys].join('\t'));
  for (const o of out) console.log([o.subject, o.n, ...keys.map((k) => avg(o.rows, k))].join('\t'));
  const all = out.flatMap((o) => o.rows);
  console.log(['ALL', all.length, ...keys.map((k) => avg(all, k))].join('\t'));
}
