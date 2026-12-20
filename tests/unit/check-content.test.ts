import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { validateContent } from '../../scripts/check-content.mjs';

interface ValidateResult {
  ok: boolean;
  errors: string[];
  stats: {
    subjects: number;
    plannedChapters: number;
    authoredChapters: number;
    authoredQuizzes: number;
    sourceEntries: number;
    denylistTerms: number;
    strict: boolean;
  };
}

const VALID_CHAPTER = `---
title: 소개
subject: deep-learning
order: 1
summary: 딥러닝 기초 개념을 정리한다.
coverage: mixed
sources:
  - id: dl-01
    pages: "1-10"
---

## 이 단원에서 배울 것

- 표현 학습의 의미를 이해한다.

## 핵심 개념

신경망은 계층적 표현을 학습한다.

\`\`\`python
# ## not a heading — code comment allowed
x = 1000000007
\`\`\`

<p class="source">근거: dl-01, 1-10쪽</p>

## 풀이 예제

<aside class="supplement">

**보충 설명.** 계산 예제를 확인한다.

</aside>

## 핵심 요약

- 핵심을 정리한다.
`;

function makeValidQuiz(prefix = 'dl-01') {
  return {
    items: [
      {
        id: `${prefix}-01`,
        type: 'choice',
        origin: 'authored',
        question: '질문 1',
        choices: ['보기 A', '보기 B'],
        answer: 1,
        explanation: '해설 1',
      },
      {
        id: `${prefix}-02`,
        type: 'ox',
        origin: 'authored',
        question: '질문 2',
        answer: true,
        explanation: '해설 2',
      },
      {
        id: `${prefix}-03`,
        type: 'short',
        origin: 'past-exam',
        question: '질문 3',
        answer: '모범 답안',
        explanation: '해설 3',
      },
      {
        id: `${prefix}-04`,
        type: 'ox',
        origin: 'assignment',
        question: '질문 4',
        answer: false,
        explanation: '해설 4',
      },
      {
        id: `${prefix}-05`,
        type: 'choice',
        origin: 'authored',
        question: '질문 5',
        choices: ['선택 1', '선택 2', '선택 3'],
        answer: 2,
        explanation: '해설 5',
      },
    ],
  };
}

async function createFixtureRoot(options?: {
  chapterMd?: string;
  quizJson?: unknown;
  omitQuiz?: boolean;
  sourcesJson?: unknown;
  denylist?: string;
  subjectsOverride?: unknown;
}) {
  const tmpDir = await mkdtemp(path.join(os.tmpdir(), 'study-web-check-'));
  const realSubjectsRaw = await readFile(
    path.join(process.cwd(), 'src', 'data', 'subjects.json'),
    'utf8',
  );

  await mkdir(path.join(tmpDir, 'src', 'data'), { recursive: true });
  await mkdir(path.join(tmpDir, 'src', 'content', 'chapters', 'deep-learning'), {
    recursive: true,
  });
  await mkdir(path.join(tmpDir, 'src', 'content', 'quiz', 'deep-learning'), {
    recursive: true,
  });

  await writeFile(
    path.join(tmpDir, 'src', 'data', 'subjects.json'),
    options?.subjectsOverride ? JSON.stringify(options.subjectsOverride, null, 2) : realSubjectsRaw,
    'utf8',
  );

  const sourcesData = options?.sourcesJson ?? {
    version: 1,
    sources: {
      'dl-01': {
        id: 'dl-01',
        subject: 'deep-learning',
        label: '딥러닝입문 L01 소개 교안',
        kind: 'slides',
        pages: 29,
      },
    },
  };
  await writeFile(
    path.join(tmpDir, 'src', 'data', 'sources.json'),
    JSON.stringify(sourcesData, null, 2),
    'utf8',
  );

  await writeFile(
    path.join(tmpDir, 'src', 'content', 'chapters', 'deep-learning', '01-intro.md'),
    options?.chapterMd ?? VALID_CHAPTER,
    'utf8',
  );

  if (!options?.omitQuiz) {
    await writeFile(
      path.join(tmpDir, 'src', 'content', 'quiz', 'deep-learning', '01-intro.json'),
      JSON.stringify(options?.quizJson ?? makeValidQuiz(), null, 2),
      'utf8',
    );
  }

  if (options?.denylist !== undefined) {
    await writeFile(path.join(tmpDir, '.pii-denylist'), options.denylist, 'utf8');
  }

  return tmpDir;
}

describe('scripts/check-content.mjs', () => {
  it('passes valid incremental fixture and fails --strict until all 171 chapters exist', async () => {
    const tmpDir = await createFixtureRoot();
    try {
      const inc = (await validateContent({ root: tmpDir, strict: false })) as ValidateResult;
      assert.equal(inc.ok, true, `Expected valid fixture to pass, got: ${inc.errors.join('; ')}`);
      assert.equal(inc.stats.subjects, 16);
      assert.equal(inc.stats.plannedChapters, 171);
      assert.equal(inc.stats.authoredChapters, 1);

      const strictRes = (await validateContent({ root: tmpDir, strict: true })) as ValidateResult;
      assert.equal(strictRes.ok, false);
      assert.ok(strictRes.errors.some((e) => e.includes('Strict mode: missing authored chapter')));
    } finally {
      await rm(tmpDir, { recursive: true, force: true });
    }
  });

  it('catches missing quiz JSON for an authored chapter', async () => {
    const tmpDir = await createFixtureRoot({ omitQuiz: true });
    try {
      const res = (await validateContent({ root: tmpDir })) as ValidateResult;
      assert.equal(res.ok, false);
      assert.ok(res.errors.some((e) => e.includes('Missing quiz JSON for chapter: deep-learning/01-intro')));
    } finally {
      await rm(tmpDir, { recursive: true, force: true });
    }
  });

  it('catches unknown source ID in chapter frontmatter', async () => {
    const badSourceChapter = VALID_CHAPTER.replace('id: dl-01', 'id: dl-999');
    const tmpDir = await createFixtureRoot({ chapterMd: badSourceChapter });
    try {
      const res = (await validateContent({ root: tmpDir })) as ValidateResult;
      assert.equal(res.ok, false);
      assert.ok(res.errors.some((e) => e.includes('unknown source ID "dl-999"')));
    } finally {
      await rm(tmpDir, { recursive: true, force: true });
    }
  });

  it('catches missing source/supplement marker in a non-exempt H2 section', async () => {
    const missingMarker = VALID_CHAPTER.replace('<p class="source">근거: dl-01, 1-10쪽</p>', '');
    const tmpDir = await createFixtureRoot({ chapterMd: missingMarker });
    try {
      const res = (await validateContent({ root: tmpDir })) as ValidateResult;
      assert.equal(res.ok, false);
      assert.ok(res.errors.some((e) => e.includes('section "## 핵심 개념" must include')));
    } finally {
      await rm(tmpDir, { recursive: true, force: true });
    }
  });

  it('catches a number typed into a chapter title', async () => {
    const tmpDir = await createFixtureRoot({ chapterMd: VALID_CHAPTER.replace('title: 소개', 'title: L01 소개') });
    try {
      const res = (await validateContent({ root: tmpDir })) as ValidateResult;
      assert.equal(res.ok, false);
      assert.ok(res.errors.some((e) => e.includes('typed number')));
    } finally {
      await rm(tmpDir, { recursive: true, force: true });
    }
  });

  it('catches quiz rule violations: out-of-range answer, duplicate ID, bad type/origin, empty explanation, <5 items', async () => {
    const brokenQuiz = {
      items: [
        {
          id: 'dup-01',
          type: 'choice',
          origin: 'authored',
          question: '범위 초과 문항',
          choices: ['A', 'B'],
          answer: 5,
          explanation: '해설',
        },
        {
          id: 'dup-01',
          type: 'ox',
          origin: 'invalid-origin',
          question: '중복 ID와 잘못된 origin',
          answer: 'yes',
          explanation: '',
        },
        {
          id: 'short-03',
          type: 'short',
          origin: 'authored',
          question: '빈 모범 답안',
          answer: '   ',
          explanation: '해설',
        },
      ],
    };
    const tmpDir = await createFixtureRoot({ quizJson: brokenQuiz });
    try {
      const res = (await validateContent({ root: tmpDir })) as ValidateResult;
      assert.equal(res.ok, false);
      assert.ok(res.errors.some((e) => e.includes('expected at least 5 quiz questions')));
      assert.ok(res.errors.some((e) => e.includes('choice answer 5 out of bounds')));
      assert.ok(res.errors.some((e) => e.includes('duplicate quiz id "dup-01"')));
      assert.ok(res.errors.some((e) => e.includes('invalid origin "invalid-origin"')));
      assert.ok(res.errors.some((e) => e.includes('ox answer must be a boolean')));
      assert.ok(res.errors.some((e) => e.includes('explanation must be a non-empty string')));
      assert.ok(res.errors.some((e) => e.includes('short answer must be a non-empty string')));
    } finally {
      await rm(tmpDir, { recursive: true, force: true });
    }
  });

  it('catches PII leaks: student ID, email, Korean phone number, and .pii-denylist term', async () => {
    const piiChapter = `${VALID_CHAPTER}\n작성자 홍길동 학번 2024123456 연락처 010-1234-5678 이메일 tester@example.ac.kr\n`;
    const tmpDir = await createFixtureRoot({
      chapterMd: piiChapter,
      denylist: '# local denylist\n홍길동\n',
    });
    try {
      const res = (await validateContent({ root: tmpDir })) as ValidateResult;
      assert.equal(res.ok, false);
      assert.ok(res.errors.some((e) => e.includes('PII (student ID pattern)')));
      assert.ok(res.errors.some((e) => e.includes('PII (email address)')));
      assert.ok(res.errors.some((e) => e.includes('PII (phone number)')));
      assert.ok(res.errors.some((e) => e.includes('PII (denylist match)')));
    } finally {
      await rm(tmpDir, { recursive: true, force: true });
    }
  });

  it('catches forbidden em-dash and separator en-dash outside fenced code blocks', async () => {
    const dashChapter = VALID_CHAPTER.replace(
      '신경망은 계층적 표현을 학습한다.',
      '신경망은 계층적 표현 — 즉 특징을 학습한다.',
    );
    const tmpDir = await createFixtureRoot({ chapterMd: dashChapter });
    try {
      const res = (await validateContent({ root: tmpDir })) as ValidateResult;
      assert.equal(res.ok, false);
      assert.ok(res.errors.some((e) => e.includes('Forbidden em-dash or separator en-dash')));
    } finally {
      await rm(tmpDir, { recursive: true, force: true });
    }

    const enDashChapter = VALID_CHAPTER.replace(
      '신경망은 계층적 표현을 학습한다.',
      '신경망 – 계층적 표현을 학습한다.',
    );
    const tmpDir2 = await createFixtureRoot({ chapterMd: enDashChapter });
    try {
      const res2 = (await validateContent({ root: tmpDir2 })) as ValidateResult;
      assert.equal(res2.ok, false);
      assert.ok(res2.errors.some((e) => e.includes('Forbidden em-dash or separator en-dash')));
    } finally {
      await rm(tmpDir2, { recursive: true, force: true });
    }
  });

  it('catches quiz answer position bias (>40% on one index for >=5 choice items) and allows balanced sets', async () => {
    const makeChoiceQuiz = (answers: number[]) => ({
      items: answers.map((answer, idx) => ({
        id: `dl-bal-${idx + 1}`,
        type: 'choice',
        origin: 'authored',
        question: `질문 ${idx + 1}`,
        choices: ['보기 A', '보기 B', '보기 C', '보기 D'],
        answer,
        explanation: `해설 ${idx + 1}`,
      })),
    });

    const biasedDir = await createFixtureRoot({ quizJson: makeChoiceQuiz([1, 1, 1, 0, 2]) });
    try {
      const res = (await validateContent({ root: biasedDir })) as ValidateResult;
      assert.equal(res.ok, false);
      assert.ok(res.errors.some((e) => e.includes('Quiz answer balance violation in deep-learning')));
    } finally {
      await rm(biasedDir, { recursive: true, force: true });
    }

    const balancedDir = await createFixtureRoot({ quizJson: makeChoiceQuiz([0, 0, 1, 2, 3]) });
    try {
      const res = (await validateContent({ root: balancedDir })) as ValidateResult;
      assert.equal(res.ok, true, `Expected 40% boundary fixture to pass, got: ${res.errors.join('; ')}`);
    } finally {
      await rm(balancedDir, { recursive: true, force: true });
    }
  });

  it('catches excluded D-grade subject in subjects.json', async () => {
    const realSubjects = JSON.parse(
      await readFile(path.join(process.cwd(), 'src', 'data', 'subjects.json'), 'utf8'),
    );
    realSubjects.subjects.push({
      slug: 'engineering-ethics',
      name: '공학윤리',
      group: 'humanities',
      grade: 'D',
      description: '제외 대상',
      coverageNote: '제외',
      chapters: [{ slug: '01-ethics', order: 1, title: '윤리' }],
    });
    const tmpDir = await createFixtureRoot({ subjectsOverride: realSubjects });
    try {
      const res = (await validateContent({ root: tmpDir })) as ValidateResult;
      assert.equal(res.ok, false);
      assert.ok(res.errors.some((e) => e.includes('Excluded D-grade subject')));
    } finally {
      await rm(tmpDir, { recursive: true, force: true });
    }
  });
});
