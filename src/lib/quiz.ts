export type QuizItem =
  | { type: 'choice'; answer: number }
  | { type: 'ox'; answer: boolean }
  | { type: 'short'; answer: string };

/**
 * Grades one response.
 * choice: selected index. ox: selected boolean. short: the learner's own verdict
 * after reading the model answer (self grading).
 */
export function grade(item: QuizItem, response: number | boolean | null | undefined): boolean {
  if (response === null || response === undefined) return false;
  switch (item.type) {
    case 'choice':
      return typeof response === 'number' && response === item.answer;
    case 'ox':
      return typeof response === 'boolean' && response === item.answer;
    case 'short':
      return response === true;
  }
}

/** Fisher-Yates over a copy; `rand` is injectable for tests. */
export function pickRandom<T>(items: T[], n: number, rand: () => number = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}
