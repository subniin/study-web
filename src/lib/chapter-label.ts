/** The only place that turns a chapter's `order` into what readers see ("3장"). Titles carry no number. */
export const chapterNo = (order: number) => `${order}장`;

/** "3장 경사하강법": plain text for lists, links, pagers, search results and page titles. */
export const chapterLabel = (c: { order: number; title: string }) => `${chapterNo(c.order)} ${c.title}`;

/** Catches numbering typed into a title, which would show twice next to the generated number. */
export const TYPED_NUMBER_RE = /^(?:(?:L|Lec|Ch|Chapter)\s?\d+|\d+(?:-\d+)*(?:장|단원|강)?|제\s?\d+\s?장)(?=\s|$)/i;
