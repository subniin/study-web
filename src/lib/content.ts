import { getCollection } from 'astro:content';

/** Chapters that actually have a Markdown file, in order. Others are "planned" in subjects.json. */
export async function writtenChapters(subject: string) {
  const all = await getCollection('chapters');
  return all.filter((c) => c.data.subject === subject).sort((a, b) => a.data.order - b.data.order);
}

export async function subjectQuizzes(subject: string) {
  const all = await getCollection('quiz');
  return all.filter((q) => q.id.startsWith(`${subject}/`));
}

export const chapterSlug = (entryId: string) => entryId.split('/')[1];
