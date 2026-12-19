import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { chapterUrl, subjectUrl, withBase } from '../../src/lib/url.ts';

const EXCLUDED_D_GRADE_SLUGS = [
  'engineering-ethics',
  'ip-startup',
  'fiction-writing',
  'adventure-design',
  'meditation',
];

describe('url helpers', () => {
  it('handles root base URL cleanly', () => {
    assert.equal(withBase('', '/'), '/');
    assert.equal(withBase('/deep-learning/01-intro/', '/'), '/deep-learning/01-intro/');
    assert.equal(subjectUrl('deep-learning', '/'), '/deep-learning/');
    assert.equal(chapterUrl('deep-learning', '01-intro', '/'), '/deep-learning/01-intro/');
  });

  it('handles subpath base URL for public static hosting', () => {
    assert.equal(withBase('', '/study_web'), '/study_web/');
    assert.equal(withBase('/assets/fig.svg', '/study_web/'), '/study_web/assets/fig.svg');
    assert.equal(
      chapterUrl('deep-learning', '01-intro', '/study_web'),
      '/study_web/deep-learning/01-intro/',
    );
  });
});

describe('subjects.json invariants', () => {
  it('contains exactly 16 active subjects and 171 chapters without D-grade subjects', async () => {
    const raw = await readFile(path.join(process.cwd(), 'src', 'data', 'subjects.json'), 'utf8');
    const data = JSON.parse(raw) as {
      subjects: Array<{
        slug: string;
        name: string;
        subtitle?: string;
        grade: string;
        year: number | null;
        semester: number | null;
        chapters: Array<{ slug: string; order: number; title: string }>;
      }>;
    };

    assert.equal(data.subjects.length, 16);

    const slugs = new Set(data.subjects.map((s) => s.slug));
    assert.equal(slugs.size, 16);
    for (const excluded of EXCLUDED_D_GRADE_SLUGS) {
      assert.equal(slugs.has(excluded), false, `D-grade subject ${excluded} must be excluded`);
    }
    for (const excluded of ['psychology', 'buddhism', 'autonomous-things', 'extras']) {
      assert.equal(slugs.has(excluded), false, `subject ${excluded} must be excluded`);
    }

    const totalChapters = data.subjects.reduce((sum, s) => sum + s.chapters.length, 0);
    assert.equal(totalChapters, 171);

    const graphics = data.subjects.find((s) => s.slug === 'computer-graphics');
    assert.ok(graphics);
    assert.equal(graphics.subtitle, '이미지 분류와 CNN');
  });

  it('assigns curriculum year and semester, leaving unmatched subjects ungrouped', async () => {
    const raw = await readFile(path.join(process.cwd(), 'src', 'data', 'subjects.json'), 'utf8');
    const data = JSON.parse(raw) as {
      subjects: Array<{ slug: string; name: string; year: number | null; semester: number | null }>;
    };

    const expected: Record<string, [number, number] | null> = {
      'advanced-programming': [1, 2],
      'discrete-math': [1, 2],
      'linear-algebra': [1, 2],
      'computer-organization': [2, 1],
      'data-structures': [2, 1],
      statistics: [2, 1],
      algorithms: [2, 2],
      'programming-languages': [2, 2],
      'system-software': [2, 2],
      databases: [3, 1],
      'computer-graphics': [3, 1],
      'operating-systems': [3, 1],
      'data-comm': [3, 2],
      'computer-networks': [4, 1],
      'machine-learning': [4, 1],
      'deep-learning': [4, 2],
    };

    for (const subject of data.subjects) {
      const want = expected[subject.slug];
      assert.notEqual(want, undefined, `missing expected mapping for ${subject.slug}`);
      if (want === null) {
        assert.equal(subject.year, null, subject.slug);
        assert.equal(subject.semester, null, subject.slug);
      } else {
        assert.deepEqual([subject.year, subject.semester], want, subject.slug);
      }
    }
  });
});
