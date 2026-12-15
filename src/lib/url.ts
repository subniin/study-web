/**
 * Joins an internal site path with Astro's BASE_URL so links and static assets
 * work cleanly both at root ("/") and under a subpath (e.g. "/study_web/").
 */
export function withBase(
  path: string,
  baseUrl: string = import.meta.env?.BASE_URL ?? '/',
): string {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const trimmedPath = path.replace(/^\/+/, '');
  if (!trimmedPath) {
    return normalizedBase;
  }
  return `${normalizedBase}${trimmedPath}`;
}

export function chapterUrl(
  subjectSlug: string,
  chapterSlug: string,
  baseUrl?: string,
): string {
  return withBase(`${subjectSlug}/${chapterSlug}/`, baseUrl);
}

export function subjectUrl(subjectSlug: string, baseUrl?: string): string {
  return withBase(`${subjectSlug}/`, baseUrl);
}
