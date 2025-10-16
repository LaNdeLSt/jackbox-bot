import { z } from 'zod';

// Auth schemas
export const signUpSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  minor: z.boolean().optional(),
});

export const signInSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
  twoFACode: z.string().length(6).optional(),
});

// Video schemas
export const videoMetadataSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200),
  description: z.string().max(5000).optional(),
  tags: z.array(z.string().max(50)).max(10).optional(),
  instrument: z.string().max(50).optional(),
  privacy: z.enum(['public', 'unlisted', 'jury']).default('public'),
  competitionId: z.string().optional(),
});

export const videoUploadSchema = videoMetadataSchema.extend({
  fileSize: z.number().max(500 * 1024 * 1024, 'File size must be less than 500MB'),
  mimeType: z.string().regex(/^video\/(mp4|webm|quicktime|x-matroska)$/, 'Invalid video format'),
});

// Competition schemas
export const competitionSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().max(5000).optional(),
  rules: z.string().max(10000).optional(),
  startsAt: z.coerce.date(),
  deadlineAt: z.coerce.date(),
  isPublic: z.boolean().default(true),
});

export const categorySchema = z.object({
  name: z.string().min(2).max(100),
  ageMin: z.number().int().min(0).max(100).optional(),
  ageMax: z.number().int().min(0).max(100).optional(),
  instrument: z.string().max(50).optional(),
  level: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
});

// Submission schema
export const submissionSchema = z.object({
  videoId: z.string().cuid(),
  competitionId: z.string().cuid(),
  categoryId: z.string().cuid(),
});

// Score schema
export const scoreSchema = z.object({
  submissionId: z.string().cuid(),
  technique: z.number().int().min(1).max(10),
  musicality: z.number().int().min(1).max(10),
  artistry: z.number().int().min(1).max(10),
  difficulty: z.number().int().min(1).max(10),
  notes: z.string().max(2000).optional(),
});

// Comment schema
export const commentSchema = z.object({
  videoId: z.string().cuid(),
  body: z.string().min(1).max(2000),
  timestampMs: z.number().int().min(0).optional(),
});

// Report schema
export const reportSchema = z.object({
  entity: z.enum(['video', 'comment']),
  entityId: z.string().cuid(),
  reason: z.string().min(10, 'Please provide a detailed reason').max(1000),
});

// Search/filter schemas
export const videoSearchSchema = z.object({
  query: z.string().max(200).optional(),
  instrument: z.string().max(50).optional(),
  sort: z.enum(['recent', 'popular', 'views']).default('recent'),
  privacy: z.enum(['public', 'unlisted', 'jury']).optional(),
  competitionId: z.string().cuid().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
export type VideoMetadataInput = z.infer<typeof videoMetadataSchema>;
export type VideoUploadInput = z.infer<typeof videoUploadSchema>;
export type CompetitionInput = z.infer<typeof competitionSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type SubmissionInput = z.infer<typeof submissionSchema>;
export type ScoreInput = z.infer<typeof scoreSchema>;
export type CommentInput = z.infer<typeof commentSchema>;
export type ReportInput = z.infer<typeof reportSchema>;
export type VideoSearchInput = z.infer<typeof videoSearchSchema>;
