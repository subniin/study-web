import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex, loadIndex, runSearch, tokenize, type SearchDoc } from '../../src/lib/search.ts';

const doc = (id: string, title: string, text: string): SearchDoc => ({
  id,
  title,
  subjectName: '운영체제',
  headings: '',
  text,
  href: `/${id}/`,
});

const docs = [
  doc('os-sched', 'CPU 스케줄링', '반환 시간과 응답 시간을 비교한다. Round Robin과 MLFQ를 다룬다.'),
  doc('os-mem', '가상 메모리', '페이지 교체 알고리즘과 주소 변환을 설명한다.'),
];

describe('tokenize', () => {
  it('splits Hangul into overlapping 2-grams', () => {
    assert.deepEqual(tokenize('스케줄링'), ['스케', '케줄', '줄링']);
  });
  it('keeps Latin words whole and lowercases them', () => {
    assert.deepEqual(tokenize('CPU스케줄'), ['cpu', '스케', '케줄']);
  });
});

describe('Korean search', () => {
  const index = buildIndex(docs);

  it('finds "스케줄링" when the query has a particle ("스케줄링을")', () => {
    const hits = runSearch(index, '스케줄링을');
    assert.equal(hits[0]?.id, 'os-sched');
  });
  it('supports prefix search for Latin words', () => {
    assert.equal(runSearch(index, 'mlf')[0]?.id, 'os-sched');
  });
  it('returns nothing for an empty or unmatched query', () => {
    assert.deepEqual(runSearch(index, '   '), []);
    assert.deepEqual(runSearch(index, 'zzzzqqq'), []);
  });
  it('survives a JSON round trip (build time to browser)', () => {
    const loaded = loadIndex(JSON.stringify(index));
    assert.equal(runSearch(loaded, '스케줄링을')[0]?.id, 'os-sched');
  });
});
