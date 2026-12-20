import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { violations } from '../../scripts/figure-limits.mjs';

const ROOT = join(process.cwd(), 'src/content/chapters');
const SKIP = new Set(['buddhism', 'psychology', 'extras', 'autonomous-things']);

function figures(): { where: string; block: string; page: string }[] {
  const out: { where: string; block: string; page: string }[] = [];
  for (const subject of readdirSync(ROOT)) {
    if (SKIP.has(subject)) continue;
    for (const file of readdirSync(join(ROOT, subject)).filter((f) => f.endsWith('.md'))) {
      const page = readFileSync(join(ROOT, subject, file), 'utf8').replace(/\r\n/g, '\n');
      for (const m of page.matchAll(/<figure class="viz[^"]*"[\s\S]*?<\/figure>/g)) {
        out.push({ where: `${subject}/${file}`, block: m[0], page });
      }
    }
  }
  return out;
}

test('every planned chapter has at least one visual figure and no old svg image', () => {
  for (const subject of readdirSync(ROOT)) {
    if (SKIP.has(subject)) continue;
    for (const file of readdirSync(join(ROOT, subject)).filter((f) => f.endsWith('.md'))) {
      const page = readFileSync(join(ROOT, subject, file), 'utf8');
      assert.match(page, /<figure class="viz/, `${subject}/${file} has no visual`);
      assert.doesNotMatch(page, /!\[[^\]]*\]\([^)]*\.svg\)/, `${subject}/${file} still embeds an svg image`);
    }
  }
});

test('figures follow the standard: caption, no blank lines, no math, small svg text', () => {
  for (const { where, block } of figures()) {
    assert.match(block, /<figcaption/, `${where}: figure needs a figcaption`);
    assert.doesNotMatch(block, /\n\s*\n/, `${where}: blank line inside figure breaks the HTML block`);
    assert.doesNotMatch(block, /\$[^$\n]+\$/, `${where}: math is not rendered inside figures`);
    for (const svg of block.match(/<svg[\s\S]*?<\/svg>/g) ?? []) {
      assert.match(svg, /role="img"/, `${where}: svg needs role=img`);
      assert.match(svg, /aria-label=|aria-labelledby=/, `${where}: svg needs an accessible name`);
    }
  }
});

test('ids inside figures are unique per page', () => {
  const seen = new Map<string, Set<string>>();
  for (const { where, block } of figures()) {
    const ids = seen.get(where) ?? new Set<string>();
    for (const m of block.matchAll(/\sid="([^"]+)"/g)) {
      assert.ok(!ids.has(m[1]), `${where}: duplicate id ${m[1]}`);
      ids.add(m[1]);
    }
    seen.set(where, ids);
  }
});

test('figure label limits hold for svg text and for html figure blocks (flow, layers, cells, steps, comparison cells)', () => {
  const bad: string[] = [];
  for (const { where, block } of figures()) for (const v of violations(block) as string[]) bad.push(`${where}: ${v}`);
  assert.deepEqual(bad, []);
});
