import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { extractExam } from '../../src/lib/exam.ts';

const body = `## 핵심 개념: 예시

**최소항($m_i$)**과 **최소항($m_i$)** 그리고 **\`STA\`**

## 풀이 예제

**4개**

## 자주 틀리는 부분

**편향 +1 누락**

## 핵심 요약

- 요약
`;

describe('extractExam terms', () => {
  it('uses only the core-concepts section, deduplicated and rendered', () => {
    const { terms } = extractExam(body);
    assert.equal(terms.length, 2);
    assert.ok(terms[0].includes('class="katex"'));
    assert.ok(terms[1].includes('<code>STA</code>'));
    assert.ok(terms.every((t) => !t.includes('$') && !t.includes('`')));
  });

  it('collects mark terms, strips tags before length and period checks', () => {
    const marked = `## 핵심 개념

**<mark>초기화.</mark>** 그리고 <mark>드롭아웃</mark>과 **<mark>멤버 초기화 리스트(member initializer list)</mark>**

## 핵심 요약

- 요약
`;
    const { terms } = extractExam(marked);
    assert.deepEqual(terms, ['드롭아웃', '멤버 초기화 리스트(member initializer list)']);
  });

  it('drops bold markers inside a mark so definition callouts give clean terms', () => {
    const body = `## 핵심 개념

<div class="callout callout--def" data-label="정의">

<mark>**선택 문제(Selection Problem)**</mark>는 k번째로 작은 값을 찾는 문제다.

</div>

## 핵심 요약

- 요약
`;
    assert.deepEqual(extractExam(body).terms, ['선택 문제(Selection Problem)']);
  });

  it('collects <dfn> terms like bold terms', () => {
    const body = `## 핵심 개념

<dfn>교착 상태(Deadlock)</dfn>와 **기아**와 <mark>선점</mark>.

## 핵심 요약

- 요약
`;
    assert.deepEqual(extractExam(body).terms, ['교착 상태(Deadlock)', '기아', '선점']);
  });
});
