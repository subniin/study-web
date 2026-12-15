import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { grade, pickRandom } from '../../src/lib/quiz.ts';
import { renderInline } from '../../src/lib/math.ts';

describe('grade', () => {
  it('choice: only the answer index is correct', () => {
    const item = { type: 'choice', answer: 2 } as const;
    assert.equal(grade(item, 2), true);
    assert.equal(grade(item, 1), false);
    assert.equal(grade(item, null), false);
  });
  it('ox: compares booleans', () => {
    const item = { type: 'ox', answer: false } as const;
    assert.equal(grade(item, false), true);
    assert.equal(grade(item, true), false);
    assert.equal(grade(item, undefined), false);
  });
  it('short: follows the learner self grade', () => {
    const item = { type: 'short', answer: '모범 답안' } as const;
    assert.equal(grade(item, true), true);
    assert.equal(grade(item, false), false);
  });
});

describe('pickRandom', () => {
  it('returns at most n distinct items without mutating the input', () => {
    const src = [1, 2, 3, 4, 5];
    const out = pickRandom(src, 3);
    assert.equal(out.length, 3);
    assert.equal(new Set(out).size, 3);
    assert.deepEqual(src, [1, 2, 3, 4, 5]);
    assert.equal(pickRandom(src, 10).length, 5);
  });
});

describe('renderInline', () => {
  it('escapes raw HTML and renders KaTeX', () => {
    const html = renderInline('<img src=x onerror=alert(1)> $x^2$');
    assert.ok(!html.includes('<img'));
    assert.ok(html.includes('&lt;img'));
    assert.ok(html.includes('katex'));
  });

  it('adds focusable region attributes to display KaTeX containers', () => {
    const html = renderInline('$$\\sum_{i=1}^n x_i$$', '수식 1');
    assert.ok(html.includes('class="katex-display"'));
    assert.ok(html.includes('tabindex="0"'));
    assert.ok(html.includes('role="region"'));
    assert.ok(html.includes('aria-label="수식 1"'));
  });
});
