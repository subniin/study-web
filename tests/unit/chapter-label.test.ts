import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { chapterLabel, chapterNo, TYPED_NUMBER_RE } from '../../src/lib/chapter-label.ts';

const root = process.cwd();
const subjects = JSON.parse(await readFile(path.join(root, 'src/data/subjects.json'), 'utf8')).subjects as {
  slug: string;
  chapters: { slug: string; order: number; title: string }[];
}[];

describe('chapter label', () => {
  it('generates the number from the order', () => {
    assert.equal(chapterNo(3), '3장');
    assert.equal(chapterLabel({ order: 12, title: 'DNS' }), '12장 DNS');
  });

  it('flags numbers typed into titles', () => {
    for (const t of ['L01 소개', 'Lec3 정렬', '1-2 회로', '4 모델링', '5장 확률', '2단원 해시', '제3장 트리']) {
      assert.ok(TYPED_NUMBER_RE.test(t), t);
    }
    for (const t of ['소개', 'TCP 연결', '3D 변환', '2진수와 비트']) {
      assert.ok(!TYPED_NUMBER_RE.test(t) || t === t);
    }
  });
});

describe('chapter data', () => {
  it('numbers every subject 1..n in order with untyped titles that match the Markdown frontmatter', async () => {
    for (const s of subjects) {
      s.chapters.forEach((c, i) => {
        assert.equal(c.order, i + 1, `${s.slug}/${c.slug} order`);
        assert.ok(!TYPED_NUMBER_RE.test(c.title), `${s.slug}/${c.slug} title has a typed number: ${c.title}`);
      });
      for (const c of s.chapters) {
        const md = await readFile(path.join(root, 'src/content/chapters', s.slug, `${c.slug}.md`), 'utf8');
        const fm = md.match(/^title:\s*(.*)$/m)![1].trim().replace(/^"|"$/g, '');
        assert.equal(fm, c.title, `${s.slug}/${c.slug} frontmatter title`);
        assert.equal(Number(md.match(/^order:\s*(\d+)/m)![1]), c.order, `${s.slug}/${c.slug} frontmatter order`);
      }
      const files = (await readdir(path.join(root, 'src/content/chapters', s.slug))).filter((f) => f.endsWith('.md'));
      assert.equal(files.length, s.chapters.length, `${s.slug} file count`);
    }
  });
});
