export interface User {
  id: string;
  displayName: string;
  email: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface Couple {
  id: string;
  user1Id: string;
  user2Id: string;
  status: "pending" | "paired";
  createdAt: string;
}

export interface Photo {
  id: string;
  coupleId: string;
  uploadedBy: string;
  url: string;
  thumbnailUrl: string;
  filename: string;
  sizeBytes: number;
  caption?: string;
  createdAt: string;
}

export interface ScrapbookPage {
  id: string;
  coupleId: string;
  title: string;
  coverPhotoUrl?: string;
  photoCount: number;
  status: "Draft" | "Decorated" | "Complete";
  createdAt: string;
  updatedAt: string;
}

export interface Sticker {
  id: string;
  pageId: string;
  type: string;
  positionX: number;
  positionY: number;
  rotation: number;
  scale: number;
}

export interface TimelineEntry {
  id: string;
  coupleId: string;
  photo: Photo;
  uploaderName: string;
  uploaderAvatar?: string;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
