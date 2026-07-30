import type { User, Couple, CoupleInvite, Photo, ScrapbookPage, Sticker, TimelineEntry } from './entities.js';

// Error handling
export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'CONFLICT'
  | 'PAYLOAD_TOO_LARGE'
  | 'INTERNAL_ERROR'
  | 'SERVICE_UNAVAILABLE';

export interface ErrorResponse {
  error: {
    code: ErrorCode;
    message: string;
    details?: unknown;
  };
}

// Response types
export interface HealthResponse {
  status: 'healthy' | 'degraded' | 'unhealthy';
  services: Record<string, { status: 'up' | 'down'; latencyMs?: number }>;
}

export interface UserResponse {
  user: User;
}

export interface UserProfileResponse {
  user: User;
  couple: Couple | null;
}

export interface CoupleInviteResponse {
  invite: CoupleInvite;
}

export interface CoupleResponse {
  couple: Couple;
  partner: User;
}

export interface PhotoResponse {
  photo: Photo;
}

export interface PhotoListResponse {
  photos: Photo[];
}

export interface SuccessResponse {
  success: boolean;
}

export interface PageResponse {
  page: ScrapbookPage;
}

export interface PageListResponse {
  pages: ScrapbookPage[];
}

export interface PageDetailResponse {
  page: ScrapbookPage;
  photos: Photo[];
  stickers: Sticker[];
}

export interface StickerResponse {
  sticker: Sticker;
}

export interface TimelineResponse {
  entries: TimelineEntry[];
}
