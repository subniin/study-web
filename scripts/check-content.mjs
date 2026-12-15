import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const ROOT = process.cwd();
const SUBJECTS_PATH = path.join(ROOT, 'src', 'data', 'subjects.json');
const SOURCES_PATH = path.join(ROOT, 'src', 'data', 'sources.json');
const CHAPTERS_DIR = path.join(ROOT, 'src', 'content', 'chapters');
const QUIZ_DIR = path.join(ROOT, 'src', 'content', 'quiz');

const FORBIDDEN_DASH_RE = /[\u2013\u2014]/;
const EXPECTED_SUBJECTS = 20;
const EXPECTED_CHAPTERS = 204;

async function listFilesRecursive(dir) {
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
  return results;
}

function stripFencedCodeBlocks(markdown) {
  return markdown.replace(/```[\s\S]*?```/g, '');
}

async function main() {
  const errors = [];

  const subjectsJson = JSON.parse(await readFile(SUBJECTS_PATH, 'utf8'));
  const sourcesJson = JSON.parse(await readFile(SOURCES_PATH, 'utf8'));

  if (subjectsJson.subjects.length !== EXPECTED_SUBJECTS) {
    errors.push(
      `Expected ${EXPECTED_SUBJECTS} active subjects, found ${subjectsJson.subjects.length}`,
    );
  }

  let plannedChapters = 0;
  for (const subject of subjectsJson.subjects) {
    if (!['A', 'B', 'C'].includes(subject.grade)) {
      errors.push(`Invalid grade for ${subject.slug}: ${subject.grade}`);
    }
    plannedChapters += subject.chapters.length;
  }

  if (plannedChapters !== EXPECTED_CHAPTERS) {
    errors.push(
      `Expected ${EXPECTED_CHAPTERS} planned chapters, found ${plannedChapters}`,
    );
  }

  if (!sourcesJson || typeof sourcesJson.sources !== 'object') {
    errors.push('sources.json must export a "sources" object');
  }

  const chapterFiles = (await listFilesRecursive(CHAPTERS_DIR)).filter((f) =>
    f.endsWith('.md'),
  );
  const quizFiles = (await listFilesRecursive(QUIZ_DIR)).filter((f) =>
    f.endsWith('.json'),
  );

  const chapterKeys = new Set(
    chapterFiles.map((f) =>
      path.relative(CHAPTERS_DIR, f).replace(/\\/g, '/').replace(/\.md$/, ''),
    ),
  );
  const quizKeys = new Set(
    quizFiles.map((f) =>
      path.relative(QUIZ_DIR, f).replace(/\\/g, '/').replace(/\.json$/, ''),
    ),
  );

  for (const key of chapterKeys) {
    if (!quizKeys.has(key)) {
      errors.push(`Missing quiz JSON for chapter: ${key}`);
    }
  }

  for (const file of chapterFiles) {
    const raw = await readFile(file, 'utf8');
    if (FORBIDDEN_DASH_RE.test(stripFencedCodeBlocks(raw))) {
      errors.push(`Forbidden em/en dash found in ${path.relative(ROOT, file)}`);
    }
  }

  for (const file of quizFiles) {
    const raw = await readFile(file, 'utf8');
    if (FORBIDDEN_DASH_RE.test(raw)) {
      errors.push(`Forbidden em/en dash found in ${path.relative(ROOT, file)}`);
    }
  }

  if (errors.length > 0) {
    for (const err of errors) {
      console.error(`ERROR: ${err}`);
    }
    process.exitCode = 1;
    return;
  }

  console.log(
    `check:content (P2-1 stub) OK: ${subjectsJson.subjects.length} subjects, ${plannedChapters} planned chapters, ${chapterFiles.length} authored chapter(s) verified.`,
  );
}

await main();
