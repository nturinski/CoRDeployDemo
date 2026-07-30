import { z } from 'zod';

// Auth
export const registerUserSchema = z.object({
  email: z.string().email('Invalid email format'),
  displayName: z.string().min(1, 'Display name is required').max(100, 'Display name too long'),
});
export type RegisterUserRequest = z.infer<typeof registerUserSchema>;

// Couples
export const coupleInviteSchema = z.object({
  partnerEmail: z.string().email('Invalid email format'),
});
export type CoupleInviteRequest = z.infer<typeof coupleInviteSchema>;

export const acceptInviteSchema = z.object({
  inviteCode: z.string().min(1, 'Invite code is required'),
});
export type AcceptInviteRequest = z.infer<typeof acceptInviteSchema>;

// Photos
export const photoUploadSchema = z.object({
  caption: z.string().max(500, 'Caption too long').optional(),
});
export type PhotoUploadRequest = z.infer<typeof photoUploadSchema>;

// Pages
export const createPageSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
});
export type CreatePageRequest = z.infer<typeof createPageSchema>;

export const updatePageSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long').optional(),
  layout: z.string().max(5000, 'Layout data too large').nullable().optional(),
});
export type UpdatePageRequest = z.infer<typeof updatePageSchema>;

// Stickers
export const placeStickerSchema = z.object({
  photoId: z.string().uuid('Invalid photo ID'),
  emoji: z.string().min(1, 'Emoji is required').max(10, 'Emoji too long'),
  x: z.number().min(0).max(1, 'X must be between 0 and 1'),
  y: z.number().min(0).max(1, 'Y must be between 0 and 1'),
  scale: z.number().min(0.1).max(5, 'Scale must be between 0.1 and 5'),
  rotation: z.number().min(-360).max(360, 'Rotation must be between -360 and 360'),
});
export type PlaceStickerRequest = z.infer<typeof placeStickerSchema>;

// Path params
export const uuidParamSchema = z.object({
  id: z.string().uuid('Invalid ID format'),
});
export type UuidParam = z.infer<typeof uuidParamSchema>;

// File upload validation
export const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'] as const;
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export const fileUploadSchema = z.object({
  mimeType: z.enum(ALLOWED_MIME_TYPES, { message: 'Unsupported file type' }),
  size: z.number().max(MAX_FILE_SIZE, 'File too large (max 10MB)'),
});
export type FileUploadValidation = z.infer<typeof fileUploadSchema>;
