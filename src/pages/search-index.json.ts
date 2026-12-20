import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { buildIndex, type SearchDoc } from '../lib/search.ts';
import { subjects } from '../lib/subjects.ts';
import { chapterUrl, subjectUrl } from '../lib/url.ts';
import { chapterSlug } from '../lib/content.ts';
import { chapterLabel } from '../lib/chapter-label.ts';

const plain = (md: string) =>
  md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\$\$[\s\S]*?\$\$|\$[^$\n]*\$/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*`>|_\\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const GET: APIRoute = async () => {
  const docs: SearchDoc[] = subjects.map((s) => ({
    id: `s:${s.slug}`,
    title: s.name,
    subjectName: s.subtitle ? `${s.name} ${s.subtitle}` : s.name,
    headings: s.chapters.map(chapterLabel).join(' '),
    text: s.description,
    href: subjectUrl(s.slug),
  }));

  const active = new Set(subjects.map((s) => s.slug));
  for (const c of await getCollection('chapters')) {
    if (!active.has(c.data.subject)) continue;
    const body = c.body ?? '';
    docs.push({
      id: c.id,
      title: chapterLabel(c.data),
      subjectName: subjects.find((s) => s.slug === c.data.subject)?.name ?? c.data.subject,
      headings: [...body.matchAll(/^#{2,3}\s+(.+)$/gm)].map((m) => m[1].replace(/<[^>]+>/g, '')).join(' '),
      text: `${c.data.summary} ${plain(body)}`,
      href: chapterUrl(c.data.subject, chapterSlug(c.id)),
    });
  }

  return new Response(JSON.stringify(buildIndex(docs)), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
