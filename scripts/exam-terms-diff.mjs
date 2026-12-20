// Compares the exam term set per chapter between a git ref (default b008861) and the working tree.
// Terms are collected exactly like src/lib/exam.ts: bold, <mark> (and <dfn>) inside "## 핵심 개념".
// usage: node scripts/exam-terms-diff.mjs [ref]
import { execSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const ref = process.argv[2] ?? 'b008861';
const SKIP = new Set(['buddhism', 'psychology', 'extras', 'autonomous-things']);
const root = 'src/content/chapters';

const clean = (s) => s.replace(/->/g, '→').replace(/<\/?(?:mark|dfn)>/g, '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
export function terms(body) {
  const noCode = body.replace(/```[\s\S]*?```/g, '');
  const concepts = noCode.match(/^##\s+핵심 개념[^\n]*\n([\s\S]*?)(?=^##\s|(?![\s\S]))/m)?.[1] ?? '';
  return new Set(
    [...concepts.matchAll(/\*\*([^*\n]+)\*\*|<mark>([^<\n]+)<\/mark>|<dfn>([^\n]+?)<\/dfn>/g)]
      .map((m) => clean(m[1] ?? m[2] ?? m[3] ?? ''))
      .filter((t) => t.length >= 2 && t.length <= 40 && !t.endsWith('.')),
  );
}

let total = 0, changed = 0;
const lost = [], gained = [];
for (const subject of readdirSync(root)) {
  if (SKIP.has(subject)) continue;
  for (const file of readdirSync(path.join(root, subject)).filter((f) => f.endsWith('.md'))) {
    let before;
    try { before = execSync(`git show ${ref}:${root}/${subject}/${file}`, { maxBuffer: 1e8 }).toString().replace(/\r\n/g, '\n'); } catch { continue; }
    const after = readFileSync(path.join(root, subject, file), 'utf8').replace(/\r\n/g, '\n');
    const a = terms(before), b = terms(after);
    total += a.size;
    const l = [...a].filter((t) => !b.has(t)), g = [...b].filter((t) => !a.has(t));
    if (l.length || g.length) changed++;
    for (const t of l) lost.push(`${subject}/${file}: - ${t}`);
    for (const t of g) gained.push(`${subject}/${file}: + ${t}`);
  }
}
console.log(`ref ${ref}: ${total} terms before; chapters with a difference: ${changed}; lost ${lost.length}; gained ${gained.length}`);
if (lost.length) console.log('LOST\n' + lost.join('\n'));
if (process.argv.includes('--gained') && gained.length) console.log('GAINED\n' + gained.join('\n'));
