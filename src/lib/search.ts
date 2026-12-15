import MiniSearch from 'minisearch';

export interface SearchDoc {
  id: string;
  title: string;
  subjectName: string;
  headings: string;
  text: string;
  href: string;
}

const TOKEN_RE = /\p{Script=Hangul}+|(?:(?!\p{Script=Hangul})[\p{L}\p{N}])+/gu;
const HANGUL_RE = /\p{Script=Hangul}/u;

/**
 * Hangul runs become overlapping 2-char grams so "스케줄링을" shares
 * "스케", "케줄", "줄링" with "스케줄링". Other scripts stay whole words
 * (prefix search covers partial typing).
 */
export function tokenize(text: string): string[] {
  const out: string[] = [];
  for (const run of text.toLowerCase().match(TOKEN_RE) ?? []) {
    if (!HANGUL_RE.test(run) || run.length < 2) {
      out.push(run);
      continue;
    }
    for (let i = 0; i < run.length - 1; i++) out.push(run.slice(i, i + 2));
  }
  return out;
}

export const searchOptions = {
  fields: ['title', 'subjectName', 'headings', 'text'],
  storeFields: ['title', 'subjectName', 'href'],
  tokenize,
  // ponytail: OR matching ranked by BM25. Typo-tolerant or phrase matching only if results get noisy.
  searchOptions: { prefix: true, boost: { title: 4, headings: 2, subjectName: 2 } },
};

export function buildIndex(docs: SearchDoc[]): MiniSearch<SearchDoc> {
  const ms = new MiniSearch<SearchDoc>(searchOptions);
  ms.addAll(docs);
  return ms;
}

export function loadIndex(json: string): MiniSearch<SearchDoc> {
  return MiniSearch.loadJSON<SearchDoc>(json, searchOptions);
}

export interface SearchHit {
  id: string;
  title: string;
  subjectName: string;
  href: string;
}

export function runSearch(ms: MiniSearch<SearchDoc>, query: string, limit = 20): SearchHit[] {
  if (!query.trim()) return [];
  return ms.search(query).slice(0, limit).map((r) => ({
    id: String(r.id),
    title: String(r.title),
    subjectName: String(r.subjectName),
    href: String(r.href),
  }));
}
