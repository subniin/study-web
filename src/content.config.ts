import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const SUBJECT_SLUGS = [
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
  'psychology',
  'buddhism',
  'autonomous-things',
  'extras',
] as const;

const sourceRefSchema = z.object({
  id: z.string().min(1),
  pages: z.string().min(1).optional(),
});

const chapters = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/chapters' }),
  schema: z.object({
    title: z.string().min(1),
    subject: z.enum(SUBJECT_SLUGS),
    order: z.number().int().positive(),
    summary: z.string().min(1),
    coverage: z.enum(['source', 'mixed', 'supplement']),
    sources: z.array(sourceRefSchema).default([]),
  }),
});

const quizOriginSchema = z.enum(['authored', 'past-exam', 'assignment']);

const choiceItemSchema = z
  .object({
    id: z.string().min(1),
    type: z.literal('choice'),
    origin: quizOriginSchema,
    question: z.string().min(1),
    choices: z.array(z.string().min(1)).min(2),
    answer: z.number().int().nonnegative(),
    explanation: z.string().min(1),
  })
  .refine((item) => item.answer < item.choices.length, {
    message: 'choice answer index must be within choices bounds',
    path: ['answer'],
  });

const oxItemSchema = z.object({
  id: z.string().min(1),
  type: z.literal('ox'),
  origin: quizOriginSchema,
  question: z.string().min(1),
  answer: z.boolean(),
  explanation: z.string().min(1),
});

const shortItemSchema = z.object({
  id: z.string().min(1),
  type: z.literal('short'),
  origin: quizOriginSchema,
  question: z.string().min(1),
  answer: z.string().min(1),
  explanation: z.string().min(1),
});

const quizItemSchema = z.discriminatedUnion('type', [
  choiceItemSchema,
  oxItemSchema,
  shortItemSchema,
]);

const quiz = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/quiz' }),
  schema: z.object({
    items: z.array(quizItemSchema).min(1),
  }),
});

export const collections = {
  chapters,
  quiz,
};
