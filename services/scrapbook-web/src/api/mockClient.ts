import type { ApiClient } from "./client";
import type {
  User,
  Couple,
  Photo,
  ScrapbookPage,
  Sticker,
  TimelineEntry,
  PaginatedResponse,
} from "./types";

const MOCK_USER: User = {
  id: "user-1",
  displayName: "Alex",
  email: "alex@example.com",
  avatarUrl: undefined,
  createdAt: "2024-06-01T00:00:00Z",
};

const MOCK_COUPLE: Couple = {
  id: "couple-1",
  user1Id: "user-1",
  user2Id: "user-2",
  status: "paired",
  createdAt: "2024-06-01T00:00:00Z",
};

const MOCK_PHOTOS: Photo[] = [
  {
    id: "photo-1",
    coupleId: "couple-1",
    uploadedBy: "user-1",
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600",
    thumbnailUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=200",
    filename: "sunset-beach.jpg",
    sizeBytes: 3355443,
    caption: "Golden hour at the beach",
    createdAt: "2024-07-28T18:00:00Z",
  },
  {
    id: "photo-2",
    coupleId: "couple-1",
    uploadedBy: "user-2",
    url: "https://images.unsplash.com/photo-1474540412665-1cdae210ae6b?w=600",
    thumbnailUrl: "https://images.unsplash.com/photo-1474540412665-1cdae210ae6b?w=200",
    filename: "park-selfie.png",
    sizeBytes: 1887437,
    caption: "Morning walk",
    createdAt: "2024-07-27T09:00:00Z",
  },
  {
    id: "photo-3",
    coupleId: "couple-1",
    uploadedBy: "user-1",
    url: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600",
    thumbnailUrl: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=200",
    filename: "dinner-candles.jpg",
    sizeBytes: 2516582,
    caption: "Our candlelit anniversary",
    createdAt: "2024-07-25T20:00:00Z",
  },
  {
    id: "photo-4",
    coupleId: "couple-1",
    uploadedBy: "user-2",
    url: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600",
    thumbnailUrl: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=200",
    filename: "coffee-shop.jpg",
    sizeBytes: 1998848,
    caption: "Where we first met",
    createdAt: "2024-07-22T10:00:00Z",
  },
];

const MOCK_PAGES: ScrapbookPage[] = [
  {
    id: "page-1",
    coupleId: "couple-1",
    title: "Our First Date",
    coverPhotoUrl: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600",
    photoCount: 8,
    status: "Complete",
    createdAt: "2024-06-10T00:00:00Z",
    updatedAt: "2024-07-20T00:00:00Z",
  },
  {
    id: "page-2",
    coupleId: "couple-1",
    title: "Summer Vacation",
    coverPhotoUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600",
    photoCount: 12,
    status: "Decorated",
    createdAt: "2024-07-01T00:00:00Z",
    updatedAt: "2024-07-28T00:00:00Z",
  },
  {
    id: "page-3",
    coupleId: "couple-1",
    title: "Anniversary Dinner",
    coverPhotoUrl: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600",
    photoCount: 4,
    status: "Draft",
    createdAt: "2024-07-25T00:00:00Z",
    updatedAt: "2024-07-26T00:00:00Z",
  },
  {
    id: "page-4",
    coupleId: "couple-1",
    title: "Weekend Hike",
    coverPhotoUrl: "https://images.unsplash.com/photo-1474540412665-1cdae210ae6b?w=600",
    photoCount: 6,
    status: "Draft",
    createdAt: "2024-07-27T00:00:00Z",
    updatedAt: "2024-07-27T00:00:00Z",
  },
];

const MOCK_TIMELINE: TimelineEntry[] = [
  {
    id: "tl-1",
    coupleId: "couple-1",
    photo: MOCK_PHOTOS[0],
    uploaderName: "Alex",
    createdAt: "2024-07-28T18:00:00Z",
  },
  {
    id: "tl-2",
    coupleId: "couple-1",
    photo: MOCK_PHOTOS[1],
    uploaderName: "Jamie",
    createdAt: "2024-07-27T09:00:00Z",
  },
  {
    id: "tl-3",
    coupleId: "couple-1",
    photo: MOCK_PHOTOS[2],
    uploaderName: "Alex",
    createdAt: "2024-07-25T20:00:00Z",
  },
  {
    id: "tl-4",
    coupleId: "couple-1",
    photo: MOCK_PHOTOS[3],
    uploaderName: "Jamie",
    createdAt: "2024-07-22T10:00:00Z",
  },
];

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const mockClient: ApiClient = {
  async getHealth() {
    await delay(200);
    return { status: "ok" };
  },

  async register(displayName: string, email: string) {
    await delay(300);
    return { ...MOCK_USER, displayName, email };
  },

  async getMe() {
    await delay(200);
    return MOCK_USER;
  },

  async coupleInvite(_partnerEmail: string) {
    await delay(300);
    return { ...MOCK_COUPLE, status: "pending" as const };
  },

  async acceptInvite(_coupleId: string) {
    await delay(300);
    return MOCK_COUPLE;
  },

  async getCoupleMe() {
    await delay(200);
    return MOCK_COUPLE;
  },

  async uploadPhoto(_file: File, caption?: string) {
    await delay(500);
    const newPhoto: Photo = {
      id: `photo-${Date.now()}`,
      coupleId: "couple-1",
      uploadedBy: "user-1",
      url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600",
      thumbnailUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=200",
      filename: "new-upload.jpg",
      sizeBytes: 2048000,
      caption,
      createdAt: new Date().toISOString(),
    };
    return newPhoto;
  },

  async listPhotos(page = 1, pageSize = 20) {
    await delay(300);
    const result: PaginatedResponse<Photo> = {
      items: MOCK_PHOTOS,
      total: MOCK_PHOTOS.length,
      page,
      pageSize,
    };
    return result;
  },

  async deletePhoto(_photoId: string) {
    await delay(300);
  },

  async createPage(title: string) {
    await delay(300);
    const newPage: ScrapbookPage = {
      id: `page-${Date.now()}`,
      coupleId: "couple-1",
      title,
      photoCount: 0,
      status: "Draft",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return newPage;
  },

  async listPages() {
    await delay(300);
    return MOCK_PAGES;
  },

  async getPage(pageId: string) {
    await delay(200);
    const page = MOCK_PAGES.find((p) => p.id === pageId);
    if (!page) throw new Error("Page not found");
    return page;
  },

  async updatePage(pageId: string, updates: Partial<Pick<ScrapbookPage, "title" | "status">>) {
    await delay(300);
    const page = MOCK_PAGES.find((p) => p.id === pageId);
    if (!page) throw new Error("Page not found");
    return { ...page, ...updates, updatedAt: new Date().toISOString() };
  },

  async deletePage(_pageId: string) {
    await delay(300);
  },

  async placeSticker(_pageId: string, sticker: Omit<Sticker, "id" | "pageId">) {
    await delay(200);
    return {
      id: `sticker-${Date.now()}`,
      pageId: _pageId,
      ...sticker,
    };
  },

  async deleteSticker(_stickerId: string) {
    await delay(200);
  },

  async getTimeline() {
    await delay(300);
    return MOCK_TIMELINE;
  },
};
