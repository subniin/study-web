import { renderInline } from './math.ts';

export interface ExamExtract {
  summary: string[];
  formulas: string[];
  terms: string[];
}

/** Pulls exam material out of a chapter's raw Markdown body (rendered HTML strings). */
export function extractExam(body: string, labelPrefix = ''): ExamExtract {
  const noCode = body.replace(/```[\s\S]*?```/g, '');
  const section = noCode.match(/^##\s+핵심 요약\s*\n([\s\S]*?)(?=^##\s|(?![\s\S]))/m)?.[1] ?? '';
  const summary = [...section.matchAll(/^\s*(?:[-*]|\d+\.)\s+(.+)$/gm)].map((m) => renderInline(m[1].trim()));
  const formulas = [...noCode.matchAll(/\$\$([\s\S]+?)\$\$/g)].map((m, i) =>
    renderInline(`$$${m[1].trim()}$$`, labelPrefix ? `${labelPrefix} 수식 ${i + 1}` : `수식 ${i + 1}`),
  );
  const concepts = noCode.match(/^##\s+핵심 개념[^\n]*\n([\s\S]*?)(?=^##\s|(?![\s\S]))/m)?.[1] ?? '';
  const stripMark = (s: string) => s.replaceAll('<mark>', '').replaceAll('</mark>', '').replaceAll('<dfn>', '').replaceAll('</dfn>', '').replaceAll('**', '').trim();
  const terms = [...new Set(
    [...concepts.matchAll(/\*\*([^*\n]+)\*\*|<mark>([^<\n]+)<\/mark>|<dfn>([^\n]+?)<\/dfn>/g)]
      .map((m) => stripMark(m[1] ?? m[2] ?? m[3] ?? ''))
      .filter((t) => t.length >= 2 && t.length <= 40 && !t.endsWith('.')),
  )].map((t) => renderInline(t));
  return { summary, formulas, terms };
}
