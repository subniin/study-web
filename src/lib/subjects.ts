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
  description: string;
  coverageNote: string;
  chapters: ChapterMeta[];
}

export const subjects = data.subjects as Subject[];
export const groups = data.groups.map((g) => ({
  ...g,
  items: subjects.filter((s) => s.group === g.id),
}));

export const GRADE_LABEL: Record<Subject['grade'], string> = {
  A: 'A등급: 교안과 과제 중심으로 충실하게 정리한다.',
  B: 'B등급: 자료는 있으나 쪽 이미지 확인과 설명 보충이 필요하다.',
  C: 'C등급: 교재 차례나 과제로 범위를 추정하고 개념은 새로 서술한다.',
};

export function getSubject(slug: string): Subject {
  const s = subjects.find((x) => x.slug === slug);
  if (!s) throw new Error(`unknown subject: ${slug}`);
  return s;
}
