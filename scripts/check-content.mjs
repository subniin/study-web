import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import { TYPED_NUMBER_RE } from '../src/lib/chapter-label.ts';

export const EXPECTED_SUBJECT_SLUGS = [
  'data-comm',
  'computer-networks',
  'operating-systems',
  'computer-organization',
  'system-software',
  'algorithms',
  'databases',
  'data-structures',
  'advanced-programming',
  'programming-languages',
  'deep-learning',
  'machine-learning',
  'computer-graphics',
  'discrete-math',
  'linear-algebra',
  'statistics',
];

export const EXCLUDED_D_GRADE_SLUGS = [
  'engineering-ethics',
  'ip-startup',
  'fiction-writing',
  'adventure-design',
  'meditation',
];

export const EXCLUDED_SUBJECT_SLUGS = [
  'psychology',
  'buddhism',
  'autonomous-things',
  'extras',
];

export const EXPECTED_SUBJECT_COUNT = 16;
export const EXPECTED_CHAPTER_COUNT = 171;
export const MIN_QUIZ_QUESTIONS = 5;
export const MIN_CHOICE_ITEMS_FOR_BALANCE = 5;
export const MAX_CHOICE_ANSWER_RATIO = 0.4;

const VALID_GRADES = new Set(['A', 'B', 'C']);
const VALID_YEARS = new Set([1, 2, 3, 4]);
const VALID_SEMESTERS = new Set([1, 2]);
const VALID_COVERAGE = new Set(['source', 'mixed', 'supplement']);
const VALID_QUIZ_TYPES = new Set(['choice', 'ox', 'short']);
const VALID_QUIZ_ORIGINS = new Set(['authored', 'past-exam', 'assignment']);

const FORBIDDEN_DASH_RE = /\u2014|(?:\s\u2013\s)/;
const STUDENT_ID_RE = /\b(?:19|20)\d{8}\b/g;
const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const KOREAN_PHONE_RE =
  /(?:\+82[-. ]?|0)(?:1[016789][-. ]?\d{3,4}[-. ]?\d{4}|(?:2|[3-6]\d)[-. ]\d{3,4}[-. ]\d{4})\b/g;

const SOURCE_OR_SUPPLEMENT_MARKER_RE =
  /\bclass\s*=\s*(?:"[^"]*\b(?:source|supplement)\b[^"]*"|'[^']*\b(?:source|supplement)\b[^']*')/i;

const EXEMPT_SECTION_TITLES = [
  '학습 목표',
  '이 단원에서 배울 것',
  '핵심 요약',
];

async function pathExists(targetPath) {
  try {
    await access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function listFilesRecursive(dir) {
  if (!(await pathExists(dir))) return [];
  const entries = await readdir(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await listFilesRecursive(fullPath)));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results.sort();
}

export function stripFencedCodeBlocks(markdown) {
  return markdown.replace(/^```[^\n]*\r?\n[\s\S]*?^```\s*$/gm, '');
}

function unquoteScalar(value) {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

/**
 * Lightweight frontmatter parser supporting chapter scalar fields and `sources`
 * entries in both block YAML and inline `{ id: ..., pages: ... }` notation.
 */
export function parseFrontmatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { data: null, body: markdown, error: 'Missing or malformed YAML frontmatter' };
  }

  const yamlText = match[1];
  const body = match[2];
  const data = { sources: [] };
  const lines = yamlText.split(/\r?\n/);

  let inSources = false;
  let currentSource = null;

  for (const rawLine of lines) {
    const withoutComment = rawLine.replace(/\s+#.*$/, '');
    if (!withoutComment.trim()) continue;

    if (inSources) {
      if (/^[A-Za-z_][A-Za-z0-9_-]*\s*:/.test(withoutComment)) {
        inSources = false;
        currentSource = null;
      } else {
        const inlineObj = withoutComment.match(/^\s*-\s*\{([^}]+)\}\s*$/);
        if (inlineObj) {
          const entry = {};
          for (const pair of inlineObj[1].split(',')) {
            const idx = pair.indexOf(':');
            if (idx !== -1) {
              const k = pair.slice(0, idx).trim();
              const v = unquoteScalar(pair.slice(idx + 1));
              entry[k] = v;
            }
          }
          data.sources.push(entry);
          currentSource = entry;
          continue;
        }

        const itemStart = withoutComment.match(/^\s*-\s+([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
        if (itemStart) {
          currentSource = { [itemStart[1]]: unquoteScalar(itemStart[2]) };
          data.sources.push(currentSource);
          continue;
        }

        const itemProp = withoutComment.match(/^\s+([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
        if (itemProp && currentSource) {
          currentSource[itemProp[1]] = unquoteScalar(itemProp[2]);
          continue;
        }

        continue;
      }
    }

    const kv = withoutComment.match(/^([A-Za-z_][A-Za-z0-9_-]*)\s*:\s*(.*)$/);
    if (!kv) continue;
    const key = kv[1];
    const rawVal = kv[2].trim();

    if (key === 'sources') {
      if (rawVal === '[]') {
        data.sources = [];
        inSources = false;
      } else {
        inSources = true;
      }
      continue;
    }

    if (key === 'order') {
      const parsed = Number.parseInt(unquoteScalar(rawVal), 10);
      data.order = Number.isNaN(parsed) ? rawVal : parsed;
    } else {
      data[key] = unquoteScalar(rawVal);
    }
  }

  return { data, body, error: null };
}

function isExemptSection(heading) {
  const normalized = heading.trim().replace(/\s+/g, ' ');
  return EXEMPT_SECTION_TITLES.some(
    (exempt) => normalized === exempt || normalized.startsWith(`${exempt}:`) || normalized.startsWith(`${exempt} `),
  );
}

function splitH2Sections(markdownBody) {
  const stripped = stripFencedCodeBlocks(markdownBody);
  const lines = stripped.split(/\r?\n/);
  const sections = [];
  let current = null;

  for (const line of lines) {
    const h2 = line.match(/^##\s+(.+?)\s*$/);
    if (h2) {
      if (current) sections.push(current);
      current = { heading: h2[1].trim(), content: '' };
    } else if (current) {
      current.content += `${line}\n`;
    }
  }
  if (current) sections.push(current);
  return sections;
}

async function loadDenylist(denylistPath) {
  if (!(await pathExists(denylistPath))) return [];
  const raw = await readFile(denylistPath, 'utf8');
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'));
}

function scanPii(text, relFile, denylistTerms, errors) {
  const studentMatches = text.match(STUDENT_ID_RE);
  if (studentMatches) {
    errors.push(`PII (student ID pattern) found in ${relFile}: ${studentMatches[0]}`);
  }

  const emailMatches = text.match(EMAIL_RE);
  if (emailMatches) {
    errors.push(`PII (email address) found in ${relFile}: ${emailMatches[0]}`);
  }

  const phoneMatches = (text.match(KOREAN_PHONE_RE) ?? []).filter(
    (m) => !/^[01\s.-]+$/.test(m),
  );
  if (phoneMatches.length > 0) {
    errors.push(`PII (phone number) found in ${relFile}: ${phoneMatches[0]}`);
  }

  if (denylistTerms.length > 0) {
    const lower = text.toLowerCase();
    for (const term of denylistTerms) {
      if (lower.includes(term.toLowerCase())) {
        errors.push(`PII (denylist match) found in ${relFile}`);
        break;
      }
    }
  }
}

function validateQuizItem(item, index, relFile, globalQuizIds, errors) {
  const prefix = `${relFile} items[${index}]`;
  if (!item || typeof item !== 'object') {
    errors.push(`${prefix}: quiz item must be an object`);
    return;
  }

  if (typeof item.id !== 'string' || item.id.trim().length === 0) {
    errors.push(`${prefix}: missing non-empty id`);
  } else if (globalQuizIds.has(item.id)) {
    errors.push(`${prefix}: duplicate quiz id "${item.id}" (already used in ${globalQuizIds.get(item.id)})`);
  } else {
    globalQuizIds.set(item.id, relFile);
  }

  if (!VALID_QUIZ_TYPES.has(item.type)) {
    errors.push(`${prefix}: invalid type "${String(item.type)}" (expected choice, ox, or short)`);
  }

  if (!VALID_QUIZ_ORIGINS.has(item.origin)) {
    errors.push(
      `${prefix}: invalid origin "${String(item.origin)}" (expected authored, past-exam, or assignment)`,
    );
  }

  if (typeof item.question !== 'string' || item.question.trim().length === 0) {
    errors.push(`${prefix}: question must be a non-empty string`);
  }

  if (typeof item.explanation !== 'string' || item.explanation.trim().length === 0) {
    errors.push(`${prefix}: explanation must be a non-empty string`);
  }

  if (item.type === 'choice') {
    if (!Array.isArray(item.choices) || item.choices.length < 2) {
      errors.push(`${prefix}: choice item must have at least 2 choices`);
    } else {
      for (let c = 0; c < item.choices.length; c++) {
        if (typeof item.choices[c] !== 'string' || item.choices[c].trim().length === 0) {
          errors.push(`${prefix}: choices[${c}] must be a non-empty string`);
        }
      }
      if (
        typeof item.answer !== 'number' ||
        !Number.isInteger(item.answer) ||
        item.answer < 0 ||
        item.answer >= item.choices.length
      ) {
        errors.push(
          `${prefix}: choice answer ${String(item.answer)} out of bounds [0, ${item.choices.length - 1}]`,
        );
      }
    }
  } else if (item.type === 'ox') {
    if (typeof item.answer !== 'boolean') {
      errors.push(`${prefix}: ox answer must be a boolean`);
    }
  } else if (item.type === 'short') {
    if (typeof item.answer !== 'string' || item.answer.trim().length === 0) {
      errors.push(`${prefix}: short answer must be a non-empty string`);
    }
  }
}

export async function validateContent(options = {}) {
  const root = options.root ? path.resolve(options.root) : process.cwd();
  const strict = Boolean(options.strict);
  const denylistPath = options.denylistPath
    ? path.resolve(options.denylistPath)
    : path.join(root, '.pii-denylist');

  const subjectsPath = path.join(root, 'src', 'data', 'subjects.json');
  const sourcesPath = path.join(root, 'src', 'data', 'sources.json');
  const dataDir = path.join(root, 'src', 'data');
  const chaptersDir = path.join(root, 'src', 'content', 'chapters');
  const quizDir = path.join(root, 'src', 'content', 'quiz');

  const errors = [];
  const denylistTerms = await loadDenylist(denylistPath);

  // 1. Validate subjects.json
  let subjectsJson = null;
  try {
    subjectsJson = JSON.parse(await readFile(subjectsPath, 'utf8'));
  } catch (err) {
    errors.push(`Failed to read or parse src/data/subjects.json: ${err.message}`);
  }

  const plannedSubjectMap = new Map();
  const plannedChapterKeys = new Set();
  let plannedChapters = 0;

  if (subjectsJson && Array.isArray(subjectsJson.subjects)) {
    if (subjectsJson.subjects.length !== EXPECTED_SUBJECT_COUNT) {
      errors.push(
        `Expected ${EXPECTED_SUBJECT_COUNT} active subjects in subjects.json, found ${subjectsJson.subjects.length}`,
      );
    }

    const expectedSet = new Set(EXPECTED_SUBJECT_SLUGS);
    const seenSlugs = new Set();

    for (const subject of subjectsJson.subjects) {
      if (EXCLUDED_D_GRADE_SLUGS.includes(subject.slug)) {
        errors.push(`Excluded D-grade subject must not appear in subjects.json: ${subject.slug}`);
      }
      if (EXCLUDED_SUBJECT_SLUGS.includes(subject.slug)) {
        errors.push(`Excluded subject must not appear in subjects.json: ${subject.slug}`);
      }
      if (!expectedSet.has(subject.slug)) {
        errors.push(`Unexpected subject slug in subjects.json: ${subject.slug}`);
      }
      if (seenSlugs.has(subject.slug)) {
        errors.push(`Duplicate subject slug in subjects.json: ${subject.slug}`);
      }
      seenSlugs.add(subject.slug);

      if (!VALID_GRADES.has(subject.grade)) {
        errors.push(`Invalid grade for ${subject.slug}: ${subject.grade}`);
      }

      const yearMissing = subject.year === undefined;
      const semesterMissing = subject.semester === undefined;
      if (yearMissing || semesterMissing) {
        errors.push(`Subject ${subject.slug} must include year and semester (use null when unmatched)`);
      } else if (subject.year === null || subject.semester === null) {
        if (subject.year !== null || subject.semester !== null) {
          errors.push(`Subject ${subject.slug} must set both year and semester, or both null`);
        }
      } else if (!VALID_YEARS.has(subject.year) || !VALID_SEMESTERS.has(subject.semester)) {
        errors.push(
          `Invalid year/semester for ${subject.slug}: ${String(subject.year)}-${String(subject.semester)}`,
        );
      }

      const chapterSlugs = new Set();
      if (!Array.isArray(subject.chapters)) {
        errors.push(`Subject ${subject.slug} is missing a chapters array`);
        continue;
      }

      for (const ch of subject.chapters) {
        if (chapterSlugs.has(ch.slug)) {
          errors.push(`Duplicate chapter slug ${subject.slug}/${ch.slug} in subjects.json`);
        }
        chapterSlugs.add(ch.slug);
        plannedChapterKeys.add(`${subject.slug}/${ch.slug}`);
        plannedChapters += 1;
      }

      plannedSubjectMap.set(subject.slug, chapterSlugs);
    }

    for (const expectedSlug of EXPECTED_SUBJECT_SLUGS) {
      if (!seenSlugs.has(expectedSlug)) {
        errors.push(`Missing expected subject slug in subjects.json: ${expectedSlug}`);
      }
    }

    if (plannedChapters !== EXPECTED_CHAPTER_COUNT) {
      errors.push(
        `Expected ${EXPECTED_CHAPTER_COUNT} planned chapters in subjects.json, found ${plannedChapters}`,
      );
    }
  } else if (subjectsJson) {
    errors.push('subjects.json must contain a "subjects" array');
  }

  // 2. Validate sources.json
  let sourcesMap = {};
  try {
    const sourcesJson = JSON.parse(await readFile(sourcesPath, 'utf8'));
    if (!sourcesJson || typeof sourcesJson.sources !== 'object' || Array.isArray(sourcesJson.sources)) {
      errors.push('sources.json must export a "sources" object');
    } else {
      sourcesMap = sourcesJson.sources;
      const expectedSlugSet = new Set(EXPECTED_SUBJECT_SLUGS);
      const archivedSlugSet = new Set(EXCLUDED_SUBJECT_SLUGS);
      for (const [id, entry] of Object.entries(sourcesMap)) {
        if (!entry || typeof entry !== 'object') {
          errors.push(`sources.json entry "${id}" must be an object`);
          continue;
        }
        if (!expectedSlugSet.has(entry.subject) && !archivedSlugSet.has(entry.subject)) {
          errors.push(`sources.json entry "${id}" has unknown subject "${String(entry.subject)}"`);
        }
        if (typeof entry.label !== 'string' || entry.label.trim().length === 0) {
          errors.push(`sources.json entry "${id}" must have a non-empty label`);
        }
        if (typeof entry.kind !== 'string' || entry.kind.trim().length === 0) {
          errors.push(`sources.json entry "${id}" must have a non-empty kind`);
        }
      }
    }
  } catch (err) {
    errors.push(`Failed to read or parse src/data/sources.json: ${err.message}`);
  }

  // 3. Scan src/data/** for PII and forbidden dashes
  const dataFiles = await listFilesRecursive(dataDir);
  for (const file of dataFiles) {
    const rel = path.relative(root, file).replace(/\\/g, '/');
    const raw = await readFile(file, 'utf8');
    scanPii(raw, rel, denylistTerms, errors);
    if (FORBIDDEN_DASH_RE.test(raw)) {
      errors.push(`Forbidden em-dash or separator en-dash found in ${rel}`);
    }
  }

  // 4. Discover authored chapters and quizzes
  const chapterFiles = (await listFilesRecursive(chaptersDir)).filter((f) => f.endsWith('.md'));
  const quizFiles = (await listFilesRecursive(quizDir)).filter((f) => f.endsWith('.json'));

  const chapterKeys = new Set(
    chapterFiles.map((f) => path.relative(chaptersDir, f).replace(/\\/g, '/').replace(/\.md$/, '')),
  );
  const quizKeys = new Set(
    quizFiles.map((f) => path.relative(quizDir, f).replace(/\\/g, '/').replace(/\.json$/, '')),
  );

  for (const key of chapterKeys) {
    if (!quizKeys.has(key)) {
      errors.push(`Missing quiz JSON for chapter: ${key}`);
    }
    if (plannedChapterKeys.size > 0 && !plannedChapterKeys.has(key)) {
      const subjectFromPath = key.split('/')[0];
      if (!EXCLUDED_SUBJECT_SLUGS.includes(subjectFromPath)) {
        errors.push(`Authored chapter not registered in subjects.json: ${key}`);
      }
    }
  }

  for (const key of quizKeys) {
    if (!chapterKeys.has(key)) {
      errors.push(`Orphan quiz JSON without matching chapter Markdown: ${key}`);
    }
  }

  if (strict) {
    for (const plannedKey of plannedChapterKeys) {
      if (!chapterKeys.has(plannedKey)) {
        errors.push(`Strict mode: missing authored chapter ${plannedKey}`);
      }
      if (!quizKeys.has(plannedKey)) {
        errors.push(`Strict mode: missing authored quiz ${plannedKey}`);
      }
    }
  }

  // 5. Validate each chapter Markdown file
  for (const file of chapterFiles) {
    const rel = path.relative(root, file).replace(/\\/g, '/');
    const key = path.relative(chaptersDir, file).replace(/\\/g, '/').replace(/\.md$/, '');
    const subjectFromPath = key.split('/')[0];
    const raw = await readFile(file, 'utf8');

    scanPii(raw, rel, denylistTerms, errors);

    const strippedForDash = stripFencedCodeBlocks(raw);
    if (FORBIDDEN_DASH_RE.test(strippedForDash)) {
      errors.push(`Forbidden em-dash or separator en-dash found in ${rel}`);
    }

    // GFM splits cells on every unescaped pipe, even inside $math$, so ragged rows silently lose content
    const cells = (line) => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).length;
    let header = null;
    let inMath = false;
    for (const line of strippedForDash.split(/\r?\n/)) {
      if (line.split('$$').length % 2 === 0) inMath = !inMath;
      if (inMath || !line.trim().startsWith('|')) header = null;
      else if (!header) header = cells(line);
      else if (cells(line) !== header) errors.push(`${rel}: table row has ${cells(line)} cells, expected ${header}: ${line.slice(0, 60)}`);
    }

    const { data, body, error: fmError } = parseFrontmatter(raw);
    if (fmError || !data) {
      errors.push(`${rel}: ${fmError ?? 'invalid frontmatter'}`);
      continue;
    }

    if (!data.title || typeof data.title !== 'string') {
      errors.push(`${rel}: missing frontmatter title`);
    }
    if (typeof data.title === 'string' && !EXCLUDED_SUBJECT_SLUGS.includes(subjectFromPath) && TYPED_NUMBER_RE.test(data.title)) {
      errors.push(`${rel}: title must not start with a typed number (it is generated from order): ${data.title}`);
    }
    if (!data.subject || data.subject !== subjectFromPath) {
      errors.push(
        `${rel}: frontmatter subject "${String(data.subject)}" does not match directory "${subjectFromPath}"`,
      );
    }
    if (typeof data.order !== 'number' || !Number.isInteger(data.order) || data.order <= 0) {
      errors.push(`${rel}: frontmatter order must be a positive integer`);
    }
    if (!data.summary || typeof data.summary !== 'string') {
      errors.push(`${rel}: missing frontmatter summary`);
    }
    if (!VALID_COVERAGE.has(data.coverage)) {
      errors.push(`${rel}: invalid frontmatter coverage "${String(data.coverage)}"`);
    }

    if (Array.isArray(data.sources)) {
      for (const srcRef of data.sources) {
        if (!srcRef || typeof srcRef.id !== 'string' || srcRef.id.trim().length === 0) {
          errors.push(`${rel}: source entry is missing an id`);
          continue;
        }
        if (!(srcRef.id in sourcesMap)) {
          errors.push(`${rel}: unknown source ID "${srcRef.id}" not found in src/data/sources.json`);
        }
      }
    }

    const sections = splitH2Sections(body);
    for (const section of sections) {
      if (isExemptSection(section.heading)) continue;
      if (!SOURCE_OR_SUPPLEMENT_MARKER_RE.test(section.content)) {
        errors.push(
          `${rel}: section "## ${section.heading}" must include at least one class="source" or class="supplement" marker`,
        );
      }
    }
  }

  // 6. Validate each quiz JSON file
  const globalQuizIds = new Map();
  const subjectChoiceCounts = new Map();
  for (const file of quizFiles) {
    const rel = path.relative(root, file).replace(/\\/g, '/');
    const subjectFromPath = path.relative(quizDir, file).replace(/\\/g, '/').split('/')[0];
    const raw = await readFile(file, 'utf8');

    scanPii(raw, rel, denylistTerms, errors);

    if (FORBIDDEN_DASH_RE.test(raw)) {
      errors.push(`Forbidden em-dash or separator en-dash found in ${rel}`);
    }

    let quizJson = null;
    try {
      quizJson = JSON.parse(raw);
    } catch (err) {
      errors.push(`${rel}: invalid JSON (${err.message})`);
      continue;
    }

    if (!quizJson || !Array.isArray(quizJson.items)) {
      errors.push(`${rel}: quiz JSON must have an "items" array`);
      continue;
    }

    if (quizJson.items.length < MIN_QUIZ_QUESTIONS) {
      errors.push(
        `${rel}: expected at least ${MIN_QUIZ_QUESTIONS} quiz questions, found ${quizJson.items.length}`,
      );
    }

    for (let i = 0; i < quizJson.items.length; i++) {
      const item = quizJson.items[i];
      validateQuizItem(item, i, rel, globalQuizIds, errors);
      if (
        item &&
        item.type === 'choice' &&
        Array.isArray(item.choices) &&
        typeof item.answer === 'number' &&
        Number.isInteger(item.answer) &&
        item.answer >= 0 &&
        item.answer < item.choices.length
      ) {
        let stats = subjectChoiceCounts.get(subjectFromPath);
        if (!stats) {
          stats = { total: 0, counts: new Map() };
          subjectChoiceCounts.set(subjectFromPath, stats);
        }
        stats.total += 1;
        stats.counts.set(item.answer, (stats.counts.get(item.answer) ?? 0) + 1);
      }
    }
  }

  for (const [subject, stats] of subjectChoiceCounts.entries()) {
    if (stats.total < MIN_CHOICE_ITEMS_FOR_BALANCE) continue;
    for (const [answerIdx, count] of stats.counts.entries()) {
      const ratio = count / stats.total;
      if (ratio > MAX_CHOICE_ANSWER_RATIO + 1e-12) {
        const pct = (ratio * 100).toFixed(1);
        errors.push(
          `Quiz answer balance violation in ${subject}: choice answer index ${answerIdx} accounts for ${count}/${stats.total} (${pct}% > ${Math.round(MAX_CHOICE_ANSWER_RATIO * 100)}%)`,
        );
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    stats: {
      subjects: subjectsJson?.subjects?.length ?? 0,
      plannedChapters,
      authoredChapters: chapterFiles.length,
      authoredQuizzes: quizFiles.length,
      sourceEntries: Object.keys(sourcesMap).length,
      denylistTerms: denylistTerms.length,
      strict,
    },
  };
}

async function main() {
  const args = process.argv.slice(2);
  const strict = args.includes('--strict');
  const result = await validateContent({ root: process.cwd(), strict });

  if (!result.ok) {
    for (const err of result.errors) {
      console.error(`ERROR: ${err}`);
    }
    console.error(`check:content FAILED with ${result.errors.length} error(s).`);
    process.exitCode = 1;
    return;
  }

  const mode = strict ? 'strict' : 'incremental';
  console.log(
    `check:content (${mode}) OK: ${result.stats.subjects} subjects, ${result.stats.plannedChapters} planned chapters, ` +
      `${result.stats.authoredChapters} authored chapter(s), ${result.stats.authoredQuizzes} quiz file(s), ` +
      `${result.stats.sourceEntries} source entries verified.`,
  );
}

const isDirectRun =
  process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectRun) {
  await main();
}
