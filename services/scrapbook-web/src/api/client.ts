import type {
  User,
  Couple,
  Photo,
  ScrapbookPage,
  Sticker,
  TimelineEntry,
  PaginatedResponse,
} from "./types";

export interface ApiClient {
  getHealth(): Promise<{ status: string }>;
  register(displayName: string, email: string): Promise<User>;
  getMe(): Promise<User>;
  coupleInvite(partnerEmail: string): Promise<Couple & { inviteCode?: string }>;
  acceptInvite(coupleId: string): Promise<Couple>;
  getCoupleMe(): Promise<Couple>;
  getPendingInvites(): Promise<{ id: string; inviteCode: string; inviterEmail: string; inviterName: string; createdAt: string }[]>;
  uploadPhoto(file: File, caption?: string): Promise<Photo>;
  listPhotos(page?: number, pageSize?: number): Promise<PaginatedResponse<Photo>>;
  deletePhoto(photoId: string): Promise<void>;
  createPage(title: string): Promise<ScrapbookPage>;
  listPages(): Promise<ScrapbookPage[]>;
  getPage(pageId: string): Promise<ScrapbookPage>;
  updatePage(pageId: string, updates: Partial<Pick<ScrapbookPage, "title" | "status">>): Promise<ScrapbookPage>;
  deletePage(pageId: string): Promise<void>;
  placeSticker(pageId: string, sticker: Omit<Sticker, "id" | "pageId">): Promise<Sticker>;
  deleteSticker(stickerId: string): Promise<void>;
  getTimeline(): Promise<TimelineEntry[]>;
}
