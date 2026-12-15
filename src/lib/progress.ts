/** localStorage progress store. Pure helpers plus a small stateful wrapper. */

export const STORAGE_KEY = 'study_web_progress';
export const CORRUPT_BACKUP_KEY = 'study_web_progress_corrupt';
export const PROGRESS_VERSION = 1;

export interface Progress {
  version: typeof PROGRESS_VERSION;
  /** "subject/chapter" -> ISO time of explicit completion */
  completed: Record<string, string>;
  /** last visited "subject/chapter" */
  last: string | null;
  /** quiz item ids answered wrong and not yet answered right */
  wrong: string[];
}

export type Notice = 'unavailable' | 'recovered' | null;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function emptyProgress(): Progress {
  return { version: PROGRESS_VERSION, completed: {}, last: null, wrong: [] };
}

/** Returns a normalized Progress, or null when the shape or version is invalid. */
export function validate(value: unknown): Progress | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const v = value as Record<string, unknown>;
  if (v.version !== PROGRESS_VERSION) return null;
  const { completed, last, wrong } = v;
  if (typeof completed !== 'object' || completed === null || Array.isArray(completed)) return null;
  if (!Object.values(completed).every((t) => typeof t === 'string')) return null;
  if (last !== null && typeof last !== 'string') return null;
  if (!Array.isArray(wrong) || !wrong.every((id) => typeof id === 'string')) return null;
  return {
    version: PROGRESS_VERSION,
    completed: { ...(completed as Record<string, string>) },
    last,
    wrong: [...new Set(wrong as string[])],
  };
}

export function browserStorage(): StorageLike | null {
  try {
    const s = globalThis.localStorage;
    const probe = '__study_web_probe__';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

export function load(storage: StorageLike | null): { progress: Progress; notice: Notice } {
  if (!storage) return { progress: emptyProgress(), notice: 'unavailable' };
  let raw: string | null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return { progress: emptyProgress(), notice: 'unavailable' };
  }
  if (raw === null) return { progress: emptyProgress(), notice: null };
  let parsed: Progress | null = null;
  try {
    parsed = validate(JSON.parse(raw));
  } catch {
    parsed = null;
  }
  if (parsed) return { progress: parsed, notice: null };
  // Corrupt data: keep the raw text aside, then start clean.
  try {
    storage.setItem(CORRUPT_BACKUP_KEY, raw);
    storage.setItem(STORAGE_KEY, JSON.stringify(emptyProgress()));
  } catch {
    return { progress: emptyProgress(), notice: 'unavailable' };
  }
  return { progress: emptyProgress(), notice: 'recovered' };
}

export function save(storage: StorageLike | null, progress: Progress): boolean {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

export function chapterKey(subject: string, chapter: string): string {
  return `${subject}/${chapter}`;
}

export function toggleComplete(p: Progress, key: string, now = new Date()): Progress {
  const completed = { ...p.completed };
  if (key in completed) delete completed[key];
  else completed[key] = now.toISOString();
  return { ...p, completed };
}

export function visit(p: Progress, key: string): Progress {
  return p.last === key ? p : { ...p, last: key };
}

export function setWrong(p: Progress, id: string, isWrong: boolean): Progress {
  const has = p.wrong.includes(id);
  if (isWrong === has) return p;
  return { ...p, wrong: isWrong ? [...p.wrong, id] : p.wrong.filter((w) => w !== id) };
}

export function countCompleted(p: Progress, subject: string): number {
  return Object.keys(p.completed).filter((k) => k.startsWith(`${subject}/`)).length;
}

export function exportJson(p: Progress): string {
  return JSON.stringify(p, null, 2);
}

export type ImportResult = { ok: true; progress: Progress } | { ok: false; error: string };

export function parseImport(text: string): ImportResult {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, error: '올바른 JSON 파일이 아니다.' };
  }
  if (typeof json === 'object' && json !== null && (json as { version?: unknown }).version !== PROGRESS_VERSION) {
    return { ok: false, error: `지원하지 않는 version이다. version ${PROGRESS_VERSION}만 가져올 수 있다.` };
  }
  const progress = validate(json);
  return progress ? { ok: true, progress } : { ok: false, error: '진도 파일 구조가 올바르지 않다.' };
}

/**
 * Stateful wrapper used by page scripts. Re-reads storage on every access so
 * several scripts on one page never overwrite each other with stale copies.
 * Falls back to an in-memory copy when storage is unavailable.
 */
export function openStore(storage: StorageLike | null = browserStorage()) {
  const loaded = load(storage);
  let memory = loaded.progress;
  let notice: Notice = loaded.notice;
  const current = () => {
    if (!storage) return memory;
    const r = load(storage);
    if (r.notice && !notice) notice = r.notice;
    return r.progress;
  };
  const commit = (next: Progress) => {
    memory = next;
    if (!save(storage, next)) notice = 'unavailable';
  };
  return {
    get progress() {
      return current();
    },
    get notice() {
      return notice;
    },
    update(fn: (p: Progress) => Progress) {
      commit(fn(current()));
    },
    /** Replaces everything. Caller must pass an already validated Progress. */
    replace(next: Progress) {
      commit(next);
    },
  };
}
