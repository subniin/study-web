import data from '../data/subjects.json';

export interface ChapterMeta {
  slug: string;
  order: number;
  title: string;
}

export interface Subject {
  slug: string;
  name: string;
  subtitle?: string;
  group: string;
  grade: 'A' | 'B' | 'C';
  year: 1 | 2 | 3 | 4 | null;
  semester: 1 | 2 | null;
  description: string;
  coverageNote: string;
  chapters: ChapterMeta[];
}

export const subjects = data.subjects as Subject[];
/** One color block per subject group, shared by home, subject and chapter headers. */
const GROUP_BLOCK: Record<string, string> = {
  'systems-networks': 'lilac',
  'programming-theory': 'cream',
  'ai-data': 'navy',
  math: 'mint',
  humanities: 'pink',
  'design-extras': 'coral',
};

export const groups = data.groups.map((g) => ({
  ...g,
  block: GROUP_BLOCK[g.id],
  items: subjects.filter((s) => s.group === g.id),
}));

export function getGroup(subject: Subject) {
  return groups.find((g) => g.id === subject.group)!;
}

/** Year blocks for the catalog and subject tabs. Topic `groups` still color subject pages. */
const YEAR_BLOCK: Record<string, string> = {
  'year-1': 'lilac',
  'year-2': 'cream',
  'year-3': 'navy',
  'year-4': 'mint',
  other: 'coral',
};

const YEAR_DEFS = [
  { id: 'year-1', year: 1, label: '1학년' },
  { id: 'year-2', year: 2, label: '2학년' },
  { id: 'year-3', year: 3, label: '3학년' },
  { id: 'year-4', year: 4, label: '4학년' },
  { id: 'other', year: null, label: '기타' },
] as const;

export const yearGroups = YEAR_DEFS.flatMap((g) => {
  const items = subjects
    .filter((s) => s.year === g.year)
    .slice()
    .sort((a, b) => (a.semester ?? 99) - (b.semester ?? 99));
  if (items.length === 0) return [];
  return [{ id: g.id, label: g.label, block: YEAR_BLOCK[g.id], items }];
});

export const GRADE_LABEL: Record<Subject['grade'], string> = {
  A: '출처: 교안과 과제를 바탕으로 충실하게 정리했다.',
  B: '출처: 교안을 바탕으로 하되 일부 설명을 새로 보충했다.',
  C: '출처: 교재 차례와 과제로 범위를 잡고 개념은 새로 서술했다.',
};

export function getSubject(slug: string): Subject {
  const s = subjects.find((x) => x.slug === slug);
  if (!s) throw new Error(`unknown subject: ${slug}`);
  return s;
}
